import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import Layout from '@/components/Layout';
import AccessDenied from '@/components/AccessDenied';
import LoadingSpinner from '@/components/LoadingSpinner';

// Mock data untuk appointments
const mockAppointments = {
  appointments: [
    {
      id: 'AP001',
      patientId: 'PAT001',
      patientName: 'Ahmad Santoso',
      doctorId: 'DOC001',
      doctorName: 'dr. Budi Prakoso, Sp.PD',
      appointmentDate: '2025-05-02',
      appointmentTime: '09:00',
      duration: 30,
      type: 'Konsultasi',
      status: 'SCHEDULED',
      notes: 'Kontrol rutin diabetes',
      createdAt: '2025-04-28T10:15:00Z',
      createdBy: 'RECEPTIONIST'
    },
    {
      id: 'AP002',
      patientId: 'PAT002',
      patientName: 'Siti Rahayu',
      doctorId: 'DOC002',
      doctorName: 'dr. Anita Susanti, Sp.A',
      appointmentDate: '2025-05-02',
      appointmentTime: '10:30',
      duration: 45,
      type: 'Check-up Anak',
      status: 'WAITING',
      notes: 'Imunisasi rutin',
      createdAt: '2025-04-29T09:30:00Z',
      createdBy: 'PARENT'
    },
    {
      id: 'AP003',
      patientId: 'PAT003',
      patientName: 'Rahmad Hidayat',
      doctorId: 'DOC003',
      doctorName: 'dr. Denny Wijaya, Sp.JP',
      appointmentDate: '2025-05-02',
      appointmentTime: '11:15',
      duration: 60,
      type: 'Periksa Jantung',
      status: 'IN_PROGRESS',
      notes: 'Pasien dengan riwayat sakit jantung',
      createdAt: '2025-04-25T14:20:00Z',
      createdBy: 'DOCTOR'
    },
    {
      id: 'AP004',
      patientId: 'PAT004',
      patientName: 'Maya Indah',
      doctorId: 'DOC004',
      doctorName: 'dr. Lisa Permata, Sp.KK',
      appointmentDate: '2025-05-02',
      appointmentTime: '13:00',
      duration: 30,
      type: 'Konsultasi Kulit',
      status: 'SCHEDULED',
      notes: 'Ruam kulit di tangan',
      createdAt: '2025-04-30T16:45:00Z',
      createdBy: 'RECEPTIONIST'
    },
    {
      id: 'AP005',
      patientId: 'PAT005',
      patientName: 'Doni Kusuma',
      doctorId: 'DOC001',
      doctorName: 'dr. Budi Prakoso, Sp.PD',
      appointmentDate: '2025-05-02',
      appointmentTime: '14:30',
      duration: 45,
      type: 'Medical Check-up',
      status: 'SCHEDULED',
      notes: 'Medical check-up tahunan',
      createdAt: '2025-04-27T11:10:00Z',
      createdBy: 'PATIENT'
    },
    {
      id: 'AP006',
      patientId: 'PAT006',
      patientName: 'Indah Permata',
      doctorId: 'DOC005',
      doctorName: 'dr. Rudi Hartono, Sp.THT',
      appointmentDate: '2025-05-03',
      appointmentTime: '09:30',
      duration: 30,
      type: 'Konsultasi THT',
      status: 'SCHEDULED',
      notes: 'Keluhan sakit tenggorokan',
      createdAt: '2025-05-01T08:45:00Z',
      createdBy: 'RECEPTIONIST'
    }
  ],
  pagination: {
    total: 42,
    page: 1,
    limit: 20,
    totalPages: 3
  },
  isLive: false
};

