import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import './Profile.css';

function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    telefono: '',
    direccion: '',
  });
  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const isCubanPhone = (value) => {
    if (!value) return true; // allow empty
    return /^\d{8}$/.test(value.trim());
  };

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        telefono: user.telefono || '',
        direccion: user.direccion || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    if (!isCubanPhone(formData.telefono)) {
      setLoading(false);
      setMessage({ type: 'error', text: 'Teléfono inválido. Debe contener exactamente 8 dígitos (solo números).' });
      return;
    }

    try {
      const updatedUser = await authService.updateProfile(formData);
      updateUser(updatedUser);
      setMessage({ type: 'success', text: 'Perfil actualizado exitosamente' });
      setEditing(false);
    } catch (error) {
      setMessage({ type: 'error', text: 'Error al actualizar el perfil' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (passwordData.new_password !== passwordData.confirm_password) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' });
      return;
    }

    if (passwordData.new_password.length < 8) {
      setMessage({ type: 'error', text: 'La contraseña debe tener al menos 8 caracteres' });
      return;
    }

    setLoading(true);

    try {
      await authService.changePassword(passwordData.old_password, passwordData.new_password);
      setMessage({ type: 'success', text: 'Contraseña cambiada exitosamente' });
      setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
      setShowPasswordForm(false);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.old_password?.[0] || 'Error al cambiar la contraseña' });
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'role-badge admin';
      case 'DEPENDIENTE':
        return 'role-badge dependiente';
      case 'CLIENTE':
        return 'role-badge cliente';
      default:
        return 'role-badge';
    }
  };

  if (!user) {
    return <div className="profile-container">Cargando...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        {/* Header Compacto */}
        <div className="profile-header">
          <div className="profile-avatar">
            {user.first_name ? user.first_name[0].toUpperCase() : user.username[0].toUpperCase()}
          </div>
          <h1>{user.username}</h1>
          <span className={getRoleBadgeClass(user.role)}>
            {user.role === 'ADMIN' ? 'Administrador' : user.role === 'DEPENDIENTE' ? 'Dependiente' : 'Cliente'}
          </span>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Sección: Información Personal */}
        <div className="profile-section profile-info-section">
          <div className="section-header">
            <h2>📋 Información Personal</h2>
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn-edit">
                ✏️ Editar
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Nombre</label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label>Apellido</label>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Teléfono</label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Dirección</label>
                <textarea
                  name="direccion"
                  value={formData.direccion}
                  onChange={handleChange}
                  rows="3"
                  disabled={loading}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-save" disabled={loading}>
                  {loading ? 'Guardando...' : '✓ Guardar'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="btn-cancel"
                  disabled={loading}
                >
                  ✕ Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-info-grid">
              <div className="info-item-compact">
                <span className="info-label">👤 Nombre</span>
                <span className="info-value">{user.first_name || '—'}</span>
              </div>
              <div className="info-item-compact">
                <span className="info-label">📛 Apellido</span>
                <span className="info-value">{user.last_name || '—'}</span>
              </div>
              <div className="info-item-compact">
                <span className="info-label">✉️ Email</span>
                <span className="info-value">{user.email || '—'}</span>
              </div>
              <div className="info-item-compact">
                <span className="info-label">📞 Teléfono</span>
                <span className="info-value">{user.telefono || '—'}</span>
              </div>
              <div className="info-item-compact">
                <span className="info-label">📍 Dirección</span>
                <span className="info-value">{user.direccion || '—'}</span>
              </div>
              <div className="info-item-compact">
                <span className="info-label">📅 Miembro desde</span>
                <span className="info-value">{new Date(user.fecha_creacion).toLocaleDateString('es-ES')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Sección: Seguridad */}
        <div className="profile-section profile-security-section">
          <div className="section-header">
            <h2>🔒 Seguridad</h2>
            {!showPasswordForm && (
              <button onClick={() => setShowPasswordForm(true)} className="btn-edit">
                🔑 Cambiar Contraseña
              </button>
            )}
          </div>

          {showPasswordForm && (
            <form onSubmit={handlePasswordSubmit} className="profile-form">
              <div className="form-group">
                <label>Contraseña Actual</label>
                <input
                  type="password"
                  name="old_password"
                  value={passwordData.old_password}
                  onChange={handlePasswordChange}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Nueva Contraseña</label>
                <input
                  type="password"
                  name="new_password"
                  value={passwordData.new_password}
                  onChange={handlePasswordChange}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Confirmar Nueva Contraseña</label>
                <input
                  type="password"
                  name="confirm_password"
                  value={passwordData.confirm_password}
                  onChange={handlePasswordChange}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-save" disabled={loading}>
                  {loading ? 'Cambiando...' : '✓ Cambiar Contraseña'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordForm(false);
                    setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
                  }}
                  className="btn-cancel"
                  disabled={loading}
                >
                  ✕ Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
