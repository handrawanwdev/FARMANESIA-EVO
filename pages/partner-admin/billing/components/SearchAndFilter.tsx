import React from 'react';
import { FaSearch, FaFilter } from 'react-icons/fa';

type TabType = 'paid' | 'trial';

interface SearchAndFilterProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  activeTab: TabType;
  onClearFilters: () => void;
}

const SearchAndFilter: React.FC<SearchAndFilterProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  activeTab,
  onClearFilters
}) => {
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

export default SearchAndFilter;
