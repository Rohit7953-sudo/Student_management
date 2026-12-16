const mongoose = require('mongoose');
const dns = require('node:dns');

const isSrvDnsConnectionRefused = (error) =>
  /querySrv\s+ECONNREFUSED/i.test(error?.message || '');

const formatConnectionError = (error) => {
  const msg = error?.message || '';

  if (msg.includes('querySrv ECONNREFUSED') || msg.includes('querySrv ENOTFOUND')) {
    return (
      `MongoDB Atlas DNS SRV lookup failed (${msg}). ` +
      'Check your DNS configuration (Node.js may be using 127.0.0.1 instead of your active/public DNS such as 8.8.8.8 or 1.1.1.1) ' +
      'or use the standard non-SRV MongoDB Atlas connection string (mongodb://...).'
    );
  }

  if (msg.includes('ECONNREFUSED')) {
    return (
      `Unable to reach MongoDB server (${msg}). ` +
      'Ensure your local MongoDB service is running or verify MONGO_URI in backend/.env.'
    );
  }

  if (error?.code === 8000 || msg.toLowerCase().includes('bad auth') || msg.toLowerCase().includes('authentication failed')) {
    return (
      'MongoDB authentication failed. Verify the database username and password in MONGO_URI ' +
      '(ensure angle brackets < > are removed and special characters are URL-encoded).'
    );
  }

  if (error?.name === 'MongooseServerSelectionError') {
    return (
      `Could not connect to MongoDB cluster (${msg}). ` +
      'Check network connectivity and ensure your IP address is allowed in MongoDB Atlas Network Access.'
    );
  }

  return `MongoDB connection error: ${msg}`;
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI ? process.env.MONGO_URI.trim() : '';

  if (!mongoUri) {
    const err = new Error(
      'MONGO_URI is missing. Please define MONGO_URI in backend/.env before starting the server.'
    );
    console.error(err.message);
    throw err;
  }

  if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
    const err = new Error(
      'Invalid MONGO_URI format. Connection string must start with "mongodb://" or "mongodb+srv://".'
    );
    console.error(err.message);
    throw err;
  }

  if (/:<[^>]+>@/.test(mongoUri)) {
    const err = new Error(
      'Invalid MONGO_URI format: remove the angle brackets (< >) around the password in backend/.env.'
    );
    console.error(err.message);
    throw err;
  }

  try {
    const connect = () =>
      mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      });

    let conn;
    try {
      conn = await connect();
    } catch (error) {
      if (!mongoUri.startsWith('mongodb+srv://') || !isSrvDnsConnectionRefused(error)) {
        throw error;
      }

      const originalDnsServers = dns.getServers();
      console.warn(
        'MongoDB SRV DNS lookup was refused; retrying with Cloudflare DNS (1.1.1.1).'
      );
      dns.setServers(['1.1.1.1']);

      try {
        await mongoose.disconnect();
        conn = await connect();
      } catch (retryError) {
        dns.setServers(originalDnsServers);
        throw retryError;
      }
    }

    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    const friendlyMessage = formatConnectionError(error);
    console.error(friendlyMessage);
    throw new Error(friendlyMessage);
  }
};

module.exports = connectDB;
