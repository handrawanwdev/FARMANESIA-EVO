import React from 'react';
import { FaCheckCircle, FaCalendarAlt, FaExclamationTriangle } from 'react-icons/fa';
import { BillingStats } from '../../lib/billing-api';
import { formatRupiah } from '../../lib/billing-api';

interface BillingStatsProps {
  stats: BillingStats;
}

const BillingStatsComponent: React.FC<BillingStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Total Terbayar */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">Total Terbayar</p>
            <h3 className="text-2xl font-bold text-green-600">{formatRupiah(stats.totalPaid)}</h3>
            <p className="text-xs text-gray-500 mt-1">{stats.countPaid} invoice</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-500">
            <FaCheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>
      
      {/* Menunggu Pembayaran */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">Menunggu Pembayaran</p>
            <h3 className="text-2xl font-bold text-yellow-600">{formatRupiah(stats.totalPending)}</h3>
            <p className="text-xs text-gray-500 mt-1">{stats.countPending} invoice pending</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-500">
            <FaCalendarAlt className="h-6 w-6" />
          </div>
        </div>
      </div>
      
      {/* Jatuh Tempo / Terlambat */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">Jatuh Tempo / Terlambat</p>
            <h3 className="text-2xl font-bold text-red-600">{formatRupiah(stats.totalOverdue)}</h3>
            <p className="text-xs text-gray-500 mt-1">{stats.countOverdue} invoice overdue</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center text-red-500">
            <FaExclamationTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingStatsComponent;
