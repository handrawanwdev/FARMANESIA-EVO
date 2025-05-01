import React, { useState, useEffect } from 'react';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { 
  FaFileInvoiceDollar, FaSearch, FaFilter, FaPlus, 
  FaDownload, FaSortAmountDown, FaExclamationTriangle, 
  FaCheckCircle, FaTimesCircle, FaBell, FaCalendarAlt,
  FaStore, FaEye
} from 'react-icons/fa';
import Link from 'next/link';

// Status Badge Component
const StatusBadge = ({ status }) => {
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
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Fetch invoice data
  useEffect(() => {
    const fetchInvoices = async () => {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock invoice data
      const mockInvoices = [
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
  
  // Apply filters
  useEffect(() => {
    let results = invoices;
    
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
  
  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredInvoices.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // Format currency
  const formatRupiah = (amount) => {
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
  
  // Calculate statistics
  const stats = {
    totalPaid: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0),
    totalPending: invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0),
    totalOverdue: invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.amount, 0),
    countPending: invoices.filter(inv => inv.status === 'pending').length,
    countOverdue: invoices.filter(inv => inv.status === 'overdue').length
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
        
        {/* Invoices Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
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
                              <button className="text-red-600 hover:text-red-800 flex items-center">
                                <FaBell className="mr-1" /> Ingatkan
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
      </div>
    </AdminLayout>
  );
};

export default BillingPage;
