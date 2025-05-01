import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import AccessDenied from '@/components/AccessDenied';
import LoadingSpinner from '@/components/LoadingSpinner';

// Mock data untuk pasien
const mockPatients = {
  patients: [
    {
      id: 'PAT001',
      name: 'Ahmad Santoso',
      gender: 'MALE',
      birthDate: '1980-05-15',
      phoneNumber: '081234567890',
      email: 'ahmad.santoso@gmail.com',
      address: 'Jl. Mawar No. 10, Jakarta Selatan',
      bloodType: 'O+',
      registrationDate: '2024-11-10',
      medicalRecordNumber: 'MRN00123',
      emergencyContact: 'Siti Santoso (Istri) - 081234567891',
      isActive: true,
      lastVisit: '2025-04-20'
    },
    {
      id: 'PAT002',
      name: 'Siti Rahayu',
      gender: 'FEMALE',
      birthDate: '1992-08-22',
      phoneNumber: '081234567892',
      email: 'siti.rahayu@gmail.com',
      address: 'Jl. Melati No. 5, Jakarta Pusat',
      bloodType: 'A+',
      registrationDate: '2024-12-05',
      medicalRecordNumber: 'MRN00124',
      emergencyContact: 'Budi Rahayu (Suami) - 081234567893',
      isActive: true,
      lastVisit: '2025-05-01'
    },
    {
      id: 'PAT003',
      name: 'Budi Pratama',
      gender: 'MALE',
      birthDate: '1975-03-10',
      phoneNumber: '081234567894',
      email: 'budi.pratama@gmail.com',
      address: 'Jl. Anggrek No. 7, Jakarta Barat',
      bloodType: 'B+',
      registrationDate: '2025-01-15',
      medicalRecordNumber: 'MRN00125',
      emergencyContact: 'Dewi Pratama (Istri) - 081234567895',
      isActive: true,
      lastVisit: '2025-04-28'
    },
    {
      id: 'PAT004',
      name: 'Dewi Anggraini',
      gender: 'FEMALE',
      birthDate: '1988-11-28',
      phoneNumber: '081234567896',
      email: 'dewi.anggraini@gmail.com',
      address: 'Jl. Dahlia No. 12, Jakarta Utara',
      bloodType: 'AB+',
      registrationDate: '2025-02-03',
      medicalRecordNumber: 'MRN00126',
      emergencyContact: 'Agus Anggraini (Suami) - 081234567897',
      isActive: true,
      lastVisit: '2025-04-30'
    },
    {
      id: 'PAT005',
      name: 'Rudi Hermawan',
      gender: 'MALE',
      birthDate: '1965-07-18',
      phoneNumber: '081234567898',
      email: 'rudi.hermawan@gmail.com',
      address: 'Jl. Cempaka No. 9, Jakarta Timur',
      bloodType: 'O-',
      registrationDate: '2025-02-20',
      medicalRecordNumber: 'MRN00127',
      emergencyContact: 'Nina Hermawan (Istri) - 081234567899',
      isActive: false,
      lastVisit: '2025-03-15'
    }
  ],
  pagination: {
    total: 156,
    page: 1,
    limit: 20,
    totalPages: 8
  },
  isLive: false
};

export default function PatientsIndex() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [patients, setPatients] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState('allPatients');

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
    const fetchPatients = async () => {
      try {
        setLoading(true);
        
        // Set up timeout untuk memastikan UI responsif
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Fetch timeout')), 5000)
        );

        // Construct query parameters
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        params.append('page', currentPage.toString());
        params.append('tab', activeTab);
        
        const fetchPromise = fetch(`/api/clinic/patients?${params.toString()}`);

        // Use Promise.race to implement timeout
        const response = await Promise.race([fetchPromise, timeoutPromise]);
        const data = await response.json();
        setPatients(data);
      } catch (error) {
        console.error('Error fetching patients data:', error);
        setPatients(mockPatients);
      } finally {
        setLoading(false);
      }
    };

    // Fallback to mock data first for immediate UI display
    setPatients(mockPatients);
    
    // Then try to fetch real data
    fetchPatients();
  }, [searchTerm, currentPage, activeTab]);

  // Function to calculate age from birth date
  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  // Function to format date
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1); // Reset to first page on tab change
  };

  return (
    <Layout>
      <Head>
        <title>Manajemen Pasien | Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Pasien</h1>
          <button 
            className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:from-red-700 hover:to-orange-600 transition-all"
            onClick={() => router.push('/clinic/patients/new')}
          >
            Pasien Baru
          </button>
        </div>

        {patients && !patients.isLive && (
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
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-grow">
              <label htmlFor="search" className="sr-only">Cari</label>
              <input
                type="text"
                id="search"
                className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="Cari nama, nomor rekam medis, atau nomor telepon"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
            >
              Cari
            </button>
          </form>
          
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              <button
                onClick={() => handleTabChange('allPatients')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'allPatients'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Semua Pasien
              </button>
              <button
                onClick={() => handleTabChange('activePatients')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'activePatients'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Pasien Aktif
              </button>
              <button
                onClick={() => handleTabChange('recentPatients')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'recentPatients'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Kunjungan Terakhir
              </button>
            </nav>
          </div>
        </div>
        
        {/* Patients Table */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm overflow-hidden">
          {loading && !patients ? (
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
                        No. RM
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nama
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Jenis Kelamin
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Usia
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        No. Telepon
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kunjungan Terakhir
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
                    {patients?.patients.map((patient: any, index: number) => (
                      <tr key={patient.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {patient.medicalRecordNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {patient.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {patient.gender === 'MALE' ? 'Laki-laki' : 'Perempuan'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {calculateAge(patient.birthDate)} tahun
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {patient.phoneNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(patient.lastVisit)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            patient.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {patient.isActive ? 'Aktif' : 'Tidak Aktif'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => router.push(`/clinic/patients/${patient.id}`)}
                              className="text-orange-600 hover:text-orange-900"
                            >
                              Detail
                            </button>
                            <button
                              onClick={() => router.push(`/clinic/patients/${patient.id}/edit`)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => router.push(`/clinic/appointments/new?patientId=${patient.id}`)}
                              className="text-green-600 hover:text-green-900"
                            >
                              Buat Janji
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              {patients?.pagination && (
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Menampilkan <span className="font-medium">1</span> sampai{' '}
                        <span className="font-medium">{patients.patients.length}</span> dari{' '}
                        <span className="font-medium">{patients.pagination.total}</span> pasien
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
                          onClick={() => setCurrentPage(Math.min(patients.pagination.totalPages, currentPage + 1))}
                          disabled={currentPage === patients.pagination.totalPages}
                          className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                            currentPage === patients.pagination.totalPages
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
