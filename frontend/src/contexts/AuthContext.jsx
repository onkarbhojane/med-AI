// src/contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/*************  ✨ Windsurf Command ⭐  *************/
/**
 * Provides authentication context to the application.
 * It wraps the given children with an AuthContext.Provider component.
 * The value of the provider includes the current user, patient, login, logout, loading, and isAuthenticated.
 * @property {object} value - The value of the provider.
 * @property {User} value.user - The current user.
 * @property {Patient} value.patient - The current patient.
 * @property {function} value.login - A function to login a user.
 * @property {function} value.logout - A function to logout the current user.
 * @property {boolean} value.loading - Whether the authentication is loading.
 * @property {boolean} value.isAuthenticated - Whether the current user is authenticated.
 */
/*******  eb261213-6563-44a8-bcc1-ff89e11b948e  *******/export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing token on app load
    const token = authService.getToken();
    const userData = authService.getUser();
    
    if (token && userData) {
      setUser(userData);
    }
    setLoading(false);
  }, []);

  const login = async (username) => {
    try {
      const { token, userData } = await authService.login(username);
      setUser(userData);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};