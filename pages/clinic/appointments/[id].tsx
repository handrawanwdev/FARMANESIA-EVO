import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import Layout from '@/components/Layout';
import AccessDenied from '@/components/AccessDenied';
import LoadingSpinner from '@/components/LoadingSpinner';

// Mock data untuk detail appointment
const mockAppointmentDetail = {
  id: 'AP001',
  patientId: 'PAT001',
  patientName: 'Ahmad Santoso',
  patientInfo: {
    age: 45,
    gender: 'Laki-laki',
    phone: '081234567890',
    address: 'Jl. Merdeka No. 123, Jakarta',
    medicalRecordNumber: 'MRN001234'
  },
  doctorId: 'DOC001',
  doctorName: 'dr. Budi Prakoso, Sp.PD',
  doctorInfo: {
    specialization: 'Spesialis Penyakit Dalam',
    phone: '087654321098'
  },
  appointmentDate: '2025-05-02',
  appointmentTime: '09:00',
  duration: 30,
  type: 'Konsultasi',
  status: 'SCHEDULED',
  notes: 'Kontrol rutin diabetes',
  medicalNotes: '',
  prescriptions: [],
  createdAt: '2025-04-28T10:15:00Z',
  createdBy: 'RECEPTIONIST',
  isLive: false
};

