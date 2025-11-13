// src/services/chatService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

class ChatService {
  async getPatientData() {
    const response = await axios.get(`${API_BASE_URL}/patient/data`);
    return response.data;
  }

  async getChats() {
    const response = await axios.get(`${API_BASE_URL}/chats`);
    return response.data;
  }

  async sendMessage(message) {
    const response = await axios.post(`${API_BASE_URL}/chats/send`, {
      message: message
    });
    
    // Backend returns messages with role: 'clinical' or 'receptionist' directly
    return response.data;
  }
}

export const chatService = new ChatService();