import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import './Auth.css';

function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { login } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!formData.username || !formData.password) {
      showNotification('Por favor complete todos los campos', 'error', 15000);
      return;
    }

    setLoading(true);

    try {
      const loginResponse = await login(formData.username, formData.password);
      showNotification('¡Bienvenido de nuevo!', 'success');
      // Navegar según el rol del usuario (soporte múltiple variantes de nombre de campo / mayúsculas)
      setTimeout(() => {
        const stored = localStorage.getItem('user');
        const parsed = stored ? JSON.parse(stored) : (loginResponse?.user || {});
        const rawRole = (loginResponse?.user?.role || loginResponse?.user?.rol || parsed?.role || parsed?.rol || '').toString();
        const role = rawRole.toUpperCase();
        let redirectPath = '/';
        if (role.includes('ADMIN')) redirectPath = '/dashboard';
        else if (role.includes('DEPENDIENTE') || role.includes('STAFF')) redirectPath = '/dependiente';
        navigate(redirectPath, { replace: true });
      }, 500);
    } catch (err) {
      console.error('Error en login:', err);
      const errorMessage = err.response?.data?.error || 
                          err.response?.data?.detail || 
                          'Error al iniciar sesión. Verifique sus credenciales.';
      showNotification(errorMessage, 'error', 15000);
      setLoading(false);
    }
  };

  return (
    <div className="auth-container container-fluid">
      <div className="container">
        <div className="auth-card">
        <div className="auth-header">
          <h1>☕ Iniciar Sesión</h1>
          <p>Bienvenido de vuelta a El Portal de Ani</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="username">Usuario</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder=""
              disabled={loading}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="password-input-container">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder=""
                disabled={loading}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M17.94 17.94A10.05 10.05 0 0112 19c-4.97 0-9.27-3.11-10.94-7a10.05 10.05 0 012.31-3.87" />
                    <path d="M1 1l22 22" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Iniciando sesión...
              </>
            ) : (
              'Iniciar Sesión'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>¿No tienes una cuenta? <Link to="/register">Regístrate aquí</Link></p>
        </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
