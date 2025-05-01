import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import AccessDenied from '@/components/AccessDenied';
import LoadingSpinner from '@/components/LoadingSpinner';

// Mock data untuk dokter dan jenis appointment
const mockDoctors = [
  { id: 'DOC001', name: 'dr. Budi Prakoso, Sp.PD', specialization: 'Spesialis Penyakit Dalam', schedules: ['2025-05-03', '2025-05-04', '2025-05-05'] },
  { id: 'DOC002', name: 'dr. Anita Susanti, Sp.A', specialization: 'Spesialis Anak', schedules: ['2025-05-03', '2025-05-04', '2025-05-06'] },
  { id: 'DOC003', name: 'dr. Denny Wijaya, Sp.JP', specialization: 'Spesialis Jantung', schedules: ['2025-05-04', '2025-05-05', '2025-05-06'] },
  { id: 'DOC004', name: 'dr. Lisa Permata, Sp.KK', specialization: 'Spesialis Kulit dan Kelamin', schedules: ['2025-05-03', '2025-05-05', '2025-05-07'] },
  { id: 'DOC005', name: 'dr. Rudi Hartono, Sp.THT', specialization: 'Spesialis THT', schedules: ['2025-05-03', '2025-05-06', '2025-05-07'] }
];

const appointmentTypes = [
  'Konsultasi',
  'Check-up Rutin',
  'Medical Check-up',
  'Pemeriksaan Lab',
  'Imunisasi',
  'Kontrol Obat',
  'Konsultasi Pra-Operasi',
  'Kontrol Pasca-Operasi',
  'Prosedur Minor',
  'Lainnya'
];

