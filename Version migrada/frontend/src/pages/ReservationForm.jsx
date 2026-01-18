import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import reservacionService from '../services/reservacionService';
import './ReservationForm.css';

const ReservationForm = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [availableHours, setAvailableHours] = useState([]);
  const [loadingHours, setLoadingHours] = useState(false);

  const [formData, setFormData] = useState({
    nombre_cliente: user?.first_name || '',
    email_cliente: user?.email || '',
    telefono_cliente: user?.phone || '',
    fecha_reservacion: '',
    hora_reservacion: '',
    cantidad_personas: 1,
    notas: ''
  });

  // Cargar horarios disponibles cuando cambia la fecha
  useEffect(() => {
    if (formData.fecha_reservacion) {
      loadHorariosDisponibles(formData.fecha_reservacion);
    }
  }, [formData.fecha_reservacion]);

  const loadHorariosDisponibles = async (fecha) => {
    setLoadingHours(true);
    try {
      const horarios = await reservacionService.getHorariosDisponibles(fecha);
      setAvailableHours(horarios);
      // Resetear la hora cuando cambia la fecha
      setFormData(prev => ({ ...prev, hora_reservacion: '' }));
    } catch (err) {
      console.error('Error al cargar horarios:', err);
      setAvailableHours([]);
    } finally {
      setLoadingHours(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'cantidad_personas' ? parseInt(value) : value
    }));
    // Limpiar errores cuando el usuario empieza a escribir
    if (error) setError('');
  };

  const validateForm = () => {
    if (!formData.nombre_cliente.trim()) {
      setError('El nombre es requerido');
      return false;
    }
    if (!formData.email_cliente.trim()) {
      setError('El email es requerido');
      return false;
    }
    if (!formData.telefono_cliente.trim()) {
      setError('El teléfono es requerido');
      return false;
    }
    const isCubanPhone = (value) => /^\d{8}$/.test((value || '').trim());
    if (!isCubanPhone(formData.telefono_cliente)) {
      setError('Teléfono inválido. Debe contener exactamente 8 dígitos (solo números).');
      return false;
    }
    if (!formData.fecha_reservacion) {
      setError('La fecha es requerida');
      return false;
    }
    if (!formData.hora_reservacion) {
      setError('La hora es requerida');
      return false;
    }
    if (formData.cantidad_personas < 1 || formData.cantidad_personas > 10) {
      setError('La cantidad de personas debe ser entre 1 y 10');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setError('');

    try {
      const response = await reservacionService.createReservacion(formData);
      setSuccessMessage(`¡Reservación creada! ID: ${response.id_reservacion}`);
      
      // Limpiar formulario
      setFormData({
        nombre_cliente: user?.first_name || '',
        email_cliente: user?.email || '',
        telefono_cliente: user?.phone || '',
        fecha_reservacion: '',
        hora_reservacion: '',
        cantidad_personas: 1,
        notas: ''
      });

      // Redirigir después de 2 segundos
      setTimeout(() => {
        navigate('/my-reservations');
      }, 2000);
    } catch (err) {
      const errorMessage = typeof err === 'object' ? JSON.stringify(err) : err;
      setError(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Calcular fecha mínima (hoy) y máxima (30 días)
  const today = new Date().toISOString().split('T')[0];
  const maxDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  return (
    <div className="reservation-container container-fluid">
      <div className="container">
        <div className="reservation-card">
        <h1>Hacer una Reservación</h1>
        <p className="subtitle">Reserva una mesa en nuestro restaurante</p>

        {error && (
          <div className="alert alert-danger">
            <i className="icon">⚠</i> {error}
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success">
            <i className="icon">✓</i> {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Información del Cliente */}
          <div className="form-section">
            <h3>Información del Cliente</h3>
            
            <div className="form-group">
              <label htmlFor="nombre_cliente">Nombre Completo *</label>
              <input
                type="text"
                id="nombre_cliente"
                name="nombre_cliente"
                value={formData.nombre_cliente}
                onChange={handleInputChange}
                placeholder="Tu nombre"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email_cliente">Email *</label>
                <input
                  type="email"
                  id="email_cliente"
                  name="email_cliente"
                  value={formData.email_cliente}
                  onChange={handleInputChange}
                  placeholder="tu@email.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="telefono_cliente">Teléfono *</label>
                <input
                  type="tel"
                  id="telefono_cliente"
                  name="telefono_cliente"
                  value={formData.telefono_cliente}
                  onChange={handleInputChange}
                  placeholder="Ej: 12345678"
                  required
                />
              </div>
            </div>
          </div>

          {/* Detalles de la Reservación */}
          <div className="form-section">
            <h3>Detalles de la Reservación</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="fecha_reservacion">Fecha *</label>
                <input
                  type="date"
                  id="fecha_reservacion"
                  name="fecha_reservacion"
                  value={formData.fecha_reservacion}
                  onChange={handleInputChange}
                  min={today}
                  max={maxDate}
                  required
                />
                <small>Puedes reservar con hasta 30 días de anticipación</small>
              </div>

              <div className="form-group">
                <label htmlFor="hora_reservacion">
                  Hora *
                  {loadingHours && <span className="loading">Cargando...</span>}
                </label>
                {availableHours.length > 0 ? (
                  <select
                    id="hora_reservacion"
                    name="hora_reservacion"
                    value={formData.hora_reservacion}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">-- Selecciona una hora --</option>
                    {availableHours.map((hora) => (
                      <option key={hora} value={hora}>
                        {hora}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select disabled>
                    <option>Selecciona primero una fecha</option>
                  </select>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="cantidad_personas">Cantidad de Personas *</label>
              <select
                id="cantidad_personas"
                name="cantidad_personas"
                value={formData.cantidad_personas}
                onChange={handleInputChange}
                required
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                  <option key={num} value={num}>{num} {num === 1 ? 'persona' : 'personas'}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Notas Especiales */}
          <div className="form-section">
            <h3>Información Adicional</h3>
            
            <div className="form-group">
              <label htmlFor="notas">Notas Especiales (Alérgias, Preferencias, etc.)</label>
              <textarea
                id="notas"
                name="notas"
                value={formData.notas}
                onChange={handleInputChange}
                placeholder="Cuéntanos si tienes alguna necesidad especial..."
                rows="3"
              />
            </div>
          </div>

          {/* Botones */}
          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || loadingHours}
            >
              {loading ? 'Reservando...' : 'Confirmar Reservación'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/menu')}
              disabled={loading}
            >
              Cancelar
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};

export default ReservationForm;
