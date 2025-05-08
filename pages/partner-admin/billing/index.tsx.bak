import React, { useState, useEffect } from 'react';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { 
  FaFileInvoiceDollar, FaSearch, FaFilter, FaPlus, 
  FaDownload, FaSortAmountDown, FaExclamationTriangle, 
  FaCheckCircle, FaTimesCircle, FaBell, FaCalendarAlt,
  FaStore, FaEye, FaCreditCard, FaQrcode, FaUniversity,
  FaMoneyBill, FaReceipt, FaArrowRight, FaUsers,
  FaRegCreditCard
} from 'react-icons/fa';
import Link from 'next/link';
import { 
  createSubscriptionInvoice, 
  getPaymentLink, 
  getSubscriptionPlans,
  formatPlanName,
  XenditSubscriptionPlan,
  XenditInvoice,
  PaymentLink
} from '@/services/xendit-subscription-service';
import { useRouter } from 'next/router';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@chakra-ui/react';

// Define invoice interface
interface Invoice {
  id: string;
  partner: string;
  amount: number;
  status: string;
  issueDate: string;
  dueDate: string;
  paidDate: string | null;
  plan: string;
  period: string;
  partnerType: string;
  paymentMethod: string;
}

// Define partner interface
interface Partner {
  id: string;
  name: string;
}

// Define free trial pharmacy interface
interface FreeTrialPharmacy {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  daysLeft: number;
  planType: string;
  modules: string[];
  location: string;
  contactPerson: string;
  phoneNumber: string;
}

