import React, { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { productosService } from '../services/productosService';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import '../styles/Menu.css';

const Menu = () => {
  const { addToCart } = useContext(CartContext);

  // Estados
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Estados del modal
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Cargar productos
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await productosService.obtenerProductos({ activo: true });

        // Manejar respuesta de paginated o directa
        if (data.results) {
          setAllProducts(data.results);
        } else {
          setAllProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Error cargando productos:', err);
        setError('Error al cargar los productos. Intente nuevamente.');
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // Filtrar productos por búsqueda
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setProducts(allProducts);
    } else {
      const filtered = allProducts.filter(product =>
        product.nombre.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setProducts(filtered);
    }
  }, [searchQuery, allProducts]);

  // Manejar vista de detalles
  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  // Manejar agregar al carrito
  const handleAddToCart = (product) => {
    addToCart({
      id: product.id,
      nombre: product.nombre,
      precio: product.tiene_oferta ? product.precio_oferta : product.precio_final,
      cantidad: 1,
      imagen: product.imagenes?.[0]?.imagen || null
    });

    // Mostrar notificación
    alert(`✓ ${product.nombre} agregado al carrito`);
  };

  // Componente de carga
  if (loading && products.length === 0) {
    return (
      <div className="menu-page">
        <div className="loading-container">
          <div className="loading-spinner">
            <div></div>
            <div></div>
            <div></div>
          </div>
          <p>Cargando productos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="menu-page">
      {/* Header */}
      <div className="menu-header container-fluid">
        <div className="container">
          <h1>☕ Menú de Productos</h1>
          <p>Descubre nuestras deliciosas opciones</p>
          
          {/* Búsqueda */}
          <div className="search-bar-header">
            <input
              type="text"
              placeholder="🔍 Buscar producto por nombre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input-header"
            />
          </div>
        </div>
      </div>

      {/* Contenedor principal */}
      <div className="menu-container-full">
        {/* Información */}
        <div className="products-info">
          <p className="products-count">
            {products.length > 0 
              ? `Mostrando ${products.length} producto${products.length !== 1 ? 's' : ''}`
              : 'No se encontraron productos'
            }
          </p>
        </div>

        {/* Mensaje de error */}
        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        {/* Grid de productos */}
        {products.length > 0 ? (
          <div className="products-grid">
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        ) : (
          <div className="no-products">
            <p>No se encontraron productos</p>
            {searchQuery && (
              <button 
                className="reset-filters-btn"
                onClick={() => setSearchQuery('')}
              >
                Limpiar Búsqueda
              </button>
            )}
          </div>
        )}


      {/* Modal de detalles */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddToCart={handleAddToCart}
      />
      </div>
    </div>
  );
};

export default Menu;

