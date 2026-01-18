import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import './OrderConfirmation.css';

const OrderConfirmation = () => {
  const { ordenId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [orden, setOrden] = useState(location.state?.orden || null);
  const [loading, setLoading] = useState(!orden);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Always fetch full order details to ensure fields like metodo_pago_display are present
    cargarOrden();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordenId]);

  const cargarOrden = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!ordenId) {
        setError('ID de orden no válido');
        setLoading(false);
        return;
      }

      const decodedId = decodeURIComponent(ordenId);
      const data = await orderService.obtenerOrden(decodedId);
      setOrden(data);
    } catch (err) {
      setError('No pudimos cargar la información de tu orden.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const copiarAlPortapapeles = () => {
    if (!orden || !orden.id_pedido) {
      console.error('No se puede copiar el ID del pedido');
      return;
    }
    navigator.clipboard.writeText(orden.id_pedido);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="confirmation-container container-fluid">
        <div className="container">
          <div className="loading">Cargando tu orden...</div>
        </div>
      </div>
    );
  }

  if (error || !orden) {
    return (
      <div className="confirmation-container container-fluid">
        <div className="container">
          <div className="error-section">
          <h2>❌ Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/menu')} className="btn btn-primary">
            Volver al Menú
          </button>
          </div>
        </div>
      </div>
    );
  }

  const estadoIcons = {
    'ENVIADO': '⏳',
    'RECIBIDO': '📬'
  };

  const estadoColores = {
    'ENVIADO': '#FF9800',
    'RECIBIDO': '#4CAF50'
  };

  return (
    <div className="confirmation-container container-fluid">
      <div className="container">
      {/* Header compacto */}
      <div className="success-header-compact">
        <h1>📋 Detalles de tu Orden</h1>
      </div>

      <div className="confirmation-content">
        {/* Tarjeta Principal */}
        <div className="confirmation-card">
          {/* Fila 1: ID + Estado (lado a lado) */}
          <div className="card-row">
            <div className="order-id-section-compact">
              <p className="order-id-label">Número de orden</p>
              <div className="order-id-box-compact">
                <span className="order-id-text">{orden.id_pedido}</span>
                <button
                  type="button"
                  onClick={copiarAlPortapapeles}
                  className="copy-btn premium"
                  title="Copiar"
                  aria-label="Copiar"
                >
                  <span className="copy-icon">{copied ? '✓' : '📋'}</span>
                </button>
              </div>
            </div>
            <div className="order-status-compact">
              <div
                className={`status-badge ${orden.estado ? orden.estado.toLowerCase() : ''}`}
                style={{ backgroundColor: estadoColores[orden.estado] }}
              >
                <span className="status-icon">{estadoIcons[orden.estado]}</span>
                <span className="status-text">{orden.estado === 'RECIBIDO' ? 'Recibido' : 'Enviado'}</span>
              </div>
            </div>
          </div>

          {/* Separador */}
          <div className="card-divider"></div>

          {/* Fila 2: Cliente + Método de Pago + Totales (3 columnas) */}
          <div className="card-row three-col">
            <div className="card-section">
              <h4>📌 Cliente</h4>
              <p className="info-value">{orden.nombre_cliente}</p>
              <p className="info-label">Email:</p>
              <p className="info-value">{orden.email_cliente}</p>
            </div>
            <div className="card-section">
              <h4>💳 Pago</h4>
              <p className="info-value">
                {orden.metodo_pago_display || (
                  orden.metodo_pago === 'EFECTIVO' ? 'Efectivo' :
                  orden.metodo_pago === 'TARJETA' ? 'Tarjeta' :
                  orden.metodo_pago === 'TRANSFERENCIA' ? 'Transferencia' :
                  orden.metodo_pago === 'BILLETERA' ? 'Billetera' :
                  (orden.metodo_pago || '—')
                )}
              </p>
            </div>
            <div className="card-section">
              <h4>💰 Total</h4>
              <p className="info-total">${parseFloat(orden.total).toFixed(2)}</p>
              {orden.descuento > 0 && (
                <p className="info-discount">Desc: -${parseFloat(orden.descuento).toFixed(2)}</p>
              )}
            </div>
          </div>

          {/* Separador */}
          <div className="card-divider"></div>

          {/* Fila 3: Entrega (compacta) */}
          <div className="card-row">
            <div className="card-section">
              <h4>📍 Entrega</h4>
              <p className="info-label">Dirección:</p>
              <p className="info-value">{orden.direccion}, {orden.barrio}</p>
              <p className="info-label">Teléfono:</p>
              <p className="info-value">{orden.telefono_entrega}</p>
              {orden.referencia && (
                <>
                  <p className="info-label">Referencia:</p>
                  <p className="info-value">{orden.referencia}</p>
                </>
              )}
              {orden.fecha_entrega_estimada && (
                <>
                  <p className="info-label">Entrega Est.:</p>
                  <p className="info-value">{new Date(orden.fecha_entrega_estimada).toLocaleDateString('es-ES')}</p>
                </>
              )}
            </div>
          </div>

          {/* Separador */}
          <div className="card-divider"></div>

          {/* Fila 4: Productos */}
          <div className="card-row">
            <div className="card-section full-width">
              <h4>📦 Productos ({orden.items ? orden.items.length : 0})</h4>
              <div className="items-list-compact">
                {orden.items && orden.items.length > 0 ? (
                  orden.items.map((item, index) => (
                    <div key={index} className="item-compact">
                      <span className="item-name">{item.nombre_producto}</span>
                      <span className="item-qty">x{item.cantidad}</span>
                      <span className="item-total">${(parseFloat(item.precio_unitario) * item.cantidad).toFixed(2)}</span>
                    </div>
                  ))
                ) : (
                  <p style={{color: '#999', margin: 0}}>No hay items</p>
                )}
              </div>
            </div>
          </div>

          {/* Notas (si existen) */}
          {orden.notas && (
            <>
              <div className="card-divider"></div>
              <div className="card-row">
                <div className="card-section full-width">
                  <h4>📝 Notas</h4>
                  <p className="info-value">{orden.notas}</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
