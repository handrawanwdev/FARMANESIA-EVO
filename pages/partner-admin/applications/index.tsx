import React, { useState, useEffect } from 'react';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { 
  FaSearch, FaFilter, FaEye, FaSortAmountDown, 
  FaCheck, FaTimes, FaStore, FaCalendarAlt,
  FaEnvelope, FaExclamationCircle
} from 'react-icons/fa';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Status Badge Component
const StatusBadge = ({ status }) => {
  const getStatusStyle = () => {
    switch(status) {
      case 'new': 
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': 
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': 
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': 
        return 'bg-red-100 text-red-800 border-red-200';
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

const PartnerApplicationsPage = () => {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [processingId, setProcessingId] = useState(null);
  const [approvalModal, setApprovalModal] = useState({
    isOpen: false,
    applicationId: null,
    businessName: '',
    ownerName: '',
    subscriptionPlan: 'basic',
    subscriptionDuration: '1',
    approvalNotes: '',
    isProcessing: false
  });
  
  // Fetch application data
  useEffect(() => {
    const fetchApplications = async () => {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock application data
      const mockApplications = [
        {
          id: 'APP-001-2025',
          businessName: 'Apotek Sehat Mulia',
          ownerName: 'Adi Suryanto',
          location: 'Surabaya, Jawa Timur',
          status: 'new',
          applicationDate: '25 Apr 2025',
          reviewDate: null,
          email: 'adi@apoteksehatmulia.co.id',
          phone: '081234567899',
          reviewedBy: null,
          type: 'pusat',
          businessLength: '5 tahun',
          completeness: 95
        },
        {
          id: 'APP-002-2025',
          businessName: 'Apotek Berkah Bersama',
          ownerName: 'Siti Rahayu',
          location: 'Jakarta Selatan, DKI Jakarta',
          status: 'pending',
          applicationDate: '23 Apr 2025',
          reviewDate: '24 Apr 2025',
          email: 'siti.rahayu@berkahbersama.co.id',
          phone: '087654321011',
          reviewedBy: 'Admin Farmanesia',
          type: 'pusat',
          businessLength: '3 tahun',
          completeness: 85
        },
        {
          id: 'APP-003-2025',
          businessName: 'Apotek Sinar Sejahtera',
          ownerName: 'Bambang Sugianto',
          location: 'Bandung, Jawa Barat',
          status: 'approved',
          applicationDate: '20 Apr 2025',
          reviewDate: '22 Apr 2025',
          email: 'info@sinarsejahtera.id',
          phone: '085342167890',
          reviewedBy: 'Admin Farmanesia',
          type: 'pusat',
          businessLength: '7 tahun',
          completeness: 100
        },
        {
          id: 'APP-004-2025',
          businessName: 'Apotek Jaya Sentosa',
          ownerName: 'Budiman',
          location: 'Medan, Sumatera Utara',
          status: 'rejected',
          applicationDate: '19 Apr 2025',
          reviewDate: '21 Apr 2025',
          email: 'apotekjs@gmail.com',
          phone: '081289345678',
          reviewedBy: 'Admin Farmanesia',
          type: 'cabang',
          businessLength: '1 tahun',
          completeness: 60
        },
        {
          id: 'APP-005-2025',
          businessName: 'Apotek Keluarga Sehat',
          ownerName: 'Ratna Dewi',
          location: 'Yogyakarta, DIY',
          status: 'new',
          applicationDate: '24 Apr 2025',
          reviewDate: null,
          email: 'ratna@keluargasehat.com',
          phone: '085789123456',
          reviewedBy: null,
          type: 'franchise',
          businessLength: '4 tahun',
          completeness: 90
        },
        {
          id: 'APP-006-2025',
          businessName: 'Apotek Prima Husada',
          ownerName: 'Hendra Wijaya',
          location: 'Semarang, Jawa Tengah',
          status: 'pending',
          applicationDate: '22 Apr 2025',
          reviewDate: '23 Apr 2025',
          email: 'hendraw@primahusada.co.id',
          phone: '081345678901',
          reviewedBy: 'Admin Farmanesia',
          type: 'pusat',
          businessLength: '2 tahun',
          completeness: 75
        }
      ];
      
      setApplications(mockApplications);
      setFilteredApplications(mockApplications);
      setIsLoading(false);
    };
    
    fetchApplications();
  }, []);
  
  // Apply filters
  useEffect(() => {
    let results = applications;
    
    // Apply search term filter
    if (searchTerm) {
      results = results.filter(app => 
        app.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      results = results.filter(app => app.status === filterStatus);
    }
    
    setFilteredApplications(results);
    setCurrentPage(1); // Reset to first page on filter change
  }, [searchTerm, filterStatus, applications]);
  
  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredApplications.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);
  
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
  };
  
  // Handle quick approve/reject
  const handleQuickAction = async (id, action) => {
    // In a real application, this would be an API call
    setProcessingId(id);
    
    try {
      if (action === 'approve') {
        // Instead of simple status update, we now show the modal for approval details
        const application = applications.find(app => app.id === id);
        setApprovalModal({
          isOpen: true,
          applicationId: id,
          businessName: application.businessName,
          ownerName: application.ownerName,
          subscriptionPlan: 'basic',
          subscriptionDuration: '1',
          approvalNotes: '',
          isProcessing: false
        });
      } else {
        // Reject application
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Update the application status locally for demo
        setApplications(prev => prev.map(app => {
          if (app.id === id) {
            return {
              ...app,
              status: 'rejected',
              reviewDate: new Date().toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              }),
              reviewedBy: 'Admin Farmanesia'
            };
          }
          return app;
        }));
        
        toast.success(`Aplikasi ${id} telah ditolak.`);
      }
    } catch (error) {
      console.error('Error processing application:', error);
      toast.error('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setProcessingId(null);
    }
  };
  
  // Process approval with API
  const handleApprove = async () => {
    setApprovalModal({ ...approvalModal, isProcessing: true });
    
    try {
      // Integrate with the new API endpoint
      const response = await axios.post('/api/partner-admin/applications/approve', {
        applicationId: approvalModal.applicationId,
        subscriptionPlan: approvalModal.subscriptionPlan,
        subscriptionDuration: approvalModal.subscriptionDuration,
        approvalNotes: approvalModal.approvalNotes
      });
      
      if (response.data.success) {
        // Update the application status locally
        setApplications(prev => prev.map(app => {
          if (app.id === approvalModal.applicationId) {
            return {
              ...app,
              status: 'approved',
              reviewDate: new Date().toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              }),
              reviewedBy: 'Admin Farmanesia'
            };
          }
          return app;
        }));
        
        toast.success(`Aplikasi berhasil disetujui! Partner account telah dibuat dan email notifikasi telah dikirim.`);
        
        // Close the modal
        setApprovalModal({
          isOpen: false,
          applicationId: null,
          businessName: '',
          ownerName: '',
          subscriptionPlan: 'basic',
          subscriptionDuration: '1',
          approvalNotes: '',
          isProcessing: false
        });
      } else {
        throw new Error(response.data.message || 'Gagal menyetujui aplikasi');
      }
    } catch (error) {
      console.error('Error approving application:', error);
      toast.error(error.response?.data?.message || 'Terjadi kesalahan saat menyetujui aplikasi');
    } finally {
      setApprovalModal({ ...approvalModal, isProcessing: false });
    }
  };
  
  // View application details
  const viewApplication = (id) => {
    router.push(`/partner-admin/partners/create?applicationId=${id}`);
  };
  
  // Calculate statistics
  const stats = {
    total: applications.length,
    new: applications.filter(app => app.status === 'new').length,
    pending: applications.filter(app => app.status === 'pending').length,
    approved: applications.filter(app => app.status === 'approved').length,
    rejected: applications.filter(app => app.status === 'rejected').length
  };
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Pengajuan Partner</h1>
        </div>
        
        {/* Application Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">Total Pengajuan</p>
            <h3 className="text-2xl font-bold">{stats.total}</h3>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">Baru</p>
            <h3 className="text-2xl font-bold text-blue-600">{stats.new}</h3>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">Dalam Review</p>
            <h3 className="text-2xl font-bold text-yellow-600">{stats.pending}</h3>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">Disetujui</p>
            <h3 className="text-2xl font-bold text-green-600">{stats.approved}</h3>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <p className="text-sm text-gray-500 mb-1">Ditolak</p>
            <h3 className="text-2xl font-bold text-red-600">{stats.rejected}</h3>
          </div>
        </div>
        
        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 space-y-1">
            <label className="text-sm text-gray-600">Cari Pengajuan</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari berdasarkan nama bisnis, pemilik, lokasi..."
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
              <option value="new">Baru</option>
              <option value="pending">Dalam Review</option>
              <option value="approved">Disetujui</option>
              <option value="rejected">Ditolak</option>
            </select>
          </div>
          
          <button 
            onClick={clearFilters}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center text-gray-700"
          >
            <FaFilter className="mr-2" /> Reset Filter
          </button>
        </div>
        
        {/* Applications Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center text-red-500 mb-4">
                <FaStore className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium">Tidak ada pengajuan ditemukan</h3>
              <p className="text-gray-500 mt-2">Coba ubah filter pencarian Anda.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          Bisnis/Apotek
                          <FaSortAmountDown className="ml-1 text-gray-400" />
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Pemilik
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Lokasi
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tanggal Pengajuan
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kelengkapan
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((application) => (
                      <tr key={application.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-500 mr-3">
                              <FaStore className="h-5 w-5" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{application.businessName}</div>
                              <div className="text-xs text-gray-500">{application.phone}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {application.ownerName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {application.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={application.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-500">
                            <FaCalendarAlt className="mr-1.5 text-gray-400" />
                            {application.applicationDate}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div 
                              className={`h-2.5 rounded-full ${
                                application.completeness >= 90 ? 'bg-green-600' : 
                                application.completeness >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${application.completeness}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-500 mt-1 block">{application.completeness}%</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-3">
                            <button 
                              onClick={() => viewApplication(application.id)}
                              className="text-blue-600 hover:text-blue-800 flex items-center"
                            >
                              <FaEye className="mr-1" /> Lihat
                            </button>
                            
                            {(application.status === 'new' || application.status === 'pending') && (
                              <>
                                <button 
                                  onClick={() => handleQuickAction(application.id, 'approve')}
                                  disabled={processingId === application.id}
                                  className="text-green-600 hover:text-green-800 flex items-center"
                                >
                                  {processingId === application.id ? (
                                    <div className="animate-spin rounded-full h-3 w-3 border-t-2 border-b-2 border-green-600 mr-1"></div>
                                  ) : (
                                    <FaCheck className="mr-1" />
                                  )} 
                                  Setujui
                                </button>
                                <button 
                                  onClick={() => handleQuickAction(application.id, 'reject')}
                                  disabled={processingId === application.id}
                                  className="text-red-600 hover:text-red-800 flex items-center"
                                >
                                  {processingId === application.id ? (
                                    <div className="animate-spin rounded-full h-3 w-3 border-t-2 border-b-2 border-red-600 mr-1"></div>
                                  ) : (
                                    <FaTimes className="mr-1" />
                                  )} 
                                  Tolak
                                </button>
                              </>
                            )}
                            
                            {application.status === 'approved' && application.email && (
                              <button 
                                className="text-indigo-600 hover:text-indigo-800 flex items-center"
                                title="Kirim ulang email credentials"
                              >
                                <FaEnvelope className="mr-1" /> Email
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
                        {indexOfLastItem > filteredApplications.length 
                          ? filteredApplications.length 
                          : indexOfLastItem
                        }
                      </span>{' '}
                      of <span className="font-medium">{filteredApplications.length}</span> results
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
        
        {/* Approval Modal */}
        {approvalModal.isOpen && (
          <div className="fixed z-10 inset-0 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>
              
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-green-100 sm:mx-0 sm:h-10 sm:w-10">
                      <FaCheck className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                      <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                        Setujui Pengajuan Partner
                      </h3>
                      <div className="mt-2">
                        <p className="text-sm text-gray-500">
                          Anda akan menyetujui pengajuan dari <span className="font-medium">{approvalModal.businessName}</span> dan membuat akun partner otomatis. 
                          Partner akan menerima email dengan informasi akses.
                        </p>
                        
                        <div className="mt-4 space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700">
                              Paket Subscription
                            </label>
                            <select
                              value={approvalModal.subscriptionPlan}
                              onChange={(e) => setApprovalModal({...approvalModal, subscriptionPlan: e.target.value})}
                              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                            >
                              <option value="basic">Basic - Rp 750.000/bulan</option>
                              <option value="pro">Pro - Rp 1.250.000/bulan</option>
                              <option value="premium">Premium - Rp 1.500.000/bulan</option>
                              <option value="enterprise">Enterprise - Rp 2.250.000/bulan</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700">
                              Durasi Langganan
                            </label>
                            <select
                              value={approvalModal.subscriptionDuration}
                              onChange={(e) => setApprovalModal({...approvalModal, subscriptionDuration: e.target.value})}
                              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                            >
                              <option value="1">1 Bulan</option>
                              <option value="3">3 Bulan</option>
                              <option value="6">6 Bulan</option>
                              <option value="12">12 Bulan</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700">
                              Catatan (Opsional)
                            </label>
                            <textarea
                              value={approvalModal.approvalNotes}
                              onChange={(e) => setApprovalModal({...approvalModal, approvalNotes: e.target.value})}
                              rows={3}
                              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                            ></textarea>
                          </div>
                          
                          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                            <div className="flex">
                              <div className="flex-shrink-0">
                                <FaExclamationCircle className="h-5 w-5 text-yellow-400" />
                              </div>
                              <div className="ml-3">
                                <p className="text-sm text-yellow-700">
                                  Email akan dikirim ke {approvalModal.ownerName} ({applications.find(app => app.id === approvalModal.applicationId)?.email}) dengan informasi akses.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button 
                    type="button"
                    disabled={approvalModal.isProcessing}
                    onClick={handleApprove}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {approvalModal.isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                        Memproses...
                      </>
                    ) : (
                      'Setujui & Buat Akun'
                    )}
                  </button>
                  <button 
                    type="button"
                    disabled={approvalModal.isProcessing}
                    onClick={() => setApprovalModal({...approvalModal, isOpen: false})}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default PartnerApplicationsPage;
