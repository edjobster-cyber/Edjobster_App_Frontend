import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    // Get the global user data from localStorage
    const globalUser = JSON.parse(localStorage.getItem('globalUser'));
    const accessToken = globalUser?.access;
    
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const accountService = {
  getTrialReminders: async () => {
    try {
      const response = await api.get('/account/trial-reminders/');
      return response.data;
    } catch (error) {
      console.error('Error fetching trial reminders:', error);
      if (error.response && error.response.status === 401) {
        // Handle unauthorized error (e.g., redirect to login)
        console.log('User not authenticated, redirecting to login...');
        // You might want to add a redirect to login here if needed
      }
      throw error;
    }
  }
};
