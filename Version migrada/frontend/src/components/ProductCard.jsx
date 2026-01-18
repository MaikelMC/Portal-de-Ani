import React from 'react';
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import '../styles/ProductCard.css';

const ProductCard = ({ product, onViewDetails }) => {
  const { addToCart } = useContext(CartContext);
  const { showNotification } = useNotification();
  const imagenPrincipal = product.imagenes && product.imagenes.length > 0 
    ? product.imagenes[0].imagen 
    : null;

  // Convertir precios a números si vienen como strings
  const precioFinal = parseFloat(product.precio_final) || 0;
  const precioOferta = parseFloat(product.precio_oferta) || 0;

  const displayPrice = product.tiene_oferta 
    ? precioOferta
    : precioFinal;

  const discountPercent = product.tiene_oferta && precioFinal > 0
    ? Math.round(((precioFinal - precioOferta) / precioFinal) * 100)
    : 0;

  const handleAddToCart = () => {
    const cartItem = {
      id: product.id,
      nombre: product.nombre,
      precio: displayPrice,
      precio_final: precioFinal,
      precio_oferta: precioOferta,
      tiene_oferta: product.tiene_oferta,
      imagen: product.imagenes && product.imagenes.length > 0 ? product.imagenes[0].imagen : null,
      cantidad: 1
    };
    addToCart(cartItem);
    showNotification(`✓ "${product.nombre}" agregado al carrito`, 'success', 3000);
  };

  return (
    <div className="product-card">
      {/* Imagen del producto */}
      <div className="product-image-wrapper">
        {imagenPrincipal ? (
          <img 
            src={imagenPrincipal} 
            alt={product.nombre} 
            className="product-image"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/200?text=Producto';
            }}
          />
        ) : (
          <div className="product-image-placeholder">Sin imagen</div>
        )}
        
        {/* Badge de oferta */}
        {product.tiene_oferta && (
          <div className="product-badge discount-badge">
            -{discountPercent}%
          </div>
        )}

        {/* Badge de nuevo */}
        {product.es_nuevo && (
          <div className="product-badge new-badge">
            🆕 Nuevo
          </div>
        )}

        {/* Badge de stock bajo */}
        {!product.en_stock && (
          <div className="product-badge out-of-stock-badge">
            Agotado
          </div>
        )}
        {product.stock_bajo && product.en_stock && (
          <div className="product-badge low-stock-badge">
            ⚠️ Stock bajo
          </div>
        )}
      </div>

      {/* Información del producto */}
      <div className="product-info">
        <h3 className="product-name">{product.nombre}</h3>
        
        {/* Descripción corta */}
        {product.descripcion && (
          <p className="product-description">
            {product.descripcion.substring(0, 60)}...
          </p>
        )}

        {/* Categoría */}
        <p className="product-category">
          {product.categoria_nombre}
        </p>

        {/* Precio */}
        <div className="product-price">
          {product.tiene_oferta ? (
            <>
              <span className="original-price">${precioFinal.toFixed(2)}</span>
              <span className="sale-price">${precioOferta.toFixed(2)}</span>
            </>
          ) : (
            <span className="price">${precioFinal.toFixed(2)}</span>
          )}
        </div>

        {/* Stock info */}
        <div className="product-stock">
          {product.en_stock ? (
            <span className="in-stock">
              ✓ Disponible ({product.stock > 0 ? product.stock : '∞'})
            </span>
          ) : (
            <span className="out-of-stock">Agotado</span>
          )}
        </div>

        {/* Botón Ver Detalles */}
        <button 
          className="product-details-btn"
          onClick={() => onViewDetails(product)}
          disabled={!product.en_stock}
        >
          Ver Detalles
        </button>

        {/* Botón Agregar al Carrito */}
        <button 
          className="product-add-cart-btn"
          onClick={handleAddToCart}
          disabled={!product.en_stock}
          title={!product.en_stock ? "Producto agotado" : "Agregar al carrito"}
        >
          🛒 Agregar al Carrito
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
