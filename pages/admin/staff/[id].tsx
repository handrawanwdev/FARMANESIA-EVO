import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import {
  ExclamationTriangleIcon,
  ChevronLeftIcon,
  CheckIcon,
  XMarkIcon,
  ChevronRightIcon,
  UserIcon,
  IdentificationIcon,
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  ComputerDesktopIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';
import HRManagementTabs from '@/components/hr/HRManagementTabs';

// Interface untuk data staff
interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  position: string;
  department: string;
  workLocation: string; // Lokasi kerja spesifik
  status: string;
  joinDate?: string;
  phoneNumber?: string;
  specialization?: string; // Spesialisasi untuk dokter
  licenseNumber?: string;  // Nomor SIP/SIPA/STR
  address?: string;        // Alamat
  biography?: string;      // Biografi singkat
  
  // Biodata Karyawan
  employeeId?: string;     // ID Karyawan
  dateOfBirth?: string;    // Tanggal lahir
  placeOfBirth?: string;   // Tempat lahir
  nationalId?: string;     // NIK/KTP
  religion?: string;       // Agama
  maritalStatus?: string;  // Status pernikahan
  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone?: string;
  
  // Manajemen Gaji & Jabatan
  baseSalary?: number;     // Gaji pokok
  salaryGrade?: string;    // Grade gaji
  allowances?: number;     // Tunjangan
  overtimeRate?: number;   // Rate lembur
  
  // Penugasan Tempat Kerja
  workSchedule?: string;   // Jadwal kerja
  shiftType?: string;      // Jenis shift
  workingHours?: string;   // Jam kerja
  
  // Sinkronisasi Karyawan-User
  userId?: string;         // User ID untuk login
  userRole?: string;       // Role user
  permissions?: string[];  // Permissions
  
  // Evaluasi Kinerja
  performanceRating?: number;
  lastEvaluationDate?: string;
  evaluationNotes?: string;
  
  // Laporan HR
  attendanceRate?: number;
  leaveBalance?: number;
  trainingCompleted?: number;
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
];

// Status pernikahan
const maritalStatusOptions = [
  { value: 'SINGLE', label: 'Belum Menikah' },
  { value: 'MARRIED', label: 'Menikah' },
  { value: 'DIVORCED', label: 'Cerai' },
  { value: 'WIDOWED', label: 'Janda/Duda' },
];

// Agama
const religionOptions = [
  { value: 'ISLAM', label: 'Islam' },
  { value: 'KRISTEN', label: 'Kristen' },
  { value: 'KATOLIK', label: 'Katolik' },
  { value: 'HINDU', label: 'Hindu' },
  { value: 'BUDDHA', label: 'Buddha' },
  { value: 'KONGHUCU', label: 'Konghucu' },
  { value: 'LAINNYA', label: 'Lainnya' },
];

// Jenis shift
const shiftTypeOptions = [
  { value: 'REGULAR', label: 'Reguler (Senin-Jumat)' },
  { value: 'SHIFT_MORNING', label: 'Shift Pagi' },
  { value: 'SHIFT_AFTERNOON', label: 'Shift Siang' },
  { value: 'SHIFT_NIGHT', label: 'Shift Malam' },
  { value: 'ROTATING', label: 'Shift Bergilir' },
  { value: 'ON_CALL', label: 'On Call' },
];

