import React, { useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import '../styles/CartDropdown.css';

const CartDropdown = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateQuantity, getTotal, getTotalItems, clearCart, setCartOpen } = useContext(CartContext);
  const dropdownRef = useRef(null);

  // Cerrar carrito cuando se hace click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        // Verificar si el click fue en el botón del carrito (en la navbar)
        const cartButton = document.querySelector('.navbar-cart-btn');
        if (cartButton && !cartButton.contains(event.target)) {
          setCartOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [setCartOpen]);

  return (
    <div className="cart-dropdown" ref={dropdownRef}>
      {/* Header */}
      <div className="cart-header">
        <h3>🛒 Carrito de Compras</h3>
        <span className="cart-count">{getTotalItems()}</span>
      </div>

      {/* Items */}
      <div className="cart-items">
        {cartItems.length > 0 ? (
          cartItems.map(item => {
            const precio = parseFloat(item.precio) || 0;
            return (
            <div key={item.id} className="cart-item">
              {/* Imagen */}
              {item.imagen && (
                <img 
                  src={item.imagen} 
                  alt={item.nombre}
                  className="cart-item-image"
                />
              )}

              {/* Info */}
              <div className="cart-item-info">
                <p className="cart-item-name">{item.nombre}</p>
                <p className="cart-item-price">
                  ${precio.toFixed(2)} x {item.cantidad}
                </p>
                {/* per-item subtotal removed per request */}
              </div>

              {/* Controles */}
              <div className="cart-item-controls">
                <button
                  onClick={() => updateQuantity(item.id, item.cantidad - 1)}
                  className="qty-btn"
                >
                  −
                </button>
                <span className="qty">{item.cantidad}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.cantidad + 1)}
                  className="qty-btn"
                >
                  +
                </button>
              </div>

              {/* Eliminar */}
              <button
                onClick={() => removeFromCart(item.id)}
                className="remove-btn"
              >
                ✕
              </button>
            </div>
            );
          })
        ) : (
          <div className="cart-empty">
            <p>El carrito está vacío</p>
          </div>
        )}
      </div>

      {/* Total */}
      {cartItems.length > 0 && (
        <>
          <div className="cart-total">
            <strong>Total:</strong>
            <strong>${getTotal().toFixed(2)}</strong>
          </div>

          {/* Acciones */}
          <div className="cart-actions">
            <button 
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
            >
              Continuar Compra
            </button>
            <button
              className="clear-cart-btn"
              onClick={clearCart}
            >
              Limpiar Carrito
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CartDropdown;
