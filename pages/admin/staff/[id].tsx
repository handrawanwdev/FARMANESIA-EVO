import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import {
  ExclamationTriangleIcon,
  ChevronLeftIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';

// Interface untuk data staff
interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  position: string;
  department: string;
  workLocation: string; // Lokasi kerja spesifik
  status: 'ACTIVE' | 'INACTIVE';
  joinDate: string;
  phoneNumber?: string;
  address?: string;
  specialization?: string; // Khusus untuk dokter
  licenseNumber?: string;  // Nomor izin praktek/SIP/SIPA
  biography?: string;      // Biografi singkat
}

// Role/jabatan yang tersedia di sistem
const availableRoles = [
  { value: 'ADMIN', label: 'Administrator' },
  { value: 'DOCTOR', label: 'Dokter' },
  { value: 'NURSE', label: 'Perawat' },
  { value: 'PHARMACIST', label: 'Apoteker' },
  { value: 'CASHIER', label: 'Kasir' },
  { value: 'INVENTORY_MANAGER', label: 'Manajer Inventori' },
  { value: 'RECEPTIONIST', label: 'Resepsionis' },
];

// Departemen yang tersedia di sistem
const availableDepartments = [
  { value: 'MANAGEMENT', label: 'Manajemen' },
  { value: 'CLINICAL', label: 'Klinik' },
  { value: 'PHARMACY', label: 'Farmasi' },
  { value: 'FINANCE', label: 'Keuangan' },
  { value: 'ADMINISTRATION', label: 'Administrasi' },
];

// Lokasi kerja yang tersedia di sistem
const availableWorkLocations = [
  { value: 'MAIN_PHARMACY', label: 'Apotek Utama' },
  { value: 'CLINIC_PHARMACY', label: 'Apotek Klinik' },
  { value: 'CASHIER_FRONT', label: 'Kasir Depan' },
  { value: 'CASHIER_PHARMACY', label: 'Kasir Apotek' },
  { value: 'GENERAL_CLINIC', label: 'Klinik Umum' },
  { value: 'SPECIALIST_CLINIC', label: 'Klinik Spesialis' },
  { value: 'FRONT_DESK', label: 'Resepsionis Utama' },
  { value: 'REGISTRATION', label: 'Pendaftaran Pasien' },
  { value: 'LAB_SECTION', label: 'Laboratorium' },
  { value: 'INVENTORY', label: 'Gudang Inventori' },
  { value: 'ADMIN_OFFICE', label: 'Kantor Administrasi' },
  { value: 'FINANCE_DEPT', label: 'Bagian Keuangan' },
  { value: 'MULTIPLE', label: 'Beberapa Lokasi' },
];

// Spesialisasi dokter yang tersedia (jika role = DOCTOR)
const availableSpecializations = [
  { value: 'GENERAL', label: 'Dokter Umum' },
  { value: 'INTERNAL_MEDICINE', label: 'Spesialis Penyakit Dalam' },
  { value: 'PEDIATRICS', label: 'Spesialis Anak' },
  { value: 'CARDIOLOGY', label: 'Spesialis Jantung' },
  { value: 'DERMATOLOGY', label: 'Spesialis Kulit & Kelamin' },
  { value: 'NEUROLOGY', label: 'Spesialis Saraf' },
  { value: 'OBSTETRICS', label: 'Spesialis Kandungan' },
  { value: 'OPHTHALMOLOGY', label: 'Spesialis Mata' },
  { value: 'ORTHOPEDICS', label: 'Spesialis Ortopedi' },
  { value: 'PSYCHIATRY', label: 'Spesialis Kejiwaan' },
  { value: 'ENT', label: 'Spesialis THT' },
  { value: 'PULMONOLOGY', label: 'Spesialis Paru' },
  { value: 'DENTAL', label: 'Dokter Gigi' },
  { value: 'OTHER', label: 'Lainnya' },
];

