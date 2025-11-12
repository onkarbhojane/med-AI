// src/services/auth.js
import { api } from './api';

export const authService = {
  async login(patientName) {
    return await api.post('/token', { username: patientName });
  },

  async verify() {
    return await api.get('/auth/verify');
  },

  async logout() {
    return await api.post('/auth/logout');
  }
};