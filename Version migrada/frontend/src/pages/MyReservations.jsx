import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import reservacionService from '../services/reservacionService';
import './MyReservations.css';

const MyReservations = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [reservaciones, setReservaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [cancelingId, setCancelingId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);

  const loadReservaciones = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reservacionService.getMyReservaciones(selectedStatus || null);
      // Si data es un objeto con 'results', usa ese. Si es un array, úsalo directamente
      setReservaciones(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      const errorMessage = typeof err === 'object' ? JSON.stringify(err) : err;
      setError(`Error al cargar reservaciones: ${errorMessage}`);
      setReservaciones([]);
    } finally {
      setLoading(false);
    }
  }, [selectedStatus]);

  useEffect(() => {
    loadReservaciones();
  }, [loadReservaciones]);

  const handleCancelClick = (id) => {
    setCancelingId(id);
    setCancelReason('');
    setShowCancelModal(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancelingId) return;

    try {
      setLoading(true);
      await reservacionService.cancelReservacion(cancelingId, cancelReason);
      // Recargar las reservaciones
      await loadReservaciones();
      setShowCancelModal(false);
      setCancelingId(null);
      setCancelReason('');
      setError(''); // Limpiar errores previos
    } catch (err) {
      const errorMessage = typeof err === 'object' ? JSON.stringify(err) : err;
      setError(`Error al cancelar: ${errorMessage}`);
      // No cerrar el modal en caso de error
    } finally {
      setLoading(false);
    }
  };

  const handleModifyClick = (id) => {
    // Navegar al formulario de reservación con el ID para editar
    navigate('/reserve', { state: { reservationId: id, editMode: true } });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'PENDIENTE': { label: 'Pendiente', color: 'warning' },
      'CONFIRMADA': { label: 'Confirmada', color: 'success' },
      'COMPLETADA': { label: 'Completada', color: 'info' },
      'CANCELADA': { label: 'Cancelada', color: 'danger' },
      'NO_PRESENTADO': { label: 'No Presentado', color: 'dark' }
    };

    const info = statusMap[status] || { label: status, color: 'secondary' };
    return (
      <span className={`badge badge-${info.color}`}>
        {info.label}
      </span>
    );
  };

  if (!user) {
    return (
      <div className="my-reservations-container container-fluid">
        <div className="container">
          <div className="alert alert-danger">
            Debes iniciar sesión para ver tus reservaciones
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-reservations-container container-fluid">
      <div className="container">
        <div className="reservations-card">
        <div className="card-header">
          <h1>Mis Reservaciones</h1>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/reserve')}
          >
            + Nueva Reservación
          </button>
        </div>

        {error && (
          <div className="alert alert-danger">
            <i className="icon">⚠</i> {error}
          </div>
        )}

        {/* Filtros */}
        <div className="filters">
          <label htmlFor="status-filter">Filtrar por estado:</label>
          <select
            id="status-filter"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="filter-select"
          >
            <option value="">Todas</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="CONFIRMADA">Confirmada</option>
            <option value="COMPLETADA">Completada</option>
            <option value="CANCELADA">Cancelada</option>
            <option value="NO_PRESENTADO">No Presentado</option>
          </select>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando reservaciones...</p>
          </div>
        ) : reservaciones.length > 0 ? (
          <div className="reservations-list">
            {reservaciones.map((reservacion) => (
              <div key={reservacion.id} className="reservation-card-compact">
                {/* Fila 1: Metadata (ID | Fecha | Estado) */}
                <div className="reservation-row-header">
                  <div className="res-meta-id">
                    <strong>#{reservacion.id_reservacion}</strong>
                  </div>
                  <div className="res-meta-date">
                    {formatDate(reservacion.fecha_reservacion)} • {formatTime(reservacion.hora_reservacion)}
                  </div>
                  <div className="res-meta-status">
                    {getStatusBadge(reservacion.estado)}
                  </div>
                </div>

                <div className="reservation-divider"></div>

                {/* Fila 2: Contenido principal (3 columnas) */}
                <div className="reservation-row-content">
                  {/* Columna 1: Personas y Mesa */}
                  <div className="res-col-personas">
                    <div className="res-detail-compact">
                      <span className="res-label">👥</span>
                      <span className="res-value">{reservacion.cantidad_personas} {reservacion.cantidad_personas === 1 ? 'persona' : 'personas'}</span>
                    </div>
                    {reservacion.numero_mesa && (
                      <div className="res-detail-compact">
                        <span className="res-label">🪑</span>
                        <span className="res-value">Mesa {reservacion.numero_mesa}</span>
                      </div>
                    )}
                  </div>

                  {/* Columna 2: Cliente y Contacto */}
                  <div className="res-col-cliente">
                    <div className="res-detail-compact">
                      <span className="res-label">👤</span>
                      <span className="res-value">{reservacion.nombre_cliente}</span>
                    </div>
                    <div className="res-detail-compact res-contact">
                      <span className="res-label">📞</span>
                      <span className="res-value-small">{reservacion.telefono_cliente}</span>
                    </div>
                  </div>

                  {/* Columna 3: Notas y Acciones */}
                  <div className="res-col-actions">
                    {reservacion.notas && (
                      <div className="res-notes-compact">
                        <span className="res-label">💬</span>
                        <span className="res-value-small">{reservacion.notas.substring(0, 30)}...</span>
                      </div>
                    )}
                    {reservacion.es_proxima && (
                      <div className="res-upcoming-badge">
                        📅 Próxima
                      </div>
                    )}
                    <div className="res-actions-compact">
                      {reservacion.estado === 'PENDIENTE' && (
                        <>
                          <button
                            className="btn-compact btn-edit"
                            onClick={() => handleModifyClick(reservacion.id)}
                            title="Editar"
                          >
                            ✏️
                          </button>
                          <button
                            className="btn-compact btn-cancel"
                            onClick={() => handleCancelClick(reservacion.id)}
                            title="Cancelar"
                          >
                            ✕
                          </button>
                        </>
                      )}
                      {reservacion.estado === 'CONFIRMADA' && (
                        <button
                          className="btn-compact btn-cancel"
                          onClick={() => handleCancelClick(reservacion.id)}
                          title="Cancelar"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No hay reservaciones</h3>
            <p>Aún no has hecho ninguna reservación</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/reserve')}
            >
              Hacer una reservación
            </button>
          </div>
        )}
      </div>

      {/* Modal de Cancelación */}
      {showCancelModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Cancelar Reservación</h3>
            <p>¿Estás seguro de que deseas cancelar esta reservación?</p>
            
            <textarea
              placeholder="Razón de la cancelación (opcional)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows="3"
            />

            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowCancelModal(false)}
              >
                Mantener
              </button>
              <button
                className="btn btn-danger"
                onClick={handleCancelConfirm}
              >
                Cancelar Reservación
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default MyReservations;
