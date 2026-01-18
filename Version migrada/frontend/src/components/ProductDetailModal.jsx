import React from 'react';
import '../styles/ProductDetailModal.css';

const ProductDetailModal = ({ product, isOpen, onClose, onAddToCart }) => {
  if (!isOpen || !product) return null;

  const imagenPrincipal = product.imagenes && product.imagenes.length > 0 
    ? product.imagenes[0].imagen 
    : null;

  // Convertir precios a números si vienen como strings
  const precioFinal = parseFloat(product.precio_final) || 0;
  const precioOferta = parseFloat(product.precio_oferta) || 0;

  const discountPercent = product.tiene_oferta && precioFinal > 0
    ? Math.round(((precioFinal - precioOferta) / precioFinal) * 100)
    : 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Botón cerrar */}
        <button className="modal-close-btn" onClick={onClose}>✕</button>

        {/* Contenedor principal */}
        <div className="modal-body">
          {/* Imagen */}
          <div className="modal-image-section">
            {imagenPrincipal ? (
              <img 
                src={imagenPrincipal} 
                alt={product.nombre}
                className="modal-image"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/400?text=Producto';
                }}
              />
            ) : (
              <div className="modal-image-placeholder">Sin imagen disponible</div>
            )}
            
            {/* Galería de imágenes */}
            {product.imagenes && product.imagenes.length > 1 && (
              <div className="image-gallery">
                {product.imagenes.map((img, idx) => (
                  <img 
                    key={idx}
                    src={img.imagen}
                    alt={`${product.nombre} ${idx}`}
                    className="gallery-thumb"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Información */}
          <div className="modal-info-section">
            {/* Nombre */}
            <h2 className="modal-title">{product.nombre}</h2>

            {/* Categoría */}
            <p className="modal-category">{product.categoria_nombre}</p>

            {/* Descripción */}
            {product.descripcion && (
              <p className="modal-description">{product.descripcion}</p>
            )}

            {/* Precio */}
            <div className="modal-price-section">
              {product.tiene_oferta ? (
                <>
                  <span className="modal-original-price">
                    ${precioFinal.toFixed(2)}
                  </span>
                  <span className="modal-sale-price">
                    ${precioOferta.toFixed(2)}
                  </span>
                  <span className="modal-discount-badge">
                    Ahorra ${(precioFinal - precioOferta).toFixed(2)} (-{discountPercent}%)
                  </span>
                </>
              ) : (
                <span className="modal-price">${precioFinal.toFixed(2)}</span>
              )}
            </div>

            {/* Información nutricional */}
            {(product.calorias || product.proteinas || product.grasas || product.carbohidratos) && (
              <div className="modal-nutrition">
                <h4>📊 Información Nutricional (por porción)</h4>
                <div className="nutrition-grid">
                  {product.calorias && (
                    <div className="nutrition-item">
                      <span className="nutrition-label">Calorías</span>
                      <span className="nutrition-value">{product.calorias} kcal</span>
                    </div>
                  )}
                  {product.proteinas && (
                    <div className="nutrition-item">
                      <span className="nutrition-label">Proteínas</span>
                      <span className="nutrition-value">{product.proteinas}g</span>
                    </div>
                  )}
                  {product.grasas && (
                    <div className="nutrition-item">
                      <span className="nutrition-label">Grasas</span>
                      <span className="nutrition-value">{product.grasas}g</span>
                    </div>
                  )}
                  {product.carbohidratos && (
                    <div className="nutrition-item">
                      <span className="nutrition-label">Carbohidratos</span>
                      <span className="nutrition-value">{product.carbohidratos}g</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Alérgenos */}
            {product.alergenos && product.alergenos.trim().length > 0 && (
              <div className="modal-allergens">
                <h4>⚠️ Alérgenos</h4>
                <p>{product.alergenos}</p>
              </div>
            )}

            {/* Ingredientes */}
            {product.ingredientes && product.ingredientes.trim().length > 0 && (
              <div className="modal-ingredients">
                <h4>🥘 Ingredientes</h4>
                <p>{product.ingredientes}</p>
              </div>
            )}

            {/* Stock */}
            <div className="modal-stock">
              {product.en_stock ? (
                <span className="in-stock-label">
                  ✓ Disponible
                </span>
              ) : (
                <span className="out-of-stock-label">
                  ✗ Agotado
                </span>
              )}
            </div>

            {/* Botón agregar al carrito */}
            <div className="modal-actions">
              <button 
                className="add-to-cart-btn"
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                disabled={!product.en_stock}
              >
                🛒 Agregar al Carrito
              </button>
              <button 
                className="close-btn"
                onClick={onClose}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
