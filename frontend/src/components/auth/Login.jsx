// src/components/auth/Login.jsx
import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, ArrowRight, AlertCircle, Stethoscope, Shield, Heart, Sparkles } from 'lucide-react';

const Login = () => {
  const [patientName, setPatientName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientName.trim()) return;

    setLoading(true);
    setError('');

    const result = await login(patientName.trim());
    
    if (result.success) {
      navigate('/chat');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #f8fafc 0%, #f0f9ff 40%, #e0f2fe 100%)'
      }}
    >
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute -top-40 -right-32 w-80 h-80 rounded-full blur-3xl"
          style={{
            background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(14, 165, 233, 0.1) 100%)'
          }}
        ></div>
        <div 
          className="absolute -bottom-40 -left-32 w-80 h-80 rounded-full blur-3xl"
          style={{
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(16, 185, 129, 0.1) 100%)'
          }}
        ></div>
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl"
          style={{
            background: 'linear-gradient(135deg, rgba(192, 132, 252, 0.05) 0%, rgba(244, 114, 182, 0.05) 100%)'
          }}
        ></div>
      </div>

      {/* Floating Icons */}
      <div className="absolute top-20 left-10 animate-float">
        <Heart className="h-8 w-8 text-blue-600 opacity-20" />
      </div>
      <div className="absolute bottom-20 right-10 animate-float" style={{ animationDelay: '2s' }}>
        <Stethoscope className="h-8 w-8 text-cyan-500 opacity-20" />
      </div>
      <div className="absolute top-1/3 right-20 animate-float" style={{ animationDelay: '1s' }}>
        <Shield className="h-6 w-6 text-blue-500 opacity-20" />
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div 
          className="bg-white rounded-3xl shadow-2xl p-8 transform hover:scale-[1.02] transition-all duration-500 border border-white"
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.1)'
          }}
        >
          
          {/* Enhanced Header */}
          <div className="text-center">
            <div className="relative inline-block">
              <div 
                className="absolute inset-0 rounded-2xl blur-md opacity-75"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)'
                }}
              ></div>
              <div 
                className="relative w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg mx-auto"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)'
                }}
              >
                <Stethoscope className="h-10 w-10 text-white" />
              </div>
            </div>
            
            <div className="mt-6 flex items-center justify-center space-x-2">
              <Sparkles className="h-5 w-5 text-yellow-500" />
              <h2 
                className="text-3xl font-bold"
                style={{
                  background: 'linear-gradient(135deg, #1e293b 0%, #3b82f6 50%, #06b6d4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                CareConnect AI
              </h2>
              <Sparkles className="h-5 w-5 text-yellow-500" />
            </div>
            
            <p className="mt-3 text-lg text-gray-700 font-light">
              Your Post-Discharge Recovery Partner
            </p>
            <div 
              className="mt-2 w-20 h-1 rounded-full mx-auto"
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)'
              }}
            ></div>
          </div>

          {/* Enhanced Form */}
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label htmlFor="patientName" className="text-sm font-medium text-gray-800">
                Patient Name
              </label>
              <div className="relative group">
                <div 
                  className="absolute -inset-0.5 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"
                  style={{
                    background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)'
                  }}
                ></div>
                <div className="relative">
                  <input
                    id="patientName"
                    name="patientName"
                    type="text"
                    required
                    className="relative block w-full px-4 py-4 bg-white border-2 border-gray-200 placeholder-gray-500 text-gray-900 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 text-base font-medium"
                    placeholder="John Smith"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    disabled={loading}
                    style={{
                      boxShadow: '0 2px 10px -3px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <User className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500 transition-colors duration-300 group-hover:text-blue-600" />
                </div>
              </div>
            </div>

            {error && (
              <div 
                className="rounded-2xl border-2 p-4 transform transition-all duration-300"
                style={{
                  background: 'linear-gradient(135deg, #fef2f2 0%, #fffbeb 100%)',
                  borderColor: 'rgba(248, 113, 113, 0.3)'
                }}
              >
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-red-800">
                      Authentication Required
                    </h3>
                    <p className="text-sm text-red-700 mt-1 font-medium">
                      {error}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !patientName.trim()}
              className="group relative w-full flex justify-center items-center py-4 px-6 border border-transparent text-base font-bold rounded-2xl text-white hover:shadow-xl transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-300 overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
                boxShadow: '0 4px 15px -3px rgba(59, 130, 246, 0.4)'
              }}
            >
              {/* Animated background */}
              <div className="absolute inset-0 overflow-hidden">
                <div 
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)'
                  }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
              </div>
              
              {/* Content */}
              <span className="relative flex items-center space-x-2">
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Access Care Portal</span>
                    <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </>
                )}
              </span>

              {/* Shine effect */}
              <div className="absolute inset-0 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000">
                <div className="w-1/2 h-full bg-white/20"></div>
              </div>
            </button>
          </form>

          {/* Enhanced Security Info */}
          <div className="mt-8 pt-6 border-t border-gray-300">
            <div className="flex items-center justify-center space-x-3 text-sm">
              <div className="flex items-center space-x-1 text-blue-600 font-semibold">
                <Shield className="h-4 w-4" />
                <span>HIPAA Compliant</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              <div className="flex items-center space-x-1 text-cyan-600 font-semibold">
                <Heart className="h-4 w-4" />
                <span>Your Health Matters</span>
              </div>
            </div>
            
            <div className="mt-4 text-center">
              <p className="text-xs text-gray-600 leading-relaxed font-medium">
                Protected by enterprise-grade encryption. Your data is secure and confidential, 
                accessible only to you and your authorized care team.
              </p>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <Sparkles className="h-4 w-4 text-blue-600" />
              </div>
              <p className="text-xs text-gray-700 font-medium">AI-Powered</p>
            </div>
            <div className="space-y-1">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Heart className="h-4 w-4 text-green-600" />
              </div>
              <p className="text-xs text-gray-700 font-medium">24/7 Support</p>
            </div>
            <div className="space-y-1">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <Shield className="h-4 w-4 text-purple-600" />
              </div>
              <p className="text-xs text-gray-700 font-medium">Secure</p>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-center">
          <p className="text-xs text-gray-600 font-medium">
            Need help? Contact your healthcare provider
          </p>
        </div>
      </div>

      {/* Inline Styles for Animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { 
            transform: translateY(0px); 
          }
          50% { 
            transform: translateY(-10px); 
          }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        /* Ensure text is properly visible */
        .text-gray-900 {
          color: #1a202c !important;
        }
        .text-gray-800 {
          color: #2d3748 !important;
        }
        .text-gray-700 {
          color: #4a5568 !important;
        }
        .text-gray-600 {
          color: #718096 !important;
        }
        
        /* Enhanced focus states */
        input:focus {
          transform: translateY(-1px);
          box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.15), 0 10px 10px -5px rgba(59, 130, 246, 0.1) !important;
          border-color: #3b82f6 !important;
        }
        
        /* Smooth transitions */
        * {
          transition-property: color, background-color, border-color, transform, opacity;
          transition-duration: 300ms;
          transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        /* Button hover effects */
        button:hover:not(:disabled) {
          box-shadow: 0 10px 25px -3px rgba(59, 130, 246, 0.5) !important;
        }
      `}</style>
    </div>
  );
};

export default Login;