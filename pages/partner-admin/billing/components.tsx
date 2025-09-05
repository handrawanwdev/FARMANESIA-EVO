import React from 'react';
import {
  FaCheckCircle,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaFileInvoiceDollar,
  FaStore,
  FaEye,
  FaDownload,
  FaCreditCard,
  FaUsers
} from 'react-icons/fa';
import { formatRupiah } from '../../../utils/format';
import { TabType, BillingStats, Invoice, FreeTrialPharmacy } from './data';

// Componente Status Badge
export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  let bgColor = 'bg-gray-100';
  let textColor = 'text-gray-800';
  let label = status;

  switch (status.toLowerCase()) {
    case 'paid':
      bgColor = 'bg-green-100';
      textColor = 'text-green-800';
      label = 'Lunas';
      break;
    case 'pending':
      bgColor = 'bg-yellow-100';
      textColor = 'text-yellow-800';
      label = 'Menunggu';
      break;
    case 'overdue':
      bgColor = 'bg-red-100';
      textColor = 'text-red-800';
      label = 'Terlambat';
      break;
    case 'active':
      bgColor = 'bg-blue-100';
      textColor = 'text-blue-800';
      label = 'Aktif';
      break;
    case 'expiring':
      bgColor = 'bg-orange-100';
      textColor = 'text-orange-800';
      label = 'Hampir Habis';
      break;
    case 'expired':
      bgColor = 'bg-gray-100';
      textColor = 'text-gray-800';
      label = 'Kadaluarsa';
      break;
    case 'converted':
      bgColor = 'bg-purple-100';
      textColor = 'text-purple-800';
      label = 'Sudah Upgrade';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
      {label}
    </span>
  );
};

// Componente Billing Tabs
export const BillingTabs: React.FC<{
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}> = ({ activeTab, onTabChange }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-2 flex border border-red-100">
      <button
        onClick={() => onTabChange('paid')}
        className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
          activeTab === 'paid'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
        }`}
      >
        <span className="flex items-center justify-center">
          <FaFileInvoiceDollar className="mr-2" />
          Invoice & Langganan
        </span>
      </button>
      
      <button
        onClick={() => onTabChange('trial')}
        className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
          activeTab === 'trial'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
        }`}
      >
        <span className="flex items-center justify-center">
          <FaUsers className="mr-2" />
          Free Trial
        </span>
      </button>
    </div>
  );
};

// Componente Stats
export const BillingStatsComponent: React.FC<{ stats: BillingStats, isLoading: boolean }> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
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

// Componente SearchAndFilter
export const SearchAndFilter: React.FC<{
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  activeTab: TabType;
  onClearFilters: () => void;
}> = ({ searchTerm, onSearchChange, statusFilter, onStatusFilterChange, activeTab, onClearFilters }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 flex flex-col md:flex-row gap-4 items-end border border-red-100">
      <div className="flex-1 space-y-1">
        <label className="text-sm text-gray-600">Cari</label>
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={activeTab === 'paid' ? "Cari berdasarkan nama atau invoice" : "Cari berdasarkan nama apotek"}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 pl-10"
          />
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      <div className="w-full md:w-40 space-y-1">
        <label className="text-sm text-gray-600">Status</label>
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
        >
          <option value="">Semua Status</option>
          {activeTab === 'paid' ? (
            <>
              <option value="paid">Lunas</option>
              <option value="pending">Menunggu</option>
              <option value="overdue">Terlambat</option>
            </>
          ) : (
            <>
              <option value="active">Aktif</option>
              <option value="expiring">Hampir Habis</option>
              <option value="expired">Kadaluarsa</option>
              <option value="converted">Sudah Upgrade</option>
            </>
          )}
        </select>
      </div>
      
      <button
        onClick={onClearFilters} 
        className="w-full md:w-auto px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 flex justify-center items-center"
      >
        <FaFilter className="mr-2" />
        Reset Filter
      </button>
    </div>
  );
};

// Additional stub exports to prevent import errors
export const InvoicesTable = () => null;
export const Pagination = () => null; 
export const FreeTrialsTable = () => null;

// Default export to satisfy Next.js page requirements
const BillingComponentsPage = () => {
  return null;
};

export default BillingComponentsPage;
