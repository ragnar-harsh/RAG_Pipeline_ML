import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('rag_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email, password) => {
    // Default credentials: admin@rag.com / password123
    if (email === 'admin@rag.com' && password === 'password123') {
      const userData = { 
        name: 'Admin', 
        email, 
        avatar: 'A',
        projects: [
          { id: 1, name: 'RAG Chatbot', description: 'Context-aware Q&A', updated: '2 days ago' },
          { id: 2, name: 'Document Summarizer', description: 'LLM summarization', updated: '1 week ago' },
          { id: 3, name: 'Neon Search', description: 'Semantic search engine', updated: '3 days ago' },
        ]
      };
      setUser(userData);
      localStorage.setItem('rag_user', JSON.stringify(userData));
      return true;
    }
    return false;
  };

  const signup = (name, email, password) => {
    const userData = { 
      name, 
      email, 
      avatar: name.charAt(0).toUpperCase(),
      projects: []
    };
    setUser(userData);
    localStorage.setItem('rag_user', JSON.stringify(userData));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('rag_user');
  };

  const addProject = (projectName) => {
    const newProject = {
      id: Date.now(),
      name: projectName,
      description: 'New RAG project',
      updated: 'just now'
    };
    const updatedUser = {
      ...user,
      projects: [newProject, ...(user?.projects || [])]
    };
    setUser(updatedUser);
    localStorage.setItem('rag_user', JSON.stringify(updatedUser));
    return newProject;
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, addProject }}>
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