import api from './api';

export const productosService = {
  // CATEGORÍAS
  obtenerCategorias: async () => {
    const response = await api.get('/categorias/');
    return response.data;
  },

  obtenerCategoria: async (id) => {
    const response = await api.get(`/categorias/${id}/`);
    return response.data;
  },

  obtenerProductosPorCategoria: async (id) => {
    const response = await api.get(`/categorias/${id}/productos/`);
    return response.data;
  },

  crearCategoria: async (data) => {
    const response = await api.post('/categorias/', data);
    return response.data;
  },

  actualizarCategoria: async (id, data) => {
    const response = await api.put(`/categorias/${id}/`, data);
    return response.data;
  },

  eliminarCategoria: async (id) => {
    await api.delete(`/categorias/${id}/`);
  },

  // PRODUCTOS
  obtenerProductos: async (filtros = {}) => {
    const params = new URLSearchParams();
    
    if (filtros.categoria) params.append('categoria', filtros.categoria);
    if (filtros.destacado !== undefined) params.append('destacado', filtros.destacado);
    if (filtros.nuevo !== undefined) params.append('nuevo', filtros.nuevo);
    if (filtros.en_oferta) params.append('en_oferta', 'true');
    if (filtros.precio_min) params.append('precio_min', filtros.precio_min);
    if (filtros.precio_max) params.append('precio_max', filtros.precio_max);
    if (filtros.search) params.append('search', filtros.search);
    if (filtros.page) params.append('page', filtros.page);
    if (filtros.page_size) params.append('page_size', filtros.page_size);
    if (filtros.ordering) params.append('ordering', filtros.ordering);

    const url = params.toString() ? `/productos/?${params}` : '/productos/';
    const response = await api.get(url);
    return response.data;
  },

  obtenerProducto: async (id) => {
    const response = await api.get(`/productos/${id}/`);
    return response.data;
  },

  crearProducto: async (data) => {
    const response = await api.post('/productos/', data);
    return response.data;
  },

  actualizarProducto: async (id, data) => {
    const response = await api.put(`/productos/${id}/`, data);
    return response.data;
  },

  actualizarProductoParcial: async (id, data) => {
    const response = await api.patch(`/productos/${id}/`, data);
    return response.data;
  },

  eliminarProducto: async (id) => {
    await api.delete(`/productos/${id}/`);
  },

  // ACCIONES ESPECIALES
  obtenerProductosDestacados: async () => {
    const response = await api.get('/productos/destacados/');
    return response.data;
  },

  obtenerProductosNuevos: async () => {
    const response = await api.get('/productos/nuevos/');
    return response.data;
  },

  obtenerOferta: async () => {
    const response = await api.get('/productos/ofertas/');
    return response.data;
  },

  obtenerProductosStockBajo: async () => {
    const response = await api.get('/productos/stock_bajo/');
    return response.data;
  },

  buscarProductos: async (query) => {
    const response = await api.get(`/productos/buscar/?q=${query}`);
    return response.data;
  },

  actualizarStock: async (id, datos) => {
    const response = await api.post(`/productos/${id}/actualizar_stock/`, datos);
    return response.data;
  },

  // IMÁGENES
  obtenerImagenesProducto: async (productoId) => {
    const response = await api.get(`/imagenes/?producto=${productoId}`);
    return response.data;
  },

  subirImagen: async (productoId, data) => {
    const formData = new FormData();
    formData.append('producto', productoId);
    formData.append('imagen', data.imagen);
    if (data.descripcion) formData.append('descripcion', data.descripcion);
    if (data.orden !== undefined) formData.append('orden', data.orden);

    const response = await api.post('/imagenes/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  eliminarImagen: async (id) => {
    await api.delete(`/imagenes/${id}/`);
  },
};
