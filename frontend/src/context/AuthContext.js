import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Check if user is logged in on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await api.get('/users/profile');
        console.log('checkAuth - Full response:', response.data);
        console.log('checkAuth - User data:', response.data.data);
        setUser(response.data.data);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('checkAuth - Error:', error);
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
      }
    }
    setLoading(false);
  };

  const login = async (credentials, isAdmin = false) => {
    try {
      const endpoint = isAdmin ? '/auth/admin/login' : '/auth/login';
      const response = await api.post(endpoint, credentials);
      
      const { token, user: userData } = response.data.data;
      
      // Normalize user object - backend returns 'id' but we need '_id' for consistency
      const normalizedUser = {
        ...userData,
        _id: userData.id || userData._id  // Ensure _id exists
      };
      
      localStorage.setItem('token', token);
      setUser(normalizedUser);
      setIsAuthenticated(true);
      
      toast.success('Login successful!');
      
      // Redirect based on role
      const redirectMap = {
        admin: '/admin/dashboard',
        doctor: '/doctor/dashboard',
        patient: '/patient/dashboard'
      };
      navigate(redirectMap[normalizedUser.role] || '/');
      
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return { success: false, error: error.response?.data?.message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { token, user: newUser } = response.data.data;
      
      localStorage.setItem('token', token);
      setUser(newUser);
      setIsAuthenticated(true);
      
      toast.success('Registration successful!');
      
      // Redirect based on role
      const redirectMap = {
        doctor: '/doctor/dashboard',
        patient: '/patient/dashboard'
      };
      navigate(redirectMap[newUser.role] || '/');
      
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return { success: false, error: error.response?.data?.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    toast.info('Logged out successfully');
    navigate('/');
  };

  const value = {
    user,
    setUser,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    checkAuth
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
