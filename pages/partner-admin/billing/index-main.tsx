import React, { useState, useEffect, useCallback } from 'react';
import type { ReactElement } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { useToast } from '@chakra-ui/react';
import { FaPlus, FaFileInvoiceDollar, FaUsers } from 'react-icons/fa';

import AdminLayout from '../../../components/layouts/AdminLayout';
import { formatRupiah } from '../../../utils/format';
import { TabType, BillingStats, Invoice, FreeTrialPharmacy } from './types';
import { 
  BillingStatsComponent, 
  SearchAndFilter, 
  InvoicesTable, 
  FreeTrialsTable,
  StatusBadge,
  Pagination
} from './components';

// Data Fallback
const fallbackStats: BillingStats = {
  totalPaid: 25000000,
  countPaid: 15,
  totalPending: 5000000,
  countPending: 3,
  totalOverdue: 2000000,
  countOverdue: 1,
  activeTrials: 5
};

// Mock data untuk invoice
const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-2025-001',
    partnerId: 'P001',
    partnerName: 'Apotek Sehat Sentosa',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'paid',
    createdAt: new Date('2025-04-01'),
    paidAt: new Date('2025-04-03'),
    dueDate: new Date('2025-04-15')
  },
  {
    id: 'INV-2025-002',
    partnerId: 'P002',
    partnerName: 'Apotek Bahagia',
    subscriptionPackage: 'Standard',
    amount: 800000,
    status: 'pending',
    createdAt: new Date('2025-04-05'),
    dueDate: new Date('2025-04-20')
  },
  {
    id: 'INV-2025-003',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'overdue',
    createdAt: new Date('2025-03-15'),
    dueDate: new Date('2025-03-30')
  }
];

// Mock data untuk free trial
const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT001',
    partnerId: 'P004',
    partnerName: 'Apotek Baru Jaya',
    planType: 'Standard',
    startDate: new Date('2025-04-01'),
    endDate: new Date('2025-05-01'),
    daysLeft: 23,
    status: 'active'
  },
  {
    id: 'FT002',
    partnerId: 'P005',
    partnerName: 'Apotek Cemerlang',
    planType: 'Premium',
    startDate: new Date('2025-04-10'),
    endDate: new Date('2025-05-10'),
    daysLeft: 33,
    status: 'active'
  },
  {
    id: 'FT003',
    partnerId: 'P006',
    partnerName: 'Apotek Maju Bersama',
    planType: 'Standard',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2025-04-01'),
    daysLeft: 0,
    status: 'expired'
  },
  {
    id: 'FT004',
    partnerId: 'P007',
    partnerName: 'Apotek Simpang Lima',
    planType: 'Premium',
    startDate: new Date('2025-04-15'),
    endDate: new Date('2025-04-22'),
    daysLeft: 7,
    status: 'expiring'
  },
  {
    id: 'FT005',
    partnerId: 'P008',
    partnerName: 'Apotek Keluarga Sehat',
    planType: 'Standard',
    startDate: new Date('2025-03-10'),
    endDate: new Date('2025-04-10'),
    daysLeft: 0,
    status: 'converted'
  }
];

