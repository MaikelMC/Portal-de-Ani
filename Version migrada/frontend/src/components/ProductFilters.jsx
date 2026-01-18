import React from 'react';
import '../styles/ProductFilters.css';

const ProductFilters = ({ 
  categories, 
  selectedCategory, 
  onCategoryChange,
  priceRange,
  onPriceChange,
  onlyOffers,
  onOnlyOffersChange,
  onlyNew,
  onOnlyNewChange,
  searchQuery,
  onSearchChange
}) => {
  return (
    <div className="product-filters">
      {/* Búsqueda */}
      <div className="filter-section">
        <h4>🔍 Buscar</h4>
        <div className="search-box">
          <input
            type="text"
            placeholder="Buscar productos..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Categorías */}
      <div className="filter-section">
        <h4>☕ Categorías</h4>
        <div className="category-list">
          <label className="filter-option">
            <input
              type="radio"
              name="category"
              value=""
              checked={selectedCategory === ''}
              onChange={() => onCategoryChange('')}
            />
            <span>Todas las categorías</span>
          </label>
          {categories.map(cat => (
            <label key={cat.id} className="filter-option">
              <input
                type="radio"
                name="category"
                value={cat.id}
                checked={selectedCategory === cat.id.toString()}
                onChange={() => onCategoryChange(cat.id.toString())}
              />
              <span>{cat.nombre}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rango de Precio */}
      <div className="filter-section">
        <h4>💰 Rango de Precio</h4>
        <div className="price-inputs">
          <div>
            <label>Mínimo</label>
            <input
              type="number"
              min="0"
              value={priceRange.min}
              onChange={(e) => onPriceChange({
                ...priceRange,
                min: parseFloat(e.target.value) || 0
              })}
              className="price-input"
            />
          </div>
          <div>
            <label>Máximo</label>
            <input
              type="number"
              min="0"
              value={priceRange.max}
              onChange={(e) => onPriceChange({
                ...priceRange,
                max: parseFloat(e.target.value) || 9999
              })}
              className="price-input"
            />
          </div>
        </div>
        <div className="price-range-slider">
          <input
            type="range"
            min="0"
            max="100"
            value={priceRange.min}
            onChange={(e) => onPriceChange({
              ...priceRange,
              min: parseFloat(e.target.value)
            })}
            className="slider"
          />
          <input
            type="range"
            min="0"
            max="100"
            value={priceRange.max}
            onChange={(e) => onPriceChange({
              ...priceRange,
              max: parseFloat(e.target.value)
            })}
            className="slider"
          />
        </div>
      </div>

      {/* Ofertas */}
      <div className="filter-section">
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={onlyOffers}
            onChange={(e) => onOnlyOffersChange(e.target.checked)}
          />
          <span>🎁 Solo productos en oferta</span>
        </label>
      </div>

      {/* Nuevos */}
      <div className="filter-section">
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => onOnlyNewChange(e.target.checked)}
          />
          <span>🆕 Solo productos nuevos</span>
        </label>
      </div>

      {/* Info de filtros activos */}
      <div className="filters-info">
        <p className="info-text">
          Rango: ${priceRange.min.toFixed(2)} - ${priceRange.max.toFixed(2)}
        </p>
      </div>
    </div>
  );
};

export default ProductFilters;
