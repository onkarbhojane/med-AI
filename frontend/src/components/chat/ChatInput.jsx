// src/components/chat/ChatInput.jsx
import React, { useState } from 'react';
import { Send, Mic, Zap } from 'lucide-react';

const ChatInput = ({ onSendMessage, loading }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !loading) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const quickQuestions = [
    "How should I take my medications?",
    "What are my dietary restrictions?",
    "When is my follow-up appointment?",
    "What warning signs should I watch for?"
  ];

  return (
    <div className="space-y-4">
      {/* Quick Questions */}
      <div className="flex flex-wrap gap-2">
        {quickQuestions.map((question, index) => (
          <button
            key={index}
            onClick={() => onSendMessage(question)}
            disabled={loading}
            className="inline-flex items-center space-x-1 px-3 py-1.5 bg-medical-primary/10 text-medical-primary text-xs font-medium rounded-full hover:bg-medical-primary/20 transition-colors disabled:opacity-50"
          >
            <Zap className="h-3 w-3" />
            <span>{question}</span>
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex space-x-4">
        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message or ask a medical question... (Clinical questions will be routed to our medical AI)"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-medical-primary focus:ring-2 focus:ring-medical-primary/20 resize-none transition-all placeholder:text-gray-400"
            rows="1"
            disabled={loading}
            style={{
              minHeight: '56px',
              maxHeight: '120px'
            }}
          />
          <button
            type="button"
            className="absolute right-14 bottom-3 p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>
        <button
          type="submit"
          disabled={!message.trim() || loading}
          className="px-6 py-3 bg-gradient-to-r from-medical-primary to-medical-secondary text-white rounded-2xl hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-medical-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center space-x-2 font-semibold"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>Send</span>
            </>
          )}
        </button>
      </form>

      {/* Agent Info */}
      <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-medical-receptionist rounded-full"></div>
          <span>Receptionist AI - General questions</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-medical-clinical rounded-full"></div>
          <span className="font-semibold text-medical-clinical">Clinical AI - Medical questions</span>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;