export default function AppointmentDetail() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = router.query;
  
  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [medicalNotes, setMedicalNotes] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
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
    if (!id) return;
    
    const fetchAppointmentDetail = async () => {
      try {
        setLoading(true);
        
        // Set up timeout untuk memastikan UI responsif
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Fetch timeout')), 5000)
        );

        const fetchPromise = fetch(`/api/clinic/appointments/${id}`);

        // Use Promise.race to implement timeout
        const response = await Promise.race([fetchPromise, timeoutPromise]);
        const data = await response.json();
        
        setAppointment(data);
        setMedicalNotes(data.medicalNotes || '');
      } catch (error) {
        console.error('Error fetching appointment detail:', error);
        
        // Fallback ke mock data
        setAppointment({
          ...mockAppointmentDetail,
          id: id as string
        });
        setMedicalNotes(mockAppointmentDetail.medicalNotes);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointmentDetail();
  }, [id]);

  // Fungsi untuk menangani perubahan status
  const handleStatusChange = async (newStatus: string) => {
    if (!appointment) return;
    
    try {
      setStatusUpdating(true);
      setError('');
      setSuccess('');
      
      const response = await fetch(`/api/clinic/appointments/status?id=${appointment.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Update appointment status local
        setAppointment(prev => ({ ...prev, status: newStatus }));
        setSuccess(`Status berhasil diubah menjadi: ${getStatusText(newStatus)}`);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Gagal mengubah status.');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      setError('Terjadi kesalahan saat mengubah status.');
    } finally {
      setStatusUpdating(false);
    }
  };

  // Fungsi untuk menyimpan catatan medis
  const handleSaveMedicalNotes = async () => {
    if (!appointment) return;
    
    try {
      setUpdating(true);
      setError('');
      setSuccess('');
      
      const response = await fetch(`/api/clinic/appointments/${appointment.id}/medical-notes`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ medicalNotes }),
      });
      
      if (response.ok) {
        setAppointment(prev => ({ ...prev, medicalNotes }));
        setSuccess('Catatan medis berhasil disimpan.');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Gagal menyimpan catatan medis.');
      }
    } catch (error) {
      console.error('Error saving medical notes:', error);
      
      // Fallback untuk demo jika API tidak ada
      setAppointment(prev => ({ ...prev, medicalNotes }));
      setSuccess('Catatan medis berhasil disimpan (Lokal).');
    } finally {
      setUpdating(false);
    }
  };

  // Fungsi untuk mendapatkan teks status yang ramah
  const getStatusText = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return 'Terjadwal';
      case 'WAITING':
        return 'Menunggu';
      case 'IN_PROGRESS':
        return 'Sedang Ditangani';
      case 'COMPLETED':
        return 'Selesai';
      case 'CANCELLED':
        return 'Dibatalkan';
      default:
        return status;
    }
  };

  // Fungsi untuk mendapatkan warna status
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800';
      case 'WAITING':
        return 'bg-yellow-100 text-yellow-800';
      case 'IN_PROGRESS':
        return 'bg-green-100 text-green-800';
      case 'COMPLETED':
        return 'bg-gray-100 text-gray-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Fungsi untuk format tanggal
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    
    try {
      return format(new Date(dateString), 'dd MMMM yyyy', { locale: id });
    } catch (error) {
      return dateString;
    }
  };

  // Fungsi untuk menentukan apakah tombol aksi status dapat ditampilkan
  const canShowStatusAction = (currentStatus: string, targetStatus: string) => {
    if (currentStatus === targetStatus) return false;
    
    switch (currentStatus) {
      case 'SCHEDULED':
        return ['WAITING', 'CANCELLED'].includes(targetStatus);
      case 'WAITING':
        return ['IN_PROGRESS', 'CANCELLED'].includes(targetStatus);
      case 'IN_PROGRESS':
        return ['COMPLETED', 'CANCELLED'].includes(targetStatus);
      case 'COMPLETED':
      case 'CANCELLED':
        return false;
      default:
        return false;
    }
  };

  return (
    <Layout>
      <Head>
        <title>Detail Janji Temu | Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Detail Janji Temu</h1>
          <div className="flex space-x-2">
            <button 
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-all"
              onClick={() => router.push('/clinic/appointments')}
            >
              Kembali
            </button>
            {appointment && appointment.status !== 'CANCELLED' && appointment.status !== 'COMPLETED' && (
              <button 
                className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-all"
                onClick={() => router.push(`/clinic/appointments/edit/${appointment.id}`)}
              >
                Edit
              </button>
            )}
          </div>
        </div>
        
        {loading ? (
          <div className="flex justify-center my-12">
            <LoadingSpinner size="large" />
          </div>
        ) : appointment ? (
          <>
            {appointment && !appointment.isLive && (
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
            
            {error && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}
            
            {success && (
              <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-green-700">{success}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Informasi Janji Temu */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-bold text-gray-800 mb-2">
                        Janji Temu #{appointment.id}
                      </h2>
                      <div className="text-sm text-gray-500">
                        {`Dibuat pada ${formatDate(appointment.createdAt)} oleh ${appointment.createdBy || 'Sistem'}`}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
                      {getStatusText(appointment.status)}
                    </span>
                  </div>
                  
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Tanggal & Waktu</h3>
                      <p className="mt-1 text-base font-medium text-gray-900">
                        {formatDate(appointment.appointmentDate)}
                      </p>
                      <p className="text-base text-gray-900">
                        {appointment.appointmentTime} ({appointment.duration} menit)
                      </p>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Jenis Kunjungan</h3>
                      <p className="mt-1 text-base text-gray-900">{appointment.type}</p>
                    </div>
                    
                    {appointment.notes && (
                      <div className="md:col-span-2">
                        <h3 className="text-sm font-medium text-gray-500">Catatan Janji Temu</h3>
                        <p className="mt-1 text-base text-gray-900">{appointment.notes}</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Tombol Aksi Status */}
                  {appointment.status !== 'COMPLETED' && appointment.status !== 'CANCELLED' && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {statusUpdating ? (
                        <div className="flex items-center">
                          <LoadingSpinner size="small" />
                          <span className="ml-2 text-sm text-gray-500">Memperbarui status...</span>
                        </div>
                      ) : (
                        <>
                          {canShowStatusAction(appointment.status, 'WAITING') && (
                            <button
                              onClick={() => handleStatusChange('WAITING')}
                              className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-md text-sm hover:bg-yellow-200"
                            >
                              Check In Pasien
                            </button>
                          )}
                          
                          {canShowStatusAction(appointment.status, 'IN_PROGRESS') && (
                            <button
                              onClick={() => handleStatusChange('IN_PROGRESS')}
                              className="px-3 py-1 bg-green-100 text-green-800 rounded-md text-sm hover:bg-green-200"
                            >
                              Mulai Konsultasi
                            </button>
                          )}
                          
                          {canShowStatusAction(appointment.status, 'COMPLETED') && (
                            <button
                              onClick={() => handleStatusChange('COMPLETED')}
                              className="px-3 py-1 bg-blue-100 text-blue-800 rounded-md text-sm hover:bg-blue-200"
                            >
                              Selesaikan Konsultasi
                            </button>
                          )}
                          
                          {canShowStatusAction(appointment.status, 'CANCELLED') && (
                            <button
                              onClick={() => handleStatusChange('CANCELLED')}
                              className="px-3 py-1 bg-red-100 text-red-800 rounded-md text-sm hover:bg-red-200"
                            >
                              Batalkan Janji Temu
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
                
                {/* Catatan Medis - hanya untuk dokter dan perawat */}
                {(session.user.role === 'DOCTOR' || session.user.role === 'NURSE' || session.user.role === 'ADMIN') && (
                  <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Catatan Medis</h2>
                    
                    {appointment.status === 'IN_PROGRESS' || appointment.status === 'COMPLETED' ? (
                      <>
                        <textarea
                          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md h-40"
                          placeholder="Masukkan catatan medis untuk pasien ini..."
                          value={medicalNotes}
                          onChange={(e) => setMedicalNotes(e.target.value)}
                          disabled={appointment.status === 'COMPLETED' || updating}
                        ></textarea>
                        
                        {appointment.status !== 'COMPLETED' && (
                          <div className="mt-4 flex justify-end">
                            <button
                              onClick={handleSaveMedicalNotes}
                              disabled={updating}
                              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                            >
                              {updating ? (
                                <>
                                  <LoadingSpinner size="small" />
                                  <span className="ml-2">Menyimpan...</span>
                                </>
                              ) : (
                                'Simpan Catatan'
                              )}
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-gray-500 italic">
                        Catatan medis akan tersedia saat pasien sedang ditangani atau setelah selesai konsultasi.
                      </p>
                    )}
                  </div>
                )}
                
                {/* Resep Obat - future development */}
                {(session.user.role === 'DOCTOR' || session.user.role === 'ADMIN') && (appointment.status === 'IN_PROGRESS' || appointment.status === 'COMPLETED') && (
                  <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg font-medium text-gray-900">Resep Obat</h2>
                      
                      {appointment.status !== 'COMPLETED' && (
                        <button 
                          className="text-sm text-orange-600 hover:text-orange-800"
                          onClick={() => router.push(`/clinic/prescriptions/new?appointmentId=${appointment.id}`)}
                        >
                          + Tambah Resep
                        </button>
                      )}
                    </div>
                    
                    {appointment.prescriptions && appointment.prescriptions.length > 0 ? (
                      <div className="divide-y divide-gray-200">
                        {appointment.prescriptions.map((prescription: any, index: number) => (
                          <div key={index} className="py-3">
                            <p className="font-medium">{prescription.medicine}</p>
                            <p className="text-sm text-gray-600">{prescription.dosage}</p>
                            <p className="text-sm text-gray-500">{prescription.instructions}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">
                        Belum ada resep obat untuk pasien ini.
                      </p>
                    )}
                  </div>
                )}
              </div>
              
              {/* Sidebar - Informasi Pasien dan Dokter */}
              <div className="lg:col-span-1">
                {/* Informasi Pasien */}
                <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Informasi Pasien</h2>
                  
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-500">Nama Pasien</h3>
                    <p className="mt-1 text-base font-medium text-gray-900">{appointment.patientName}</p>
                  </div>
                  
                  {appointment.patientInfo && (
                    <>
                      <div className="mb-4">
                        <h3 className="text-sm font-medium text-gray-500">No. Rekam Medis</h3>
                        <p className="mt-1 text-base text-gray-900">{appointment.patientInfo.medicalRecordNumber}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Usia</h3>
                          <p className="mt-1 text-base text-gray-900">{appointment.patientInfo.age} tahun</p>
                        </div>
                        
                        <div>
                          <h3 className="text-sm font-medium text-gray-500">Jenis Kelamin</h3>
                          <p className="mt-1 text-base text-gray-900">{appointment.patientInfo.gender}</p>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <h3 className="text-sm font-medium text-gray-500">Telepon</h3>
                        <p className="mt-1 text-base text-gray-900">{appointment.patientInfo.phone}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Alamat</h3>
                        <p className="mt-1 text-base text-gray-900">{appointment.patientInfo.address}</p>
                      </div>
                    </>
                  )}
                  
                  <div className="mt-4">
                    <button
                      onClick={() => router.push(`/clinic/patients/${appointment.patientId}`)}
                      className="text-sm text-orange-600 hover:text-orange-800 font-medium"
                    >
                      Lihat Detail Pasien
                    </button>
                  </div>
                </div>
                
                {/* Informasi Dokter */}
                <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Informasi Dokter</h2>
                  
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-500">Nama Dokter</h3>
                    <p className="mt-1 text-base font-medium text-gray-900">{appointment.doctorName}</p>
                  </div>
                  
                  {appointment.doctorInfo && (
                    <>
                      <div className="mb-4">
                        <h3 className="text-sm font-medium text-gray-500">Spesialisasi</h3>
                        <p className="mt-1 text-base text-gray-900">{appointment.doctorInfo.specialization}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Telepon</h3>
                        <p className="mt-1 text-base text-gray-900">{appointment.doctorInfo.phone}</p>
                      </div>
                    </>
                  )}
                  
                  <div className="mt-4">
                    <button
                      onClick={() => router.push(`/clinic/doctors/${appointment.doctorId}`)}
                      className="text-sm text-orange-600 hover:text-orange-800 font-medium"
                    >
                      Lihat Profil Dokter
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
            <p className="text-gray-500 text-center">Janji temu tidak ditemukan</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
