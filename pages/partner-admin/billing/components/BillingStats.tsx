import React from 'react';
import { FaCheckCircle, FaCalendarAlt, FaExclamationTriangle, FaUsers } from 'react-icons/fa';
import { formatRupiah } from '../../../../utils/format';

interface BillingStats {
  totalPaid: number;
  countPaid: number;
  totalPending: number;
  countPending: number;
  totalOverdue: number;
  countOverdue: number;
  activeTrials: number;
}

interface BillingStatsProps {
  stats: BillingStats;
  isLoading: boolean;
}

const BillingStatsComponent: React.FC<BillingStatsProps> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm p-6 border border-red-100 animate-pulse">
            <div className="flex justify-between">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
              <div className="h-12 w-12 rounded-full bg-gray-200"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
      
      {/* Masa Uji Coba */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">Apotek Dalam Masa Uji Coba</p>
            <h3 className="text-2xl font-bold text-blue-600">{stats.activeTrials}</h3>
            <p className="text-xs text-gray-500 mt-1">apotek</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-500">
            <FaUsers className="h-6 w-6" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingStatsComponent;
