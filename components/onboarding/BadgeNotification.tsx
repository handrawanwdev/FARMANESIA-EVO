import React, { useState, useEffect } from 'react';
import { X, Trophy, Star } from 'lucide-react';

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earned: boolean;
  earnedAt?: string;
  criteria: string;
}

interface BadgeNotificationProps {
  badge: Badge;
  onClose: () => void;
  show: boolean;
}

export default function BadgeNotification({ badge, onClose, show }: BadgeNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      // Auto-close after 5 seconds
      const timer = setTimeout(() => {
        handleClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [show]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  if (!show && !isVisible) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 transform transition-all duration-300 ${
      isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
    }`}>
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 max-w-sm">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 bg-gradient-to-r ${badge.color} rounded-full flex items-center justify-center text-2xl`}>
              {badge.icon}
            </div>
            <div>
              <h4 className="font-bold text-gray-900">Badge Baru!</h4>
              <p className="text-sm text-gray-600">Anda meraih pencapaian</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center">
          <div className="text-4xl mb-3">{badge.icon}</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">{badge.name}</h3>
          <p className="text-gray-600 mb-4">{badge.description}</p>
          
          <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span>Badge Diraih</span>
            </div>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>Pencapaian Baru</span>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl">
          <p className="text-sm text-center text-gray-700">
            Terus tingkatkan kemampuan Anda dengan Farmanesia!
          </p>
        </div>
      </div>
    </div>
  );
}
