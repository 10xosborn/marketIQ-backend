'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getMe, login as proxyLogin, register as proxyRegister } from '@/lib/authService';
import { useRouter } from 'next/navigation';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Validate session on mount
  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const fetchedUser = await getMe();
          if (fetchedUser) {
            setUser(fetchedUser);
          } else {
            localStorage.removeItem('token');
          }
        } catch (error) {
          console.error('Session validation failed:', error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    checkUser();
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    try {
      // Backend uses Dummy Auth injection, so "login" internally behaves like onboarding
      // We pass credentials to the onboard endpoint, which returns our updated Dummy user profile (demo trader)
      const data = await proxyLogin(credentials);
      
      // We simulate a token string
      localStorage.setItem('token', 'dummy_jwt_token_for_hackathon');
      
      setUser(data);
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error.message || 'Login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const data = await proxyRegister(userData);
      
      localStorage.setItem('token', 'dummy_jwt_token_for_hackathon');
      
      setUser(data);
      toast.success('Registration successful!');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error.message || 'Registration failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out successfully');
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
