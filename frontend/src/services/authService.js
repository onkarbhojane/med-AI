// src/services/authService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

class AuthService {
  constructor() {
    this.tokenKey = 'medical_ai_token';
    this.userKey = 'medical_ai_user';
  }

  // Secure token storage methods
  setToken(token) {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  setUser(user) {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  getUser() {
    const userStr = localStorage.getItem(this.userKey);
    return userStr ? JSON.parse(userStr) : null;
  }

  // Remove all auth data
  clearAuth() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  // API methods
  async login(username) {
    const response = await axios.post(`${API_BASE_URL}/token`, {
      username: username
    });

    if (response.data.access_token) {
      const token = response.data.access_token;
      const userData = { username };
      
      // Store token and user data
      this.setToken(token);
      this.setUser(userData);

      // Set default authorization header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { token, userData };
    }
    
    throw new Error('No token received');
  }

  logout() {
    this.clearAuth();
    delete axios.defaults.headers.common['Authorization'];
  }

  // Initialize axios interceptor
  initialize() {
    const token = this.getToken();
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    // Add response interceptor to handle token expiration
    axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.logout();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }
}

// Initialize the service
export const authService = new AuthService();
authService.initialize();