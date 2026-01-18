import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import '../styles/DependienteDashboard.css';
import { productosService } from '../services/productosService';
import { orderService } from '../services/orderService';
import reservacionService from '../services/reservacionService';
import { useNotification } from '../context/NotificationContext';

export default function DependienteDashboard() {
  const [tab, setTab] = useState('menu');

  return (
    <ProtectedRoute requiredRole="DEPENDIENTE">
      <div className="dependiente-dashboard">
        <aside className="dep-sidebar">
          <h3>Panel Dependiente</h3>
          <nav>
            <ul>
              <li className={tab === 'menu' ? 'active' : ''} onClick={() => setTab('menu')}>🍽️ Acceso Menú</li>
              <li className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>🛠️ Productos</li>
              <li className={tab === 'stock' ? 'active' : ''} onClick={() => setTab('stock')}>📦 Stock</li>
              <li className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>📬 Pedidos</li>
              <li className={tab === 'reservations' ? 'active' : ''} onClick={() => setTab('reservations')}>🗓 Reservas</li>
            </ul>
          </nav>
        </aside>

        <main className="dep-main">
          {tab === 'menu' && <MenuAccess />}
          {tab === 'products' && <ProductsTab />}
          {tab === 'stock' && <StockTab />}
          {tab === 'orders' && <OrdersTab />}
          {tab === 'reservations' && <ReservationsTab />}
        </main>
      </div>
    </ProtectedRoute>
  );
}

function MenuAccess() {
  return (
    <div className="dep-content">
      <h2>Acceso Rápido al Menú</h2>
      <p>Ir al catálogo público y tomar pedidos desde la interfaz de usuario.</p>
      <Link to="/menu" className="btn-primary">Abrir Menú</Link>
    </div>
  );
}

