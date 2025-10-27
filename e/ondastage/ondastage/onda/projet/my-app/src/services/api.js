import axios from 'axios';
import config from '../config/config';
import mockApi from './mockApi';

const api = axios.create({
  baseURL: config.API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      // La requête a été faite et le serveur a répondu avec un code d'état
      // qui est en dehors de la plage 2xx
      const errorMessage = error.response.data?.message || error.response.data?.error || 'Une erreur est survenue';
      
      // Si l'erreur est une erreur d'authentification
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        window.location.href = '/login';
      }
      
      return Promise.reject({
        message: errorMessage,
        status: error.response.status,
        data: error.response.data
      });
    } else if (error.request) {
      // La requête a été faite mais aucune réponse n'a été reçue
      return Promise.reject({
        message: 'Aucune réponse du serveur',
        status: 0
      });
    } else {
      // Une erreur s'est produite lors de la configuration de la requête
      return Promise.reject({
        message: error.message || 'Erreur de configuration de la requête',
        status: 0
      });
    }
  }
);

// En développement, utiliser les données mock
const isDevelopment = process.env.NODE_ENV === 'development';

export const apiService = {
  // Tickets
  getTickets: async (params) => {
    if (isDevelopment) {
      return mockApi.getTickets(params);
    }
    const response = await api.get('/tickets', { params });
    return response.data;
  },

  // Notifications
  getNotifications: async () => {
    if (isDevelopment) {
      return mockApi.getNotifications();
    }
    const response = await api.get('/notifications');
    return response.data;
  },

  // Admin Statistics
  getAdminStats: async (period) => {
    if (isDevelopment) {
      return mockApi.getAdminStats(period);
    }
    const response = await api.get('/admin/statistics', { params: { period } });
    return response.data;
  },

  getTechnicianStats: async () => {
    if (isDevelopment) {
      return mockApi.getTechnicianStats();
    }
    const response = await api.get('/admin/technician-stats');
    return response.data;
  },

  getTicketTrends: async () => {
    if (isDevelopment) {
      return mockApi.getTicketTrends();
    }
    const response = await api.get('/admin/ticket-trends');
    return response.data;
  },

  // Support Tickets
  getSupportTickets: async (params) => {
    if (isDevelopment) {
      return mockApi.getSupportTickets(params);
    }
    const response = await api.get('/support/tickets', { params });
    return response.data;
  }
};

export default apiService; 