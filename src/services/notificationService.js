import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

api.interceptors.request.use(
  (config) => {
    const globalUser = JSON.parse(localStorage.getItem('globalUser'));
    const accessToken = globalUser?.access;
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const notificationService = {
  getNotifications: async () => {
    const response = await api.get('/candidates/notifications/');
    return response.data;
  },
  markAsRead: async (id) => {
    const response = await api.post(`/candidates/notifications/${id}/read/`);
    return response.data;
  }
};
