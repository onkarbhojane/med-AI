// src/components/chat/ChatWindow.jsx
import React, { useRef, useEffect } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { useAuth } from '../../contexts/AuthContext';
import MessageBubble from './MessageBubble';
import PatientCard from './PatientCard';
import ChatInput from './ChatInput';
import LoadingSpinner from '../layout/LoadingSpinner';

const ChatWindow = () => {
  const { messages, loading, sendMessage, initializeChat } = useChat();
  const { patient } = useAuth();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (patient && messages.length === 0) {
      initializeChat(patient);
    }
  }, [patient, initializeChat]);

  const handleSendMessage = (messageText) => {
    if (patient) {
      sendMessage(messageText, patient);
    }
  };

  if (!patient) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Loading patient information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] max-w-7xl mx-auto bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20">
      {/* Enhanced Patient Info Header */}
      <div className="bg-gradient-to-r from-medical-primary to-medical-secondary text-white p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
          <div className="flex-1">
            <h2 className="text-2xl font-bold">
              Welcome back, {patient.patient_name}!
            </h2>
            <p className="text-blue-100/90 text-sm mt-1">
              Your AI-powered post-discharge care assistant is ready to help
            </p>
          </div>
          <div className="text-right bg-white/20 rounded-2xl px-4 py-2 backdrop-blur-sm">
            <p className="text-blue-100/90 text-sm">Discharge Date</p>
            <p className="font-semibold text-white">
              {new Date(patient.discharge_date).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Patient Card Sidebar */}
        <div className="w-96 border-r border-gray-200/60 bg-white/50">
          <PatientCard patient={patient} />
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-white to-gray-50/30">
            <div className="max-w-4xl mx-auto">
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-3xl rounded-bl-none px-6 py-4 max-w-xs">
                    <div className="flex items-center space-x-3">
                      <LoadingSpinner size="sm" />
                      <span className="text-sm text-gray-600">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200/60 bg-white/80 backdrop-blur-sm p-6">
            <div className="max-w-4xl mx-auto">
              <ChatInput onSendMessage={handleSendMessage} loading={loading} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;