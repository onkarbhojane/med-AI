// src/pages/Dashboard.jsx
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Calendar, Pill, Activity } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const quickActions = [
    {
      icon: MessageCircle,
      title: 'Start Chat',
      description: 'Chat with your AI care assistant',
      onClick: () => navigate('/chat'),
      color: 'bg-blue-500'
    },
    {
      icon: Calendar,
      title: 'Follow-up',
      description: 'View your appointment schedule',
      onClick: () => {},
      color: 'bg-green-500'
    },
    {
      icon: Pill,
      title: 'Medications',
      description: 'Check your medication schedule',
      onClick: () => {},
      color: 'bg-purple-500'
    },
    {
      icon: Activity,
      title: 'Health Tracking',
      description: 'Monitor your recovery progress',
      onClick: () => {},
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Welcome Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.patient?.patient_name}!
        </h1>
        <p className="text-gray-600 mb-6">
          Your post-discharge care assistant is here to help you with your recovery journey.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={action.onClick}
              className="bg-white border border-gray-200 rounded-lg p-6 text-left hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-medical-primary"
            >
              <div className={`${action.color} rounded-lg p-3 w-12 h-12 flex items-center justify-center mb-4`}>
                <action.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{action.title}</h3>
              <p className="text-sm text-gray-600">{action.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Recovery Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Recovery Guidelines
          </h2>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="bg-green-100 rounded-full p-2 mt-1">
                <Pill className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Medication Adherence</h3>
                <p className="text-sm text-gray-600">Take medications as prescribed</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="bg-blue-100 rounded-full p-2 mt-1">
                <Activity className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Activity Level</h3>
                <p className="text-sm text-gray-600">Follow recommended activity guidelines</p>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-red-900 mb-4">
            Emergency Information
          </h2>
          <p className="text-red-800 mb-4">
            If you experience any of the following, contact your healthcare provider immediately:
          </p>
          <ul className="text-red-700 space-y-2 text-sm">
            <li>• Severe shortness of breath</li>
            <li>• Chest pain or pressure</li>
            <li>• Sudden swelling or weight gain</li>
            <li>• High fever</li>
            <li>• Significant changes in condition</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;