// Komponen Billing Tabs
const BillingTabs: React.FC<{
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

// Halaman utama
const BillingPage: React.FC = () => {
  const router = useRouter();
  const toast = useToast();
  
  // State untuk tab dan data
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  // State untuk invoice
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [isInvoicesLoading, setIsInvoicesLoading] = useState(true);
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('');
  const [invoiceCurrentPage, setInvoiceCurrentPage] = useState(1);
  const [invoiceTotalPages, setInvoiceTotalPages] = useState(1);
  const invoicesPerPage = 10;

  // State untuk free trial
  const [freeTrialPharmacies, setFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>([]);
  const [filteredFreeTrialPharmacies, setFilteredFreeTrialPharmacies] = 
    useState<FreeTrialPharmacy[]>([]);
  const [isFreeTrialsLoading, setIsFreeTrialsLoading] = useState(true);
  const [freeTrialSearchTerm, setFreeTrialSearchTerm] = useState('');
  const [freeTrialStatusFilter, setFreeTrialStatusFilter] = useState('');
  const [freeTrialCurrentPage, setFreeTrialCurrentPage] = useState(1);
  const [freeTrialTotalPages, setFreeTrialTotalPages] = useState(1);
  const freeTrialsPerPage = 10;

  // Fungsi pagination
  const paginate = (items: any[], page: number, perPage: number) => {
    const startIndex = (page - 1) * perPage;
    return items.slice(startIndex, startIndex + perPage);
  };

  // Fungsi untuk membersihkan filter invoice
  const clearInvoiceFilters = () => {
    setInvoiceSearchTerm('');
    setInvoiceStatusFilter('');
    setFilteredInvoices(invoices);
    setInvoiceCurrentPage(1);
  };

  // Fungsi untuk membersihkan filter free trial
  const clearFreeTrialFilters = () => {
    setFreeTrialSearchTerm('');
    setFreeTrialStatusFilter('');
    setFilteredFreeTrialPharmacies(freeTrialPharmacies);
    setFreeTrialCurrentPage(1);
  };

  // Function untuk view invoice detail
  const viewInvoiceDetails = (id: string) => {
    router.push(`/partner-admin/billing/invoice/${id}`);
  };

  // Function untuk download invoice
  const downloadInvoice = (id: string) => {
    // Implementasi download invoice (contoh)
    toast({
      title: 'Download Berhasil',
      description: `Invoice ${id} telah berhasil diunduh`,
      status: 'success',
      duration: 3000,
      isClosable: true,
      position: 'top-right',
    });
  };

  // Function untuk view free trial detail
  const viewFreeTrialDetails = (id: string) => {
    router.push(`/partner-admin/billing/free-trial/${id}`);
  };

  // Function untuk convert trial ke paid
  const convertTrialToPaid = async (id: string) => {
    try {
      setIsFreeTrialsLoading(true);
      // Panggil API untuk konversi trial ke berbayar
      await axios.post('/api/billing/convert-trial', { id });
      
      toast({
        title: 'Berhasil Diupgrade',
        description: 'Apotek telah berhasil diupgrade ke langganan berbayar',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refresh data
      fetchFreeTrialPharmacies();
      fetchInvoices();
      fetchStats();
    } catch (error) {
      console.error('Error converting trial:', error);
      toast({
        title: 'Gagal Mengupgrade',
        description: 'Terjadi kesalahan saat mengupgrade apotek',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };

  // Function untuk extend free trial
  const extendFreeTrial = async (id: string) => {
    try {
      setIsFreeTrialsLoading(true);
      
      // Dialog konfirmasi untuk jumlah hari
      const days = window.prompt('Masukkan jumlah hari perpanjangan:', '30');
      if (!days || isNaN(Number(days))) return;
      
      // Panggil API untuk perpanjang trial
      await axios.post('/api/billing/extend-trial', { id, days: Number(days) });
      
      toast({
        title: 'Masa Uji Coba Diperpanjang',
        description: `Masa uji coba berhasil diperpanjang ${days} hari`,
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refresh data
      fetchFreeTrialPharmacies();
      fetchStats();
    } catch (error) {
      console.error('Error extending trial:', error);
      toast({
        title: 'Gagal Memperpanjang',
        description: 'Terjadi kesalahan saat memperpanjang masa uji coba',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };

  // Function untuk proses pembayaran invoice
  const payInvoice = async (id: string) => {
    try {
      setIsInvoicesLoading(true);
      
      // Panggil API untuk bayar invoice
      await axios.post('/api/billing/pay-invoice', { id });
      
      toast({
        title: 'Pembayaran Berhasil',
        description: 'Invoice telah berhasil dibayar',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refresh data
      fetchInvoices();
      fetchStats();
    } catch (error) {
      console.error('Error paying invoice:', error);
      toast({
        title: 'Pembayaran Gagal',
        description: 'Terjadi kesalahan saat memproses pembayaran',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsInvoicesLoading(false);
    }
  };

  // Fetch data statistik
  const fetchStats = useCallback(async () => {
    setIsStatsLoading(true);
    try {
      const response = await axios.get('/api/billing/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Gunakan data fallback
      setStats(fallbackStats);
      toast({
        title: 'Tidak dapat memuat statistik',
        description: 'Menggunakan data lokal sebagai fallback',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsStatsLoading(false);
    }
  }, [toast]);

  // Fetch data invoice
  const fetchInvoices = useCallback(async () => {
    setIsInvoicesLoading(true);
    try {
      const response = await axios.get('/api/billing/invoices');
      const data = response.data;
      setInvoices(data);
      setFilteredInvoices(data);
      setInvoiceTotalPages(Math.ceil(data.length / invoicesPerPage));
    } catch (error) {
      console.error('Error fetching invoices:', error);
      // Gunakan data fallback
      setInvoices(fallbackInvoices);
      setFilteredInvoices(fallbackInvoices);
      setInvoiceTotalPages(Math.ceil(fallbackInvoices.length / invoicesPerPage));
      toast({
        title: 'Tidak dapat memuat invoice',
        description: 'Menggunakan data lokal sebagai fallback',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsInvoicesLoading(false);
    }
  }, [toast]);

  // Fetch data free trial
  const fetchFreeTrialPharmacies = useCallback(async () => {
    setIsFreeTrialsLoading(true);
    try {
      const response = await axios.get('/api/billing/free-trials');
      const data = response.data;
      setFreeTrialPharmacies(data);
      setFilteredFreeTrialPharmacies(data);
      setFreeTrialTotalPages(Math.ceil(data.length / freeTrialsPerPage));
    } catch (error) {
      console.error('Error fetching free trials:', error);
      // Gunakan data fallback
      setFreeTrialPharmacies(fallbackTrials);
      setFilteredFreeTrialPharmacies(fallbackTrials);
      setFreeTrialTotalPages(Math.ceil(fallbackTrials.length / freeTrialsPerPage));
      toast({
        title: 'Tidak dapat memuat data trial',
        description: 'Menggunakan data lokal sebagai fallback',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  }, [toast]);

  // Filter invoice berdasarkan search dan status
  useEffect(() => {
    if (invoices.length > 0) {
      let filtered = [...invoices];
      
      // Filter berdasarkan search
      if (invoiceSearchTerm) {
        const term = invoiceSearchTerm.toLowerCase();
        filtered = filtered.filter(
          (invoice) => 
            invoice.id.toLowerCase().includes(term) ||
            invoice.partnerName.toLowerCase().includes(term)
        );
      }
      
      // Filter berdasarkan status
      if (invoiceStatusFilter) {
        filtered = filtered.filter(
          (invoice) => invoice.status === invoiceStatusFilter
        );
      }
      
      setFilteredInvoices(filtered);
      setInvoiceTotalPages(Math.ceil(filtered.length / invoicesPerPage));
      setInvoiceCurrentPage(1); // Reset ke halaman pertama saat filter berubah
    }
  }, [invoiceSearchTerm, invoiceStatusFilter, invoices, invoicesPerPage]);
  
  // Filter free trial pharmacies berdasarkan search dan status
  useEffect(() => {
    if (freeTrialPharmacies.length > 0) {
      let filtered = [...freeTrialPharmacies];
      
      // Filter berdasarkan search
      if (freeTrialSearchTerm) {
        const term = freeTrialSearchTerm.toLowerCase();
        filtered = filtered.filter(
          (pharmacy) => pharmacy.partnerName.toLowerCase().includes(term)
        );
      }
      
      // Filter berdasarkan status
      if (freeTrialStatusFilter) {
        filtered = filtered.filter(
          (pharmacy) => pharmacy.status === freeTrialStatusFilter
        );
      }
      
      setFilteredFreeTrialPharmacies(filtered);
      setFreeTrialTotalPages(Math.ceil(filtered.length / freeTrialsPerPage));
      setFreeTrialCurrentPage(1); // Reset ke halaman pertama saat filter berubah
    }
  }, [freeTrialSearchTerm, freeTrialStatusFilter, freeTrialPharmacies, freeTrialsPerPage]);

  // Load data saat halaman pertama kali dimuat dan saat tab berubah
  useEffect(() => {
    fetchStats();
    
    if (activeTab === 'paid') {
      fetchInvoices();
    } else {
      fetchFreeTrialPharmacies();
    }
  }, [activeTab, fetchStats, fetchInvoices, fetchFreeTrialPharmacies]);

  // Paginasi data invoice dan free trial
  const paginatedInvoices = paginate(
    filteredInvoices,
    invoiceCurrentPage,
    invoicesPerPage
  );
  
  const paginatedFreeTrials = paginate(
    filteredFreeTrialPharmacies,
    freeTrialCurrentPage,
    freeTrialsPerPage
  );

  return (
    <AdminLayout>
      <div className="space-y-6 p-6">
        {/* Header dan Tombol Tambah */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Manajemen Billing</h1>
          <div className="flex space-x-2">
            <button 
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-lg hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              onClick={() => router.push('/partner-admin/billing/create-invoice')}
            >
              <FaPlus className="inline-block mr-2" />
              Buat Invoice Baru
            </button>
            <button 
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-lg hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              onClick={() => router.push('/partner-admin/billing/add-free-trial')}
            >
              <FaPlus className="inline-block mr-2" />
              Tambah Free Trial
            </button>
          </div>
        </div>
        
        {/* Statistik Billing */}
        <BillingStatsComponent stats={stats} isLoading={isStatsLoading} />
        
        {/* Tab Navigation */}
        <BillingTabs activeTab={activeTab} onTabChange={setActiveTab} />
        
        {/* Search and Filter */}
        {activeTab === 'paid' ? (
          <SearchAndFilter
            searchTerm={invoiceSearchTerm}
            onSearchChange={setInvoiceSearchTerm}
            statusFilter={invoiceStatusFilter}
            onStatusFilterChange={setInvoiceStatusFilter}
            activeTab={activeTab}
            onClearFilters={clearInvoiceFilters}
          />
        ) : (
          <SearchAndFilter
            searchTerm={freeTrialSearchTerm}
            onSearchChange={setFreeTrialSearchTerm}
            statusFilter={freeTrialStatusFilter}
            onStatusFilterChange={setFreeTrialStatusFilter}
            activeTab={activeTab}
            onClearFilters={clearFreeTrialFilters}
          />
        )}
        
        {/* Content Container */}
        <div className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
          {/* Content Based on Active Tab */}
          {activeTab === 'paid' ? (
            <div className="p-4">
              <InvoicesTable
                invoices={paginatedInvoices}
                loading={isInvoicesLoading} 
                onPayInvoice={payInvoice}
                onViewDetails={viewInvoiceDetails}
                onDownload={downloadInvoice}
              />
              
              {/* Pagination */}
              {filteredInvoices.length > invoicesPerPage && (
                <Pagination
                  currentPage={invoiceCurrentPage}
                  totalPages={invoiceTotalPages}
                  onPageChange={setInvoiceCurrentPage}
                />
              )}
            </div>
          ) : (
            <div className="p-4">
              <FreeTrialsTable 
                freeTrials={paginatedFreeTrials}
                loading={isFreeTrialsLoading}
                onConvertTrial={convertTrialToPaid}
                onExtendTrial={extendFreeTrial}
                onViewDetails={viewFreeTrialDetails}
              />
              
              {/* Pagination */}
              {filteredFreeTrialPharmacies.length > freeTrialsPerPage && (
                <Pagination
                  currentPage={freeTrialCurrentPage}
                  totalPages={freeTrialTotalPages}
                  onPageChange={setFreeTrialCurrentPage}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

// Konfigurasi layout untuk Next.js
BillingPage.getLayout = (page: ReactElement) => {
  return page;
};

export default BillingPage;