// Status Badge Component
const StatusBadge = ({ status }: { status: string }) => {
  const getStatusStyle = () => {
    switch(status) {
      case 'paid': 
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': 
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'overdue': 
        return 'bg-red-100 text-red-800 border-red-200';
      case 'canceled': 
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default: 
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  return (
    <span className={`text-xs px-2 py-1 rounded-full border ${getStatusStyle()}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const BillingPage = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Free Trial pharmacies state
  const [freeTrialPharmacies, setFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>([]);
  const [filteredFreeTrialPharmacies, setFilteredFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>([]);
  
  // Tab state management
  const [activeTab, setActiveTab] = useState<'paid' | 'trial'>('paid');
  
  // Xendit integration states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('VIRTUAL_ACCOUNT');
  const [paymentLink, setPaymentLink] = useState<PaymentLink | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [subscriptionPlans, setSubscriptionPlans] = useState<XenditSubscriptionPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<XenditSubscriptionPlan | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  
  const router = useRouter();
  
  // Fetch subscription plans
  useEffect(() => {
    const fetchSubscriptionPlans = async () => {
      try {
        const plans = await getSubscriptionPlans();
        setSubscriptionPlans(plans);
        if (plans.length > 0) {
          setSelectedPlan(plans[0]);
        }
      } catch (error) {
        console.error('Error fetching subscription plans:', error);
      }
    };
    
    fetchSubscriptionPlans();
  }, []);
  
  // Fetch invoice data
  useEffect(() => {
    const fetchInvoices = async () => {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock invoice data
      const mockInvoices: Invoice[] = [
        {
          id: 'INV-001-2025',
          partner: 'Apotek Sehat Selalu',
          amount: 1500000,
          status: 'paid',
          issueDate: '01 Apr 2025',
          dueDate: '15 Apr 2025',
          paidDate: '10 Apr 2025',
          plan: 'Premium',
          period: '1 Bulan',
          partnerType: 'pusat',
          paymentMethod: 'Bank Transfer'
        },
        {
          id: 'INV-002-2025',
          partner: 'Apotek Sehat Selalu - Cabang Kemayoran',
          amount: 1000000,
          status: 'paid',
          issueDate: '01 Apr 2025',
          dueDate: '15 Apr 2025',
          paidDate: '12 Apr 2025',
          plan: 'Premium',
          period: '1 Bulan',
          partnerType: 'cabang',
          paymentMethod: 'Bank Transfer'
        },
        {
          id: 'INV-003-2025',
          partner: 'Farmasi Utama',
          amount: 750000,
          status: 'pending',
          issueDate: '15 Apr 2025',
          dueDate: '30 Apr 2025',
          paidDate: null,
          plan: 'Basic',
          period: '1 Bulan',
          partnerType: 'pusat',
          paymentMethod: 'Virtual Account'
        },
        {
          id: 'INV-004-2025',
          partner: 'Kimia Farma Cabang X',
          amount: 2250000,
          status: 'overdue',
          issueDate: '01 Apr 2025',
          dueDate: '15 Apr 2025',
          paidDate: null,
          plan: 'Enterprise',
          period: '1 Bulan',
          partnerType: 'franchise',
          paymentMethod: 'Credit Card'
        },
        {
          id: 'INV-005-2025',
          partner: 'Apotek Medika Sentosa',
          amount: 1250000,
          status: 'paid',
          issueDate: '15 Apr 2025',
          dueDate: '30 Apr 2025',
          paidDate: '20 Apr 2025',
          plan: 'Pro',
          period: '1 Bulan',
          partnerType: 'mitra',
          paymentMethod: 'QRIS'
        },
        {
          id: 'INV-006-2025',
          partner: 'Apotek Sehat Sentosa',
          amount: 1500000,
          status: 'pending',
          issueDate: '15 Apr 2025',
          dueDate: '30 Apr 2025',
          paidDate: null,
          plan: 'Premium',
          period: '1 Bulan',
          partnerType: 'pusat',
          paymentMethod: 'Virtual Account'
        },
        {
          id: 'INV-007-2025',
          partner: 'Apotek Jaya Abadi',
          amount: 750000,
          status: 'overdue',
          issueDate: '01 Apr 2025',
          dueDate: '15 Apr 2025',
          paidDate: null,
          plan: 'Basic',
          period: '1 Bulan',
          partnerType: 'pusat',
          paymentMethod: 'Bank Transfer'
        }
      ];
      
      setInvoices(mockInvoices);
      setFilteredInvoices(mockInvoices);
      setIsLoading(false);
    };
    
    fetchInvoices();
  }, []);
  
  // Fetch free trial pharmacies
  useEffect(() => {
    const fetchFreeTrialPharmacies = async () => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock free trial pharmacy data
      const mockFreeTrialPharmacies: FreeTrialPharmacy[] = [
        {
          id: 'TRIAL-001',
          name: 'Apotek Sehat Sentosa',
          startDate: '20 Apr 2025',
          endDate: '20 May 2025',
          daysLeft: 14,
          planType: 'Premium',
          modules: ['Inventory', 'POS', 'Finance', 'CRM'],
          location: 'Jakarta Selatan',
          contactPerson: 'Budi Santoso',
          phoneNumber: '08123456789'
        },
        {
          id: 'TRIAL-002',
          name: 'Apotek Farma Utama',
          startDate: '25 Apr 2025',
          endDate: '25 May 2025',
          daysLeft: 19,
          planType: 'Basic',
          modules: ['Inventory', 'POS'],
          location: 'Bandung',
          contactPerson: 'Siti Aminah',
          phoneNumber: '08765432100'
        },
        {
          id: 'TRIAL-003',
          name: 'Apotek Medika Jaya',
          startDate: '01 May 2025',
          endDate: '01 Jun 2025',
          daysLeft: 25,
          planType: 'Pro',
          modules: ['Inventory', 'POS', 'Finance'],
          location: 'Surabaya',
          contactPerson: 'Ahmad Junaedi',
          phoneNumber: '08234567891'
        },
        {
          id: 'TRIAL-004',
          name: 'Apotek Delta Farma',
          startDate: '05 May 2025',
          endDate: '05 Jun 2025',
          daysLeft: 29,
          planType: 'Enterprise',
          modules: ['Inventory', 'POS', 'Finance', 'CRM', 'HRM'],
          location: 'Medan',
          contactPerson: 'Diana Kusuma',
          phoneNumber: '08345678912'
        }
      ];
      
      setFreeTrialPharmacies(mockFreeTrialPharmacies);
      setFilteredFreeTrialPharmacies(mockFreeTrialPharmacies);
    };
    
    fetchFreeTrialPharmacies();
  }, []);
  
  // Apply filters
  useEffect(() => {
    let results: Invoice[] = invoices;
    
    // Apply search term filter
    if (searchTerm) {
      results = results.filter(invoice => 
        invoice.partner.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      results = results.filter(invoice => invoice.status === filterStatus);
    }
    
    // Apply period filter (simplified for demo)
    if (filterPeriod !== 'all') {
      results = results.filter(invoice => invoice.period === filterPeriod);
    }
    
    setFilteredInvoices(results);
    setCurrentPage(1); // Reset to first page on filter change
  }, [searchTerm, filterStatus, filterPeriod, invoices]);
  
  // Apply filters to free trial pharmacies
  useEffect(() => {
    if (searchTerm) {
      const filtered = freeTrialPharmacies.filter(pharmacy => 
        pharmacy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pharmacy.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pharmacy.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredFreeTrialPharmacies(filtered);
    } else {
      setFilteredFreeTrialPharmacies(freeTrialPharmacies);
    }
  }, [searchTerm, freeTrialPharmacies]);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredInvoices.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
  
  // Format currency
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };
  
  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterPeriod('all');
  };
  
  // Handle payment for an invoice
  const handlePayInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setSelectedPartner({
      id: invoice.id.split('-')[1],
      name: invoice.partner
    });
    setShowPaymentModal(true);
  };
  
  // Process payment
  const processPayment = async () => {
    if (!selectedPartner || !selectedPlan) return;
    
    setIsProcessingPayment(true);
    
    try {
      // Create a subscription invoice
      const invoiceData = {
        partner_id: selectedPartner.id,
        partner_name: selectedPartner.name,
        amount: selectedPlan.amount,
        description: `${selectedPlan.name} Subscription Payment`,
        payment_method: paymentMethod as 'VIRTUAL_ACCOUNT' | 'QRIS',
        duration_days: 7 // 7 days expiry
      };
      
      const response = await createSubscriptionInvoice(invoiceData);
      
      if (response) {
        // Get payment link
        const link = await getPaymentLink(response.id);
        if (link) {
          setPaymentLink(link);
        } else {
          alert('Failed to get payment details. Please try again.');
        }
      } else {
        alert('Failed to create payment. Please try again.');
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      alert('An error occurred while processing the payment. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };
  
  // Reset payment modal
  const resetPaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedInvoice(null);
    setPaymentLink(null);
    setPaymentMethod('VIRTUAL_ACCOUNT');
    setIsProcessingPayment(false);
  };
  
  // Calculate statistics
  const stats = {
    totalPaid: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0),
    totalPending: invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0),
    totalOverdue: invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.amount, 0),
    countPending: invoices.filter(inv => inv.status === 'pending').length,
    countOverdue: invoices.filter(inv => inv.status === 'overdue').length
  };
  
  // Create conversion function to convert trial to paid customer
  const convertTrialToPaid = (pharmacyId: string) => {
    // In a real app, this would call an API to start the conversion process
    alert(`Memulai proses konversi untuk Apotek ID: ${pharmacyId}`);
    
    // This would navigate to a conversion flow
    router.push(`/partner-admin/billing/convert-trial/${pharmacyId}`);
  };

  // Extend free trial period
  const extendFreeTrial = (pharmacyId: string) => {
    // In a real app, this would call an API to extend the trial
    alert(`Masa trial untuk Apotek ID: ${pharmacyId} diperpanjang 14 hari`);
    
    // Update the local state to reflect the change
    setFreeTrialPharmacies(prevPharmacies => 
      prevPharmacies.map(pharmacy => 
        pharmacy.id === pharmacyId 
          ? {...pharmacy, daysLeft: pharmacy.daysLeft + 14, endDate: '05 Jun 2025'} 
          : pharmacy
      )
    );
  };
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Manajemen Billing</h1>
          <div className="flex space-x-2">
            <Link 
              href="/partner-admin/billing/create" 
              className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 flex items-center"
            >
              <FaPlus className="mr-2" /> Buat Invoice
            </Link>
          </div>
        </div>
        
        {/* Billing Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Terbayar</p>
                <h3 className="text-2xl font-bold text-green-600">{formatRupiah(stats.totalPaid)}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-500">
                <FaCheckCircle className="h-6 w-6" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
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
          
          <div className="bg-white rounded-lg shadow-sm p-6">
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
        
        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 space-y-1">
            <label className="text-sm text-gray-600">Cari Invoice</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari berdasarkan ID invoice atau partner..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
            </div>
          </div>
          
          <div className="md:w-48 space-y-1">
            <label className="text-sm text-gray-600">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="canceled">Canceled</option>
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
          
          <button 
            onClick={clearFilters}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center text-gray-700"
          >
            <FaFilter className="mr-2" /> Reset Filter
          </button>
        </div>
        
        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
          <div className="flex border-b border-red-100">
            <button
              onClick={() => setActiveTab('paid')}
              className={`px-6 py-3 text-sm font-medium flex items-center ${activeTab === 'paid' 
                ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                : 'text-gray-700 hover:bg-red-50 hover:text-red-600'}`}
            >
              <FaRegCreditCard className="mr-2" />
              Langganan Berbayar
            </button>
            <button
              onClick={() => setActiveTab('trial')}
              className={`px-6 py-3 text-sm font-medium flex items-center ${activeTab === 'trial' 
                ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                : 'text-gray-700 hover:bg-red-50 hover:text-red-600'}`}
            >
              <FaUsers className="mr-2" />
              Masa Uji Coba Gratis
            </button>
          </div>
          
          <div className="p-4">
            {activeTab === 'paid' ? (
              /* Paid Subscriptions Content */
              <div>
                <div className="flex items-center mb-4">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white mr-3">
                    <FaFileInvoiceDollar className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">Pelanggan Berlangganan</h2>
                    <p className="text-sm text-gray-500">Daftar apotek dengan langganan berbayar aktif</p>
                  </div>
                </div>
              </div>
            ) : (
              /* Free Trial Content */
              <div>
                <div className="flex items-center mb-4">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white mr-3">
                    <FaStore className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">Apotek dalam Masa Trial</h2>
                    <p className="text-sm text-gray-500">Daftar apotek yang sedang menggunakan masa uji coba gratis</p>
                  </div>
                </div>
                
                {/* Free Trial Content */}
                <div>
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-r from-red-600 to-orange-500 rounded-lg p-4 text-white">
                  <div className="text-2xl font-bold">{freeTrialPharmacies.length}</div>
                  <div className="text-sm">Total Apotek Trial</div>
                </div>
                <div className="bg-gradient-to-r from-yellow-500 to-orange-400 rounded-lg p-4 text-white">
                  <div className="text-2xl font-bold">
                    {freeTrialPharmacies.filter(p => p.daysLeft <= 7).length}
                  </div>
                  <div className="text-sm">Segera Berakhir (≤ 7 hari)</div>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-teal-400 rounded-lg p-4 text-white">
                  <div className="text-2xl font-bold">
                    {Math.round((freeTrialPharmacies.filter(p => p.daysLeft <= 7).length / freeTrialPharmacies.length) * 100)}%
                  </div>
                  <div className="text-sm">Perlu Difollow Up</div>
                </div>
              </div>
              
              {filteredFreeTrialPharmacies.length === 0 ? (
                <div className="text-center py-8">
                  <div className="mx-auto h-16 w-16 rounded-full bg-red-100 flex items-center justify-center text-red-500 mb-3">
                    <FaStore className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-medium">Tidak ada apotek trial ditemukan</h3>
                  <p className="text-gray-500 mt-1">Tidak ada apotek yang sedang dalam masa trial saat ini.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-red-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Apotek
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tanggal Mulai
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Berakhir
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Paket
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Lokasi
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredFreeTrialPharmacies.map((pharmacy) => (
                        <tr key={pharmacy.id} className="hover:bg-red-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                                <FaStore className="h-5 w-5" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {pharmacy.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  ID: {pharmacy.id}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pharmacy.startDate}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="text-sm text-gray-900">{pharmacy.endDate}</span>
                              <div className={`text-xs font-medium ${
                                pharmacy.daysLeft <= 7 
                                  ? 'text-red-600' 
                                  : pharmacy.daysLeft <= 14 
                                  ? 'text-yellow-600' 
                                  : 'text-green-600'
                              }`}>
                                {pharmacy.daysLeft} hari tersisa
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="text-sm text-gray-900">{pharmacy.planType}</span>
                              <div className="text-xs text-gray-500">
                                {pharmacy.modules.join(', ')}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pharmacy.location}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-3">
                              <button 
                                onClick={() => convertTrialToPaid(pharmacy.id)}
                                className="px-3 py-1 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-xs hover:opacity-90 transition-opacity"
                              >
                                Konversi ke Berbayar
                              </button>
                              <button 
                                onClick={() => extendFreeTrial(pharmacy.id)} 
                                className="px-3 py-1 border border-red-600 text-red-600 rounded-md text-xs hover:bg-red-50 transition-colors"
                              >
                                Perpanjang Trial
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
        
        {/* Invoices Table - Only show in Paid tab */}
        {activeTab === 'paid' && <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-red-100">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center text-red-500 mb-4">
                <FaFileInvoiceDollar className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium">Tidak ada invoice ditemukan</h3>
              <p className="text-gray-500 mt-2">Coba ubah filter pencarian Anda atau buat invoice baru.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          Invoice ID
                          <FaSortAmountDown className="ml-1 text-gray-400" />
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Partner
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Jumlah
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Issue Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Due Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Paket
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {invoice.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center text-red-500 mr-2">
                              <FaStore className="h-4 w-4" />
                            </div>
                            <span className="text-sm text-gray-900">{invoice.partner}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatRupiah(invoice.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={invoice.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {invoice.issueDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {invoice.dueDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{invoice.plan}</div>
                          <div className="text-xs text-gray-500">{invoice.period}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-3">
                            <Link href={`/partner-admin/billing/${invoice.id}`} className="text-blue-600 hover:text-blue-800 flex items-center">
                              <FaEye className="mr-1" /> Lihat
                            </Link>
                            <button className="text-green-600 hover:text-green-800 flex items-center">
                              <FaDownload className="mr-1" /> Download
                            </button>
                            {invoice.status === 'pending' && (
                              <button 
                                onClick={() => handlePayInvoice(invoice)} 
                                className="text-red-600 hover:text-red-800 flex items-center"
                              >
                                <FaBell className="mr-1" /> Bayar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                      currentPage === 1 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                      currentPage === totalPages 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Showing <span className="font-medium">{indexOfFirstItem + 1}</span> to{' '}
                      <span className="font-medium">
                        {indexOfLastItem > filteredInvoices.length 
                          ? filteredInvoices.length 
                          : indexOfLastItem
                        }
                      </span>{' '}
                      of <span className="font-medium">{filteredInvoices.length}</span> results
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                      <button
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                          currentPage === 1 
                            ? 'text-gray-300 cursor-not-allowed' 
                            : 'text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        <span className="sr-only">Previous</span>
                        &laquo;
                      </button>
                      
                      {[...Array(totalPages)].map((_, i) => (
                        <button
                          key={i}
                          onClick={() => paginate(i + 1)}
                          className={`relative inline-flex items-center px-4 py-2 border ${
                            currentPage === i + 1
                              ? 'z-10 bg-red-50 border-red-500 text-red-600'
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          } text-sm font-medium`}
                        >
                          {i + 1}
                        </button>
                      ))}
                      
                      <button
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                          currentPage === totalPages 
                            ? 'text-gray-300 cursor-not-allowed' 
                            : 'text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        <span className="sr-only">Next</span>
                        &raquo;
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        
        {/* Payment Modal */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  {paymentLink ? 'Pembayaran Subscription' : 'Proses Pembayaran'}
                </h3>
                <button 
                  onClick={resetPaymentModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              
              {!paymentLink ? (
                <>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Partner</p>
                      <p className="font-medium">{selectedPartner?.name}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Paket Subscription</p>
                      <select 
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                        value={selectedPlan?.id}
                        onChange={(e) => {
                          const plan = subscriptionPlans.find(p => p.id === e.target.value);
                          if (plan) setSelectedPlan(plan);
                        }}
                      >
                        {subscriptionPlans.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {formatPlanName(plan)}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Metode Pembayaran</p>
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <input 
                            type="radio" 
                            id="payment-va" 
                            name="payment-method" 
                            value="VIRTUAL_ACCOUNT"
                            checked={paymentMethod === 'VIRTUAL_ACCOUNT'}
                            onChange={() => setPaymentMethod('VIRTUAL_ACCOUNT')}
                            className="mr-2"
                          />
                          <label htmlFor="payment-va" className="flex items-center">
                            <FaUniversity className="text-blue-600 mr-2" />
                            Virtual Account
                          </label>
                        </div>
                        
                        <div className="flex items-center">
                          <input 
                            type="radio" 
                            id="payment-qris" 
                            name="payment-method" 
                            value="QRIS"
                            checked={paymentMethod === 'QRIS'}
                            onChange={() => setPaymentMethod('QRIS')}
                            className="mr-2"
                          />
                          <label htmlFor="payment-qris" className="flex items-center">
                            <FaQrcode className="text-green-600 mr-2" />
                            QRIS
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={resetPaymentModal}
                      className="px-4 py-2 border border-gray-300 rounded-md mr-2 hover:bg-gray-50"
                    >
                      Batal
                    </button>
                    <button
                      onClick={processPayment}
                      disabled={isProcessingPayment}
                      className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:from-red-700 hover:to-orange-600 flex items-center"
                    >
                      {isProcessingPayment ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                          Memproses...
                        </>
                      ) : (
                        <>
                          <FaMoneyBill className="mr-2" />
                          Bayar Sekarang
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-100 rounded-md p-4 text-center">
                    <FaCheckCircle className="text-green-500 text-2xl mx-auto mb-2" />
                    <p className="text-green-800 font-medium">Pembayaran Siap Diproses</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Silakan lanjutkan pembayaran menggunakan metode yang dipilih.
                    </p>
                  </div>
                  
                  {paymentLink?.payment_method === 'QRIS' && (
                    <div className="border border-gray-200 rounded-md p-4 text-center">
                      <p className="text-sm text-gray-600 mb-2">Scan QR Code berikut:</p>
                      <div className="bg-white p-2 inline-block border border-gray-200 rounded">
                        {paymentLink.qr_string && (
                          <img 
                            src={paymentLink.qr_string} 
                            alt="QRIS Payment QR Code" 
                            className="w-48 h-48 mx-auto"
                          />
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Harap bayar sebelum: {new Date(paymentLink.expiry_date).toLocaleString('id-ID')}
                      </p>
                    </div>
                  )}
                  
                  {paymentLink?.payment_method === 'VIRTUAL_ACCOUNT' && (
                    <div className="border border-gray-200 rounded-md p-4">
                      <p className="text-sm text-gray-600 mb-2">Nomor Virtual Account:</p>
                      <div className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <span className="font-mono text-lg">{paymentLink.payment_code}</span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(paymentLink.payment_code);
                            alert('Kode pembayaran disalin!');
                          }}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Salin
                        </button>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Harap bayar sebelum: {new Date(paymentLink.expiry_date).toLocaleString('id-ID')}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex flex-col space-y-2">
                    <a
                      href={paymentLink.payment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md text-center hover:from-red-700 hover:to-orange-600 flex items-center justify-center"
                    >
                      <FaArrowRight className="mr-2" />
                      Lanjutkan ke Halaman Pembayaran
                    </a>
                    <button
                      onClick={resetPaymentModal}
                      className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default BillingPage;
