import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import CustomerStatisticsCard from '@/components/customers/cards/CustomerStatisticsCard';
import CustomerCharts from '@/components/customers/charts/CustomerCharts';
import CustomerCard from '@/components/customers/cards/CustomerCard';
import { Customer, CustomerSummary } from '@/types/customer';
import { mockCustomers, mockCustomerSummary, mockCustomerChartData } from '@/data/mockCustomers';
import { FaSearch, FaUserPlus, FaListAlt, FaChartBar, FaFileExport } from 'react-icons/fa';

const CRMModuleEnhanced: React.FC = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [statistics, setStatistics] = useState<CustomerSummary | null>(null);
  const [topCustomers, setTopCustomers] = useState<Customer[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFromMock, setIsFromMock] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch customer statistics
        const response = await fetch('/api/customers/statistics');
        if (!response.ok) {
          throw new Error('Failed to fetch customer statistics');
        }
        
        const data = await response.json();
        setStatistics(data);
        setTopCustomers(data.topSpenders || []);
        setRecentCustomers(data.recentCustomers || []);
        setIsFromMock(data.isFromMock || false);
      } catch (error) {
        console.error('Error fetching customer data:', error);
        // Fallback to mock data
        setStatistics(mockCustomerSummary);
        setTopCustomers(mockCustomerSummary.topSpenders);
        setRecentCustomers(mockCustomerSummary.recentCustomers);
        setIsFromMock(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = () => {
    if (searchTerm.trim()) {
      router.push(`/customers/list?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleExport = () => {
    // In a real implementation, this would export customer data to CSV/Excel
    alert('Fitur ekspor data pelanggan akan segera tersedia');
  };

  return (
    <div className="space-y-6">
      {/* Header with action buttons */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard Pelanggan</h1>
          <p className="text-gray-500">Analisis dan pengelolaan data pelanggan</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => router.push('/customers/new')}
            className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md flex items-center gap-2"
          >
            <FaUserPlus />
            <span className="hidden md:inline">Pelanggan Baru</span>
          </button>
          
          <button 
            onClick={() => router.push('/customers/list')}
            className="px-4 py-2 border border-red-200 bg-white text-red-600 rounded-md flex items-center gap-2 hover:bg-red-50"
          >
            <FaListAlt />
            <span className="hidden md:inline">Daftar Pelanggan</span>
          </button>
          
          <button 
            onClick={() => router.push('/customers/reports')}
            className="px-4 py-2 border border-red-200 bg-white text-red-600 rounded-md flex items-center gap-2 hover:bg-red-50"
          >
            <FaChartBar />
            <span className="hidden md:inline">Laporan</span>
          </button>
          
          <button 
            onClick={handleExport}
            className="px-4 py-2 border border-red-200 bg-white text-red-600 rounded-md flex items-center gap-2 hover:bg-red-50"
          >
            <FaFileExport />
            <span className="hidden md:inline">Ekspor Data</span>
          </button>
        </div>
      </div>
      
      {/* Search Bar */}
      <div className="bg-white border border-red-100 rounded-lg shadow-sm p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Cari pelanggan berdasarkan nama, nomor telepon, atau email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <button
            onClick={handleSearch}
            className="absolute inset-y-0 right-0 px-6 text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-r-lg"
          >
            Cari
          </button>
        </div>
      </div>
      
      {/* Statistics Cards */}
      {statistics && (
        <CustomerStatisticsCard statistics={statistics} isLoading={isLoading} />
      )}
      
      {/* Charts */}
      <CustomerCharts chartData={mockCustomerChartData} isLoading={isLoading} />
      
      {/* Top Customers and Recent Customers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Top Customers */}
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Pelanggan Teratas</h2>
            <p className="text-sm text-gray-500">Berdasarkan total belanja</p>
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={`top-skeleton-${i}`} className="bg-white border border-red-100 rounded-lg shadow-sm p-4 animate-pulse">
                  <div className="h-6 bg-gray-200 w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 w-1/2"></div>
                </div>
              ))}
            </div>
          ) : topCustomers.length > 0 ? (
            <div className="space-y-4">
              {topCustomers.map((customer) => (
                <CustomerCard key={customer.id} customer={customer} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6 text-center">
              <p className="text-gray-500">Tidak ada data pelanggan teratas</p>
            </div>
          )}
        </div>
        
        {/* Recent Customers */}
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Pelanggan Terbaru</h2>
            <p className="text-sm text-gray-500">Berdasarkan tanggal pendaftaran</p>
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={`recent-skeleton-${i}`} className="bg-white border border-red-100 rounded-lg shadow-sm p-4 animate-pulse">
                  <div className="h-6 bg-gray-200 w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 w-1/2"></div>
                </div>
              ))}
            </div>
          ) : recentCustomers.length > 0 ? (
            <div className="space-y-4">
              {recentCustomers.map((customer) => (
                <CustomerCard key={customer.id} customer={customer} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6 text-center">
              <p className="text-gray-500">Tidak ada data pelanggan terbaru</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Data Source Indicator */}
      {isFromMock && (
        <div className="mt-4 text-center">
          <div className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-sm">
            Informasi ditampilkan menggunakan data simulasi
          </div>
        </div>
      )}
    </div>
  );
};

export default CRMModuleEnhanced;
