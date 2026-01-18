import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api/reservaciones/reservaciones';

// Crear instancia de axios con el token
const getAxiosInstance = () => {
  const token = localStorage.getItem('access_token');
  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    }
  });
};

// Servicios de reservaciones
const reservacionService = {
  // Crear una nueva reservación
  createReservacion: async (reservacionData) => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.post('/', reservacionData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener mis reservaciones
  getMyReservaciones: async (estado = null) => {
    try {
      const instance = getAxiosInstance();
      const url = estado ? `mis_reservaciones/?estado=${estado}` : 'mis_reservaciones/';
      const response = await instance.get(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener próximas reservaciones
  getProximasReservaciones: async () => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.get('proximas/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener detalle de una reservación
  getReservacion: async (id) => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.get(`${id}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Actualizar una reservación (parcial)
  updateReservacion: async (id, updateData) => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.patch(`${id}/`, updateData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Cancelar una reservación
  cancelReservacion: async (id, razon = '') => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.post(`${id}/cancel/`, { razon });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener horarios disponibles
  getHorariosDisponibles: async (fecha) => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.get(`horarios_disponibles/?fecha=${fecha}`);
      return response.data.horarios || [];
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener mesas disponibles
  getMesas: async () => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.get('../mesas/');
      return response.data.results || response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Listar todas las reservaciones (admin/dependiente)
  listarReservaciones: async () => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.get('/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Obtener disponibilidad
  getDisponibilidad: async () => {
    try {
      const instance = getAxiosInstance();
      const response = await instance.get('../disponibilidad/');
      return response.data.results || response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default reservacionService;
