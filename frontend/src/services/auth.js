import api from './api';

export const authService = {
  // Register a new user account
  register: async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  // Authenticate user credentials and save token
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { access_token, user_name, user_email } = response.data;
    
    localStorage.setItem('access_token', access_token);
    localStorage.setItem('user_name', user_name);
    localStorage.setItem('user_email', user_email);
    
    return response.data;
  },

  // Terminate authentication session
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_email');
    window.location.href = '/login';
  },

  // Fetch logged user summary details
  getCurrentUser: () => {
    const token = localStorage.getItem('access_token');
    if (!token) return null;
    return {
      name: localStorage.getItem('user_name'),
      email: localStorage.getItem('user_email')
    };
  },

  // Validation flag
  isAuthenticated: () => {
    return !!localStorage.getItem('access_token');
  }
};

export default authService;
