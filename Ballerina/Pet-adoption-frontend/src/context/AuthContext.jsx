import React, { createContext, useState, useEffect } from 'react';
import apiService from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Effect to check for existing session on initial load
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user_data');

    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (err) {
        console.error('Error parsing user data:', err);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      const response = await apiService.login({ email, password });
      
      if (response.user && response.access_token) {
        const userData = {
            id: response.user.id,
            email: response.user.email,
            full_name: response.user.user_metadata?.full_name || ''
        };
        setUser(userData);
        localStorage.setItem('user_data', JSON.stringify(userData));
        return { success: true, user: userData };
      }

      // This case is unlikely if the API service is correct, but it's a good safeguard.
      throw new Error('Login failed: Invalid response from server.');

    } catch (err) {
      // *** THE FIX IS HERE ***
      // We ensure the specific message from the caught error is used.
      const errorMessage = err.message || 'An unknown error occurred during login.';
      setError(errorMessage);
      console.error("Login Error:", errorMessage); // Log the specific error for debugging.
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      setLoading(true);

      const payload = {
          email: userData.email,
          password: userData.password,
          options: {
              data: {
                  full_name: userData.full_name,
                  phone: userData.phone
              }
          }
      };

      const response = await apiService.register(payload);
      
      // A successful Supabase registration has an 'id' property.
      if (response.id) {
        return {
          success: true,
          message: 'Registration successful! Please check your email to verify your account.',
        };
      }
      
      throw new Error(response.message || 'Registration failed');

    } catch (err) {
      const errorMessage = err.message || 'Registration failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (err) {
      console.error('Logout API call failed, but logging out locally anyway:', err);
    } finally {
      setUser(null);
      localStorage.removeItem('user_data');
      localStorage.removeItem('auth_token');
    }
  };

  const updateUser = (newUserData) => {
    const updatedUser = { ...user, ...newUserData };
    setUser(updatedUser);
    localStorage.setItem('user_data', JSON.stringify(updatedUser));
  };
  
  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;