// src/components/chat/MessageBubble.jsx
import React from 'react';
import { User, Bot, AlertCircle, Stethoscope, MessageCircle } from 'lucide-react';

const MessageBubble = ({ message }) => {
  const isUser = message.sender === 'user';
  const isClinical = message.agent === 'clinical';
  const isReceptionist = message.agent === 'receptionist';
  const isError = message.isError;

  const getBubbleStyles = () => {
    if (isError) {
      return 'bg-red-100 border-2 border-red-200 text-red-800 shadow-sm';
    }
    if (isUser) {
      return 'bg-medical-primary text-white shadow-md';
    }
    if (isClinical) {
      return 'bg-gradient-to-br from-green-100 to-emerald-100 border-2 border-green-200 text-gray-800 shadow-md';
    }
    return 'bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 text-gray-800 shadow-sm';
  };

  const getAgentIcon = () => {
    if (isUser) return <User className="h-4 w-4" />;
    if (isError) return <AlertCircle className="h-4 w-4" />;
    if (isClinical) return <Stethoscope className="h-4 w-4" />;
    return <MessageCircle className="h-4 w-4" />;
  };

  const getAgentLabel = () => {
    if (isUser) return 'You';
    if (isError) return 'System Error';
    if (isClinical) return 'Clinical AI Assistant';
    return 'Receptionist AI';
  };

  const getAgentColor = () => {
    if (isUser) return 'text-blue-100';
    if (isError) return 'text-red-600';
    if (isClinical) return 'text-green-600';
    return 'text-blue-600';
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[85%] rounded-3xl p-5 ${getBubbleStyles()} ${
        isUser ? 'rounded-br-none' : 'rounded-bl-none'
      }`}>
        
        {/* Agent Header with Clinical Highlight */}
        <div className={`flex items-center space-x-2 mb-3 ${getAgentColor()}`}>
          <div className={`p-1.5 rounded-full ${
            isClinical ? 'bg-green-200' : 
            isUser ? 'bg-blue-200' : 
            isError ? 'bg-red-200' : 'bg-blue-200'
          }`}>
            {getAgentIcon()}
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-semibold">{getAgentLabel()}</span>
            {isClinical && (
              <span className="px-2 py-0.5 bg-green-200 text-green-800 text-xs font-bold rounded-full border border-green-300">
                MEDICAL
              </span>
            )}
          </div>
          <span className="text-xs opacity-75 ml-auto">
            {new Date(message.timestamp).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>

        {/* Message Text */}
        <div className="space-y-2">
          <p className="text-sm whitespace-pre-wrap leading-relaxed">
            {message.text}
          </p>

          {/* Sources with Clinical Highlight */}
          {message.sources && message.sources.length > 0 && (
            <div className={`mt-3 pt-3 border-t ${
              isClinical ? 'border-green-200' : 'border-gray-200'
            }`}>
              <p className={`text-xs font-semibold mb-2 ${
                isClinical ? 'text-green-700' : 'text-gray-600'
              }`}>
                📚 Sources & References:
              </p>
              <ul className="text-xs space-y-1.5">
                {message.sources.map((source, index) => (
                  <li key={index} className={`flex items-start space-x-2 ${
                    isClinical ? 'text-green-800' : 'text-gray-700'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                      isClinical ? 'bg-green-500' : 'bg-gray-400'
                    }`}></span>
                    <span>{source}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;