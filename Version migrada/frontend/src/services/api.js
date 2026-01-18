import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token a todas las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Log de error solo en desarrollo
    if (process.env.NODE_ENV !== 'production' && error.response) {
      console.error(`[API Error] Status: ${error.response.status}`, error.config?.url);
      console.error('[API Error] Data:', error.response.data);
    }

    // Solo intentar refresh si NO es una petición de login y es un 401
    const isLoginRequest = originalRequest.url?.includes('/login/');
    
    if (error.response?.status === 401 && !originalRequest._retry && !isLoginRequest) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          // No hay refresh token, dejar que el error se propague sin redirigir
          return Promise.reject(error);
        }

        const response = await axios.post(`${API_URL}/users/token/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Limpiar tokens pero NO redirigir aquí
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        // Dejar que el componente maneje la redirección
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