function ProductsTab() {
  const { showNotification } = useNotification();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [tempStock, setTempStock] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('all');

  const load = async (p = page, s = pageSize, q = search) => {
    setLoading(true);
    try {
      const params = { search: q, page: p, page_size: s };
      if (selectedCategory) params.categoria = selectedCategory;
      const data = await productosService.obtenerProductos(params);
      const items = data.results || data;
      setProductos(items);
      const count = data.count ?? data.total ?? data.total_count ?? (Array.isArray(items) ? items.length : 0);
      setTotalCount(count);
      setTotalPages(Math.max(1, Math.ceil(count / s)));
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    (async () => {
      try {
        const cats = await productosService.obtenerCategorias();
        // Normalize response: accept either an array or a paginated object { results: [...] }
        const normalized = Array.isArray(cats) ? cats : (cats?.results || []);
        setCategories(normalized);
      } catch (err) { console.error('Error cargando categorías', err); }
    })();
  }, []);

  useEffect(() => { load(page, pageSize, search); }, [page, pageSize]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load(1, pageSize, search); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const handleDelete = async (id) => {
    if (!confirm('Eliminar producto?')) return;
    try { await productosService.eliminarProducto(id); await load(); } catch (e) { console.error(e); alert('Error al eliminar'); }
  };

  const openCreate = () => { setEditing(null); setShowForm(true); };
  const openEdit = (p) => { setEditing(p); setShowForm(true); };

  const handleAdjustStock = async (id, operacion, cantidad) => {
    try {
      const res = await productosService.actualizarStock(id, { operacion, cantidad });
      // update local state
      setProductos(prev => prev.map(item => item.id === id ? { ...item, stock: res.stock_actual ?? item.stock } : item));
      // clear temp for this product when establecer
      if (operacion === 'establecer') setTempStock(prev => { const c = { ...prev }; delete c[id]; return c; });
    } catch (e) { console.error(e); alert(e?.response?.data?.error || 'Error actualizando stock'); }
  };

  return (
    <div className="dep-content">
      <div className="dep-header">
        <h2>🛠️ Gestión de Productos</h2>
        <div>
          <input className="dep-search" placeholder="Buscar producto..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={selectedCategory} onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}>
            <option value="">Todas las categorías</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <select value={estadoFilter} onChange={(e) => setEstadoFilter(e.target.value)}>
            <option value="all">Todos</option>
            <option value="disponible">Disponibles</option>
            <option value="no_disponible">No disponibles</option>
          </select>
          <button className="btn-secondary" onClick={openCreate}>+ Nuevo Producto</button>
        </div>
      </div>

      {loading ? <div>⏳ Cargando...</div> : (
        <table className="dep-table">
          <thead><tr><th>ID</th><th>Nombre</th><th>Precio</th><th>Acciones</th></tr></thead>
          <tbody>
            {productos
              .filter(p => {
                if (estadoFilter === 'disponible') return p.disponible === true;
                if (estadoFilter === 'no_disponible') return p.disponible === false;
                return true;
              })
              .map(p => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>{p.nombre}</td>
                <td>${p.precio}</td>
                <td>
                  <button className="btn-link" onClick={() => openEdit(p)}>Editar</button>
                  <button className="btn-link danger" onClick={() => handleDelete(p.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="dep-pagination">
        <div className="dep-page-controls">
          <button className="btn small" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Anterior</button>
          <span> Página {page} de {totalPages} </span>
          <button className="btn small" disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Siguiente</button>
        </div>
        <div className="dep-page-size">
          <label>Mostrar:</label>
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
          <span> ({totalCount} resultados)</span>
        </div>
      </div>

      {showForm && (
            <ProductForm
              producto={editing}
              categories={categories}
              onClose={() => { setShowForm(false); load(); }}
            />
      )}
    </div>
  );
}

function ProductForm({ producto, onClose, categories = [] }) {
  const { showNotification } = useNotification();
  const [form, setForm] = useState(() => ({
    nombre: producto?.nombre || '',
    descripcion: producto?.descripcion || '',
    precio: producto?.precio || 0,
    categoria: producto?.categoria?.id || '',
    disponible: producto?.disponible ?? true,
  }));
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0] || null;
    setImage(file);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (producto) {
        const updated = await productosService.actualizarProducto(producto.id, form);
        if (image) {
          try { await productosService.subirImagen(producto.id, { imagen: image }); }
          catch (err) { console.error('Error subiendo imagen:', err); }
        }
        showNotification('Producto actualizado', 'success');
        // notify stock tab to reload
        window.dispatchEvent(new CustomEvent('productos:changed'));
      } else {
        const created = await productosService.crearProducto(form);
        if (image && created?.id) {
          try { await productosService.subirImagen(created.id, { imagen: image }); }
          catch (err) { console.error('Error subiendo imagen:', err); }
        }
        showNotification('Producto creado', 'success');
        // notify stock tab to reload so new product appears for stock assignment
        window.dispatchEvent(new CustomEvent('productos:changed'));
      }
      onClose();
    } catch (err) { console.error(err); alert('Error al guardar'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e)=>e.stopPropagation()}>
        <div className="modal-header">
          <h3>{producto ? 'Editar' : 'Nuevo'} Producto</h3>
          <button onClick={onClose} className="modal-close-btn">✕</button>
        </div>
        <form className="modal-body dep-form" onSubmit={handleSubmit}>
          <label>Nombre<input name="nombre" value={form.nombre} onChange={handleChange} required/></label>
          <label>Descripción<textarea name="descripcion" value={form.descripcion} onChange={handleChange}></textarea></label>
          <label>Precio<input type="number" name="precio" value={form.precio} onChange={handleChange} required/></label>
          <label>Categoria
            <select name="categoria" value={form.categoria} onChange={handleChange} required>
              <option value="">Seleccione categoría</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          <label>Disponible
            <select name="disponible" value={String(form.disponible)} onChange={(e)=> setForm({...form, disponible: e.target.value === 'true'})}>
              <option value="true">Sí</option>
              <option value="false">No</option>
            </select>
          </label>
          <label>Imagen (opcional)<input type="file" accept="image/*" onChange={handleFile} /></label>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StockTab() {
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showNotification } = useNotification();
  const [tempStock, setTempStock] = useState({});

  const loadAll = async () => {
    setLoading(true);
    try {
      // load all products (large page_size to include all)
      const data = await productosService.obtenerProductos({ page_size: 1000 });
      const items = data.results || data;
      setLowStock(items);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadAll(); }, []);

  useEffect(() => {
    const handler = () => loadAll();
    window.addEventListener('productos:changed', handler);
    return () => window.removeEventListener('productos:changed', handler);
  }, []);

  const handleAdjustStock = async (id, operacion, cantidad) => {
    try {
      const res = await productosService.actualizarStock(id, { operacion, cantidad });
      setLowStock(prev => prev.map(item => item.id === id ? { ...item, stock: res.stock_actual ?? item.stock } : item));
      if (operacion === 'establecer') setTempStock(prev => { const c = { ...prev }; delete c[id]; return c; });
      showNotification('Stock actualizado', 'success');
    } catch (err) { console.error(err); showNotification(err?.response?.data?.error || 'Error actualizando stock', 'error'); }
  };

  return (
    <div className="dep-content">
      <h2>📦 Productos con Stock Bajo</h2>
      {loading ? <div>⏳</div> : (
        <table className="dep-table">
          <thead><tr><th>ID</th><th>Nombre</th><th>Stock</th><th>Acciones</th></tr></thead>
          <tbody>
            {lowStock.map(p => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.stock}</td>
                <td className="stock-cell">
                  <div className="stock-controls">
                    <button className="btn small" onClick={() => handleAdjustStock(p.id, 'reducir', 1)}>-</button>
                    <button className="btn small" onClick={() => handleAdjustStock(p.id, 'aumentar', 1)}>+</button>
                    <input type="number" className="stock-input" value={tempStock[p.id] ?? ''} onChange={(e) => setTempStock(prev => ({ ...prev, [p.id]: e.target.value }))} placeholder="#" />
                    <button className="btn small" onClick={() => handleAdjustStock(p.id, 'establecer', Number(tempStock[p.id] ?? p.stock))}>Set</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function OrdersTab() {
  const { showNotification } = useNotification();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [filterEstado, setFilterEstado] = useState('');
  const [clienteQuery, setClienteQuery] = useState('');

  const load = async (estado = filterEstado) => {
    setLoading(true);
    try { const data = await orderService.listarOrdenes(estado || null); const items = data.results || data; setOrders(items); }
    catch(e){ console.error(e); }
    finally{ setLoading(false); }
  };

  useEffect(()=>{ load(); }, []);

  const changeStatus = async (id, estado) => {
    try { await orderService.actualizarEstadoOrden(id, estado); await load(); if (selected?.id===id) setSelected(null); }
    catch(e){ console.error(e); alert('Error al actualizar estado'); }
  };

  return (
    <div className="dep-content">
      <h2>📬 Pedidos</h2>
      <div className="dep-filters">
        <input placeholder="Buscar cliente..." value={clienteQuery} onChange={(e)=>setClienteQuery(e.target.value)} />
        <select value={filterEstado} onChange={(e)=> { setFilterEstado(e.target.value); load(e.target.value); }}>
          <option value="">Todos</option>
          <option value="ENVIADO">Enviado</option>
          <option value="RECIBIDO">Recibido</option>
        </select>
      </div>
      {loading ? <div>⏳</div> : (
        <table className="dep-table">
          <thead><tr><th>ID</th><th>Usuario</th><th>Estado</th><th>Total</th><th>Acciones</th></tr></thead>
          <tbody>
            {orders
              .filter(o => clienteQuery ? (o.usuario?.username || o.nombre_cliente || '').toLowerCase().includes(clienteQuery.toLowerCase()) : true)
              .map(o=> (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{o.usuario?.username}</td>
                <td><span className={`status-badge status-${o.estado}`}>{o.estado}</span></td>
                <td>${o.total}</td>
                <td>
                  <button className="btn-link" onClick={()=> setSelected(o)}>Detalles</button>
                  <select onChange={(e)=> { if (e.target.value) { if (confirm('Confirmar cambio de estado?')) changeStatus(o.id, e.target.value); } }} defaultValue="" className="dep-select">
                    <option value="">-- Cambiar estado --</option>
                    <option value="ENVIADO">Marcar Enviado</option>
                    <option value="RECIBIDO">Marcar Recibido</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selected && (
        <div className="modal-overlay" onClick={()=>setSelected(null)}>
          <div className="modal-card" onClick={e=>e.stopPropagation()}>
            <div className="modal-header">
              <h3>Pedido #{selected.id}</h3>
              <button onClick={()=>setSelected(null)} className="modal-close-btn">✕</button>
            </div>
            <div className="modal-body">
              <p><strong>Usuario:</strong> {selected.usuario?.username}</p>
              <p><strong>Estado:</strong> {selected.estado}</p>
              <p><strong>Total:</strong> ${selected.total}</p>
              <h4>Items</h4>
              <ul>
                {selected.items?.map(it=> <li key={it.id}>{it.nombre} x{it.cantidad}</li>)}
              </ul>
            </div>
            <div className="modal-actions"><button onClick={()=>setSelected(null)} className="btn-primary">Cerrar</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

function ReservationsTab(){
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [filterEstado, setFilterEstado] = useState('');
  const [fechaFilter, setFechaFilter] = useState('');
  const { showNotification } = useNotification();

  const load = async () =>{
    setLoading(true);
    try{
      const data = await reservacionService.listarReservaciones();
      const items = data.results || data;
      setReservas(items);
    }
    catch(e){ console.error(e); }
    finally{ setLoading(false); }
  };

  useEffect(()=>{ load(); }, []);

  const changeStatus = async (id, nuevoEstado) => {
    if (!confirm('Confirmar cambio de estado?')) return;
    try {
      await reservacionService.updateReservacion(id, { estado: nuevoEstado });
      showNotification('Estado de reservación actualizado', 'success');
      await load();
    } catch (err) {
      console.error(err);
      showNotification('Error actualizando reservación', 'error');
    }
  };

  return (
    <div className="dep-content">
      <h2>🗓 Reservas</h2>
      <div className="dep-filters">
        <input type="date" value={fechaFilter} onChange={(e)=>setFechaFilter(e.target.value)} />
        <select value={filterEstado} onChange={(e)=>setFilterEstado(e.target.value)}>
          <option value="">Todos</option>
          <option value="PENDIENTE">Pendiente</option>
          <option value="CONFIRMADA">Confirmada</option>
          <option value="COMPLETADA">Completada</option>
          <option value="CANCELADA">Cancelada</option>
          <option value="NO_PRESENTADO">No presentado</option>
        </select>
      </div>
      {loading? <div>⏳</div> : (
        <table className="dep-table">
          <thead><tr><th>ID</th><th>Cliente</th><th>Fecha</th><th>Personas</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {reservas.filter(r => {
              if (filterEstado && r.estado !== filterEstado) return false;
              if (fechaFilter) {
                const fechaStr = `${r.fecha_reservacion}`;
                return fechaStr === fechaFilter;
              }
              return true;
            }).map(r=> (
              <tr key={r.id}>
                <td>#{r.id}</td>
                <td>{r.usuario?.username || r.nombre_cliente}</td>
                <td>{r.fecha_reservacion} {r.hora_reservacion}</td>
                <td>{r.cantidad_personas}</td>
                <td><span className={`status-badge status-${r.estado}`}>{r.estado}</span></td>
                <td>
                  <button className="btn-link" onClick={()=> setSelected(r)}>Detalles</button>
                  <select onChange={(e)=> changeStatus(r.id, e.target.value)} defaultValue="" className="dep-select">
                    <option value="">-- Cambiar estado --</option>
                    <option value="CONFIRMADA">Confirmar</option>
                    <option value="COMPLETADA">Marcar Completada</option>
                    <option value="CANCELADA">Cancelar</option>
                    <option value="NO_PRESENTADO">No presentado</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selected && (
        <div className="modal-overlay" onClick={()=>setSelected(null)}>
          <div className="modal-card" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h3>Reservación #{selected.id_reservacion || selected.id}</h3><button onClick={()=>setSelected(null)} className="modal-close-btn">✕</button></div>
            <div className="modal-body">
              <p><strong>Cliente:</strong> {selected.usuario?.username || selected.nombre_cliente}</p>
              <p><strong>Contacto:</strong> {selected.email_cliente} / {selected.telefono_cliente}</p>
              <p><strong>Fecha:</strong> {selected.fecha_reservacion} {selected.hora_reservacion}</p>
              <p><strong>Personas:</strong> {selected.cantidad_personas}</p>
              <p><strong>Mesa:</strong> {selected.numero_mesa || 'No asignada'}</p>
              <p><strong>Notas:</strong> {selected.notas}</p>
            </div>
            <div className="modal-actions"><button onClick={()=>setSelected(null)} className="btn-primary">Cerrar</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
