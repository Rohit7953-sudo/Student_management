require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAccount = async ({ name, email, password, role }) => {
  const normalizedEmail = email.trim().toLowerCase();

  let user = await User.findOne({ email: normalizedEmail });

  if (user) {
    user.name = name;
    user.password = password;
    user.role = role;

    await user.save();

    console.log(`Updated ${role} account: ${normalizedEmail}`);
  } else {
    user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role,
    });

    console.log(`Created ${role} account: ${normalizedEmail}`);
  }

  return user;
};

const runSeed = async () => {
  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

    const studentEmail = process.env.STUDENT_EMAIL || 'student@example.com';
    const studentPassword = process.env.STUDENT_PASSWORD || 'Student@12345';

    await seedAccount({
      name: 'System Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });

    await seedAccount({
      name: 'Demo Student',
      email: studentEmail,
      password: studentPassword,
      role: 'student',
    });

    console.log('Demo account seeding completed successfully.');

  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;

  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
};

if (require.main === module) {
  runSeed();
}

module.exports = { runSeed, seedAccount };