import React, { useEffect, useState } from 'react';
import api from '../services/api';
import ProtectedRoute from '../components/ProtectedRoute';
import '../styles/AdminDashboard.css';

export default function AdminDashboard() {
  const [tab, setTab] = useState('users');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <ProtectedRoute requiredRole="ADMIN">
      <div className="admin-dashboard">
        <aside className={`admin-sidebar ${mobileMenuOpen ? 'active' : ''}`}>
          <div className="sidebar-header">
            <h3>Panel Admin</h3>
            <button className="sidebar-close-btn" onClick={() => setMobileMenuOpen(false)} aria-label="Cerrar menú">✕</button>
          </div>
          <nav>
            <ul>
              <li className={tab === 'users' ? 'active' : ''} onClick={() => { setTab('users'); setMobileMenuOpen(false); }}>👥 Usuarios</li>
              <li className={tab === 'orders' ? 'active' : ''} onClick={() => { setTab('orders'); setMobileMenuOpen(false); }}>📦 Pedidos</li>
              <li className={tab === 'reservations' ? 'active' : ''} onClick={() => { setTab('reservations'); setMobileMenuOpen(false); }}>🍽️ Reservas</li>
              <li className={tab === 'logs' ? 'active' : ''} onClick={() => { setTab('logs'); setMobileMenuOpen(false); }}>📋 Trazas</li>
            </ul>
          </nav>
        </aside>

        <button className="admin-mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Abrir/Cerrar menú">☰ Menú</button>

        <main className="admin-main">
          {tab === 'users' && <UsersTab />}
          {tab === 'orders' && <OrdersTab />}
          {tab === 'reservations' && <ReservationsTab />}
          {tab === 'logs' && <LogsTab />}
        </main>
      </div>
    </ProtectedRoute>
  );
}

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/admin/users/');
      setUsers(res.data.results || res.data);
      setError(null);
    } catch (error) {
      console.error(error);
      setError('Error cargando usuarios');
    } finally {
      setLoading(false);
    }
  };

  const changeRole = async (userId, role) => {
    try {
      await api.post(`/users/admin/users/${userId}/role/`, { role });
      loadUsers();
    } catch (error) {
      console.error(error);
      alert('Error al cambiar rol');
    }
  };

  const toggleActive = async (userId, isActive) => {
    try {
      await api.post(`/users/admin/users/${userId}/active/`, { is_active: isActive });
      loadUsers();
    } catch (error) {
      console.error(error);
      alert('Error al actualizar estado');
    }
  };

  return (
    <div className="admin-tab-content">
      <div className="tab-header">
        <h2>👥 Gestión de Usuarios</h2>
        {loading && <span className="loading-badge">⏳ Cargando...</span>}
      </div>
      {error && <div className="error-alert">❌ {error}</div>}
      {loading && <div className="loading-spinner"></div>}
      {!loading && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Activo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td className="user-cell">{u.username}</td>
                  <td className="email-cell">{u.email}</td>
                  <td>{u.role}</td>
                  <td className="status-cell">{u.is_active ? '✓ Sí' : '✕ No'}</td>
                  <td>
                    <select 
                      value={u.role} 
                      onChange={(e) => changeRole(u.id, e.target.value)}
                      className="admin-form-select action-select"
                      aria-label={`Cambiar rol de ${u.username}`}
                    >
                      <option value="">Cambiar rol</option>
                      <option value="CLIENTE">👤 CLIENTE</option>
                      <option value="DEPENDIENTE">👨‍💼 DEPENDIENTE</option>
                      <option value="ADMIN">🔑 ADMIN</option>
                    </select>
                    <button 
                      onClick={() => toggleActive(u.id, !u.is_active)} 
                      className={`action-btn ${u.is_active ? 'btn-danger' : 'btn-success'}`}
                      aria-label={u.is_active ? `Desactivar ${u.username}` : `Activar ${u.username}`}
                    >
                      {u.is_active ? '✕ Desactivar' : '✓ Activar'}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" className="no-data">No hay usuarios registrados</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [validTransitions, setValidTransitions] = useState([]);

  // Mapa de transiciones válidas (debe coincidir con el backend)
  const transitionsMap = {
    'ENVIADO': ['RECIBIDO'],
    'RECIBIDO': [],
    'CANCELADO': [],
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/pedidos/ordenes/');
      setOrders(res.data.results || res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openOrder = async (orderId) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/pedidos/ordenes/${orderId}/`);
      setSelectedOrder(res.data);
      setSelectedStatus(res.data.estado || '');
      // Obtener transiciones válidas para este estado
      setValidTransitions(transitionsMap[res.data.estado] || []);
    } catch (error) {
      console.error(error);
      alert('Error al cargar detalle de la orden');
    } finally {
      setDetailLoading(false);
    }
  };

  const closeOrder = () => {
    setSelectedOrder(null);
    setSelectedStatus('');
    setValidTransitions([]);
  };

  const updateOrderStatus = async (orderId, nuevoEstado) => {
    if (!nuevoEstado) {
      alert('Por favor selecciona un estado válido');
      return;
    }
    try {
      await api.post(`/pedidos/ordenes/${orderId}/update_status/`, { estado: nuevoEstado });
      alert('Estado actualizado exitosamente');
      setSelectedStatus(nuevoEstado);
      setValidTransitions(transitionsMap[nuevoEstado] || []);
      loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, estado: nuevoEstado });
      }
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.error || 'Error al actualizar estado. Intenta de nuevo';
      alert(errorMsg);
    }
  };

  return (
    <div className="admin-tab-content">
      <div className="tab-header">
        <h2>📦 Gestión de Pedidos</h2>
        {loading && <span className="loading-badge">⏳ Cargando...</span>}
      </div>
      {loading && <div className="loading-spinner"></div>}
      {!loading && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? (
              orders.map(o => (
                <tr key={o.id} onClick={() => openOrder(o.id)} className="clickable-row">
                  <td>#{o.id}</td>
                  <td>{o.usuario?.username}</td>
                  <td><span className={`status-badge status-${o.estado}`}>{o.estado}</span></td>
                  <td>{new Date(o.fecha_creacion).toLocaleDateString()}</td>
                  <td className="amount">${o.total}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="no-data">No hay pedidos registrados</td></tr>
            )}
          </tbody>
        </table>
      )}

      {selectedOrder && (
        <div className="modal-overlay" onClick={closeOrder}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📦 Orden #{selectedOrder.id}</h3>
              <button onClick={closeOrder} className="modal-close-btn" aria-label="Cerrar modal">✕</button>
            </div>
            {detailLoading ? <div className="loading-spinner"></div> : (
              <div className="modal-body">
                <div className="order-info">
                  <p><strong>Usuario:</strong> {selectedOrder.usuario?.username}</p>
                  <p><strong>Estado:</strong> <span className={`status-badge status-${selectedOrder.estado}`}>{selectedOrder.estado}</span></p>
                  <p><strong>Total:</strong> <span className="amount">${selectedOrder.total}</span></p>
                </div>
                <h4>📋 Items del Pedido</h4>
                <ul className="order-items">
                  {selectedOrder.items?.map(it => (
                    <li key={it.id}>{it.nombre} x{it.cantidad} — ${it.precio}</li>
                  ))}
                </ul>
                <div className="form-group">
                  <label htmlFor="order-status-select">Cambiar estado:</label>
                  {validTransitions.length > 0 ? (
                    <select 
                      id="order-status-select" 
                      value={selectedStatus} 
                      onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                      className="admin-form-select"
                    >
                      <option value="">-- Selecciona un estado --</option>
                      {validTransitions.includes('RECIBIDO') && <option value="RECIBIDO">✓✓ Recibido</option>}
                      {validTransitions.includes('ENVIADO') && <option value="ENVIADO">🚚 Enviado</option>}
                    </select>
                  ) : (
                    <div className="no-transitions-message">
                      ⚠️ Este pedido no puede cambiar de estado
                    </div>
                  )}
                </div>
                <div className="modal-actions">
                  <button onClick={closeOrder} className="btn-primary">Cerrar</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ReservationsTab() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRes, setSelectedRes] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    loadRes();
  }, []);

  const loadRes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reservaciones/reservaciones/');
      setReservations(res.data.results || res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openReservation = async (id) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/reservaciones/reservaciones/${id}/`);
      setSelectedRes(res.data);
    } catch (error) {
      console.error(error);
      alert('Error cargando detalle de reservación');
    } finally {
      setDetailLoading(false);
    }
  };

  const closeReservation = () => setSelectedRes(null);

  const saveReservationChanges = async () => {
    if (!selectedRes) return;
    try {
      await api.post(`/reservaciones/reservaciones/${selectedRes.id}/update_status/`, {
        estado: selectedRes.estado,
        notas_internas: selectedRes.notas_internas,
        numero_mesa: selectedRes.numero_mesa,
      });
      alert('Cambios guardados exitosamente');
      loadRes();
      closeReservation();
    } catch (error) {
      console.error(error);
      alert('Error guardando cambios');
    }
  };

  return (
    <div className="admin-tab-content">
      <div className="tab-header">
        <h2>🍽️ Gestión de Reservas</h2>
        {loading && <span className="loading-badge">⏳ Cargando...</span>}
      </div>
      {loading && <div className="loading-spinner"></div>}
      {!loading && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length > 0 ? (
              reservations.map(r => (
                <tr key={r.id} onClick={() => openReservation(r.id)} className="clickable-row">
                  <td>#{r.id}</td>
                  <td>{r.usuario?.username || r.nombre_cliente}</td>
                  <td>{new Date(r.fecha_reservacion).toLocaleDateString()}</td>
                  <td>{r.hora_reservacion}</td>
                  <td><span className={`status-badge status-${r.estado?.toLowerCase()}`}>{r.estado}</span></td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="no-data">No hay reservas registradas</td></tr>
            )}
          </tbody>
        </table>
      )}
      {selectedRes && (
        <div className="modal-overlay" onClick={closeReservation}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🍽️ Reservación #{selectedRes.id_reservacion || selectedRes.id}</h3>
              <button onClick={closeReservation} className="modal-close-btn" aria-label="Cerrar modal">✕</button>
            </div>
            {detailLoading ? <div className="loading-spinner"></div> : (
              <div className="modal-body">
                <div className="reservation-info">
                  <p><strong>Cliente:</strong> {selectedRes.nombre_cliente}</p>
                  <p><strong>Email:</strong> {selectedRes.email_cliente}</p>
                  <p><strong>Teléfono:</strong> {selectedRes.telefono_cliente}</p>
                </div>

                <div className="form-group">
                  <label htmlFor="res-status-select">Estado:</label>
                  <select 
                    id="res-status-select" 
                    value={selectedRes.estado} 
                    onChange={(e) => setSelectedRes({ ...selectedRes, estado: e.target.value })}
                    className="admin-form-select"
                  >
                    <option value="PENDIENTE">📋 Pendiente</option>
                    <option value="CONFIRMADA">✓ Confirmada</option>
                    <option value="COMPLETADA">✓✓ Completada</option>
                    <option value="CANCELADA">✕ Cancelada</option>
                    <option value="NO_PRESENTADO">⚠️ No presentado</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="table-number-input">Número de Mesa:</label>
                  <input 
                    id="table-number-input" 
                    type="number" 
                    min="1" 
                    value={selectedRes.numero_mesa || ''} 
                    onChange={(e) => setSelectedRes({ ...selectedRes, numero_mesa: e.target.value })}
                    className="admin-form-input"
                    placeholder="Ej: 5"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="internal-notes-textarea">Notas internas:</label>
                  <textarea 
                    id="internal-notes-textarea" 
                    value={selectedRes.notas_internas || ''} 
                    onChange={(e) => setSelectedRes({ ...selectedRes, notas_internas: e.target.value })}
                    className="admin-form-textarea"
                    placeholder="Notas adicionales..."
                    rows="4"
                  />
                </div>

                <div className="modal-actions">
                  <button onClick={saveReservationChanges} className="btn-primary">💾 Guardar Cambios</button>
                  <button onClick={closeReservation} className="btn-secondary">Cancelar</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function LogsTab() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/admin/logs/');
      setLogs(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const closeLog = () => setSelectedLog(null);

  return (
    <div className="admin-tab-content">
      <div className="tab-header">
        <h2>📋 Registro de Trazas</h2>
        {loading && <span className="loading-badge">⏳ Cargando...</span>}
      </div>
      {loading && <div className="loading-spinner"></div>}
      {!loading && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Usuario</th>
              <th>Acción</th>
              <th>IP</th>
              <th>User Agent</th>
            </tr>
          </thead>
          <tbody>
            {logs.length > 0 ? (
              logs.map(l => (
                <tr key={l.id} onClick={() => setSelectedLog(l)} className="clickable-row">
                  <td>{new Date(l.timestamp).toLocaleString()}</td>
                  <td>{l.user?.username || 'Anónimo'}</td>
                  <td>{l.action}</td>
                  <td className="code-cell">{l.ip_address}</td>
                  <td className="code-cell" title={l.user_agent}>{l.user_agent?.substring(0, 50)}...</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="no-data">No hay registros disponibles</td></tr>
            )}
          </tbody>
        </table>
      )}

      {selectedLog && (
        <div className="modal-overlay" onClick={closeLog}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📋 Detalles de Traza #{selectedLog.id}</h3>
              <button onClick={closeLog} className="modal-close-btn" aria-label="Cerrar modal">✕</button>
            </div>
            <div className="modal-body">
              <div className="log-info">
                <p><strong>Fecha:</strong> {new Date(selectedLog.timestamp).toLocaleString()}</p>
                <p><strong>Usuario:</strong> {selectedLog.user?.username || 'Anónimo'}</p>
                <p><strong>Acción:</strong> {selectedLog.action}</p>
                <p><strong>Dirección IP:</strong> <span className="code-text">{selectedLog.ip_address}</span></p>
              </div>
              <div className="user-agent-section">
                <h4>🔍 User Agent Completo</h4>
                <div className="user-agent-box">
                  {selectedLog.user_agent}
                </div>
              </div>
              <div className="modal-actions">
                <button onClick={closeLog} className="btn-primary">Cerrar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// SettingsTab removed per request
