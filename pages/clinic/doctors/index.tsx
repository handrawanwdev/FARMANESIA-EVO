import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import AccessDenied from '@/components/AccessDenied';
import LoadingSpinner from '@/components/LoadingSpinner';

// Mock data untuk dokter
const mockDoctors = {
  doctors: [
    { 
      id: 'DOC001', 
      name: 'dr. Budi Prakoso', 
      specialization: 'Spesialis Penyakit Dalam', 
      licenseNumber: '123456-A',
      email: 'budi.prakoso@example.com',
      phone: '081234567890',
      activeDays: ['Senin', 'Rabu', 'Jumat'],
      status: 'ACTIVE'
    },
    { 
      id: 'DOC002', 
      name: 'dr. Anita Susanti', 
      specialization: 'Spesialis Anak', 
      licenseNumber: '234567-B',
      email: 'anita.susanti@example.com',
      phone: '082345678901',
      activeDays: ['Selasa', 'Kamis', 'Sabtu'],
      status: 'ACTIVE'
    },
    { 
      id: 'DOC003', 
      name: 'dr. Denny Wijaya', 
      specialization: 'Spesialis Jantung', 
      licenseNumber: '345678-C',
      email: 'denny.wijaya@example.com',
      phone: '083456789012',
      activeDays: ['Senin', 'Selasa', 'Jumat'],
      status: 'ACTIVE'
    },
    { 
      id: 'DOC004', 
      name: 'dr. Lisa Permata', 
      specialization: 'Spesialis Kulit dan Kelamin', 
      licenseNumber: '456789-D',
      email: 'lisa.permata@example.com',
      phone: '084567890123',
      activeDays: ['Rabu', 'Kamis', 'Sabtu'],
      status: 'ACTIVE'
    },
    { 
      id: 'DOC005', 
      name: 'dr. Rudi Hartono', 
      specialization: 'Spesialis THT', 
      licenseNumber: '567890-E',
      email: 'rudi.hartono@example.com',
      phone: '085678901234',
      activeDays: ['Senin', 'Rabu', 'Sabtu'],
      status: 'ACTIVE'
    },
    { 
      id: 'DOC006', 
      name: 'dr. Sinta Dewi', 
      specialization: 'Spesialis Mata', 
      licenseNumber: '678901-F',
      email: 'sinta.dewi@example.com',
      phone: '086789012345',
      activeDays: ['Selasa', 'Kamis', 'Jumat'],
      status: 'INACTIVE'
    }
  ],
  pagination: {
    total: 6,
    page: 1,
    limit: 10,
    totalPages: 1
  },
  isLive: false
};

