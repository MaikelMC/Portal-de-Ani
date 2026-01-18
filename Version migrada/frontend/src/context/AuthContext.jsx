import { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cargar usuario del localStorage al iniciar
    const currentUser = authService.getCurrentUser();
    const normalizeUser = (u) => {
      if (!u) return null;
      // Try multiple possible role keys and normalize aliases
      const rawRole = (u.role || u.rol || u.user_type || u.tipo || '').toString().toUpperCase();
      const role = rawRole === 'STAFF' ? 'DEPENDIENTE' : rawRole;
      return { ...u, role };
    };
    setUser(normalizeUser(currentUser));
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const data = await authService.login(username, password);
      if (data && data.user) {
        const normalizeUser = (u) => {
          if (!u) return null;
          const rawRole = (u.role || u.rol || u.user_type || u.tipo || '').toString().toUpperCase();
          const role = rawRole === 'STAFF' ? 'DEPENDIENTE' : rawRole;
          return { ...u, role };
        };
        setUser(normalizeUser(data.user));
      }
      return data;
    } catch (error) {
      // No actualizar el estado si hay error, dejar que el componente maneje el error
      throw error;
    }
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
  };

  const value = useMemo(() => ({
    user,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isAdmin: (user?.role || '').toString().toUpperCase() === 'ADMIN',
    isDependiente: ['DEPENDIENTE','STAFF'].includes((user?.role || '').toString().toUpperCase()),
    isCliente: (user?.role || '').toString().toUpperCase() === 'CLIENTE',
    loading,
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export { AuthContext };
export default AuthContext;