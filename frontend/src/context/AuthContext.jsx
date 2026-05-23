import React, { createContext, useState, useContext, useEffect } from 'react';
import axios, { setAccessToken, clearAccessToken, getAccessToken } from '../api/axios';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Try to get user on mount
    const initAuth = async () => {
      const token = getAccessToken();
      const storedUser = sessionStorage.getItem('currentUser');
      
      if (token) {
        try {
          const response = await axios.get('/auth/me');
          const fetchedUser = response.data.user;
          
          // Verify the fetched user matches the stored user
          if (storedUser) {
            const parsedStoredUser = JSON.parse(storedUser);
            if (parsedStoredUser.id !== fetchedUser.id) {
              // User mismatch - clear everything and force re-login
              console.warn('User mismatch detected, clearing session');
              clearAccessToken();
              sessionStorage.removeItem('currentUser');
              setUser(null);
              setLoading(false);
              setIsInitialized(true);
              return;
            }
          }
          
          setUser(fetchedUser);
        } catch (error) {
          console.error('Failed to get user:', error);
          // Only clear if it's not a network error
          if (error.response?.status === 401 || error.response?.status === 403) {
            clearAccessToken();
            sessionStorage.removeItem('currentUser');
          }
          setUser(null);
        }
      } else if (storedUser) {
        // Token missing but user stored - clear stale data
        sessionStorage.removeItem('currentUser');
      }
      setLoading(false);
      setIsInitialized(true);
    };

    if (!isInitialized) {
      initAuth();
    }

    // Note: Removed storage event listener since we're using sessionStorage
    // sessionStorage is tab-specific and doesn't fire storage events
  }, [isInitialized]);

  const login = async (email, password) => {
    try {
      // Clear any existing session first (tab-specific)
      clearAccessToken();
      sessionStorage.removeItem('currentUser');
      setUser(null);
      
      const response = await axios.post('/auth/login', { email, password });
      
      const newAccessToken = response.data.accessToken;
      const newUser = response.data.user;
      
      // Set new token and user (tab-specific)
      setAccessToken(newAccessToken);
      setUser(newUser);
      
      // Store user info in sessionStorage (tab-specific)
      sessionStorage.setItem('currentUser', JSON.stringify({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        name: newUser.name
      }));
      
      return response.data;
    } catch (error) {
      // Make sure to clear everything on login failure
      clearAccessToken();
      sessionStorage.removeItem('currentUser');
      setUser(null);
      throw error;
    }
  };

  const register = async (name, email, password) => {
    const response = await axios.post('/auth/register', { name, email, password });
    return response.data;
  };

  const logout = async () => {
    // Clear frontend state immediately (tab-specific)
    const performLogout = () => {
      clearAccessToken();
      sessionStorage.removeItem('currentUser');
      setUser(null);
    };

    try {
      // Try to notify backend
      await axios.post('/auth/logout');
    } catch (error) {
      console.error('Logout error (backend):', error);
      // Continue with logout even if backend fails
    } finally {
      // Always clear frontend state
      performLogout();
      
      // Redirect to login page after logout
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
