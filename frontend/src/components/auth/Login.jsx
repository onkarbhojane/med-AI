// src/components/Login.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Heart, Sun, Leaf, Shield } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(username);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-blue-50 to-cyan-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Welcome Header */}
        <div className="text-center">
          <div className="mx-auto h-20 w-20 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center shadow-lg mb-6">
            <Heart className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-light text-gray-800 mb-2">
            Care Companion
          </h1>
          <p className="text-lg text-gray-600">
            Your gentle guide to recovery
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-green-100">
          {/* Wellness Icons */}
          <div className="flex justify-center space-x-6 mb-8">
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-yellow-100 rounded-2xl flex items-center justify-center mb-2">
                <Sun className="h-6 w-6 text-yellow-500" />
              </div>
              <span className="text-xs text-gray-600">Daily Support</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-green-100 rounded-2xl flex items-center justify-center mb-2">
                <Leaf className="h-6 w-6 text-green-500" />
              </div>
              <span className="text-xs text-gray-600">Wellness Tips</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-2">
                <Shield className="h-6 w-6 text-blue-500" />
              </div>
              <span className="text-xs text-gray-600">Safe Space</span>
            </div>
          </div>

          {/* Gentle Disclaimer */}
          <div className="bg-blue-50/80 rounded-2xl p-4 mb-6 border border-blue-200">
            <div className="flex items-start space-x-3">
              <Shield className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-700 leading-relaxed">
                <span className="font-medium">Remember:</span> I'm here to support your healing journey. 
                Always consult your healthcare team for medical decisions.
              </p>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                What's your name?
              </label>
              <div className="relative">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-4 border border-green-200 placeholder-green-300 text-gray-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-transparent bg-white/50 text-lg shadow-sm transition-all duration-200"
                  placeholder="Enter your first name..."
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <Heart className="h-5 w-5 text-green-400" />
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 rounded-2xl p-4 border border-red-200 animate-gentle-appear">
                <p className="text-sm text-red-600 text-center">
                  {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 bg-gradient-to-r from-green-400 to-blue-400 text-white rounded-2xl hover:from-green-500 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-lg font-medium"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Welcoming you...</span>
                </div>
              ) : (
                <span className="flex items-center justify-center space-x-2">
                  <Heart className="h-5 w-5" />
                  <span>Begin Healing Journey</span>
                </span>
              )}
            </button>
          </form>

          {/* Demo Hint */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              💡 Try using "John Smith" to get started
            </p>
          </div>
        </div>

        {/* Wellness Message */}
        <div className="text-center">
          <p className="text-gray-500 text-sm leading-relaxed">
            "Every small step in your recovery is a victory. 
            We're here to celebrate each one with you." 🌟
          </p>
        </div>

        {/* Floating Elements for visual comfort */}
        <div className="absolute top-1/4 left-10 w-4 h-4 bg-green-300 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/3 right-12 w-6 h-6 bg-blue-300 rounded-full opacity-30 animate-bounce"></div>
        <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-yellow-300 rounded-full opacity-40 animate-ping"></div>
      </div>
    </div>
  );
};

export default Login;