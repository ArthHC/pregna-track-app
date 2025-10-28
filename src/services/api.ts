import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = __DEV__ 
  ? 'http://192.168.137.1:3000' 
  : 'https://your-production-api.com';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token automaticamente
api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para refresh automático de token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Se erro 401 e não é retry
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const token = await SecureStore.getItemAsync('authToken');
      
      if (token && !originalRequest.url?.includes('/auth/login')) {
        try {
          const refreshResponse = await axios.post(`${API_URL}/auth/refresh`, {
            token
          });
          
          const newToken = refreshResponse.data.access_token;
          await SecureStore.setItemAsync('authToken', newToken);
          
          // Retry original request com novo token
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api.request(originalRequest);
        } catch (refreshError) {
          // Se refresh falhar, limpa token e redireciona para login
          await SecureStore.deleteItemAsync('authToken');
          // TODO: Adicionar navegação para tela de login
          return Promise.reject(refreshError);
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
