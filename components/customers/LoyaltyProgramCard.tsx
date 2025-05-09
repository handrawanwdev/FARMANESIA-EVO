import React from 'react';
import { LoyaltyProgram } from '@/types/customer';
import { FaGift, FaClock, FaInfoCircle } from 'react-icons/fa';

interface LoyaltyProgramCardProps {
  program: LoyaltyProgram;
  userPoints?: number;
  onRedeem?: (programId: string) => void;
}

const LoyaltyProgramCard: React.FC<LoyaltyProgramCardProps> = ({ 
  program, 
  userPoints = 0,
  onRedeem
}) => {
  const canRedeem = userPoints >= program.pointsRequired;
  
  return (
    <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white p-4">
        <h3 className="text-lg font-medium">{program.name}</h3>
      </div>
      
      {/* Content */}
      <div className="p-4">
        <p className="text-gray-600 mb-4">{program.description}</p>
        
        <div className="flex items-center mb-3">
          <FaGift className="text-red-500 mr-2" />
          <span className="text-gray-700">{program.reward}</span>
        </div>
        
        {program.expiryDate && (
          <div className="flex items-center mb-3">
            <FaClock className="text-red-500 mr-2" />
            <span className="text-gray-700">
              Berlaku sampai: {new Date(program.expiryDate).toLocaleDateString('id-ID')}
            </span>
          </div>
        )}
        
        {/* Points requirement */}
        <div className="mt-4 mb-4">
          <div className="flex justify-between mb-1">
            <span className="text-sm text-gray-600">Poin yang dibutuhkan:</span>
            <span className="font-semibold text-red-600">{program.pointsRequired} poin</span>
          </div>
          
          {userPoints > 0 && (
            <>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-gradient-to-r from-red-600 to-orange-500 h-2.5 rounded-full" 
                  style={{ width: `${Math.min(100, (userPoints / program.pointsRequired) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-500">Poin Anda: {userPoints}</span>
                {!canRedeem && (
                  <span className="text-xs text-gray-500">
                    Kurang {program.pointsRequired - userPoints} poin lagi
                  </span>
                )}
              </div>
            </>
          )}
        </div>
        
        {/* Redeem button */}
        <button
          onClick={() => onRedeem && onRedeem(program.id)}
          disabled={!canRedeem}
          className={`w-full py-2 px-4 rounded text-white text-sm font-medium transition-colors ${
            canRedeem 
              ? 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600'
              : 'bg-gray-300 cursor-not-allowed'
          }`}
        >
          {canRedeem ? 'Tukarkan Poin' : 'Poin Tidak Cukup'}
        </button>
        
        {/* Terms and conditions */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-start">
            <FaInfoCircle className="text-red-500 mr-2 mt-0.5" />
            <p className="text-xs text-gray-500">{program.termsAndConditions}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoyaltyProgramCard;
