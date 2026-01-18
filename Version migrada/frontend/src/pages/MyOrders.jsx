import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import './MyOrders.css';

const MyOrders = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelingId, setCancelingId] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  const estadoColores = {
    'ENVIADO': '#FF9800',
    'RECIBIDO': '#4CAF50'
  };

  const estadoIcons = {
    'ENVIADO': '⏳',
    'RECIBIDO': '📬'
  };

  useEffect(() => {
    cargarOrdenes();
  }, []);

  const cargarOrdenes = async () => {
    setLoading(true);
    setError(null);
    try {
      const datos = await orderService.obtenerMisOrdenes();
      // Filtrar canceladas por seguridad (backend debe ocultarlas con visible=False)
      const lista = Array.isArray(datos) ? datos : [];
      const filtradas = lista.filter(o => o.estado !== 'CANCELADO');
      setOrdenes(filtradas);
    } catch (err) {
      setError('Error al cargar tus órdenes');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCancelModal = (ordenId) => {
    setCancelError(null);
    setCancelingId(ordenId);
    setShowCancelModal(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancelingId) return;
    setCancelLoading(true);
    setCancelError(null);
    try {
      await orderService.cancelarOrden(cancelingId);
      setShowCancelModal(false);
      setCancelingId(null);
      await cargarOrdenes();
    } catch (err) {
      const msg = typeof err === 'string' ? err : (err?.error || err?.detail || JSON.stringify(err));
      setCancelError(msg || 'Error al cancelar la orden');
    } finally {
      setCancelLoading(false);
    }
  };

  const handleCancelClose = () => {
    setShowCancelModal(false);
    setCancelingId(null);
    setCancelError(null);
  };

  if (!user) {
    return (
      <div className="my-orders-container container-fluid">
        <div className="container">
          <div className="message-box">
          <h2>Debes iniciar sesión</h2>
          <button onClick={() => navigate('/login')} className="btn btn-primary">
            Ir a Login
          </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-orders-container container-fluid">
      <div className="container">
      <div className="orders-header">
        <h1>📋 Mis Órdenes</h1>
        <p>Historial y estado de tus pedidos</p>
      </div>

      {/* Filtro de estado */}
      {/* Filtrado deshabilitado según requerimiento (solo ENVIADO / RECIBIDO) */}

      {/* Loading */}
      {loading && <div className="loading">Cargando tus órdenes...</div>}

      {/* Error */}
      {error && <div className="error-message">{error}</div>}

      {/* Lista de órdenes */}
      {!loading && ordenes.length > 0 ? (
        <div className="orders-list">
          {ordenes.map(orden => (
            <div key={orden.id} className="order-card-compact">
              {/* Fila superior: ID + Fecha + Estado */}
              <div className="order-row-header">
                <div className="order-id-compact">
                  <span className="id-label">Orden #</span>
                  <span className="id-value">{orden.id_pedido}</span>
                </div>
                <div className="order-date-compact">
                  {new Date(orden.fecha_creacion).toLocaleDateString('es-ES')}
                </div>
                <div
                  className={`status-badge-compact ${orden.estado ? orden.estado.toLowerCase() : ''}`}
                  style={{ backgroundColor: estadoColores[orden.estado] }}
                >
                  <span className="status-icon">{estadoIcons[orden.estado]}</span>
                  <span className="status-text">{orden.estado === 'RECIBIDO' ? 'Recibido' : 'Enviado'}</span>
                </div>
              </div>

              {/* Divider */}
              <div className="order-divider"></div>

              {/* Contenido: Dirección + Productos + Total (3 columnas) */}
              <div className="order-row-content">
                {/* Columna 1: Dirección */}
                <div className="order-info-compact">
                  <h4>📍 Dirección</h4>
                  <p className="info-label">Entrega en:</p>
                  <p className="info-value">{orden.direccion}, {orden.barrio}</p>
                  <p className="info-label">Teléfono:</p>
                  <p className="info-value">{orden.telefono_entrega}</p>
                </div>

                {/* Columna 2: Productos */}
                <div className="order-info-compact">
                  <h4>📦 Productos ({orden.cantidad_items})</h4>
                  {orden.items && orden.items.length > 0 ? (
                    <ul className="items-compact">
                      {orden.items.slice(0, 2).map((item, idx) => (
                        <li key={idx}>{item.nombre_producto} x{item.cantidad}</li>
                      ))}
                      {orden.items.length > 2 && (
                        <li className="more-items">+{orden.items.length - 2} más...</li>
                      )}
                    </ul>
                  ) : (
                    <p className="info-value">Sin items</p>
                  )}
                </div>

                {/* Columna 3: Total + Acciones */}
                <div className="order-info-compact right-aligned">
                  <h4>💰 Total</h4>
                  <p className="total-price-compact">${parseFloat(orden.total).toFixed(2)}</p>
                  <div className="order-actions-compact">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        try {
                          navigate(`/order-confirmation/${encodeURIComponent(orden.id_pedido)}`, {
                            state: { orden }
                          });
                        } catch (err) {
                          console.error('Error:', err);
                          navigate(`/order-confirmation/${encodeURIComponent(orden.id_pedido)}`);
                        }
                      }}
                      className="btn-compact btn-view"
                      title="Ver detalles completos"
                    >
                      👁️ Ver
                    </button>
                    {orden.estado !== 'RECIBIDO' && (
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); handleOpenCancelModal(orden.id); }}
                        className="btn-compact btn-cancel"
                        title="Cancelar esta orden"
                      >
                        ✕ Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : !loading ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h2>No hay órdenes</h2>
          <p>Aún no has realizado ningún pedido</p>
          <button onClick={() => navigate('/menu')} className="btn btn-primary">
            Hacer un Pedido
          </button>
        </div>
      ) : null}
      {/* Cancel confirmation modal */}
      {showCancelModal && (
        <div className="modal-backdrop">
          <div className="cancel-modal">
            <h3>Confirmar cancelación</h3>
            <p>¿Estás seguro de que quieres cancelar esta orden?</p>
            {cancelError && <div className="modal-error">{cancelError}</div>}
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={handleCancelClose} disabled={cancelLoading}>
                Cerrar
              </button>
              <button type="button" className="btn btn-danger" onClick={handleCancelConfirm} disabled={cancelLoading}>
                {cancelLoading ? 'Cancelando...' : 'Confirmar cancelación'}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default MyOrders;