export default function AppointmentsIndex() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [appointments, setAppointments] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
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
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        
        // Set up timeout untuk memastikan UI responsif
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Fetch timeout')), 5000)
        );

        // Construct query parameters
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (selectedDate) params.append('date', selectedDate);
        if (selectedStatus) params.append('status', selectedStatus);
        if (selectedDoctor) params.append('doctorId', selectedDoctor);
        params.append('page', currentPage.toString());
        
        const fetchPromise = fetch(`/api/clinic/appointments?${params.toString()}`);

        // Use Promise.race to implement timeout
        const response = await Promise.race([fetchPromise, timeoutPromise]);
        const data = await response.json();
        setAppointments(data);
      } catch (error) {
        console.error('Error fetching appointments data:', error);
        setAppointments(mockAppointments);
      } finally {
        setLoading(false);
      }
    };

    // Fallback to mock data first for immediate UI display
    setAppointments(mockAppointments);
    
    // Then try to fetch real data
    fetchAppointments();
  }, [searchTerm, selectedDate, selectedStatus, selectedDoctor, currentPage]);

  // Function to format date
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  // Function to get status text and color
  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return { text: 'Terjadwal', color: 'bg-blue-100 text-blue-800' };
      case 'WAITING':
        return { text: 'Menunggu', color: 'bg-yellow-100 text-yellow-800' };
      case 'IN_PROGRESS':
        return { text: 'Sedang Ditangani', color: 'bg-green-100 text-green-800' };
      case 'COMPLETED':
        return { text: 'Selesai', color: 'bg-gray-100 text-gray-800' };
      case 'CANCELLED':
        return { text: 'Dibatalkan', color: 'bg-red-100 text-red-800' };
      default:
        return { text: status, color: 'bg-gray-100 text-gray-800' };
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStatus(e.target.value);
    setCurrentPage(1);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
    setCurrentPage(1);
  };

  const handleDoctorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDoctor(e.target.value);
    setCurrentPage(1);
  };

  // Function to handle status change
  const handleAppointmentStatusChange = async (appointmentId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/clinic/appointments/${appointmentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (response.ok) {
        // Update local state
        setAppointments((prev: any) => {
          const updatedAppointments = prev.appointments.map((appointment: any) => {
            if (appointment.id === appointmentId) {
              return { ...appointment, status: newStatus };
            }
            return appointment;
          });
          
          return {
            ...prev,
            appointments: updatedAppointments
          };
        });
      } else {
        console.error('Failed to update appointment status');
      }
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  };

  return (
    <Layout>
      <Head>
        <title>Manajemen Janji Temu | Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Janji Temu</h1>
          <button 
            className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:from-red-700 hover:to-orange-600 transition-all"
            onClick={() => router.push('/clinic/appointments/new')}
          >
            Janji Temu Baru
          </button>
        </div>

        {appointments && !appointments.isLive && (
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
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Cari</label>
              <input
                type="text"
                id="search"
                className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="Nama pasien / dokter"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
              <input
                type="date"
                id="date"
                className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                value={selectedDate}
                onChange={handleDateChange}
              />
            </div>
            
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                id="status"
                className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                value={selectedStatus}
                onChange={handleStatusChange}
              >
                <option value="">Semua Status</option>
                <option value="SCHEDULED">Terjadwal</option>
                <option value="WAITING">Menunggu</option>
                <option value="IN_PROGRESS">Sedang Ditangani</option>
                <option value="COMPLETED">Selesai</option>
                <option value="CANCELLED">Dibatalkan</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="doctor" className="block text-sm font-medium text-gray-700 mb-1">Dokter</label>
              <select
                id="doctor"
                className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                value={selectedDoctor}
                onChange={handleDoctorChange}
              >
                <option value="">Semua Dokter</option>
                <option value="DOC001">dr. Budi Prakoso, Sp.PD</option>
                <option value="DOC002">dr. Anita Susanti, Sp.A</option>
                <option value="DOC003">dr. Denny Wijaya, Sp.JP</option>
                <option value="DOC004">dr. Lisa Permata, Sp.KK</option>
                <option value="DOC005">dr. Rudi Hartono, Sp.THT</option>
              </select>
            </div>
            
            <div className="md:col-span-4 flex justify-end">
              <button
                type="submit"
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                Filter
              </button>
            </div>
          </form>
        </div>
        
        {/* Appointments Table */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm overflow-hidden">
          {loading && !appointments ? (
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
                        ID
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tanggal & Waktu
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Pasien
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Dokter
                      </th>
                      <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Jenis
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
                    {appointments?.appointments.map((appointment: any, index: number) => {
                      const { text: statusText, color: statusColor } = getStatusInfo(appointment.status);
                      return (
                        <tr key={appointment.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {appointment.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div>{formatDate(appointment.appointmentDate)}</div>
                            <div className="text-gray-400">{appointment.appointmentTime}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {appointment.patientName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {appointment.doctorName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {appointment.type}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor}`}>
                              {statusText}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => router.push(`/clinic/appointments/${appointment.id}`)}
                                className="text-orange-600 hover:text-orange-900"
                              >
                                Detail
                              </button>
                              
                              {/* Status actions */}
                              {appointment.status === 'SCHEDULED' && (
                                <button
                                  onClick={() => handleAppointmentStatusChange(appointment.id, 'WAITING')}
                                  className="text-yellow-600 hover:text-yellow-900"
                                >
                                  Check In
                                </button>
                              )}
                              
                              {appointment.status === 'WAITING' && (
                                <button
                                  onClick={() => handleAppointmentStatusChange(appointment.id, 'IN_PROGRESS')}
                                  className="text-green-600 hover:text-green-900"
                                >
                                  Mulai
                                </button>
                              )}
                              
                              {appointment.status === 'IN_PROGRESS' && (
                                <button
                                  onClick={() => handleAppointmentStatusChange(appointment.id, 'COMPLETED')}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  Selesai
                                </button>
                              )}
                              
                              {appointment.status !== 'COMPLETED' && appointment.status !== 'CANCELLED' && (
                                <button
                                  onClick={() => handleAppointmentStatusChange(appointment.id, 'CANCELLED')}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Batalkan
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              {appointments?.pagination && (
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Menampilkan <span className="font-medium">1</span> sampai{' '}
                        <span className="font-medium">{appointments.appointments.length}</span> dari{' '}
                        <span className="font-medium">{appointments.pagination.total}</span> janji temu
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
                          onClick={() => setCurrentPage(Math.min(appointments.pagination.totalPages, currentPage + 1))}
                          disabled={currentPage === appointments.pagination.totalPages}
                          className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                            currentPage === appointments.pagination.totalPages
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
