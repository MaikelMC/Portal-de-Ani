import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import './Auth.css';

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
    first_name: '',
    last_name: '',
    telefono: '',
    direccion: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  
  const { register } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const isCubanPhone = (value) => {
    if (!value) return true; // allow empty
    return /^\d{8}$/.test(value.trim());
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Validaciones
    if (!formData.username || !formData.email || !formData.password || !formData.password2) {
      showNotification('Por favor complete todos los campos obligatorios', 'error', 8000);
      return;
    }

    if (formData.password !== formData.password2) {
      showNotification('Las contraseñas no coinciden', 'error', 8000);
      return;
    }

    if (formData.password.length < 8) {
      showNotification('La contraseña debe tener al menos 8 caracteres', 'error', 8000);
      return;
    }

    if (!isCubanPhone(formData.telefono)) {
      showNotification('Teléfono inválido. Debe contener exactamente 8 dígitos (solo números).', 'error', 8000);
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      showNotification('¡Cuenta creada exitosamente! Redirigiendo al login...', 'success');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData) {
        const errorMessages = Object.entries(errorData)
          .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join('\n');
        showNotification(errorMessages, 'error', 10000);
      } else {
        showNotification('Error al registrar usuario. Intente nuevamente.', 'error', 8000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container container-fluid">
      <div className="container">
        <div className="auth-card">
        <div className="auth-header">
          <h1>☕ Crear Cuenta</h1>
          <p>Únete a la familia de El Portal de Ani</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="username">Usuario *</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder=""
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder=""
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="first_name">Nombre</label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder=""
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="last_name">Apellido</label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                placeholder=""
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Contraseña *</label>
              <div className="password-input-container">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder=""
                  disabled={loading}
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

            <div className="form-group">
              <label htmlFor="password2">Confirmar Contraseña *</label>
              <div className="password-input-container">
                <input
                  type={showPassword2 ? "text" : "password"}
                  id="password2"
                  name="password2"
                  value={formData.password2}
                  onChange={handleChange}
                  placeholder=""
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword2(!showPassword2)}
                  disabled={loading}
                  aria-label={showPassword2 ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                    {showPassword2 ? (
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
          </div>

          <div className="form-group">
            <label htmlFor="telefono">Teléfono</label>
            <input
              type="tel"
              id="telefono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder=""
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="direccion">Dirección</label>
            <textarea
              id="direccion"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder=""
              rows="3"
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>

        <div className="auth-footer">
          <p>¿Ya tienes una cuenta? <Link to="/login">Inicia sesión aquí</Link></p>
        </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