export default function DoctorsIndex() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [doctors, setDoctors] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Cek loading status
  if (status === 'loading') {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-screen">
          <LoadingSpinner size="large" />
        </div>
      </Layout>
    );
  }

  // Cek akses - hanya role yang diizinkan
  if (!session || !['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'CLINICIAN'].includes(session.user.role)) {
    return <AccessDenied />;
  }

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        
        // Set up timeout untuk memastikan UI responsif
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Fetch timeout')), 5000)
        );

        // Construct query parameters
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (selectedSpecialization) params.append('specialization', selectedSpecialization);
        if (statusFilter !== 'ALL') params.append('status', statusFilter);
        params.append('page', currentPage.toString());
        
        const fetchPromise = fetch(`/api/clinic/doctors?${params.toString()}`);

        // Use Promise.race to implement timeout
        const response = await Promise.race([fetchPromise, timeoutPromise]);
        const data = await response.json();
        setDoctors(data);
      } catch (error) {
        console.error('Error fetching doctors data:', error);
        setDoctors(mockDoctors);
      } finally {
        setLoading(false);
      }
    };

    // Fallback to mock data first for immediate UI display
    setDoctors(mockDoctors);
    
    // Then try to fetch real data
    fetchDoctors();
  }, [searchTerm, selectedSpecialization, statusFilter, currentPage]);

  // Daftar spesialisasi (untuk filter)
  const specializations = [
    'Dokter Umum',
    'Spesialis Penyakit Dalam',
    'Spesialis Anak',
    'Spesialis Jantung',
    'Spesialis Kulit dan Kelamin',
    'Spesialis THT',
    'Spesialis Mata',
    'Spesialis Bedah',
    'Spesialis Saraf',
    'Spesialis Ortopedi',
    'Spesialis Kandungan',
    'Spesialis Gigi'
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
  };

  const handleAddDoctor = () => {
    router.push('/clinic/doctors/new');
  };

  // Function to render day availability badges
  const renderDayBadges = (days: string[]) => {
    const allDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    return (
      <div className="flex flex-wrap gap-1">
        {allDays.map((day) => (
          <span 
            key={day} 
            className={`px-2 py-1 text-xs rounded-full ${
              days.includes(day) 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {day.substring(0, 3)}
          </span>
        ))}
      </div>
    );
  };

  return (
    <Layout>
      <Head>
        <title>Manajemen Dokter | Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Daftar Dokter</h1>
          {(session.user.role === 'ADMIN' || session.user.role === 'CLINICIAN') && (
            <button 
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:from-red-700 hover:to-orange-600 transition-all"
              onClick={handleAddDoctor}
            >
              Tambah Dokter Baru
            </button>
          )}
        </div>

        {doctors && !doctors.isLive && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  Menampilkan data contoh. Koneksi ke database tidak tersedia.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Search and Filter Section */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Cari</label>
              <input
                type="text"
                id="search"
                className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="Nama dokter atau nomor lisensi"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="specialization" className="block text-sm font-medium text-gray-700 mb-1">Spesialisasi</label>
              <select
                id="specialization"
                className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
              >
                <option value="">Semua Spesialisasi</option>
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                id="status"
                className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">Semua Status</option>
                <option value="ACTIVE">Aktif</option>
                <option value="INACTIVE">Tidak Aktif</option>
              </select>
            </div>
            
            <div className="md:col-span-3 flex justify-end">
              <button
                type="submit"
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                Filter
              </button>
            </div>
          </form>
        </div>
        
        {/* Doctors Table */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm overflow-hidden">
          {loading && !doctors ? (
            <div className="p-6 flex justify-center">
              <LoadingSpinner />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nama & Spesialisasi
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kontak
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nomor Lisensi
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Jadwal Praktek
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {doctors?.doctors.map((doctor: any, index: number) => (
                      <tr key={doctor.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {doctor.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {doctor.specialization || 'Dokter Umum'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{doctor.phone}</div>
                          <div className="text-sm text-gray-500">{doctor.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {doctor.licenseNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {renderDayBadges(doctor.activeDays || [])}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            doctor.status === 'ACTIVE' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {doctor.status === 'ACTIVE' ? 'Aktif' : 'Tidak Aktif'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => router.push(`/clinic/doctors/${doctor.id}`)}
                              className="text-orange-600 hover:text-orange-900"
                            >
                              Detail
                            </button>
                            <button
                              onClick={() => router.push(`/clinic/doctors/schedules/${doctor.id}`)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Jadwal
                            </button>
                            {(session.user.role === 'ADMIN' || session.user.role === 'CLINICIAN') && (
                              <button
                                onClick={() => router.push(`/clinic/doctors/edit/${doctor.id}`)}
                                className="text-green-600 hover:text-green-900"
                              >
                                Edit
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
              {doctors?.pagination && doctors.pagination.totalPages > 1 && (
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Menampilkan <span className="font-medium">1</span> sampai{' '}
                        <span className="font-medium">{doctors.doctors.length}</span> dari{' '}
                        <span className="font-medium">{doctors.pagination.total}</span> dokter
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <button
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                          disabled={currentPage === 1}
                          className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                            currentPage === 1
                              ? 'text-gray-300 cursor-not-allowed'
                              : 'text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          Sebelumnya
                        </button>
                        {/* Page numbers would go here in a real implementation */}
                        <button
                          onClick={() => setCurrentPage(Math.min(doctors.pagination.totalPages, currentPage + 1))}
                          disabled={currentPage === doctors.pagination.totalPages}
                          className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                            currentPage === doctors.pagination.totalPages
                              ? 'text-gray-300 cursor-not-allowed'
                              : 'text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          Berikutnya
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
