import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

// Additional auth hooks
export const useRequireAuth = (redirectTo = '/login') => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate(redirectTo);
    }
  }, [user, loading, navigate, redirectTo]);

  return { user, loading };
};

export const useRequireGuest = (redirectTo = '/dashboard') => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate(redirectTo);
    }
  }, [user, loading, navigate, redirectTo]);

  return { user, loading };
};

export const useAuthActions = () => {
  const { login, register, logout, updateUser } = useAuth();

  const handleLogin = async (email, password) => {
    try {
      const result = await login(email, password);
      return { success: true, data: result };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed',
      };
    }
  };

  const handleRegister = async (userData) => {
    try {
      const result = await register(userData);
      return { success: true, data: result };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Logout failed',
      };
    }
  };

  const handleUpdateProfile = async (profileData) => {
    try {
      await updateUser(profileData);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Update failed',
      };
    }
  };

  return {
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    updateProfile: handleUpdateProfile,
  };
};

export const useAuthToken = () => {
  const { user } = useAuth();
  
  const getToken = () => {
    return localStorage.getItem('token');
  };

  const setToken = (token) => {
    localStorage.setItem('token', token);
  };

  const removeToken = () => {
    localStorage.removeItem('token');
  };

  const isTokenValid = () => {
    const token = getToken();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp > Date.now() / 1000;
    } catch {
      return false;
    }
  };

  return {
    getToken,
    setToken,
    removeToken,
    isTokenValid,
  };
};

export const useAuthPermissions = () => {
  const { user } = useAuth();

  const hasRole = (role) => {
    return user?.role === role;
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const isOwner = (resourceUserId) => {
    return user?.id === resourceUserId;
  };

  const canEdit = (resource) => {
    if (!resource) return false;
    return isAdmin() || isOwner(resource.userId);
  };

  const canDelete = (resource) => {
    return canEdit(resource);
  };

  return {
    hasRole,
    isAdmin,
    isOwner,
    canEdit,
    canDelete,
  };
};

export default useAuth;