export default function StaffDetail() {
  const router = useRouter();
  const { id } = router.query;
  const isNewStaff = id === 'new';
  const { data: session, status } = useSession();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<StaffMember>>({
    name: '',
    email: '',
    role: '',
    position: '',
    department: '',
    workLocation: '', // Lokasi kerja spesifik
    status: 'ACTIVE',
    joinDate: new Date().toISOString().split('T')[0],
    phoneNumber: '',
    address: '',
    specialization: '',
    licenseNumber: '',
    biography: ''
  });
  
  // Fetch staff data jika mode edit
  useEffect(() => {
    async function fetchStaffData() {
      if (!session || !id || isNewStaff) {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/admin/staff/${id}`);
        
        if (!response.ok) {
          throw new Error(`Error fetching staff data: ${response.status}`);
        }
        
        const data = await response.json();
        setFormData(data);
      } catch (err) {
        console.error('Failed to fetch staff data:', err);
        setError('Gagal memuat data staff. Silakan coba lagi nanti.');
      } finally {
        setLoading(false);
      }
    }
    
    if (id) {
      fetchStaffData();
    }
  }, [id, session, isNewStaff]);
  
  // Handler untuk perubahan input form
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Reset spesialisasi jika role bukan dokter
    if (name === 'role' && value !== 'DOCTOR') {
      setFormData(prev => ({
        ...prev,
        specialization: ''
      }));
    }
  };
  
  // Handler untuk toggle status
  const handleStatusToggle = () => {
    setFormData(prev => ({
      ...prev,
      status: prev.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    }));
  };
  
  // Handler untuk submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validasi form
    if (!formData.name || !formData.email || !formData.role || !formData.department || !formData.position || !formData.workLocation) {
      setError('Mohon lengkapi semua field yang wajib diisi.');
      return;
    }
    
    // Validasi khusus untuk dokter
    if (formData.role === 'DOCTOR' && !formData.specialization) {
      setError('Mohon pilih spesialisasi dokter.');
      return;
    }
    
    try {
      setSaving(true);
      setError(null);
      
      // Tentukan method dan endpoint berdasarkan mode (new atau edit)
      const method = isNewStaff ? 'POST' : 'PUT';
      const endpoint = isNewStaff ? '/api/admin/staff' : `/api/admin/staff/${id}`;
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        throw new Error(`Error ${isNewStaff ? 'creating' : 'updating'} staff: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Tampilkan pesan sukses
      setSuccessMessage(`Data staff berhasil ${isNewStaff ? 'ditambahkan' : 'diperbarui'}.`);
      
      // Redirect ke halaman detail jika ini adalah staff baru
      if (isNewStaff) {
        setTimeout(() => {
          router.push(`/admin/staff/${data.id}`);
        }, 1500);
      }
    } catch (err) {
      console.error(`Failed to ${isNewStaff ? 'create' : 'update'} staff:`, err);
      setError(`Gagal ${isNewStaff ? 'menambahkan' : 'memperbarui'} data staff. Silakan coba lagi nanti.`);
    } finally {
      setSaving(false);
    }
  };
  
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
  
  // Cek jika role tidak memiliki akses
  if (session?.user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
            <div className="text-center">
              <ExclamationTriangleIcon className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Akses Terbatas</h3>
              <p className="mt-2 text-sm text-gray-500">
                Anda tidak memiliki izin untuk mengakses halaman ini. Halaman ini hanya dapat diakses oleh Administrator.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                  onClick={() => router.push('/')}
                >
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <Head>
        <title>
          {isNewStaff ? 'Tambah Staff Baru' : `Edit Staff: ${formData.name}`} | FARMANESIA-EVO
        </title>
      </Head>
      
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => router.push('/admin/staff')}
                  className="mr-4 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                >
                  <ChevronLeftIcon className="-ml-0.5 mr-2 h-4 w-4" />
                  Kembali
                </button>
                <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                  {isNewStaff ? 'Tambah Staff Baru' : `Edit Staff: ${formData.name}`}
                </h2>
              </div>
            </div>
          </div>
          
          {error && (
            <div className="mt-4">
              <ErrorDisplay message={error} />
            </div>
          )}
          
          {successMessage && (
            <div className="mt-4 rounded-md bg-green-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <CheckIcon className="h-5 w-5 text-green-400" aria-hidden="true" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">{successMessage}</p>
                </div>
                <div className="ml-auto pl-3">
                  <div className="-mx-1.5 -my-1.5">
                    <button
                      type="button"
                      onClick={() => setSuccessMessage(null)}
                      className="inline-flex bg-green-50 rounded-md p-1.5 text-green-500 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600"
                    >
                      <span className="sr-only">Tutup</span>
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Form Staff */}
          <form onSubmit={handleSubmit} className="mt-6 bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                {/* Informasi Dasar */}
                <div className="sm:col-span-6">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">Informasi Dasar</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Data pribadi dan informasi dasar staff.
                  </p>
                </div>
                
                {/* Nama Staff */}
                <div className="sm:col-span-3">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      autoComplete="name"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                {/* Email */}
                <div className="sm:col-span-3">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Alamat Email <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1">
                    <input
                      type="email"
                      name="email"
                      id="email"
                      autoComplete="email"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                {/* Nomor Telepon */}
                <div className="sm:col-span-3">
                  <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                    Nomor Telepon
                  </label>
                  <div className="mt-1">
                    <input
                      type="tel"
                      name="phoneNumber"
                      id="phoneNumber"
                      autoComplete="tel"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                
                {/* Tanggal Bergabung */}
                <div className="sm:col-span-3">
                  <label htmlFor="joinDate" className="block text-sm font-medium text-gray-700">
                    Tanggal Bergabung <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1">
                    <input
                      type="date"
                      name="joinDate"
                      id="joinDate"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.joinDate?.split('T')[0]}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                {/* Alamat */}
                <div className="sm:col-span-6">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Alamat
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="address"
                      id="address"
                      autoComplete="street-address"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.address}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                
                {/* Informasi Pekerjaan */}
                <div className="sm:col-span-6 border-t border-gray-200 pt-5">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">Informasi Pekerjaan</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Jabatan, departemen, dan informasi pekerjaan lainnya.
                  </p>
                </div>
                
                {/* Role Sistem */}
                <div className="sm:col-span-3">
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                    Role Sistem <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1">
                    <select
                      id="role"
                      name="role"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.role}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Pilih Role</option>
                      {availableRoles.map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    Role menentukan hak akses pengguna dalam sistem.
                  </p>
                </div>
                
                {/* Departemen */}
                <div className="sm:col-span-3">
                  <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                    Departemen <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1">
                    <select
                      id="department"
                      name="department"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.department}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Pilih Departemen</option>
                      {availableDepartments.map((dept) => (
                        <option key={dept.value} value={dept.value}>
                          {dept.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                {/* Jabatan/Posisi */}
                <div className="sm:col-span-3">
                  <label htmlFor="position" className="block text-sm font-medium text-gray-700">
                    Jabatan/Posisi <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="position"
                      id="position"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.position}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                {/* Lokasi Kerja */}
                <div className="sm:col-span-3">
                  <label htmlFor="workLocation" className="block text-sm font-medium text-gray-700">
                    Lokasi Kerja <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1">
                    <select
                      id="workLocation"
                      name="workLocation"
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.workLocation}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Pilih Lokasi Kerja</option>
                      {availableWorkLocations.map((loc) => (
                        <option key={loc.value} value={loc.value}>
                          {loc.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                {/* Status Aktif/Tidak Aktif */}
                <div className="sm:col-span-3">
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <div className="mt-1">
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={handleStatusToggle}
                        className={`${
                          formData.status === 'ACTIVE' ? 'bg-orange-600' : 'bg-gray-200'
                        } relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500`}
                      >
                        <span className="sr-only">Toggle Status</span>
                        <span
                          aria-hidden="true"
                          className={`${
                            formData.status === 'ACTIVE' ? 'translate-x-5' : 'translate-x-0'
                          } pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200`}
                        />
                      </button>
                      <span className="ml-3 text-sm">
                        {formData.status === 'ACTIVE' ? 'Aktif' : 'Tidak Aktif'}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Spesialisasi (Khusus Dokter) */}
                {formData.role === 'DOCTOR' && (
                  <div className="sm:col-span-6 border-t border-gray-200 pt-5">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">Informasi Dokter</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Detail khusus untuk staff dengan role Dokter.
                    </p>
                    
                    <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                      {/* Spesialisasi */}
                      <div className="sm:col-span-3">
                        <label htmlFor="specialization" className="block text-sm font-medium text-gray-700">
                          Spesialisasi <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-1">
                          <select
                            id="specialization"
                            name="specialization"
                            className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            value={formData.specialization}
                            onChange={handleInputChange}
                            required
                          >
                            <option value="">Pilih Spesialisasi</option>
                            {availableSpecializations.map((spec) => (
                              <option key={spec.value} value={spec.value}>
                                {spec.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      
                      {/* Nomor Lisensi/SIP */}
                      <div className="sm:col-span-3">
                        <label htmlFor="licenseNumber" className="block text-sm font-medium text-gray-700">
                          Nomor SIP/Lisensi
                        </label>
                        <div className="mt-1">
                          <input
                            type="text"
                            name="licenseNumber"
                            id="licenseNumber"
                            className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            value={formData.licenseNumber}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      
                      {/* Biografi Singkat */}
                      <div className="sm:col-span-6">
                        <label htmlFor="biography" className="block text-sm font-medium text-gray-700">
                          Biografi Singkat
                        </label>
                        <div className="mt-1">
                          <textarea
                            id="biography"
                            name="biography"
                            rows={4}
                            className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            value={formData.biography}
                            onChange={handleInputChange}
                            placeholder="Tuliskan riwayat pendidikan, pengalaman kerja, atau keahlian khusus..."
                          />
                        </div>
                        <p className="mt-2 text-sm text-gray-500">
                          Informasi ini akan ditampilkan di profil dokter yang dapat dilihat oleh pasien.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Form Actions */}
            <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => router.push('/admin/staff')}
                className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menyimpan...
                  </>
                ) : (
                  'Simpan'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
