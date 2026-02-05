import React, { createContext, useState, useContext, useEffect } from "react";
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser?.token) {
            // Set token for API calls
            api.defaults.headers.common['Authorization'] = `Bearer ${parsedUser.token}`;
            
            // Verify token by fetching user info
            try {
              const response = await api.get('/auth/me');
              if (response.data.success) {
                setUser({
                  ...parsedUser,
                  ...response.data.data
                });
              } else {
                // Token invalid
                logout();
              }
            } catch (error) {
              // Failed to verify token
              if (error.status === 401) {
                logout();
              }
            }
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password, role) => {
    try {
      const response = await api.post('/auth/login', { email, password, role });
      
      if (response.data.success) {
        const userData = {
          _id: response.data._id,
          name: response.data.name,
          email: response.data.email,
          role: response.data.role,
          token: response.data.token
        };
        
        // Store in localStorage
        localStorage.setItem("user", JSON.stringify(userData));
        
        // Set auth header
        api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        
        // Update state
        setUser(userData);
        
        return { success: true, data: userData };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { 
        success: false, 
        message: error.message || 'Login failed. Please try again.' 
      };
    }
  };

  const registerUser = async (userData) => {
    try {
      const response = await api.post('/auth/register/user', userData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.message || 'Registration failed' 
      };
    }
  };

  const registerWorker = async (workerData) => {
    try {
      const formData = new FormData();
      Object.keys(workerData).forEach(key => {
        if (workerData[key] !== null && workerData[key] !== undefined) {
          formData.append(key, workerData[key]);
        }
      });

      const response = await api.post('/auth/register/worker', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        registerUser,
        registerWorker,
        loading,
        isAuthenticated: !!user,
        role: user?.role
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};