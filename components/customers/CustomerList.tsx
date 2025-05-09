import React, { useState } from 'react';
import { Customer } from '@/types/customer';
import CustomerCard from './cards/CustomerCard';
import { FaSearch, FaFilter, FaSortAmountDown } from 'react-icons/fa';

interface CustomerListProps {
  customers: Customer[];
  isLoading?: boolean;
  onSearch?: (query: string) => void;
  onFilter?: (filter: CustomerFilter) => void;
}

export interface CustomerFilter {
  membershipLevel?: string;
  isActive?: boolean;
  sortBy?: 'name' | 'registrationDate' | 'totalSpent';
  sortOrder?: 'asc' | 'desc';
}

const CustomerList: React.FC<CustomerListProps> = ({
  customers,
  isLoading = false,
  onSearch,
  onFilter
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filter, setFilter] = useState<CustomerFilter>({
    sortBy: 'totalSpent',
    sortOrder: 'desc'
  });

  // Handle search
  const handleSearch = () => {
    if (onSearch) {
      onSearch(searchQuery);
    }
  };

  // Handle keypress for search
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Handle filter change
  const handleFilterChange = (newFilter: Partial<CustomerFilter>) => {
    const updatedFilter = { ...filter, ...newFilter };
    setFilter(updatedFilter);
    
    if (onFilter) {
      onFilter(updatedFilter);
    }
  };

  return (
    <div>
      {/* Search and Filter Bar */}
      <div className="mb-6 bg-white border border-red-100 rounded-lg shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari pelanggan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <button
                onClick={handleSearch}
                className="absolute inset-y-0 right-0 px-4 text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-r-md"
              >
                Cari
              </button>
            </div>
          </div>

          {/* Filter Button */}
          <div>
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-red-200 rounded-md text-red-600 hover:bg-red-50"
            >
              <FaFilter className="text-red-500" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {/* Filter Options */}
        {isFilterOpen && (
          <div className="mt-4 p-4 border-t border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Membership Level Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Level Keanggotaan
                </label>
                <select
                  value={filter.membershipLevel || ''}
                  onChange={(e) => handleFilterChange({ membershipLevel: e.target.value || undefined })}
                  className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Semua Level</option>
                  <option value="BRONZE">Bronze</option>
                  <option value="SILVER">Silver</option>
                  <option value="GOLD">Gold</option>
                  <option value="PLATINUM">Platinum</option>
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={filter.isActive === undefined ? '' : filter.isActive ? 'active' : 'inactive'}
                  onChange={(e) => {
                    const value = e.target.value;
                    let isActive;
                    if (value === 'active') isActive = true;
                    else if (value === 'inactive') isActive = false;
                    else isActive = undefined;
                    
                    handleFilterChange({ isActive });
                  }}
                  className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="inactive">Tidak Aktif</option>
                </select>
              </div>

              {/* Sort Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Urutkan Berdasarkan
                </label>
                <div className="flex gap-2">
                  <select
                    value={`${filter.sortBy || 'totalSpent'}-${filter.sortOrder || 'desc'}`}
                    onChange={(e) => {
                      const [sortBy, sortOrder] = e.target.value.split('-') as [
                        'name' | 'registrationDate' | 'totalSpent', 
                        'asc' | 'desc'
                      ];
                      handleFilterChange({ sortBy, sortOrder });
                    }}
                    className="flex-1 p-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  >
                    <option value="name-asc">Nama (A-Z)</option>
                    <option value="name-desc">Nama (Z-A)</option>
                    <option value="registrationDate-desc">Terbaru</option>
                    <option value="registrationDate-asc">Terlama</option>
                    <option value="totalSpent-desc">Total Belanja (Tertinggi)</option>
                    <option value="totalSpent-asc">Total Belanja (Terendah)</option>
                  </select>
                  <button
                    className="p-2 border border-red-200 rounded-md text-red-600 hover:bg-red-50"
                    onClick={() => handleFilterChange({
                      sortOrder: filter.sortOrder === 'asc' ? 'desc' : 'asc'
                    })}
                  >
                    <FaSortAmountDown className={filter.sortOrder === 'asc' ? 'transform rotate-180' : ''} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Customer Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, index) => (
            <div 
              key={`skeleton-${index}`} 
              className="bg-white border border-red-100 rounded-lg shadow-sm p-4 animate-pulse"
            >
              <div className="h-2 bg-gray-300 rounded w-full mb-4"></div>
              <div className="h-5 bg-gray-300 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-5 bg-gray-300 rounded w-1/3 mb-2"></div>
              <div className="mt-4 flex space-x-2">
                <div className="h-8 bg-gray-300 rounded flex-1"></div>
                <div className="h-8 bg-gray-200 rounded flex-1"></div>
              </div>
            </div>
          ))}
        </div>
      ) : customers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map((customer) => (
            <CustomerCard key={customer.id} customer={customer} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 bg-white border border-red-100 rounded-lg shadow-sm">
          <FaSearch className="mx-auto text-red-300 text-4xl mb-3" />
          <h3 className="text-lg font-medium text-gray-700 mb-1">Tidak ada pelanggan ditemukan</h3>
          <p className="text-gray-500">Coba ubah filter atau kata kunci pencarian</p>
        </div>
      )}
    </div>
  );
};

export default CustomerList;
