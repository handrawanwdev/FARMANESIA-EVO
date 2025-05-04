import React from 'react';
import { FaUserClock, FaMoneyBillWave, FaArrowRight, FaLock, FaUnlock } from 'react-icons/fa';

// Shift log entry type
export interface ShiftLogEntry {
  id: string;
  type: 'open' | 'close';
  timestamp: Date;
  cashAmount: number;
  staffName: string;
  handoverTo?: string;
  handoverToRole?: string;
  reasonForEarlyClose?: string;
}

interface ShiftLogProps {
  entries: ShiftLogEntry[];
}

const ShiftLog: React.FC<ShiftLogProps> = ({ entries }) => {
  // Function to format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Function to format date
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (entries.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-lg font-bold mb-4 text-gray-800">Log Serah Terima Kas</h2>
        <div className="bg-gray-50 p-8 rounded-lg text-center text-gray-500">
          Belum ada aktivitas shift yang tercatat
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-6">
      <h2 className="text-lg font-bold mb-4 text-gray-800">Log Serah Terima Kas</h2>
      
      <div className="overflow-hidden rounded-lg border border-red-100">
        {entries.map((entry, index) => (
          <div 
            key={entry.id}
            className={`border-b border-red-100 last:border-b-0 ${
              index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
            }`}
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <div className={`w-8 h-8 flex items-center justify-center rounded-full mr-2 ${
                    entry.type === 'open' 
                      ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' 
                      : 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                  }`}>
                    {entry.type === 'open' ? <FaUnlock /> : <FaLock />}
                  </div>
                  <div>
                    <div className="font-medium">
                      {entry.type === 'open' ? 'Buka Shift' : 'Tutup Shift'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDate(entry.timestamp)}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-700">
                    {formatCurrency(entry.cashAmount)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {entry.type === 'open' ? 'Kas Awal' : 'Kas Akhir'}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center">
                <FaUserClock className="text-gray-400 mr-2" />
                <span className="text-sm text-gray-600">{entry.staffName}</span>
              </div>
              
              {entry.type === 'close' && entry.handoverTo && (
                <div className="mt-2 bg-gray-50 rounded-lg p-2">
                  <div className="flex items-center text-sm">
                    <div className="flex items-center text-gray-600">
                      <FaMoneyBillWave className="text-gray-400 mr-1" />
                      <span>Serah terima kas kepada:</span>
                    </div>
                    <div className="mx-2">
                      <FaArrowRight className="text-gray-400" />
                    </div>
                    <div className="font-medium text-gray-800">
                      {entry.handoverTo} {entry.handoverToRole && `(${entry.handoverToRole})`}
                    </div>
                  </div>
                  
                  {entry.reasonForEarlyClose && (
                    <div className="mt-1 text-sm text-gray-600">
                      <span className="text-amber-600 font-medium">Alasan: </span>
                      {entry.reasonForEarlyClose}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShiftLog;
