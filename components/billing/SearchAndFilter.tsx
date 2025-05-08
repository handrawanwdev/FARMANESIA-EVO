import React from 'react';
import { FaSearch, FaFilter } from 'react-icons/fa';

interface SearchAndFilterProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterStatus: string;
  setFilterStatus: (value: string) => void;
  filterPeriod: string;
  setFilterPeriod: (value: string) => void;
  clearFilters: () => void;
  activeTab: 'paid' | 'trial';
}

const SearchAndFilter: React.FC<SearchAndFilterProps> = ({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  filterPeriod,
  setFilterPeriod,
  clearFilters,
  activeTab
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 flex flex-col md:flex-row gap-4 items-end border border-red-100">
      <div className="flex-1 space-y-1">
        <label className="text-sm text-gray-600">Cari</label>
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={activeTab === 'paid' 
              ? "Cari berdasarkan ID atau nama partner..." 
              : "Cari berdasarkan nama apotek atau kontak..."}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </div>
      </div>
      
      {activeTab === 'paid' && (
        <>
          <div className="md:w-48 space-y-1">
            <label className="text-sm text-gray-600">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              <option value="paid">Dibayar</option>
              <option value="pending">Pending</option>
              <option value="overdue">Jatuh Tempo</option>
              <option value="canceled">Dibatalkan</option>
            </select>
          </div>
          
          <div className="md:w-48 space-y-1">
            <label className="text-sm text-gray-600">Periode</label>
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Periode</option>
              <option value="1 Bulan">1 Bulan</option>
              <option value="3 Bulan">3 Bulan</option>
              <option value="6 Bulan">6 Bulan</option>
              <option value="1 Tahun">1 Tahun</option>
            </select>
          </div>
        </>
      )}
      
      <button 
        onClick={clearFilters}
        className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center text-gray-700"
      >
        <FaFilter className="mr-2" /> Reset Filter
      </button>
    </div>
  );
};

export default SearchAndFilter;
