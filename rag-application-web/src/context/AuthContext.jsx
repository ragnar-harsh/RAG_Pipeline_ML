import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('rag_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email, password) => {
    // Default credentials with user_id
    if (email === 'admin@rag.com' && password === 'password123') {
      const userData = { 
        id: 1,
        name: 'Admin', 
        email, 
        avatar: 'A',
      };
      setUser(userData);
      localStorage.setItem('rag_user', JSON.stringify(userData));
      localStorage.setItem('auth_token', 'mock-jwt-token');
      return true;
    }
    return false;
  };

  const signup = (name, email, password) => {
    const userData = { 
      id: Date.now(),
      name, 
      email, 
      avatar: name.charAt(0).toUpperCase(),
    };
    setUser(userData);
    localStorage.setItem('rag_user', JSON.stringify(userData));
    localStorage.setItem('auth_token', 'mock-jwt-token');
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('rag_user');
    localStorage.removeItem('auth_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};