export default function NewAppointment() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { patientId } = router.query;
  
  const [formData, setFormData] = useState({
    patientId: patientId || '',
    patientName: '',
    doctorId: '',
    appointmentDate: '',
    appointmentTime: '',
    duration: '30',
    type: 'Konsultasi',
    notes: ''
  });
  
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [formErrors, setFormErrors] = useState<any>({});
  const [showPatientSearch, setShowPatientSearch] = useState(false);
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
    // Jika patientId tersedia dari query, ambil data pasien
    if (patientId) {
      fetchPatient(patientId as string);
    }

    // Ambil data dokter
    fetchDoctors();
  }, [patientId]);

  // Fungsi untuk mencari pasien
  const searchPatients = async () => {
    if (!patientSearchTerm.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/clinic/patients?search=${encodeURIComponent(patientSearchTerm)}`);
      const data = await response.json();
      
      setPatients(data.patients || []);
    } catch (error) {
      console.error('Error searching patients:', error);
      
      // Fallback ke mock data untuk demo
      setPatients([
        { id: 'PAT001', name: 'Ahmad Santoso', medicalRecordNumber: 'MRN00123' },
        { id: 'PAT002', name: 'Siti Rahayu', medicalRecordNumber: 'MRN00124' },
        { id: 'PAT003', name: 'Budi Pratama', medicalRecordNumber: 'MRN00125' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk mengambil data pasien berdasarkan ID
  const fetchPatient = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/clinic/patients/${id}`);
      
      if (response.ok) {
        const patient = await response.json();
        setFormData(prev => ({ 
          ...prev, 
          patientId: patient.id,
          patientName: patient.name
        }));
      } else {
        // Fallback mock untuk demo
        setFormData(prev => ({ 
          ...prev, 
          patientId: id,
          patientName: id === 'PAT001' ? 'Ahmad Santoso' : 
                       id === 'PAT002' ? 'Siti Rahayu' :
                       id === 'PAT003' ? 'Budi Pratama' : 'Pasien'
        }));
      }
    } catch (error) {
      console.error('Error fetching patient:', error);
      
      // Fallback untuk demo
      setFormData(prev => ({ 
        ...prev, 
        patientId: id,
        patientName: id === 'PAT001' ? 'Ahmad Santoso' : 
                     id === 'PAT002' ? 'Siti Rahayu' :
                     id === 'PAT003' ? 'Budi Pratama' : 'Pasien'
      }));
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk mengambil data dokter
  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/clinic/doctors');
      
      if (response.ok) {
        const data = await response.json();
        setDoctors(data.doctors || []);
      } else {
        // Fallback ke mock data
        setDoctors(mockDoctors);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      
      // Fallback ke mock data
      setDoctors(mockDoctors);
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk mengambil jadwal tersedia
  const fetchAvailableTimes = async (doctorId: string, date: string) => {
    if (!doctorId || !date) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/clinic/doctors/${doctorId}/schedule?date=${date}`);
      
      if (response.ok) {
        const data = await response.json();
        setAvailableTimes(data.availableTimes || []);
      } else {
        // Fallback ke mock data
        // Jam kerja standar dari 08:00 - 17:00 dengan interval 30 menit
        const mockTimes = [];
        for (let hour = 8; hour < 17; hour++) {
          mockTimes.push(`${hour.toString().padStart(2, '0')}:00`);
          mockTimes.push(`${hour.toString().padStart(2, '0')}:30`);
        }
        setAvailableTimes(mockTimes);
      }
    } catch (error) {
      console.error('Error fetching available times:', error);
      
      // Fallback ke mock data
      const mockTimes = [];
      for (let hour = 8; hour < 17; hour++) {
        mockTimes.push(`${hour.toString().padStart(2, '0')}:00`);
        mockTimes.push(`${hour.toString().padStart(2, '0')}:30`);
      }
      setAvailableTimes(mockTimes);
    } finally {
      setLoading(false);
    }
  };

  // Handler untuk mengubah input form
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Reset error untuk field ini
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Jika mengubah dokter atau tanggal, perbarui waktu yang tersedia
    if (name === 'doctorId' && formData.appointmentDate) {
      fetchAvailableTimes(value, formData.appointmentDate);
    } else if (name === 'appointmentDate' && formData.doctorId) {
      fetchAvailableTimes(formData.doctorId, value);
    }
  };

  // Memilih pasien dari hasil pencarian
  const selectPatient = (patient: any) => {
    setFormData(prev => ({
      ...prev,
      patientId: patient.id,
      patientName: patient.name
    }));
    setShowPatientSearch(false);
  };

  // Validasi form sebelum submit
  const validateForm = () => {
    const errors: any = {};
    
    if (!formData.patientId) errors.patientId = 'Pasien wajib dipilih';
    if (!formData.doctorId) errors.doctorId = 'Dokter wajib dipilih';
    if (!formData.appointmentDate) errors.appointmentDate = 'Tanggal janji temu wajib diisi';
    if (!formData.appointmentTime) errors.appointmentTime = 'Waktu janji temu wajib diisi';
    if (!formData.type) errors.type = 'Jenis janji temu wajib dipilih';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handler untuk submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await fetch('/api/clinic/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        const data = await response.json();
        setSuccess('Janji temu berhasil dibuat!');
        
        // Redirect ke halaman detail janji temu setelah 2 detik
        setTimeout(() => {
          router.push(`/clinic/appointments/${data.id}`);
        }, 2000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Gagal membuat janji temu. Silakan coba lagi.');
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <Head>
        <title>Buat Janji Temu Baru | Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Buat Janji Temu Baru</h1>
          <button 
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-all"
            onClick={() => router.back()}
          >
            Kembali
          </button>
        </div>
        
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
              <div className="flex">
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
          
          {success && (
            <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-6">
              <div className="flex">
                <div className="ml-3">
                  <p className="text-sm text-green-700">{success}</p>
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Bagian Pasien */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Data Pasien</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="patientId" className="block text-sm font-medium text-gray-700 mb-1">
                    Pasien <span className="text-red-500">*</span>
                  </label>
                  {formData.patientId ? (
                    <div className="flex items-center space-x-2">
                      <div className="flex-grow border border-gray-300 rounded-md px-3 py-2 bg-gray-50">
                        {formData.patientName}
                      </div>
                      <button
                        type="button"
                        className="text-orange-600 hover:text-orange-800"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, patientId: '', patientName: '' }));
                          setShowPatientSearch(true);
                        }}
                      >
                        Ganti
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          placeholder="Cari pasien berdasarkan nama atau nomor rekam medis"
                          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          value={patientSearchTerm}
                          onChange={e => setPatientSearchTerm(e.target.value)}
                          onFocus={() => setShowPatientSearch(true)}
                        />
                        <button
                          type="button"
                          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700"
                          onClick={searchPatients}
                        >
                          Cari
                        </button>
                      </div>
                      {formErrors.patientId && (
                        <p className="mt-1 text-sm text-red-600">{formErrors.patientId}</p>
                      )}
                      
                      {showPatientSearch && (
                        <div className="mt-2 border border-gray-300 rounded-md divide-y max-h-60 overflow-y-auto">
                          {loading ? (
                            <div className="p-4 text-center">
                              <LoadingSpinner size="small" />
                            </div>
                          ) : patients.length > 0 ? (
                            <ul>
                              {patients.map(patient => (
                                <li 
                                  key={patient.id}
                                  className="p-2 hover:bg-orange-50 cursor-pointer"
                                  onClick={() => selectPatient(patient)}
                                >
                                  <div className="font-medium">{patient.name}</div>
                                  <div className="text-xs text-gray-500">No. RM: {patient.medicalRecordNumber}</div>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="p-4 text-center text-gray-500">
                              {patientSearchTerm ? 'Tidak ditemukan hasil' : 'Mulai mengetik untuk mencari pasien'}
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="mt-2">
                        <button
                          type="button"
                          className="text-sm text-orange-600 hover:text-orange-800"
                          onClick={() => router.push('/clinic/patients/new')}
                        >
                          + Tambah Pasien Baru
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Bagian Janji Temu */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Detail Janji Temu</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="doctorId" className="block text-sm font-medium text-gray-700 mb-1">
                    Dokter <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="doctorId"
                    name="doctorId"
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    value={formData.doctorId}
                    onChange={handleChange}
                  >
                    <option value="">-- Pilih Dokter --</option>
                    {doctors.map(doctor => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.name} - {doctor.specialization}
                      </option>
                    ))}
                  </select>
                  {formErrors.doctorId && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.doctorId}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                    Jenis Kunjungan <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="type"
                    name="type"
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    {appointmentTypes.map(type => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {formErrors.type && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.type}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="appointmentDate" className="block text-sm font-medium text-gray-700 mb-1">
                    Tanggal <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="appointmentDate"
                    name="appointmentDate"
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    value={formData.appointmentDate}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {formErrors.appointmentDate && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.appointmentDate}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="appointmentTime" className="block text-sm font-medium text-gray-700 mb-1">
                    Waktu <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="appointmentTime"
                    name="appointmentTime"
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    value={formData.appointmentTime}
                    onChange={handleChange}
                    disabled={!formData.doctorId || !formData.appointmentDate}
                  >
                    <option value="">-- Pilih Waktu --</option>
                    {availableTimes.map(time => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                  {formErrors.appointmentTime && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.appointmentTime}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
                    Durasi (menit)
                  </label>
                  <select
                    id="duration"
                    name="duration"
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    value={formData.duration}
                    onChange={handleChange}
                  >
                    <option value="15">15 menit</option>
                    <option value="30">30 menit</option>
                    <option value="45">45 menit</option>
                    <option value="60">60 menit</option>
                    <option value="90">90 menit</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                    Catatan
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Catatan tambahan untuk janji temu ini"
                    value={formData.notes}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>
            </div>
            
            {/* Tombol Submit */}
            <div className="flex justify-end">
              <button
                type="button"
                className="mr-3 inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                onClick={() => router.back()}
                disabled={submitting}
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span className="ml-2">Menyimpan...</span>
                  </>
                ) : (
                  'Buat Janji Temu'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
