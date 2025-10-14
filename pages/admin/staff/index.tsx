import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useTranslation } from '@/lib/i18n';
import MainLayout from '@/components/layouts/main-layout';
import {
  UserIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowPathIcon,
  FunnelIcon,
  EyeIcon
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

export default function StaffManagement() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [filteredStaffList, setFilteredStaffList] = useState<StaffMember[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedWorkLocation, setSelectedWorkLocation] = useState<string>('');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);
  
  // Fetch staff data
  useEffect(() => {
    async function fetchStaffData() {
      if (!session) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('/api/admin/staff');
        
        if (!response.ok) {
          throw new Error(`Error fetching staff data: ${response.status}`);
        }
        
        const result = await response.json();
        const staffData = result.data || [];
        setStaffList(staffData);
        setFilteredStaffList(staffData);
      } catch (err) {
        console.error('Failed to fetch staff data:', err);
        setError('Gagal memuat data staff. Silakan coba lagi nanti.');
        
        // Fallback ke data kosong
        setStaffList([]);
        setFilteredStaffList([]);
      } finally {
        setLoading(false);
      }
    }
    
    fetchStaffData();
  }, [session]);
  
  // Filter staff berdasarkan pencarian, role, dan department
  useEffect(() => {
    if (!staffList.length) return;
    
    let filtered = [...staffList];
    
    // Filter berdasarkan pencarian
    if (searchTerm) {
      filtered = filtered.filter(staff => 
        staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.position.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter berdasarkan role
    if (selectedRole) {
      filtered = filtered.filter(staff => staff.role === selectedRole);
    }
    
    // Filter berdasarkan department
    if (selectedDepartment) {
      filtered = filtered.filter(staff => staff.department === selectedDepartment);
    }
    
    // Filter berdasarkan lokasi kerja
    if (selectedWorkLocation) {
      filtered = filtered.filter(staff => staff.workLocation === selectedWorkLocation);
    }
    
    setFilteredStaffList(filtered);
  }, [searchTerm, selectedRole, selectedDepartment, selectedWorkLocation, staffList]);
  
  // Handler untuk reset filter
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedRole('');
    setSelectedDepartment('');
    setSelectedWorkLocation('');
  };
  
  // Handler untuk hapus staff
  const handleDeleteStaff = async (id: string) => {
    if (!id) return;
    
    try {
      const response = await fetch(`/api/admin/staff/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Error deleting staff: ${response.status}`);
      }
      
      // Refresh staff list
      setStaffList(staffList.filter(staff => staff.id !== id));
      setDeleteConfirmation(null);
    } catch (err) {
      console.error('Failed to delete staff:', err);
      setError('Gagal menghapus staff. Silakan coba lagi nanti.');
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
    <MainLayout title="Manajemen Staff | FARMANESIA-EVO" description="Sistem manajemen sumber daya manusia untuk klinik dan farmasi">
      <Head>
        <title>{t('hr.staffManagement')} | FARMANESIA-EVO</title>
      </Head>
      
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{t('hr.staffManagement')}</h1>
              <p className="mt-1 text-sm text-gray-500">
                {t('hr.manageStaffDescription')}
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <button
                type="button"
                onClick={() => router.push('/admin/staff/new')}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                {t('hr.addNewStaff')}
              </button>
            </div>
          </div>
          
          {error && (
            <div className="mt-4">
              <ErrorDisplay message={error} />
            </div>
          )}
          
          {/* Filter and Search */}
          <div className="mt-6 bg-white shadow rounded-lg">
            <div className="p-4 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                {/* Pencarian */}
                <div className="relative flex-grow">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                  </div>
                  <input
                    type="text"
                    className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                    placeholder="Cari berdasarkan nama, email, atau jabatan..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                {/* Filter Button */}
                <div>
                  <button
                    type="button"
                    onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                  >
                    <FunnelIcon className="-ml-1 mr-2 h-5 w-5 text-gray-400" aria-hidden="true" />
                    Filter
                    {(selectedRole || selectedDepartment || selectedWorkLocation) && (
                      <span className="ml-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                        {(selectedRole ? 1 : 0) + (selectedDepartment ? 1 : 0) + (selectedWorkLocation ? 1 : 0)}
                      </span>
                    )}
                  </button>
                </div>
              </div>
              
              {/* Filter Options */}
              {isFiltersOpen && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="role-filter" className="block text-sm font-medium text-gray-700">
                      Role/Jabatan
                    </label>
                    <select
                      id="role-filter"
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                    >
                      <option value="">Semua Role</option>
                      {availableRoles.map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="department-filter" className="block text-sm font-medium text-gray-700">
                      Departemen
                    </label>
                    <select
                      id="department-filter"
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                      value={selectedDepartment}
                      onChange={(e) => setSelectedDepartment(e.target.value)}
                    >
                      <option value="">Semua Departemen</option>
                      {availableDepartments.map((dept) => (
                        <option key={dept.value} value={dept.value}>
                          {dept.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="work-location-filter" className="block text-sm font-medium text-gray-700">
                      Lokasi Kerja
                    </label>
                    <select
                      id="work-location-filter"
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                      value={selectedWorkLocation}
                      onChange={(e) => setSelectedWorkLocation(e.target.value)}
                    >
                      <option value="">Semua Lokasi Kerja</option>
                      {availableWorkLocations.map((location) => (
                        <option key={location.value} value={location.value}>
                          {location.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                    >
                      <ArrowPathIcon className="-ml-1 mr-2 h-5 w-5 text-gray-400" aria-hidden="true" />
                      Reset Filter
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Staff List */}
            <div className="overflow-hidden overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nama Staff
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Jabatan
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Departemen
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role Sistem
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lokasi Kerja
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStaffList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                        Tidak ada data staff yang ditemukan.
                      </td>
                    </tr>
                  ) : (
                    filteredStaffList.map((staff) => (
                      <tr key={staff.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                              <UserIcon className="h-6 w-6 text-gray-400" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{staff.name}</div>
                              <div className="text-sm text-gray-500">{staff.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {staff.position}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {availableDepartments.find(d => d.value === staff.department)?.label || staff.department}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {availableRoles.find(r => r.value === staff.role)?.label || staff.role}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {availableWorkLocations.find(l => l.value === staff.workLocation)?.label || staff.workLocation}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            staff.status === 'ACTIVE' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {staff.status === 'ACTIVE' ? 'Aktif' : 'Tidak Aktif'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              type="button"
                              onClick={() => router.push(`/admin/staff/${staff.id}`)}
                              className="text-blue-600 hover:text-blue-900"
                              title="Lihat Detail"
                            >
                              <EyeIcon className="h-5 w-5" />
                              <span className="sr-only">Detail</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => router.push(`/admin/staff/${staff.id}/edit`)}
                              className="text-indigo-600 hover:text-indigo-900"
                              title="Edit"
                            >
                              <PencilSquareIcon className="h-5 w-5" />
                              <span className="sr-only">Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmation(staff.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Hapus"
                            >
                              <TrashIcon className="h-5 w-5" />
                              <span className="sr-only">Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Menampilkan <span className="font-medium">{filteredStaffList.length}</span> dari <span className="font-medium">{staffList.length}</span> staff
                  </p>
                </div>
                {/* Placeholder untuk pagination */}
                <div>
                  {/* Pagination controls bisa ditambahkan di sini jika diperlukan */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      
      {/* Delete Confirmation Dialog */}
      {deleteConfirmation && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <ExclamationTriangleIcon className="h-6 w-6 text-red-600" aria-hidden="true" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Hapus Staff</h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Apakah Anda yakin ingin menghapus staff ini? Tindakan ini tidak dapat dibatalkan.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => handleDeleteStaff(deleteConfirmation)}
                >
                  Hapus
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setDeleteConfirmation(null)}
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
