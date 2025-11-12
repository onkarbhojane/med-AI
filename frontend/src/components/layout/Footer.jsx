// src/components/layout/Footer.jsx
import React from 'react';
import { Shield, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Shield className="h-4 w-4" />
              <span>Secure & Confidential</span>
            </div>
            <div className="flex items-center space-x-1">
              <Heart className="h-4 w-4" />
              <span>Your Health Matters</span>
            </div>
          </div>
          
          <div className="text-xs text-gray-500">
            <p>
              This is an educational POC only. Not a certified medical device.
              In case of emergency, contact your healthcare provider immediately.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;