// src/components/Dashboard.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { chatService } from '../../services/chatService';
import { 
  LogOut, 
  Send, 
  User, 
  Bot, 
  Heart,
  Calendar,
  Pill,
  Sun,
  Leaf,
  Shield,
  Clock,
  AlertTriangle,
  MessageCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [patientData, setPatientData] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadPatientData();
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadPatientData = async () => {
    try {
      const data = await chatService.getPatientData();
      setPatientData(data);
    } catch (error) {
      console.error('Error loading patient data:', error);
    }
  };

  const loadChatHistory = async () => {
    try {
      const chats = await chatService.getChats();
      console.log('Chat History:', chats);
      setMessages(chats);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || loading) return;

    const userMessage = newMessage.trim();
    setNewMessage('');
    setLoading(true);

    // Add user message immediately
    const userMsg = {
      role: 'user',
      message: userMessage,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      const response = await chatService.sendMessage(userMessage);
      
      // Add system response - backend will return with appropriate role (clinical/receptionist)
      const systemMsg = {
        role: response.role || 'system',
        message: response.message || response.system_response,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, systemMsg]);
    } catch (error) {
      console.error('Error sending message:', error);
      // Add error message
      const errorMsg = {
        role: 'system',
        message: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const getQuickActions = () => [
    { icon: Pill, text: "My Medications", prompt: "What are my current medications?" },
    { icon: Calendar, text: "Appointments", prompt: "When is my next follow-up?" },
    { icon: Heart, text: "How I'm Feeling", prompt: "I have some symptoms to discuss" },
    { icon: Leaf, text: "Diet Tips", prompt: "What should I eat for my condition?" }
  ];

  const handleQuickAction = (prompt) => {
    setNewMessage(prompt);
  };

  // Function to render message based on role type
  const renderMessageContent = (message) => {
    const isClinical = message.role === 'clinical';
    const isReceptionist = message.role === 'receptionist';
    const isSystem = message.role === 'system';
    const messageText = message.message.toLowerCase();

    return (
      <div className="space-y-2">
        {/* Agent Type Badge */}
        {(isClinical || isReceptionist) && (
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            isClinical 
              ? 'bg-red-100 text-red-800 border border-red-200'
              : 'bg-blue-100 text-blue-800 border border-blue-200'
          }`}>
            {isClinical && <AlertTriangle className="h-3 w-3 mr-1" />}
            {isReceptionist && <MessageCircle className="h-3 w-3 mr-1" />}
            {isClinical ? 'Clinical Team' : 'Receptionist'}
          </div>
        )}

        {/* Clinical Warning Banner */}
        {isClinical && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800">Important Medical Notice</p>
                <p className="text-xs text-red-600 mt-1">
                  This response contains clinical information. For medical decisions, 
                  always consult with your healthcare provider directly.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Receptionist Info Banner */}
        {isReceptionist && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-start space-x-2">
              <MessageCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-800">Administrative Assistance</p>
                <p className="text-xs text-blue-600 mt-1">
                  I can help with appointment scheduling, general inquiries, and non-urgent administrative matters.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Message Content */}
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {message.message}
        </p>

        {/* Additional Clinical Warning for Serious Topics */}
        {isClinical && (
          <div className="space-y-2">
            {/* Pain warning */}
            {messageText.includes('pain') && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500 flex-shrink-0" />
                  <p className="text-xs text-orange-700 font-medium">
                    If you're experiencing severe or worsening pain, please contact your healthcare provider immediately.
                  </p>
                </div>
              </div>
            )}
            
            {/* Emergency warning for critical symptoms */}
            {(messageText.includes('emergency') || messageText.includes('911') || 
              messageText.includes('immediate') || messageText.includes('hemorrhage') ||
              messageText.includes('severe')) && (
              <div className="bg-red-100 border border-red-300 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-600 flex-shrink-0" />
                  <p className="text-xs text-red-800 font-medium">
                    ⚠️ This may be a medical emergency. Please seek immediate medical attention.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Function to get message styling based on role
  const getMessageStyle = (message) => {
    if (message.role === 'user') {
      return 'bg-green-500 text-white rounded-br-md';
    }
    
    switch (message.role) {
      case 'clinical':
        return 'bg-white border-2 border-red-200 text-gray-700 rounded-bl-md shadow-sm';
      case 'receptionist':
        return 'bg-white border-2 border-blue-200 text-gray-700 rounded-bl-md shadow-sm';
      case 'system':
        return 'bg-white border border-green-200 text-gray-700 rounded-bl-md shadow-sm';
      default:
        return 'bg-white border border-green-200 text-gray-700 rounded-bl-md shadow-sm';
    }
  };

  // Function to get display name for role
  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'user':
        return 'You';
      case 'clinical':
        return 'Clinical Team';
      case 'receptionist':
        return 'Receptionist';
      case 'system':
        return 'Care Companion';
      default:
        return 'Care Companion';
    }
  };

  // Function to get icon for role
  const getRoleIcon = (role) => {
    switch (role) {
      case 'clinical':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'receptionist':
        return <MessageCircle className="h-4 w-4 text-blue-500" />;
      case 'system':
      default:
        return <Bot className="h-4 w-4 text-green-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Soft Header */}
      <header className="bg-white/70 backdrop-blur-sm border-b border-green-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center shadow-sm">
                <Heart className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-800">Care Companion</h1>
                <p className="text-xs text-gray-500">Your healing journey partner</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-white/80 rounded-lg px-3 py-2 border border-green-100">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-green-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {user?.username}
                </span>
              </div>
              
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Gentle Patient Info */}
      {patientData && (
        <div className="bg-white/50 backdrop-blur-sm border-b border-green-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-wrap gap-4 justify-center">
              <div className="flex items-center space-x-2 bg-white rounded-lg px-4 py-2 shadow-sm border border-green-100">
                <Heart className="h-4 w-4 text-green-500" />
                <span className="text-sm text-gray-700">
                  <span className="font-medium">Condition:</span> {patientData.primary_diagnosis}
                </span>
              </div>
              <div className="flex items-center space-x-2 bg-white rounded-lg px-4 py-2 shadow-sm border border-green-100">
                <Calendar className="h-4 w-4 text-blue-500" />
                <span className="text-sm text-gray-700">
                  <span className="font-medium">Discharged:</span> {patientData.discharge_date}
                </span>
              </div>
              <div className="flex items-center space-x-2 bg-white rounded-lg px-4 py-2 shadow-sm border border-green-100">
                <Clock className="h-4 w-4 text-orange-500" />
                <span className="text-sm text-gray-700">
                  <span className="font-medium">Next:</span> {patientData.follow_up}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Disclaimer */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50/80 border-b border-yellow-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-center space-x-3">
            <Shield className="h-4 w-4 text-yellow-600 flex-shrink-0" />
            <div className="text-center">
              <p className="text-sm text-yellow-800">
                <span className="font-medium">Important:</span> Clinical responses are highlighted in red and contain medical information. 
                Always consult your doctor for medical decisions. Administrative responses are in blue.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Quick Help Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-green-100 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Sun className="h-5 w-5 text-yellow-500 mr-2" />
                Quick Help
              </h3>
              <div className="space-y-3">
                {getQuickActions().map((action, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickAction(action.prompt)}
                    disabled={loading}
                    className="w-full flex items-center space-x-3 p-3 text-left rounded-xl border border-green-100 hover:border-green-300 hover:bg-green-50 transition-all duration-200 disabled:opacity-50"
                  >
                    <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <action.icon className="h-5 w-5 text-green-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {action.text}
                    </span>
                  </button>
                ))}
              </div>

              {/* Response Type Guide */}
              <div className="mt-6 pt-4 border-t border-green-100">
                <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
                  <Shield className="h-4 w-4 text-green-500 mr-2" />
                  Response Types
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center space-x-2 p-2 bg-red-50 rounded-lg border border-red-100">
                    <AlertTriangle className="h-3 w-3 text-red-500 flex-shrink-0" />
                    <span className="text-red-700 font-medium">Clinical - Medical Advice</span>
                  </div>
                  <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg border border-blue-100">
                    <MessageCircle className="h-3 w-3 text-blue-500 flex-shrink-0" />
                    <span className="text-blue-700 font-medium">Administrative - Appointments & Info</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl border border-green-100 shadow-sm overflow-hidden">
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 px-6 py-4 border-b border-green-100">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-green-200">
                    <Bot className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">Hello! I'm here to help</h2>
                    <p className="text-green-600 text-sm">Ask me anything about your recovery</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="h-[500px] overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-white to-green-50/30">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Bot className="h-6 w-6 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Welcome to Your Care Companion
                    </h3>
                    <p className="text-gray-600 max-w-md mx-auto mb-6">
                      I'm here to support your healing journey. Clinical questions will be handled by our medical team, 
                      while administrative questions go to our receptionists.
                    </p>
                    <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                      {getQuickActions().slice(0, 4).map((action, index) => (
                        <button
                          key={index}
                          onClick={() => handleQuickAction(action.prompt)}
                          className="p-2 text-xs bg-white border border-green-200 rounded-lg hover:bg-green-50 transition-colors text-gray-700"
                        >
                          {action.text}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-2xl px-4 py-3 rounded-2xl ${getMessageStyle(message)}`}
                      >
                        <div className="flex items-center space-x-2 mb-1">
                          {message.role !== 'user' && getRoleIcon(message.role)}
                          <span className="text-xs font-medium">
                            {getRoleDisplayName(message.role)}
                          </span>
                          <span className={`text-xs ${
                            message.role === 'user' ? 'text-green-100' : 'text-gray-400'
                          }`}>
                            {new Date(message.timestamp).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                        </div>
                        {renderMessageContent(message)}
                      </div>
                    </div>
                  ))
                )}
                
                {/* Typing Indicator */}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-green-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                      <div className="flex items-center space-x-2 mb-1">
                        <Bot className="h-4 w-4 text-green-500" />
                        <span className="text-xs font-medium text-gray-700">Care Companion</span>
                      </div>
                      <div className="flex space-x-1">
                        <div className="h-2 w-2 bg-green-400 rounded-full animate-bounce"></div>
                        <div className="h-2 w-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="h-2 w-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-green-100 bg-white/80 p-6">
                <form onSubmit={handleSendMessage} className="flex space-x-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message here... I'm here to listen 💚"
                    className="flex-1 px-4 py-3 border border-green-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-transparent bg-white shadow-sm"
                    disabled={loading}
                  />
                  <button
                    type="submit"
                    disabled={loading || !newMessage.trim()}
                    className="px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 shadow-sm"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send</span>
                  </button>
                </form>
                <p className="text-xs text-gray-500 mt-3 text-center">
                  Clinical responses are highlighted in red with important safety information
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;