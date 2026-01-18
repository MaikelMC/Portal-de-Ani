import api from './api';

export const orderService = {
  /**
   * Crear una nueva orden desde el carrito
   */
  crearOrden: async (datosOrden) => {
    try {
      const response = await api.post('/pedidos/ordenes/', datosOrden);
      return response.data;
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('❌ Error creando orden:', error);
      }
      
      // Construir mensaje de error informativo
      let errorMessage = 'Error al crear la orden';
      
      if (error.response?.status === 400) {
        if (error.response?.data?.errors) {
          errorMessage = Object.values(error.response.data.errors).flat().join(', ');
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.response?.data?.detail) {
          errorMessage = error.response.data.detail;
        } else if (typeof error.response?.data === 'object') {
          // Si es un objeto, intenta extraer mensajes
          const messages = Object.entries(error.response.data)
            .map(([key, value]) => {
              if (Array.isArray(value)) {
                return `${key}: ${value.join(', ')}`;
              }
              return `${key}: ${value}`;
            })
            .join(' | ');
          errorMessage = messages || errorMessage;
        }
      } else if (error.response?.status === 401) {
        errorMessage = 'Sesión expirada. Por favor inicia sesión de nuevo.';
      } else if (error.response?.status === 403) {
        errorMessage = 'No tienes permiso para crear órdenes.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Error en el servidor. Intenta nuevamente.';
      } else if (!error.response) {
        errorMessage = `Error de conexión: ${error.message}`;
      }
      
      throw errorMessage;
    }
  },

  /**
   * Obtener mis órdenes
   */
  obtenerMisOrdenes: async () => {
    try {
      const url = '/pedidos/ordenes/mis_ordenes/';
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error al obtener órdenes:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Obtener detalle de una orden específica
   */
  obtenerOrden: async (ordenId) => {
    try {
      const response = await api.get(`/pedidos/ordenes/${ordenId}/`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener orden:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Cancelar una orden
   */
  cancelarOrden: async (ordenId, razon = '') => {
    try {
      const payload = razon && razon.trim() !== '' ? { razon } : {};
      const response = await api.post(`/pedidos/ordenes/${ordenId}/cancel/`, payload);
      return response.data;
    } catch (error) {
      console.error('Error al cancelar orden:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Obtener rastreo de una orden
   */
  obtenerRastreo: async (ordenId) => {
    try {
      const response = await api.get(`/pedidos/ordenes/${ordenId}/tracking/`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener rastreo:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Listar todas las órdenes (solo admin)
   */
  listarOrdenes: async (estado = null) => {
    try {
      let url = '/pedidos/ordenes/';
      if (estado) {
        url += `?estado=${estado}`;
      }
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error al listar órdenes:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Actualizar estado de una orden (solo admin)
   */
  actualizarEstadoOrden: async (ordenId, estado, notas = '') => {
    try {
      const response = await api.post(`/pedidos/ordenes/${ordenId}/update_status/`, {
        estado: estado,
        notas_internas: notas
      });
      return response.data;
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Obtener items de una orden
   */
  obtenerItemsOrden: async (ordenId) => {
    try {
      const response = await api.get(`/pedidos/items/?order=${ordenId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener items:', error);
      throw error.response?.data || error.message;
    }
  }
};
