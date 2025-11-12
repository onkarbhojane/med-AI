// src/contexts/ChatContext.jsx
import React, { createContext, useState, useContext } from 'react';
import { api } from '../services/api';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const initializeChat = (patientData) => {
    // Add welcome message
    const welcomeMessage = {
      id: Date.now(),
      text: `Hello ${patientData.patient_name}! I found your discharge report from ${patientData.discharge_date} for ${patientData.primary_diagnosis}. Are you following your medication schedule?`,
      sender: 'ai',
      agent: 'receptionist',
      timestamp: new Date().toISOString()
    };
    setMessages([welcomeMessage]);
  };

  const sendMessage = async (messageText, patientData) => {
    const userMessage = {
      id: Date.now(),
      text: messageText,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await api.post('/chat', {
        message: messageText,
        patient_id: patientData.id
      });

      const aiMessage = {
        id: Date.now() + 1,
        text: response.data.response,
        sender: 'ai',
        agent: response.data.agent?.toLowerCase() || 'receptionist',
        timestamp: new Date().toISOString(),
        sources: response.data.sources
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'ai',
        agent: 'receptionist',
        timestamp: new Date().toISOString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const value = {
    messages,
    loading,
    sendMessage,
    clearChat,
    initializeChat
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};