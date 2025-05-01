import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { 
  PlusIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  ClockIcon, 
  BeakerIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';

// Format tanggal
function formatDate(dateString: string): string {
  const options: Intl.DateTimeFormatOptions = { 
    day: '2-digit', 
    month: 'long', 
    year: 'numeric' 
  };
  return new Date(dateString).toLocaleDateString('id-ID', options);
}

export default function PrescriptionsList() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { tab = 'all', patientId, doctorId, status: statusFilter } = router.query;
  
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });
  
  // Filter params
  const [filters, setFilters] = useState({
    status: statusFilter || '',
    patientId: patientId || '',
    doctorId: doctorId || ''
  });
  
  // Fetch data resep
  useEffect(() => {
    async function fetchPrescriptions() {
      if (!session) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // Build query params
        const queryParams = new URLSearchParams();
        queryParams.append('page', pagination.page.toString());
        queryParams.append('limit', pagination.limit.toString());
        
        if (filters.status) queryParams.append('status', filters.status as string);
        if (filters.patientId) queryParams.append('patientId', filters.patientId as string);
        if (filters.doctorId) queryParams.append('doctorId', filters.doctorId as string);
        
        // Add dynamically from URL
        if (tab === 'active') queryParams.set('status', 'ACTIVE');
        if (tab === 'inactive') queryParams.set('status', 'INACTIVE');
        if (tab === 'pending') queryParams.set('dispensingStatus', 'PENDING');
        if (tab === 'processing') queryParams.set('dispensingStatus', 'IN_PROGRESS');
        if (tab === 'completed') queryParams.set('dispensingStatus', 'COMPLETED');
        
        const response = await fetch(`/api/clinic/prescriptions?${queryParams.toString()}`);
        
        if (!response.ok) {
          throw new Error(`Error fetching prescriptions: ${response.status}`);
        }
        
        const data = await response.json();
        setPrescriptions(data.prescriptions);
        setPagination(data.pagination);
      } catch (err) {
        console.error('Failed to fetch prescriptions:', err);
        setError('Gagal memuat data resep. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchPrescriptions();
  }, [session, tab, pagination.page, filters]);
  
  // Handle perubahan halaman
  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({
      ...prev,
      page: newPage
    }));
  };
  
  // Handle pencarian
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Reset page to 1 when searching
    setPagination(prev => ({
      ...prev,
      page: 1
    }));
  };
  
  // Filtered prescriptions based on search term
  const filteredPrescriptions = prescriptions.filter(prescription => 
    prescription.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prescription.id.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Cek apakah loading
  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  // Cek jika tidak terautentikasi
  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }
  
  return (
    <>
      <Head>
        <title>Daftar Resep Obat | FARMANESIA-EVO</title>
      </Head>
      
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          {/* Header */}
          <div className="md:flex md:items-center md:justify-between mb-6">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                Daftar Resep Obat
              </h2>
            </div>
            
            <div className="mt-4 flex md:mt-0 md:ml-4">
              <Link
                href="/clinic/prescriptions/new"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
                Buat Resep Baru
              </Link>
            </div>
          </div>
          
          {/* Content */}
          {error && (
            <ErrorDisplay message={error} />
          )}
          
          {/* Tabs */}
          <div className="mb-6">
            <div className="sm:hidden">
              <label htmlFor="tabs" className="sr-only">
                Pilih tab
              </label>
              <select
                id="tabs"
                name="tabs"
                className="block w-full focus:ring-orange-500 focus:border-orange-500 border-gray-300 rounded-md"
                value={tab}
                onChange={e => router.push(`/clinic/prescriptions?tab=${e.target.value}`)}
              >
                <option value="all">Semua Resep</option>
                <option value="active">Resep Aktif</option>
                <option value="inactive">Resep Nonaktif</option>
                <option value="pending">Menunggu Peracikan</option>
                <option value="processing">Sedang Diracik</option>
                <option value="completed">Sudah Diracik</option>
              </select>
            </div>
            <div className="hidden sm:block">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                  <Link
                    href="/clinic/prescriptions?tab=all"
                    className={`${tab === 'all' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                  >
                    Semua Resep
                  </Link>
                  <Link
                    href="/clinic/prescriptions?tab=active"
                    className={`${tab === 'active' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                  >
                    Resep Aktif
                  </Link>
                  <Link
                    href="/clinic/prescriptions?tab=inactive"
                    className={`${tab === 'inactive' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                  >
                    Resep Nonaktif
                  </Link>
                  <Link
                    href="/clinic/prescriptions?tab=pending"
                    className={`${tab === 'pending' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                  >
                    Menunggu Peracikan
                  </Link>
                  <Link
                    href="/clinic/prescriptions?tab=processing"
                    className={`${tab === 'processing' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                  >
                    Sedang Diracik
                  </Link>
                  <Link
                    href="/clinic/prescriptions?tab=completed"
                    className={`${tab === 'completed' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                  >
                    Sudah Diracik
                  </Link>
                </nav>
              </div>
            </div>
          </div>
          
          {/* Search and Filters */}
          <div className="mb-6">
            <form onSubmit={handleSearch} className="flex w-full mb-4">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  type="text"
                  className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  placeholder="Cari berdasarkan nama pasien atau ID resep..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="ml-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                Cari
              </button>
            </form>
          </div>
          
          {/* Prescriptions List */}
          <div className="flex flex-col">
            <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ID Resep
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tanggal
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Pasien
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Dokter
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status Peracikan
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Jumlah Obat
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {!loading && filteredPrescriptions.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                            Tidak ada data resep yang ditemukan.
                          </td>
                        </tr>
                      ) : (
                        filteredPrescriptions.map(prescription => (
                          <tr 
                            key={prescription.id}
                            className="hover:bg-gray-50 cursor-pointer"
                            onClick={() => router.push(`/clinic/prescriptions/${prescription.id}`)}
                          >
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-orange-600">
                              {prescription.id}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {formatDate(prescription.prescriptionDate)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {prescription.patientName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {prescription.doctorName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                prescription.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {prescription.status === 'ACTIVE' ? (
                                  <>
                                    <CheckCircleIcon className="mr-1 h-3 w-3" /> Aktif
                                  </>
                                ) : (
                                  <>
                                    <XCircleIcon className="mr-1 h-3 w-3" /> Nonaktif
                                  </>
                                )}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                prescription.dispensingStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                prescription.dispensingStatus === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {prescription.dispensingStatus === 'PENDING' ? (
                                  <>
                                    <ClockIcon className="mr-1 h-3 w-3" /> Menunggu
                                  </>
                                ) : prescription.dispensingStatus === 'IN_PROGRESS' ? (
                                  <>
                                    <BeakerIcon className="mr-1 h-3 w-3" /> Diproses
                                  </>
                                ) : (
                                  <>
                                    <CheckCircleIcon className="mr-1 h-3 w-3" /> Selesai
                                  </>
                                )}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {prescription.items ? prescription.items.length : 0} obat
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
          
          {/* Pagination */}
          {!loading && pagination.totalPages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-4">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => handlePageChange(Math.max(1, pagination.page - 1))}
                  disabled={pagination.page <= 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() => handlePageChange(Math.min(pagination.totalPages, pagination.page + 1))}
                  disabled={pagination.page >= pagination.totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                >
                  Berikutnya
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Menampilkan <span className="font-medium">{filteredPrescriptions.length > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0}</span> - <span className="font-medium">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> dari <span className="font-medium">{pagination.total}</span> resep
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => handlePageChange(Math.max(1, pagination.page - 1))}
                      disabled={pagination.page <= 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                    >
                      <span className="sr-only">Sebelumnya</span>
                      <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                    
                    {/* Display page numbers */}
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      let pageNumber;
                      if (pagination.totalPages <= 5) {
                        pageNumber = i + 1;
                      } else if (pagination.page <= 3) {
                        pageNumber = i + 1;
                      } else if (pagination.page >= pagination.totalPages - 2) {
                        pageNumber = pagination.totalPages - 4 + i;
                      } else {
                        pageNumber = pagination.page - 2 + i;
                      }
                      
                      return (
                        <button
                          key={i}
                          onClick={() => handlePageChange(pageNumber)}
                          aria-current={pagination.page === pageNumber ? 'page' : undefined}
                          className={`relative inline-flex items-center px-4 py-2 border ${
                            pagination.page === pageNumber
                              ? 'z-10 bg-orange-50 border-orange-500 text-orange-600'
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          } text-sm font-medium`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={() => handlePageChange(Math.min(pagination.totalPages, pagination.page + 1))}
                      disabled={pagination.page >= pagination.totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                    >
                      <span className="sr-only">Berikutnya</span>
                      <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
