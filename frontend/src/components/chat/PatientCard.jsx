// src/components/chat/PatientCard.jsx
import React from 'react';
import { Calendar, Pill, Utensils, Stethoscope, AlertTriangle, Heart, Clock } from 'lucide-react';

const PatientCard = ({ patient }) => {
  const sections = [
    {
      icon: Stethoscope,
      title: 'Primary Diagnosis',
      content: patient.primary_diagnosis,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: Pill,
      title: 'Medications',
      content: Array.isArray(patient.medications) 
        ? patient.medications 
        : JSON.parse(patient.medications || '[]'),
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      list: true
    },
    {
      icon: Utensils,
      title: 'Dietary Restrictions',
      content: patient.dietary_restrictions,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      icon: Calendar,
      title: 'Follow-up Schedule',
      content: patient.follow_up,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      icon: AlertTriangle,
      title: 'Warning Signs',
      content: patient.warning_signs,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ];

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6">
        {/* Patient Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-medical-primary to-medical-secondary rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Heart className="h-8 w-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">
            {patient.patient_name}
          </h3>
          <div className="flex items-center justify-center space-x-2 mt-2 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <span>Discharged {new Date(patient.discharge_date).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Patient Information Sections */}
        <div className="space-y-4">
          {sections.map((section, index) => (
            <div key={index} className={`${section.bgColor} rounded-2xl p-4 border border-transparent hover:border-${section.color}/20 transition-all`}>
              <div className="flex items-center space-x-3 mb-3">
                <div className={`p-2 rounded-xl ${section.bgColor}`}>
                  <section.icon className={`h-5 w-5 ${section.color}`} />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">
                  {section.title}
                </h4>
              </div>
              
              {section.list ? (
                <ul className="text-sm text-gray-700 space-y-2">
                  {section.content.map((item, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className={`w-2 h-2 ${section.color} rounded-full mt-2 mr-3 flex-shrink-0`}></span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-700 leading-relaxed">{section.content}</p>
              )}
            </div>
          ))}

          {/* Discharge Instructions */}
          {patient.discharge_instructions && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-200">
              <h4 className="text-sm font-semibold text-blue-900 mb-2 flex items-center space-x-2">
                <Stethoscope className="h-4 w-4" />
                <span>Discharge Instructions</span>
              </h4>
              <p className="text-sm text-blue-800 leading-relaxed">
                {patient.discharge_instructions}
              </p>
            </div>
          )}
        </div>

        {/* Emergency Notice */}
        <div className="mt-6 p-4 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl">
          <div className="flex items-center space-x-3 mb-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <p className="text-sm font-bold text-red-800">Emergency Notice</p>
          </div>
          <p className="text-xs text-red-700 leading-relaxed">
            If you experience severe symptoms like chest pain, difficulty breathing, 
            or sudden worsening of your condition, seek immediate medical attention 
            or call emergency services.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PatientCard;