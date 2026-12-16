import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, getCurrentUser } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('sms_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sms_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem('sms_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('sms_token', nextToken);
    localStorage.setItem('sms_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sms_token');
    localStorage.removeItem('sms_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      if (!token) {
        setInitializing(false);
        return;
      }
      try {
        const res = await getCurrentUser();
        if (isMounted && res?.user) {
          localStorage.setItem('sms_user', JSON.stringify(res.user));
          setUser(res.user);
        }
      } catch {
        if (isMounted) {
          logout();
        }
      } finally {
        if (isMounted) {
          setInitializing(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [token, logout]);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    saveSession(data.token, data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    saveSession(data.token, data.user);
    return data;
  };

  const value = {
    user,
    token,
    initializing,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'admin',
    isStudent: user?.role === 'student',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
