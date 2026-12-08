import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import managerService from '../services/managerService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      // Prioritize sessionStorage as requested by the user
      let stored = sessionStorage.getItem('dhevia_user');
      
      // If not in sessionStorage, check if there's any legacy localStorage data to migrate
      if (!stored) {
        const localStored = localStorage.getItem('dhevia_user') || localStorage.getItem('eventhub_user');
        if (localStored) {
          stored = localStored;
          sessionStorage.setItem('dhevia_user', localStored);
        }
      }
      
      // Clean up localStorage to keep sessions strictly isolated in sessionStorage
      localStorage.removeItem('dhevia_user');
      localStorage.removeItem('dhevia_token');
      localStorage.removeItem('eventhub_user');

      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);

        // Ensure token is synced to sessionStorage dhevia_token if present in parsed user
        if (parsed?.token && !sessionStorage.getItem('dhevia_token')) {
          sessionStorage.setItem('dhevia_token', parsed.token);
        }

        // If manager missing organization, auto-enrich in background
        const mgrId = parsed.userId || parsed.id;
        if (parsed.role === 'EVENT_MANAGER' && mgrId && !parsed.organization) {
          managerService.getManagerProfile(mgrId).then((profile) => {
            if (profile?.organization) {
              const enriched = { ...parsed, userId: mgrId, organization: profile.organization };
              setUser(enriched);
              sessionStorage.setItem('dhevia_user', JSON.stringify(enriched));
            }
          }).catch(() => {});
        }
      }
    } catch (err) {
      console.error('Failed to parse cached auth state:', err);
      sessionStorage.removeItem('dhevia_user');
      sessionStorage.removeItem('dhevia_token');
      sessionStorage.removeItem('eventhub_user');
      localStorage.removeItem('dhevia_user');
      localStorage.removeItem('dhevia_token');
      localStorage.removeItem('eventhub_user');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    setIsLoading(true);
    try {
      const data = await authService.login(username, password);
      if (data && data.success) {
        if (data.status === 'INACTIVE') {
          throw new Error('Your account has been deactivated. Please contact support.');
        }

        const managerId = data.id || data.userId;
        let managerOrg = '';
        if (data.role === 'EVENT_MANAGER' && managerId) {
          try {
            const profile = await managerService.getManagerProfile(managerId);
            if (profile?.organization) {
              managerOrg = profile.organization;
            }
          } catch {
            // non-fatal
          }
        }

        const token = data.token || data.accessToken || '';

        const userPayload = {
          userId: managerId,
          id: managerId,
          name: data.name,
          email: data.email,
          role: data.role,
          token: token,
          organization: managerOrg,
          status: data.status || 'ACTIVE'
        };

        setUser(userPayload);
        if (token) {
          sessionStorage.setItem('dhevia_token', token);
        }
        sessionStorage.setItem('dhevia_user', JSON.stringify(userPayload));
        
        // Ensure localStorage is cleared of any stale sessions
        localStorage.removeItem('dhevia_user');
        localStorage.removeItem('dhevia_token');
        localStorage.removeItem('eventhub_user');

        // Smart role-based redirect
        if (data.role === 'ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else if (data.role === 'EVENT_MANAGER') {
          navigate('/manager/dashboard', { replace: true });
        } else {
          navigate('/events', { replace: true });
        }

        return userPayload;
      } else {
        throw new Error(data?.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const googleLogin = async (credential) => {
    setIsLoading(true);
    try {
      const data = await authService.googleLogin(credential);
      if (data && data.success) {
        if (data.status === 'INACTIVE') {
          throw new Error('Your account has been deactivated. Please contact support.');
        }

        const token = data.token || data.accessToken || '';
        const userPayload = {
          userId: data.id || data.userId,
          id: data.id || data.userId,
          name: data.name,
          email: data.email,
          role: data.role || 'USER',
          token: token,
          status: data.status || 'ACTIVE'
        };

        setUser(userPayload);
        if (token) {
          sessionStorage.setItem('dhevia_token', token);
        }
        sessionStorage.setItem('dhevia_user', JSON.stringify(userPayload));
        
        // Clear localStorage
        localStorage.removeItem('dhevia_user');
        localStorage.removeItem('dhevia_token');
        localStorage.removeItem('eventhub_user');

        navigate('/events', { replace: true });
        return userPayload;
      } else {
        throw new Error(data?.message || 'Google login failed. Please check credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('dhevia_user');
    sessionStorage.removeItem('dhevia_token');
    sessionStorage.removeItem('eventhub_user');
    sessionStorage.clear();
    
    // Purge any residual localStorage items
    localStorage.removeItem('dhevia_user');
    localStorage.removeItem('dhevia_token');
    localStorage.removeItem('eventhub_user');
    
    // Redirect cleanly to the Landing/Home page as requested
    navigate('/', { replace: true });
  };

  const updateUser = (updatedFields) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      sessionStorage.setItem('dhevia_user', JSON.stringify(updated));
      return updated;
    });
  };

  const value = {
    user,
    token: user?.token || sessionStorage.getItem('dhevia_token'),
    role: user?.role || null,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    googleLogin,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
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

export default AuthContext;
