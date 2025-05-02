import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import {
  ExclamationTriangleIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';

// Interface untuk data layanan
interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  duration?: number; // dalam menit
  isActive: boolean;
  requiredRole?: string; // role yang dapat memberikan layanan
  createdAt: string;
  updatedAt: string;
}

export default function ServiceDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const isNewService = id === 'new';
  const { data: session, status } = useSession();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    duration: '',
    requiredRole: '',
    isActive: true,
  });
  
  // Available categories (based on existing data and common categories)
  const availableCategories = [
    'Konsultasi',
    'Pemeriksaan',
    'Tindakan',
    'Laboratorium',
    'Administrasi',
    'Farmasi',
    'Lainnya',
  ];
  
  // Available roles
  const availableRoles = [
    { id: 'DOCTOR', name: 'Dokter' },
    { id: 'NURSE', name: 'Perawat' },
    { id: 'PHARMACY', name: 'Apoteker' },
    { id: 'LAB_TECHNICIAN', name: 'Teknisi Lab' },
    { id: 'ADMIN', name: 'Admin' },
    { id: 'CASHIER', name: 'Kasir' },
    { id: 'STAFF', name: 'Staff Umum' },
  ];
  
  // Fetch service data if editing existing service
  useEffect(() => {
    async function fetchServiceData() {
      if (!session || !id || id === 'new') {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/admin/services/${id}`);
        
        if (!response.ok) {
          throw new Error(`Error fetching service: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Update form data
        setFormData({
          name: data.name || '',
          description: data.description || '',
          category: data.category || '',
          price: data.price?.toString() || '',
          duration: data.duration?.toString() || '',
          requiredRole: data.requiredRole || '',
          isActive: data.isActive !== undefined ? data.isActive : true,
        });
      } catch (err) {
        console.error('Failed to fetch service:', err);
        setError('Gagal memuat data layanan. Silakan coba lagi nanti.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchServiceData();
  }, [session, id]);
  
  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.name || !formData.category || !formData.price) {
      setError('Nama, kategori, dan harga layanan wajib diisi.');
      return;
    }
    
    try {
      setSubmitting(true);
      setError(null);
      
      const url = isNewService
        ? '/api/admin/services'
        : `/api/admin/services/${id}`;
      
      const method = isNewService ? 'POST' : 'PUT';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        throw new Error(`Error ${isNewService ? 'creating' : 'updating'} service: ${response.status}`);
      }
      
      // Redirect back to services list
      router.push('/admin/services');
    } catch (err) {
      console.error(`Failed to ${isNewService ? 'create' : 'update'} service:`, err);
      setError(`Gagal ${isNewService ? 'membuat' : 'memperbarui'} layanan. Silakan coba lagi nanti.`);
      setSubmitting(false);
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
  const allowedRoles = ['ADMIN', 'MANAGER'];
  if (!allowedRoles.includes(session?.user?.role as string)) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
            <div className="text-center">
              <ExclamationTriangleIcon className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Akses Terbatas</h3>
              <p className="mt-2 text-sm text-gray-500">
                Anda tidak memiliki izin untuk mengakses halaman ini.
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
        <title>{isNewService ? 'Tambah Layanan Baru' : 'Edit Layanan'} | FARMANESIA-EVO</title>
      </Head>
      
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                {isNewService ? 'Tambah Layanan Baru' : 'Edit Layanan'}
              </h2>
            </div>
            <div className="mt-4 flex md:mt-0 md:ml-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                <ArrowLeftIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                Kembali
              </button>
            </div>
          </div>
          
          {error && (
            <div className="mt-4">
              <ErrorDisplay message={error} />
            </div>
          )}
          
          {/* Form */}
          <div className="mt-6 bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                  {/* Name */}
                  <div className="sm:col-span-4">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Nama Layanan <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="name"
                        id="name"
                        required
                        className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        value={formData.name}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  
                  {/* Price */}
                  <div className="sm:col-span-2">
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                      Harga (Rp) <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">Rp</span>
                      </div>
                      <input
                        type="number"
                        name="price"
                        id="price"
                        required
                        min="0"
                        placeholder="0"
                        className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-12 sm:text-sm border-gray-300 rounded-md"
                        value={formData.price}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  
                  {/* Description */}
                  <div className="sm:col-span-6">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                      Deskripsi
                    </label>
                    <div className="mt-1">
                      <textarea
                        id="description"
                        name="description"
                        rows={3}
                        className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Deskripsikan layanan ini"
                        value={formData.description}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  
                  {/* Category */}
                  <div className="sm:col-span-3">
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                      Kategori <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1">
                      <select
                        id="category"
                        name="category"
                        required
                        className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        value={formData.category}
                        onChange={handleInputChange}
                      >
                        <option value="">-- Pilih Kategori --</option>
                        {availableCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                        <option value="custom">Kategori Lainnya</option>
                      </select>
                    </div>
                  </div>
                  
                  {/* Custom Category (shows only if "Kategori Lainnya" is selected) */}
                  {formData.category === 'custom' && (
                    <div className="sm:col-span-3">
                      <label htmlFor="customCategory" className="block text-sm font-medium text-gray-700">
                        Kategori Kustom <span className="text-red-500">*</span>
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          name="customCategory"
                          id="customCategory"
                          required
                          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder="Masukkan kategori baru"
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Duration */}
                  <div className="sm:col-span-3">
                    <label htmlFor="duration" className="block text-sm font-medium text-gray-700">
                      Durasi (menit)
                    </label>
                    <div className="mt-1">
                      <input
                        type="number"
                        name="duration"
                        id="duration"
                        min="0"
                        className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Opsional"
                        value={formData.duration}
                        onChange={handleInputChange}
                      />
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      Kosongkan jika tidak perlu menentukan durasi.
                    </p>
                  </div>
                  
                  {/* Required Role */}
                  <div className="sm:col-span-3">
                    <label htmlFor="requiredRole" className="block text-sm font-medium text-gray-700">
                      Peran yang Dibutuhkan
                    </label>
                    <div className="mt-1">
                      <select
                        id="requiredRole"
                        name="requiredRole"
                        className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        value={formData.requiredRole}
                        onChange={handleInputChange}
                      >
                        <option value="">-- Pilih Peran --</option>
                        {availableRoles.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      Pilih peran yang berwenang memberikan layanan ini.
                    </p>
                  </div>
                  
                  {/* Active Status */}
                  <div className="sm:col-span-6">
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="isActive"
                          name="isActive"
                          type="checkbox"
                          className="focus:ring-orange-500 h-4 w-4 text-orange-600 border-gray-300 rounded"
                          checked={formData.isActive}
                          onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="isActive" className="font-medium text-gray-700">
                          Aktif
                        </label>
                        <p className="text-gray-500">
                          Layanan yang tidak aktif tidak akan tersedia untuk dipilih.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="mr-3 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:bg-orange-300 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
