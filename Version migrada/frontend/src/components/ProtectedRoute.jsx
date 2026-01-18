import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh' 
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2>Cargando...</h2>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Validate role with some accepted aliases (e.g., 'STAFF' == 'DEPENDIENTE')
  if (requiredRole) {
    const userRole = (user?.role || '').toString().toUpperCase();
    let allowed = false;

    if (userRole === 'ADMIN') allowed = true;
    else if (requiredRole === 'DEPENDIENTE') {
      allowed = ['DEPENDIENTE', 'STAFF'].includes(userRole);
    } else {
      allowed = userRole === requiredRole;
    }

    if (!allowed) {
      return (
        <div style={{ 
          maxWidth: '600px', 
          margin: '4rem auto', 
          padding: '2rem',
          textAlign: 'center',
          background: '#fff3cd',
          borderRadius: '10px'
        }}>
          <h2>⚠️ Acceso Denegado</h2>
          <p>No tienes permisos para acceder a esta página.</p>
          <p>Se requiere rol: {requiredRole}</p>
        </div>
      );
    }
  }

  return children;
}

export default ProtectedRoute;
