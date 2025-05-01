import React, { useState, useEffect } from 'react';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { 
  FaStore, FaSearch, FaFilter, FaPlus, FaEdit, 
  FaTrash, FaEllipsisV, FaCheckCircle, FaTimesCircle,
  FaExclamationTriangle, FaSortAmountDown, FaLocationArrow
} from 'react-icons/fa';
import Link from 'next/link';

// Partner Type Badge Component
const PartnerTypeBadge = ({ type }) => {
  const getTypeStyle = () => {
    switch(type) {
      case 'pusat': 
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'cabang': 
        return 'bg-green-100 text-green-800 border-green-200';
      case 'franchise': 
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'mitra': 
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default: 
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  return (
    <span className={`text-xs px-2 py-1 rounded-full border ${getTypeStyle()}`}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  );
};

// Status Indicator Component
const StatusIndicator = ({ status }) => {
  const getStatusStyle = () => {
    switch(status) {
      case 'active': 
        return 'text-green-500';
      case 'pending': 
        return 'text-yellow-500';
      case 'suspended': 
        return 'text-red-500';
      case 'inactive': 
        return 'text-gray-500';
      default: 
        return 'text-gray-500';
    }
  };
  
  const getStatusIcon = () => {
    switch(status) {
      case 'active': 
        return <FaCheckCircle className="mr-1" />;
      case 'pending': 
        return <FaExclamationTriangle className="mr-1" />;
      case 'suspended': 
        return <FaTimesCircle className="mr-1" />;
      case 'inactive': 
        return <FaTimesCircle className="mr-1" />;
      default: 
        return <FaCheckCircle className="mr-1" />;
    }
  };
  
  return (
    <div className={`flex items-center ${getStatusStyle()}`}>
      {getStatusIcon()}
      <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
    </div>
  );
};

const PartnersPage = () => {
  const [partners, setPartners] = useState([]);
  const [filteredPartners, setFilteredPartners] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Fetch partner data
  useEffect(() => {
    const fetchPartners = async () => {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock partner data
      const mockPartners = [
        {
          id: 1,
          name: 'Apotek Sehat Selalu',
          location: 'Jakarta Pusat',
          type: 'pusat',
          status: 'active',
          subscriptionPlan: 'Premium',
          joinDate: '12 Jan 2025',
          lastActive: '01 May 2025',
          branches: 3,
          ownerName: 'Budi Santoso',
          contactPerson: 'Dewi Maulida',
          phone: '081234567890',
          email: 'info@apoteksehatselalu.co.id'
        },
        {
          id: 2,
          name: 'Apotek Sehat Selalu - Cabang Kemayoran',
          location: 'Jakarta Pusat',
          type: 'cabang',
          status: 'active',
          subscriptionPlan: 'Premium',
          joinDate: '15 Jan 2025',
          lastActive: '01 May 2025',
          branches: 0,
          ownerName: 'Budi Santoso',
          contactPerson: 'Agus Wibowo',
          phone: '081234567891',
          email: 'kemayoran@apoteksehatselalu.co.id'
        },
        {
          id: 3,
          name: 'Farmasi Utama',
          location: 'Surabaya',
          type: 'pusat',
          status: 'pending',
          subscriptionPlan: 'Basic',
          joinDate: '20 Feb 2025',
          lastActive: '28 Apr 2025',
          branches: 0,
          ownerName: 'Siti Aminah',
          contactPerson: 'Siti Aminah',
          phone: '081234567892',
          email: 'farmasiutama@gmail.com'
        },
        {
          id: 4,
          name: 'Kimia Farma Cabang X',
          location: 'Bandung',
          type: 'franchise',
          status: 'suspended',
          subscriptionPlan: 'Enterprise',
          joinDate: '05 Jan 2025',
          lastActive: '15 Apr 2025',
          branches: 0,
          ownerName: 'PT Kimia Farma',
          contactPerson: 'Rudi Hartono',
          phone: '081234567893',
          email: 'cabangx@kimiafarma.co.id'
        },
        {
          id: 5,
          name: 'Apotek Medika Sentosa',
          location: 'Yogyakarta',
          type: 'mitra',
          status: 'active',
          subscriptionPlan: 'Pro',
          joinDate: '08 Apr 2025',
          lastActive: '01 May 2025',
          branches: 0,
          ownerName: 'Ahmad Rizky',
          contactPerson: 'Ahmad Rizky',
          phone: '081234567894',
          email: 'info@medikasentosa.id'
        },
        {
          id: 6,
          name: 'Apotek Sehat Sentosa',
          location: 'Surabaya',
          type: 'pusat',
          status: 'active',
          subscriptionPlan: 'Premium',
          joinDate: '10 Mar 2025',
          lastActive: '30 Apr 2025',
          branches: 1,
          ownerName: 'Rina Wijaya',
          contactPerson: 'Rina Wijaya',
          phone: '081234567895',
          email: 'info@sehatsentosa.co.id'
        },
        {
          id: 7,
          name: 'Apotek Jaya Abadi',
          location: 'Malang',
          type: 'pusat',
          status: 'inactive',
          subscriptionPlan: 'Basic',
          joinDate: '15 Dec 2024',
          lastActive: '15 Mar 2025',
          branches: 0,
          ownerName: 'Joko Susanto',
          contactPerson: 'Joko Susanto',
          phone: '081234567896',
          email: 'jayaabadi@gmail.com'
        }
      ];
      
      setPartners(mockPartners);
      setFilteredPartners(mockPartners);
      setIsLoading(false);
    };
    
    fetchPartners();
  }, []);
  
  // Apply filters
  useEffect(() => {
    let results = partners;
    
    // Apply search term filter
    if (searchTerm) {
      results = results.filter(partner => 
        partner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        partner.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        partner.ownerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      results = results.filter(partner => partner.status === filterStatus);
    }
    
    // Apply type filter
    if (filterType !== 'all') {
      results = results.filter(partner => partner.type === filterType);
    }
    
    setFilteredPartners(results);
    setCurrentPage(1); // Reset to first page on filter change
  }, [searchTerm, filterStatus, filterType, partners]);
  
  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredPartners.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredPartners.length / itemsPerPage);
  
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterType('all');
  };
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Partner Apotek</h1>
          <Link href="/partner-admin/partners/create" className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 flex items-center">
            <FaPlus className="mr-2" /> Tambah Partner Baru
          </Link>
        </div>
        
        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 space-y-1">
            <label className="text-sm text-gray-600">Cari Partner</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari berdasarkan nama, lokasi, pemilik..."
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
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          
          <div className="md:w-48 space-y-1">
            <label className="text-sm text-gray-600">Tipe Partner</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Tipe</option>
              <option value="pusat">Pusat</option>
              <option value="cabang">Cabang</option>
              <option value="franchise">Franchise</option>
              <option value="mitra">Mitra</option>
            </select>
          </div>
          
          <button 
            onClick={clearFilters}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center text-gray-700"
          >
            <FaFilter className="mr-2" /> Reset Filter
          </button>
        </div>
        
        {/* Partners Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            </div>
          ) : filteredPartners.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center text-red-500 mb-4">
                <FaStore className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium">Tidak ada partner ditemukan</h3>
              <p className="text-gray-500 mt-2">Coba ubah filter pencarian Anda atau tambahkan partner baru.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          Partner
                          <FaSortAmountDown className="ml-1 text-gray-400" />
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Lokasi
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tipe
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subscription
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tanggal Bergabung
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Active
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((partner) => (
                      <tr key={partner.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-500 mr-3">
                              <FaStore className="h-5 w-5" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{partner.name}</div>
                              <div className="text-sm text-gray-500">{partner.phone}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <FaLocationArrow className="text-gray-400 mr-1" />
                            <span className="text-sm text-gray-500">{partner.location}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <PartnerTypeBadge type={partner.type} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusIndicator status={partner.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {partner.subscriptionPlan}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {partner.joinDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {partner.lastActive}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex space-x-3">
                            <Link href={`/partner-admin/partners/${partner.id}`} className="text-blue-600 hover:text-blue-800">
                              Detail
                            </Link>
                            <Link href={`/partner-admin/partners/${partner.id}/edit`} className="text-indigo-600 hover:text-indigo-800">
                              Edit
                            </Link>
                            <button className="text-red-600 hover:text-red-800">
                              Hapus
                            </button>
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
                        {indexOfLastItem > filteredPartners.length 
                          ? filteredPartners.length 
                          : indexOfLastItem
                        }
                      </span>{' '}
                      of <span className="font-medium">{filteredPartners.length}</span> results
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

export default PartnersPage;
