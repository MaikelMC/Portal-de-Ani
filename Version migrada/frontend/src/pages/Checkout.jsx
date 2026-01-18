import React, { useState, useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { orderService } from '../services/orderService';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, getTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const { showNotification } = useNotification();

  // Estados del formulario
  const [formData, setFormData] = useState({
    nombre_cliente: user?.first_name && user?.last_name 
      ? `${user.first_name} ${user.last_name}` 
      : '',
    email_cliente: user?.email || '',
    telefono_entrega: '',
    direccion: '',
    barrio: '',
    ciudad: 'Santiago',
    codigo_postal: '',
    referencia: '',
    metodo_pago: 'EFECTIVO',
    notas: ''
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // Memoizar totales para evitar recálculos innecesarios
  const totals = useMemo(() => {
    const subtotal = getTotal();
    const impuesto = subtotal * 0.10;
    const costoEnvio = 3.50;
    return {
      subtotal,
      impuesto,
      costoEnvio,
      total: subtotal + impuesto + costoEnvio
    };
  }, [getTotal]);

  // Redireccionar si no hay carrito
  if (!user) {
    return (
      <div className="checkout-container container-fluid">
        <div className="container">
          <div className="checkout-empty">
            <div className="empty-icon">🔐</div>
            <h2>Debes iniciar sesión</h2>
            <p>Para continuar con tu compra, necesitas estar autenticado</p>
            <button onClick={() => navigate('/login')} className="btn btn-primary">
              Ir a Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="checkout-container container-fluid">
        <div className="container">
          <div className="checkout-empty">
            <div className="empty-icon">🛒</div>
            <h2>Tu carrito está vacío</h2>
            <p>Agrega productos desde el menú para continuar</p>
            <button onClick={() => navigate('/menu')} className="btn btn-primary">
              Ir al Menú
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Manejar cambios en el formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpiar error del campo cuando el usuario empieza a editar
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Validar datos del formulario
  const validarFormulario = () => {
    const nuevoErrors = {};

    if (!formData.nombre_cliente.trim()) {
      nuevoErrors.nombre_cliente = 'Nombre requerido';
    }
    if (!formData.email_cliente.trim()) {
      nuevoErrors.email_cliente = 'Email requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email_cliente)) {
      nuevoErrors.email_cliente = 'Email inválido';
    }
    if (!formData.telefono_entrega.trim()) {
      nuevoErrors.telefono_entrega = 'Teléfono requerido';
    } else if (!/^\d{8}$/.test(formData.telefono_entrega.trim())) {
      nuevoErrors.telefono_entrega = 'Teléfono inválido (8 dígitos)';
    }
    if (!formData.direccion.trim()) {
      nuevoErrors.direccion = 'Dirección requerida';
    } else if (formData.direccion.length < 5) {
      nuevoErrors.direccion = 'Dirección mínimo 5 caracteres';
    }
    if (!formData.barrio.trim()) {
      nuevoErrors.barrio = 'Barrio requerido';
    }

    return nuevoErrors;
  };

  // Enviar orden
  const handleSubmitOrden = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    
    const nuevoErrors = validarFormulario();
    if (Object.keys(nuevoErrors).length > 0) {
      setErrors(nuevoErrors);
      showNotification(`❌ Por favor revisa los campos`, 'error', 3000);
      return;
    }

    setLoading(true);
    showNotification('Procesando tu orden...', 'info', 5000);

    try {
      const datosOrden = {
        nombre_cliente: formData.nombre_cliente,
        email_cliente: formData.email_cliente,
        telefono_entrega: formData.telefono_entrega,
        direccion: formData.direccion,
        barrio: formData.barrio,
        ciudad: formData.ciudad,
        codigo_postal: formData.codigo_postal,
        referencia: formData.referencia,
        metodo_pago: formData.metodo_pago,
        notas: formData.notas,
        items_data: cartItems.map(item => ({
          producto_id: item.id,
          nombre_producto: item.nombre,
          cantidad: item.cantidad,
          precio_unitario: parseFloat(item.precio),
          notas: ''
        }))
      };

      const orden = await orderService.crearOrden(datosOrden);
      
      clearCart();
      showNotification('✓ ¡Orden confirmada exitosamente!', 'success', 4000);

      setTimeout(() => {
        navigate(`/order-confirmation/${encodeURIComponent(orden.id_pedido)}`, {
          state: { orden }
        });
      }, 1000);
      
    } catch (err) {
      let mensajeError = 'Error al crear la orden. Intenta nuevamente.';
      
      if (typeof err === 'string') {
        mensajeError = err;
      } else if (err.response?.data?.error) {
        mensajeError = err.response.data.error;
      } else if (err.response?.data?.detail) {
        mensajeError = err.response.data.detail;
      } else if (err.response?.data?.errors) {
        const errores = Object.values(err.response.data.errors).flat();
        mensajeError = errores.join(', ') || mensajeError;
      } else if (err.response?.data) {
        const errores = Object.values(err.response.data).flat();
        mensajeError = errores.join(', ') || mensajeError;
      } else if (err.message) {
        mensajeError = err.message;
      }
      
      setErrors({ form: mensajeError });
      showNotification(`❌ ${mensajeError}`, 'error', 6000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container container-fluid">
      <div className="container">
        <div className="checkout-header">
          <h1>Finalizar Compra</h1>
          <p className="checkout-subtitle">Completa tu información para recibir tu orden</p>
        </div>

        <div className="checkout-wrapper">
          {/* Resumen del carrito - Desktop sticky, Mobile inline */}
          <div className="checkout-summary-section">
            <div className="cart-summary">
              <h2 className="summary-title">📦 Resumen de tu orden</h2>
              
              <div className="items-summary">
                {cartItems.map(item => (
                  <div key={item.id} className="summary-item">
                    <div className="item-details">
                      <span className="item-name">{item.nombre}</span>
                      <span className="item-quantity">x{item.cantidad}</span>
                    </div>
                    <span className="item-subtotal">${(parseFloat(item.precio) * item.cantidad).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="summary-pricing">
                <div className="pricing-row">
                  <span>Subtotal:</span>
                  <span>${totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="pricing-row">
                  <span>Impuesto (10%):</span>
                  <span>${totals.impuesto.toFixed(2)}</span>
                </div>
                <div className="pricing-row">
                  <span>Envío:</span>
                  <span>${totals.costoEnvio.toFixed(2)}</span>
                </div>
                <div className="pricing-divider"></div>
                <div className="pricing-total">
                  <span>Total:</span>
                  <span className="total-amount">${totals.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Formulario de pedido */}
          <div className="checkout-form-section">
            {errors.form && (
              <div className="alert alert-error">
                <span className="alert-icon">⚠️</span>
                <p>{errors.form}</p>
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success">
                <span className="alert-icon">✓</span>
                <p>{successMessage}</p>
              </div>
            )}

            <form onSubmit={handleSubmitOrden} className="checkout-form">
              {/* SECCIÓN 1: Información de Contacto */}
              <div className="form-section">
                <h3 className="section-title">👤 Información de Contacto</h3>
                <p className="section-subtitle">Cómo nos pondremos en contacto contigo</p>

                <div className="form-row">
                  <div className={`form-group ${errors.nombre_cliente ? 'form-group-error' : ''}`}>
                    <label htmlFor="nombre_cliente">Nombre Completo *</label>
                    <input
                      type="text"
                      id="nombre_cliente"
                      name="nombre_cliente"
                      value={formData.nombre_cliente}
                      onChange={handleChange}
                      placeholder="Ej: Juan García Pérez"
                      required
                      className={errors.nombre_cliente ? 'input-error' : ''}
                    />
                    {errors.nombre_cliente && <span className="error-text">{errors.nombre_cliente}</span>}
                  </div>

                  <div className={`form-group ${errors.email_cliente ? 'form-group-error' : ''}`}>
                    <label htmlFor="email_cliente">Email *</label>
                    <input
                      type="email"
                      id="email_cliente"
                      name="email_cliente"
                      value={formData.email_cliente}
                      onChange={handleChange}
                      placeholder="tu@email.com"
                      required
                      className={errors.email_cliente ? 'input-error' : ''}
                    />
                    {errors.email_cliente && <span className="error-text">{errors.email_cliente}</span>}
                  </div>
                </div>

                <div className={`form-group ${errors.telefono_entrega ? 'form-group-error' : ''}`}>
                  <label htmlFor="telefono_entrega">Teléfono de Entrega *</label>
                  <input
                    type="tel"
                    id="telefono_entrega"
                    name="telefono_entrega"
                    value={formData.telefono_entrega}
                    onChange={handleChange}
                    placeholder="12345678"
                    required
                    className={errors.telefono_entrega ? 'input-error' : ''}
                  />
                  {errors.telefono_entrega && <span className="error-text">{errors.telefono_entrega}</span>}
                  <small>Debe tener 8 dígitos</small>
                </div>
              </div>

              {/* SECCIÓN 2: Dirección de Entrega */}
              <div className="form-section">
                <h3 className="section-title">📍 Dirección de Entrega</h3>
                <p className="section-subtitle">¿Dónde enviamos tu orden?</p>

                <div className={`form-group ${errors.direccion ? 'form-group-error' : ''}`}>
                  <label htmlFor="direccion">Calle y Número *</label>
                  <input
                    type="text"
                    id="direccion"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleChange}
                    placeholder="Ej: Calle Principal 123"
                    required
                    className={errors.direccion ? 'input-error' : ''}
                  />
                  {errors.direccion && <span className="error-text">{errors.direccion}</span>}
                </div>

                <div className="form-row">
                  <div className={`form-group ${errors.barrio ? 'form-group-error' : ''}`}>
                    <label htmlFor="barrio">Barrio *</label>
                    <input
                      type="text"
                      id="barrio"
                      name="barrio"
                      value={formData.barrio}
                      onChange={handleChange}
                      placeholder="Ej: Centro"
                      required
                      className={errors.barrio ? 'input-error' : ''}
                    />
                    {errors.barrio && <span className="error-text">{errors.barrio}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="ciudad">Ciudad</label>
                    <input
                      type="text"
                      id="ciudad"
                      name="ciudad"
                      value={formData.ciudad}
                      onChange={handleChange}
                      placeholder="Santiago"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="codigo_postal">Código Postal</label>
                  <input
                    type="text"
                    id="codigo_postal"
                    name="codigo_postal"
                    value={formData.codigo_postal}
                    onChange={handleChange}
                    placeholder="Opcional"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="referencia">Punto de Referencia</label>
                  <textarea
                    id="referencia"
                    name="referencia"
                    value={formData.referencia}
                    onChange={handleChange}
                    placeholder="Ej: Frente a la iglesia, junto a la tienda de..."
                    rows="2"
                  ></textarea>
                  <small>Ayuda al repartidor a encontrar tu ubicación</small>
                </div>
              </div>

              {/* SECCIÓN 3: Método de Pago */}
              <div className="form-section">
                <h3 className="section-title">💳 Método de Pago</h3>
                <p className="section-subtitle">¿Cómo prefieres pagar?</p>

                <div className="payment-grid">
                  {[
                    { value: 'EFECTIVO', label: '💵 Efectivo', desc: 'Paga al recibir' },
                    { value: 'TARJETA', label: '💳 Tarjeta', desc: 'Crédito/Débito' },
                    { value: 'TRANSFERENCIA', label: '🏦 Transferencia', desc: 'Bancaria' },
                    { value: 'BILLETERA', label: '📱 Billetera', desc: 'Digital' }
                  ].map(metodo => (
                    <label key={metodo.value} className={`payment-card ${formData.metodo_pago === metodo.value ? 'active' : ''}`}>
                      <input
                        type="radio"
                        name="metodo_pago"
                        value={metodo.value}
                        checked={formData.metodo_pago === metodo.value}
                        onChange={handleChange}
                      />
                      <div className="payment-content">
                        <span className="payment-main">{metodo.label}</span>
                        <span className="payment-desc">{metodo.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* SECCIÓN 4: Notas Especiales */}
              <div className="form-section">
                <h3 className="section-title">📝 Notas Especiales</h3>
                <p className="section-subtitle">¿Algo que debamos saber?</p>

                <div className="form-group">
                  <textarea
                    id="notas"
                    name="notas"
                    value={formData.notas}
                    onChange={handleChange}
                    placeholder="Ej: Sin azúcar, sin cebolla, instrucciones especiales..."
                    rows="3"
                  ></textarea>
                </div>
              </div>

              {/* BOTONES DE ACCIÓN */}
              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  ← Volver al Menú
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-large"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-mini"></span>
                      Procesando...
                    </>
                  ) : (
                    '✓ Confirmar Orden'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
