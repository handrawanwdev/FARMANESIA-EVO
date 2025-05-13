import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { 
  FiDownload, FiCheck, FiDollarSign, FiClock, 
  FiAlertTriangle, FiCalendar, FiSearch, FiFilter 
} from 'react-icons/fi';
import { FaChevronLeft, FaChevronRight, FaFileInvoiceDollar, FaStore, FaPlus } from 'react-icons/fa';
import { useSession } from 'next-auth/react';

// API Service untuk menangani autentikasi dengan benar
import billingApi from './services/api';

// Layout
import AdminLayout from '../../../components/layouts/AdminLayout';

// Import components
import BillingStatsComponent from './components/BillingStats';
import BillingTabs from './components/BillingTabs';
import InvoicesTable from './components/InvoicesTable';
import FreeTrialsTable from './components/FreeTrialsTable';
import SearchAndFilter from './components/SearchAndFilter';
import Pagination from './components/Pagination';
import StatusBadge from './components/StatusBadge';

// Types
import { BillingStats, Invoice, FreeTrialPharmacy, TabType } from './types';

// Fallback data
import { fallbackStats, fallbackInvoices, fallbackTrials } from './data';

// Main page component
const BillingPage: NextPage = () => {
  // Router and navigation
  const router = useRouter();
  const { data: session } = useSession();
  
  // State management
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Data states
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const [invoices, setInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [freeTrials, setFreeTrials] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  
  // Filtering and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [filteredTrials, setFilteredTrials] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch billing statistics
  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const data = await billingApi.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching billing stats:', error);
      // Menggunakan data fallback (sudah dihandle di service)
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch invoices
  const fetchInvoices = async () => {
    try {
      setIsLoading(true);
      const data = await billingApi.getInvoices();
      setInvoices(data);
      setFilteredInvoices(data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      // Fallback data sudah dihandle di service
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch free trial pharmacies
  const fetchFreeTrials = async () => {
    try {
      setIsLoading(true);
      const data = await billingApi.getFreeTrials();
      setFreeTrials(data);
      setFilteredTrials(data);
    } catch (error) {
      console.error('Error fetching free trials:', error);
      // Fallback data sudah dihandle di service
    } finally {
      setIsLoading(false);
    }
  };

  // Handle payment for an invoice
  const handlePayInvoice = async (id: string) => {
    try {
      setIsProcessing(true);
      const success = await billingApi.payInvoice(id);
      if (success) {
        // Refresh invoices after payment
        await fetchInvoices();
        await fetchStats();
        setSuccessMessage('Invoice paid successfully!');
      } else {
        setErrorMessage('Failed to process payment. Please try again.');
      }
    } catch (error) {
      console.error('Error paying invoice:', error);
      setErrorMessage('Failed to process payment. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle converting a free trial to paid
  const handleConvertTrial = async (id: string) => {
    try {
      setIsProcessing(true);
      const success = await billingApi.convertTrial(id);
      if (success) {
        // Refresh data after conversion
        await fetchFreeTrials();
        await fetchInvoices();
        await fetchStats();
        setSuccessMessage('Free trial converted to paid successfully!');
      } else {
        setErrorMessage('Failed to convert free trial. Please try again.');
      }
    } catch (error) {
      console.error('Error converting free trial:', error);
      setErrorMessage('Failed to convert free trial. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle extending a free trial
  const handleExtendTrial = async (id: string) => {
    try {
      setIsProcessing(true);
      const success = await billingApi.extendTrial(id, 30);
      if (success) {
        // Refresh free trials after extension
        await fetchFreeTrials();
        await fetchStats();
        setSuccessMessage('Free trial extended successfully!');
      } else {
        setErrorMessage('Failed to extend free trial. Please try again.');
      }
    } catch (error) {
      console.error('Error extending free trial:', error);
      setErrorMessage('Failed to extend free trial. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  // Get current items for pagination
  const getCurrentItems = (items: Invoice[] | FreeTrialPharmacy[]) => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return items.slice(indexOfFirstItem, indexOfLastItem);
  };
  
  // Update filtered data when search or filter changes
  useEffect(() => {
    if (activeTab === 'paid') {
      let filtered = [...invoices];
      
      // Apply search filter
      if (searchTerm) {
        filtered = filtered.filter(
          (invoice) =>
            invoice.partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.id.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      // Apply status filter
      if (statusFilter !== 'all') {
        filtered = filtered.filter((invoice) => invoice.status === statusFilter);
      }
      
      setFilteredInvoices(filtered);
      setTotalPages(Math.ceil(filtered.length / itemsPerPage));
      setCurrentPage(1); // Reset to first page when filters change
    } else {
      let filtered = [...freeTrials];
      
      // Apply search filter
      if (searchTerm) {
        filtered = filtered.filter(
          (trial) =>
            trial.partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            trial.id.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      // Apply status filter
      if (statusFilter !== 'all') {
        filtered = filtered.filter((trial) => trial.status === statusFilter);
      }
      
      setFilteredTrials(filtered);
      setTotalPages(Math.ceil(filtered.length / itemsPerPage));
      setCurrentPage(1); // Reset to first page when filters change
    }
  }, [searchTerm, statusFilter, invoices, freeTrials, activeTab, itemsPerPage]);
  
  // Fetch data when tab changes
  useEffect(() => {
    fetchStats();
    
    if (activeTab === 'paid') {
      fetchInvoices();
    } else {
      fetchFreeTrials();
    }
    
    // Reset filters and pagination when changing tabs
    clearFilters();
    setCurrentPage(1);
  }, [activeTab]);
  
  // Initial data fetch
  useEffect(() => {
    fetchStats();
    fetchInvoices();
    fetchFreeTrials();
  }, []);

  return (
    <AdminLayout>
      <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Billing</h1>
        <p className="text-gray-600">Kelola faktur dan uji coba gratis</p>
      </div>
      
      {/* Billing Stats */}
      <BillingStatsComponent stats={stats} isLoading={isLoading} />
      
      {/* Main Content */}
      <div className="mt-6 bg-white rounded-lg border border-red-100 shadow-sm overflow-hidden">
        {/* Tabs */}
        <BillingTabs activeTab={activeTab} onTabChange={setActiveTab} />
        
        <div className="p-4">
          {/* Search and Filter */}
          <SearchAndFilter 
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            activeTab={activeTab}
            onClearFilters={clearFilters}
          />
          
          {/* Tables */}
          {activeTab === 'paid' ? (
            <div>
              <div className="flex items-center mb-4">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white mr-3">
                  <FaFileInvoiceDollar className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">Faktur Berlangganan</h2>
                  <p className="text-sm text-gray-600">Kelola faktur langganan untuk semua apotek mitra</p>
                </div>
              </div>
              
              <InvoicesTable 
                invoices={getCurrentItems(filteredInvoices) as Invoice[]}
                loading={isLoading}
                onPayInvoice={handlePayInvoice}
                onViewDetails={(id) => router.push(`/partner-admin/billing/invoices/${id}`)}
                onDownload={(id) => window.open(`/api/billing/invoices/${id}/download`, '_blank')}
              />
              
              {!isLoading && filteredInvoices.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">Tidak ada faktur yang ditemukan</p>
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="flex items-center mb-4">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white mr-3">
                  <FaStore className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">Uji Coba Gratis</h2>
                  <p className="text-sm text-gray-600">Kelola apotek dalam masa uji coba gratis</p>
                </div>
              </div>
              
              <FreeTrialsTable 
                freeTrials={getCurrentItems(filteredTrials) as FreeTrialPharmacy[]}
                loading={isLoading}
                onConvertTrial={handleConvertTrial}
                onExtendTrial={handleExtendTrial}
                onViewDetails={(id) => router.push(`/partner-admin/billing/free-trials/${id}`)}
              />
              
              {!isLoading && filteredTrials.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">Tidak ada uji coba gratis yang ditemukan</p>
                </div>
              )}
            </div>
          )}
          
          {/* Pagination */}
          {((activeTab === 'paid' && filteredInvoices.length > 0) || 
            (activeTab === 'trial' && filteredTrials.length > 0)) && (
            <div className="mt-4">
              <Pagination 
                currentPage={currentPage} 
                totalPages={totalPages} 
                onPageChange={setCurrentPage} 
              />
            </div>
          )}
        </div>
      </div>
    </div>
    </AdminLayout>
  );
};

export default BillingPage;
