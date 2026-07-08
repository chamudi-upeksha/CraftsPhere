import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

/**
 * AuthProvider manages authentication state for the whole app.
 * It keeps current user, login state, and handles token storage.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('craftsphere_token');
      const storedUser = localStorage.getItem('craftsphere_user');

      if (storedToken && storedUser) {
        try {
          // Load user from local storage first.
          setUser(JSON.parse(storedUser));
          
          // Verify token with backend and refresh the user data.
          const res = await api.get('/user');
          if (res.data.success) {
            setUser(res.data.data);
            localStorage.setItem('craftsphere_user', JSON.stringify(res.data.data));
          } else {
            logoutLocal();
          }
        } catch (err) {
          console.error('Auth validation failed, logging out locally', err);
          logoutLocal();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Call login API, save token and user after successful login.
  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/login', { email, password });
      if (res.data.success) {
        const { token, user } = res.data.data;
        localStorage.setItem('craftsphere_token', token);
        localStorage.setItem('craftsphere_user', JSON.stringify(user));
        setUser(user);
        return { success: true };
      } else {
        return { success: false, message: res.data.message };
      }
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.message || 'Login failed. Please try again.' 
      };
    } finally {
      setLoading(false);
    }
  };

  // Call register API, save token and user after successful signup.
  const register = async (formData) => {
    setLoading(true);
    try {
      const res = await api.post('/register', formData);
      if (res.data.success) {
        const { token, user } = res.data.data;
        localStorage.setItem('craftsphere_token', token);
        localStorage.setItem('craftsphere_user', JSON.stringify(user));
        setUser(user);
        return { success: true };
      } else {
        return { success: false, message: res.data.message };
      }
    } catch (err) {
      const response = err.response?.data;
      let message = response?.message || 'Registration failed. Please check inputs.';

      if (response?.data && typeof response.data === 'object') {
        const validationMessages = Object.values(response.data)
          .flat()
          .filter(Boolean)
          .join(' ');

        if (validationMessages) {
          message = `${message}: ${validationMessages}`;
        }
      }

      return {
        success: false,
        message
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout from backend and clear local storage.
  const logout = async () => {
    setLoading(true);
    try {
      await api.post('/logout');
    } catch (err) {
      console.error('Logout request failed', err);
    } finally {
      logoutLocal();
      setLoading(false);
    }
  };

  // Remove auth data from local storage after logout.
  const logoutLocal = () => {
    localStorage.removeItem('craftsphere_token');
    localStorage.removeItem('craftsphere_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