export default function StaffDetail() {
  const router = useRouter();
  const { id } = router.query;
  const isNewStaff = id === 'new';
  
  // Step definitions
  const steps = [
    {
      id: 1,
      title: 'Informasi Dasar',
      description: 'Data pribadi dan kontak',
      icon: UserIcon,
      fields: ['name', 'email', 'phoneNumber', 'role', 'position', 'department', 'status']
    },
    {
      id: 2,
      title: 'Biodata Karyawan',
      description: 'Identitas dan data personal',
      icon: IdentificationIcon,
      fields: ['employeeId', 'dateOfBirth', 'placeOfBirth', 'nationalId', 'religion', 'maritalStatus', 'address', 'emergencyContactName', 'emergencyContactRelationship', 'emergencyContactPhone']
    },
    {
      id: 3,
      title: 'Gaji & Jabatan',
      description: 'Informasi gaji dan tunjangan',
      icon: CurrencyDollarIcon,
      fields: ['baseSalary', 'salaryGrade', 'allowances', 'overtimeRate']
    },
    {
      id: 4,
      title: 'Penugasan Kerja',
      description: 'Lokasi dan jadwal kerja',
      icon: BuildingOfficeIcon,
      fields: ['workLocation', 'workSchedule', 'shiftType', 'workingHours', 'joinDate']
    },
    {
      id: 5,
      title: 'Akun Pengguna',
      description: 'Setup akun sistem',
      icon: ComputerDesktopIcon,
      fields: ['userRole']
    }
  ];
  const { data: session, status } = useSession();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Step form state
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const totalSteps: number = 5;
  
  const [formData, setFormData] = useState<Partial<StaffMember>>({
    name: '',
    email: '',
    role: '',
    position: '',
    department: '',
    workLocation: '', // Lokasi kerja spesifik
    status: 'ACTIVE',
    joinDate: new Date().toISOString().substring(0, 10),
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
        
        const response = await fetch(`/api/admin/staff/${id}`, {
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error(`Error fetching staff data: ${response.status}`);
        }
        
        const data = await response.json();
        if (data.success && data.data) {
          setFormData(data.data);
        } else {
          throw new Error('Invalid response format');
        }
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
  
  // Step navigation functions
  const nextStep = () => {
    if (currentStep < totalSteps) {
      if (!completedSteps.includes(currentStep)) {
        setCompletedSteps(prev => [...prev, currentStep]);
      }
      setCurrentStep(currentStep + 1);
    }
  };
  
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const goToStep = (step: number) => {
    setCurrentStep(step);
  };
  
  // Validate current step
  const validateCurrentStep = () => {
    const currentStepData = steps.find(step => step.id === currentStep);
    if (!currentStepData) return false;
    
    const requiredFields = currentStepData.fields.filter(field => {
      // Define required fields for each step
      if (currentStep === 1) return ['name', 'email', 'role', 'position', 'department'].includes(field);
      if (currentStep === 2) return ['employeeId', 'nationalId'].includes(field);
      if (currentStep === 3) return ['baseSalary'].includes(field);
      if (currentStep === 4) return ['workLocation', 'joinDate'].includes(field);
      if (currentStep === 5) return ['userRole'].includes(field);
      return false;
    });
    
    return requiredFields.every(field => formData[field as keyof StaffMember]);
  };
  
  const isStepValid = validateCurrentStep();
  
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
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  // Cek jika tidak terautentikasi
  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }
  
  // Cek jika role tidak memiliki akses
  const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'MANAGER'];
  if (!session?.user?.role || !allowedRoles.includes(session.user.role)) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
            <div className="text-center">
              <ExclamationTriangleIcon className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Akses Terbatas</h3>
              <p className="mt-2 text-sm text-gray-500">
                Anda tidak memiliki izin untuk mengakses halaman ini. Halaman ini hanya dapat diakses oleh Administrator, Super Admin, Owner, atau Manager.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none"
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
    <div>
      <Head>
        <title>
          {isNewStaff ? 'Tambah Staff Baru' : `Detail Staff: ${formData.name}`} | FARMANESIA-EVO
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
                  className="mr-4 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
                >
                  <ChevronLeftIcon className="-ml-0.5 mr-2 h-4 w-4" />
                  Kembali
                </button>
                <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                  {isNewStaff ? 'Tambah Staff Baru' : `Detail Staff: ${formData.name}`}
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
          <div className="mt-6 bg-white shadow-xl overflow-hidden sm:rounded-lg border border-gray-200">
            <div className="px-6 py-8 sm:p-8">
              {/* Step Progress Indicator for New Staff */}
              {isNewStaff && (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Formulir Karyawan Baru</h2>
                    <div className="text-sm text-gray-500">Langkah {currentStep} dari {totalSteps}</div>
                  </div>
                  
                  {/* Step Progress Bar */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      {steps.map((step, index) => {
                        const isCompleted = completedSteps.includes(step.id);
                        const isCurrent = currentStep === step.id;
                        const isAccessible = step.id <= currentStep || completedSteps.includes(step.id);
                        
                        return (
                          <div key={step.id} className="flex items-center">
                            <button
                              onClick={() => isAccessible && goToStep(step.id)}
                              disabled={!isAccessible}
                              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                                isCompleted
                                  ? 'bg-green-500 text-white'
                                  : isCurrent
                                  ? 'bg-red-500 text-white'
                                  : isAccessible
                                  ? 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              {isCompleted ? (
                                <CheckIcon className="w-5 h-5" />
                              ) : (
                                step.id
                              )}
                            </button>
                            {index < steps.length - 1 && (
                              <div className={`w-12 h-1 mx-2 rounded ${
                                completedSteps.includes(step.id) ? 'bg-green-500' : 'bg-gray-200'
                              }`} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Current Step Info */}
                    <div className="text-center mt-4">
                      <h3 className="text-lg font-medium text-gray-900 flex items-center justify-center">
                        {React.createElement(steps[currentStep - 1].icon, { className: 'w-5 h-5 mr-2' })}
                        {steps[currentStep - 1].title}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">{steps[currentStep - 1].description}</p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="min-h-[600px]">
                  {/* Step Content */}
                  <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                    {isNewStaff ? (
                      <>
                        {/* Step 1: Basic Information */}
                      {currentStep === 1 && (
                        <>
                          <div className="sm:col-span-6">
                            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                              <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                                <UserIcon className="w-6 h-6 mr-3 text-red-600" />
                                Informasi Dasar
                              </h3>
                              <p className="mt-2 text-sm text-gray-600">
                                Data pribadi dan informasi dasar karyawan.
                              </p>
                            </div>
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
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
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
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                value={formData.email}
                                onChange={handleInputChange}
                                required
                              />
                            </div>
                          </div>
                          
                          {/* Role */}
                          <div className="sm:col-span-3">
                            <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                              Role/Jabatan <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1">
                              <select
                                id="role"
                                name="role"
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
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
                          </div>
                          
                          {/* Department */}
                          <div className="sm:col-span-3">
                            <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                              Departemen <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1">
                              <select
                                id="department"
                                name="department"
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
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
                          
                          {/* Step Navigation */}
                          <div className="sm:col-span-6 flex justify-between pt-6">
                            <button
                              type="button"
                              onClick={prevStep}
                              disabled={currentStep === 1}
                              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <ChevronLeftIcon className="w-4 h-4 mr-2" />
                              Sebelumnya
                            </button>
                            <button
                              type="button"
                              onClick={nextStep}
                              disabled={!isStepValid || currentStep === totalSteps}
                              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Selanjutnya
                              <ChevronRightIcon className="w-4 h-4 ml-2" />
                            </button>
                          </div>
                        </>
                      )}
                      
                      {/* Step 2: Biodata Karyawan */}
                      {currentStep === 2 && (
                        <>
                          <div className="sm:col-span-6">
                            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                              <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                                <IdentificationIcon className="w-6 h-6 mr-3 text-red-600" />
                                Biodata Karyawan
                              </h3>
                              <p className="mt-2 text-sm text-gray-600">
                                Informasi personal dan identitas karyawan.
                              </p>
                            </div>
                          </div>
                          
                          {/* Employee ID */}
                          <div className="sm:col-span-3">
                            <label htmlFor="employeeId" className="block text-sm font-medium text-gray-700">
                              ID Karyawan <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1">
                              <input
                                type="text"
                                name="employeeId"
                                id="employeeId"
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                value={formData.employeeId}
                                onChange={handleInputChange}
                                placeholder="EMP001"
                                required
                              />
                            </div>
                          </div>
                          
                          {/* National ID */}
                          <div className="sm:col-span-3">
                            <label htmlFor="nationalId" className="block text-sm font-medium text-gray-700">
                              NIK/KTP <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1">
                              <input
                                type="text"
                                name="nationalId"
                                id="nationalId"
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                value={formData.nationalId}
                                onChange={handleInputChange}
                                placeholder="1234567890123456"
                                required
                              />
                            </div>
                          </div>
                          
                          {/* Step Navigation */}
                          <div className="sm:col-span-6 flex justify-between pt-6">
                            <button
                              type="button"
                              onClick={prevStep}
                              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
                            >
                              <ChevronLeftIcon className="w-4 h-4 mr-2" />
                              Sebelumnya
                            </button>
                            <button
                              type="button"
                              onClick={nextStep}
                              disabled={!isStepValid}
                              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Selanjutnya
                              <ChevronRightIcon className="w-4 h-4 ml-2" />
                            </button>
                          </div>
                        </>
                      )}
                      
                      {/* Step 3: Employment Details */}
                      {currentStep === 3 && (
                        <>
                          <div className="sm:col-span-6">
                            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                              <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                                <CurrencyDollarIcon className="w-6 h-6 mr-3 text-red-600" />
                                Gaji & Jabatan
                              </h3>
                              <p className="mt-2 text-sm text-gray-600">
                                Informasi gaji, tunjangan, dan struktur jabatan.
                              </p>
                            </div>
                          </div>
                          
                          {/* Base Salary */}
                          <div className="sm:col-span-3">
                            <label htmlFor="baseSalary" className="block text-sm font-medium text-gray-700">
                              Gaji Pokok (Rp) <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1">
                              <input
                                type="number"
                                name="baseSalary"
                                id="baseSalary"
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                value={formData.baseSalary}
                                onChange={handleInputChange}
                                placeholder="5000000"
                                required
                              />
                            </div>
                          </div>
                          
                          {/* Position */}
                          <div className="sm:col-span-3">
                            <label htmlFor="position" className="block text-sm font-medium text-gray-700">
                              Posisi <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1">
                              <input
                                type="text"
                                name="position"
                                id="position"
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                value={formData.position}
                                onChange={handleInputChange}
                                placeholder="Senior Pharmacist"
                                required
                              />
                            </div>
                          </div>
                          
                          {/* Step Navigation */}
                          <div className="sm:col-span-6 flex justify-between pt-6">
                            <button
                              type="button"
                              onClick={prevStep}
                              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
                            >
                              <ChevronLeftIcon className="w-4 h-4 mr-2" />
                              Sebelumnya
                            </button>
                            <button
                              type="button"
                              onClick={nextStep}
                              disabled={!isStepValid}
                              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Selanjutnya
                              <ChevronRightIcon className="w-4 h-4 ml-2" />
                            </button>
                          </div>
                        </>
                      )}
                      
                      {/* Step 4: Work Assignment */}
                      {currentStep === 4 && (
                        <>
                          <div className="sm:col-span-6">
                            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                              <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                                <BuildingOfficeIcon className="w-6 h-6 mr-3 text-red-600" />
                                Penugasan Kerja
                              </h3>
                              <p className="mt-2 text-sm text-gray-600">
                                Lokasi kerja, jadwal, dan pengaturan shift.
                              </p>
                            </div>
                          </div>
                          
                          {/* Work Location */}
                          <div className="sm:col-span-3">
                            <label htmlFor="workLocation" className="block text-sm font-medium text-gray-700">
                              Lokasi Kerja <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1">
                              <select
                                id="workLocation"
                                name="workLocation"
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                value={formData.workLocation}
                                onChange={handleInputChange}
                                required
                              >
                                <option value="">Pilih Lokasi</option>
                                {availableWorkLocations.map((location) => (
                                  <option key={location.value} value={location.value}>
                                    {location.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          
                          {/* Join Date */}
                          <div className="sm:col-span-3">
                            <label htmlFor="joinDate" className="block text-sm font-medium text-gray-700">
                              Tanggal Bergabung <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1">
                              <input
                                type="date"
                                name="joinDate"
                                id="joinDate"
                                className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                value={formData.joinDate?.substring(0, 10)}
                                onChange={handleInputChange}
                                required
                              />
                            </div>
                          </div>
                          
                          {/* Step Navigation */}
                          <div className="sm:col-span-6 flex justify-between pt-6">
                            <button
                              type="button"
                              onClick={prevStep}
                              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
                            >
                              <ChevronLeftIcon className="w-4 h-4 mr-2" />
                              Sebelumnya
                            </button>
                            <button
                              type="button"
                              onClick={nextStep}
                              disabled={!isStepValid}
                              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Selanjutnya
                              <ChevronRightIcon className="w-4 h-4 ml-2" />
                            </button>
                          </div>
                        </>
                      )}
                      
                      {/* Step 5: Final Step - Submit */}
                      {currentStep === 5 && (
                        <>
                          <div className="sm:col-span-6">
                            <div className="bg-green-600 hover:bg-green-700 p-4 rounded-lg border border-green-200">
                              <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                                <CheckIcon className="w-6 h-6 mr-3 text-green-600" />
                                Review & Submit
                              </h3>
                              <p className="mt-2 text-sm text-gray-600">
                                Periksa kembali semua informasi sebelum menyimpan data karyawan.
                              </p>
                            </div>
                          </div>
                          
                          {/* Summary */}
                          <div className="sm:col-span-6">
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                              <h4 className="font-medium text-gray-900 mb-3">Ringkasan Data Karyawan</h4>
                              <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                                <div>
                                  <dt className="text-sm font-medium text-gray-500">Nama Lengkap</dt>
                                  <dd className="text-sm text-gray-900">{formData.name || '-'}</dd>
                                </div>
                                <div>
                                  <dt className="text-sm font-medium text-gray-500">Email</dt>
                                  <dd className="text-sm text-gray-900">{formData.email || '-'}</dd>
                                </div>
                                <div>
                                  <dt className="text-sm font-medium text-gray-500">Role</dt>
                                  <dd className="text-sm text-gray-900">{availableRoles.find(r => r.value === formData.role)?.label || '-'}</dd>
                                </div>
                                <div>
                                  <dt className="text-sm font-medium text-gray-500">Departemen</dt>
                                  <dd className="text-sm text-gray-900">{availableDepartments.find(d => d.value === formData.department)?.label || '-'}</dd>
                                </div>
                              </dl>
                            </div>
                          </div>
                          
                          {/* Final Navigation */}
                          <div className="sm:col-span-6 flex justify-between pt-6">
                            <button
                              type="button"
                              onClick={prevStep}
                              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
                            >
                              <ChevronLeftIcon className="w-4 h-4 mr-2" />
                              Sebelumnya
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="inline-flex items-center px-6 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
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
                                <>
                                  <CheckIcon className="w-4 h-4 mr-2" />
                                  Simpan Karyawan
                                </>
                              )}
                            </button>
                          </div>
                        </>
                      )}
                      </>
                    ) : (
                      <>
                        {/* Existing staff editing form content will go here */}
                      </>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    ) : (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <form onSubmit={handleSubmit}>
                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                  <div className="px-4 py-5 sm:p-6">
                    <div className="grid grid-cols-1 gap-y-8 gap-x-6 sm:grid-cols-6">
                      {/* Existing staff form content for editing */}
                      <div className="sm:col-span-6">
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                          <h3 className="text-lg font-medium leading-6 text-gray-900">Edit Staff Information</h3>
                          <p className="mt-2 text-sm text-gray-600">
                            Update staff member details and information.
                          </p>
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
                            className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                          />
                        </div>
                  <h4 className="text-md font-medium leading-6 text-gray-900">Kontak Darurat</h4>
                </div>

                {/* Nama Kontak Darurat */}
                <div className="sm:col-span-2">
                  <label htmlFor="emergencyContactName" className="block text-sm font-medium text-gray-700">
                    Nama Kontak Darurat
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="emergencyContactName"
                      id="emergencyContactName"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.emergencyContactName}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                {/* Hubungan */}
                <div className="sm:col-span-2">
                  <label htmlFor="emergencyContactRelationship" className="block text-sm font-medium text-gray-700">
                    Hubungan
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="emergencyContactRelationship"
                      id="emergencyContactRelationship"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.emergencyContactRelationship}
                      onChange={handleInputChange}
                      placeholder="Contoh: Orang Tua, Saudara"
                    />
                  </div>
                </div>

                {/* Telepon Kontak Darurat */}
                <div className="sm:col-span-2">
                  <label htmlFor="emergencyContactPhone" className="block text-sm font-medium text-gray-700">
                    Telepon Kontak Darurat
                  </label>
                  <div className="mt-1">
                    <input
                      type="tel"
                      name="emergencyContactPhone"
                      id="emergencyContactPhone"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.emergencyContactPhone}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                {/* Manajemen Gaji & Jabatan Section */}
                <div className="sm:col-span-6 border-t border-gray-200 pt-5">
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                      <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
                        <span className="text-white text-sm font-bold">3</span>
                      </div>
                      Manajemen Gaji & Jabatan
                    </h3>
                    <p className="mt-2 text-sm text-gray-600">
                      Informasi gaji, tunjangan, dan struktur jabatan.
                    </p>
                  </div>
                </div>

                {/* Gaji Pokok */}
                <div className="sm:col-span-3">
                  <label htmlFor="baseSalary" className="block text-sm font-medium text-gray-700">
                    Gaji Pokok (Rp)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="baseSalary"
                      id="baseSalary"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.baseSalary || ''}
                      onChange={handleInputChange}
                      placeholder="5000000"
                    />
                  </div>
                </div>

                {/* Grade Gaji */}
                <div className="sm:col-span-3">
                  <label htmlFor="salaryGrade" className="block text-sm font-medium text-gray-700">
                    Grade Gaji
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="salaryGrade"
                      id="salaryGrade"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.salaryGrade}
                      onChange={handleInputChange}
                      placeholder="Contoh: A1, B2, C3"
                    />
                  </div>
                </div>

                {/* Tunjangan */}
                <div className="sm:col-span-3">
                  <label htmlFor="allowances" className="block text-sm font-medium text-gray-700">
                    Tunjangan (Rp)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="allowances"
                      id="allowances"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.allowances || ''}
                      onChange={handleInputChange}
                      placeholder="1000000"
                    />
                  </div>
                </div>

                {/* Rate Lembur */}
                <div className="sm:col-span-3">
                  <label htmlFor="overtimeRate" className="block text-sm font-medium text-gray-700">
                    Rate Lembur (Rp/jam)
                  </label>
                  <div className="mt-1">
                    <input
                      type="number"
                      name="overtimeRate"
                      id="overtimeRate"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.overtimeRate || ''}
                      onChange={handleInputChange}
                      placeholder="50000"
                    />
                  </div>
                </div>

                {/* Penugasan Tempat Kerja Section */}
                <div className="sm:col-span-6 border-t border-gray-200 pt-5">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">Penugasan Tempat Kerja</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Jadwal kerja, shift, dan pengaturan waktu kerja.
                  </p>
                </div>

                {/* Jenis Shift */}
                <div className="sm:col-span-3">
                  <label htmlFor="shiftType" className="block text-sm font-medium text-gray-700">
                    Jenis Shift
                  </label>
                  <div className="mt-1">
                    <select
                      id="shiftType"
                      name="shiftType"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.shiftType}
                      onChange={handleInputChange}
                    >
                      <option value="">Pilih Jenis Shift</option>
                      {shiftTypeOptions.map((shift) => (
                        <option key={shift.value} value={shift.value}>
                          {shift.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Jam Kerja */}
                <div className="sm:col-span-3">
                  <label htmlFor="workingHours" className="block text-sm font-medium text-gray-700">
                    Jam Kerja
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="workingHours"
                      id="workingHours"
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.workingHours}
                      onChange={handleInputChange}
                      placeholder="08:00 - 17:00"
                    />
                  </div>
                </div>

                {/* Jadwal Kerja */}
                <div className="sm:col-span-6">
                  <label htmlFor="workSchedule" className="block text-sm font-medium text-gray-700">
                    Jadwal Kerja
                  </label>
                  <div className="mt-1">
                    <textarea
                      id="workSchedule"
                      name="workSchedule"
                      rows={3}
                      className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      value={formData.workSchedule}
                      onChange={handleInputChange}
                      placeholder="Senin-Jumat: 08:00-17:00, Sabtu: 08:00-12:00"
                    />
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
                        } relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none`}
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
                
                {/* Sinkronisasi Karyawan-User Section - Only for new staff */}
                {isNewStaff && (
                  <>
                    <div className="sm:col-span-6 border-t border-gray-200 pt-5">
                      <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                        <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                          <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
                            <span className="text-white text-sm font-bold">5</span>
                          </div>
                          Sinkronisasi Karyawan-User
                        </h3>
                        <p className="mt-2 text-sm text-gray-600">
                          Pengaturan akun user dan hak akses sistem untuk karyawan baru.
                        </p>
                      </div>
                    </div>

                    {/* User ID */}
                    <div className="sm:col-span-3">
                      <label htmlFor="userId" className="block text-sm font-medium text-gray-700">
                        User ID
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          name="userId"
                          id="userId"
                          className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md bg-gray-50"
                          value={formData.userId}
                          onChange={handleInputChange}
                          placeholder="Auto-generated saat create user"
                          readOnly
                        />
                        <p className="mt-1 text-xs text-gray-500">ID akan dibuat otomatis setelah menyimpan data karyawan</p>
                      </div>
                    </div>

                    {/* User Role */}
                    <div className="sm:col-span-3">
                      <label htmlFor="userRole" className="block text-sm font-medium text-gray-700">
                        User Role <span className="text-red-500">*</span>
                      </label>
                      <div className="mt-1">
                        <select
                          id="userRole"
                          name="userRole"
                          className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          value={formData.userRole || formData.role}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Pilih User Role</option>
                          {availableRoles.map((role) => (
                            <option key={role.value} value={role.value}>
                              {role.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <p className="mt-2 text-sm text-gray-500">
                        Role untuk akses sistem. Biasanya sama dengan role karyawan.
                      </p>
                    </div>
                  </>
                )}

                {/* Spesialisasi (Khusus Dokter) */}
                {formData.role === 'DOCTOR' && (
                  <div className="sm:col-span-6 border-t border-gray-200 pt-5">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-white text-sm font-bold">👨‍⚕️</span>
                        </div>
                        Informasi Dokter
                      </h3>
                      <p className="mt-2 text-sm text-gray-600">
                        Detail khusus untuk staff dengan role Dokter.
                      </p>
                    </div>
                    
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
                            className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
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
                            className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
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
                            className="shadow-sm focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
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
                
                {/* Action Buttons */}
                <div className="sm:col-span-6 pt-5">
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                      onClick={() => router.back()}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                    >
                      {isNewStaff ? 'Simpan Staff Baru' : 'Update Staff'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
    ) : (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                  <div className="sm:col-span-6">
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <h3 className="text-lg font-medium leading-6 text-gray-900">
                        Edit Staff Information
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        Update staff member details and information.
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      
      {/* HR Management Tabs */}
      {!isNewStaff && (
        <div className="mt-8">
          <HRManagementTabs />
        </div>
      )}
      </div>
    </div>
  );
}
