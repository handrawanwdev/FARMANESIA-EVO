import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import Link from 'next/link';
import { 
  FaStore, FaArrowLeft, FaCheck, FaTimes, 
  FaExclamationCircle, FaInfoCircle, FaUpload
} from 'react-icons/fa';

// Form Section Component
const FormSection = ({ title, children, description = null }) => {
  return (
    <div className="mb-8">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && (
          <p className="text-sm text-gray-500 mt-1">{description}</p>
        )}
      </div>
      <div className="bg-white shadow-sm rounded-lg p-6 space-y-6">
        {children}
      </div>
    </div>
  );
};

// Form Group Component
const FormGroup = ({ label, children, required = false, error = null, helpText = null }) => {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {helpText && <p className="text-xs text-gray-500">{helpText}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
};

// Create Partner Page
const CreatePartnerPage = () => {
  const router = useRouter();
  const { applicationId } = router.query;
  const [isLoading, setIsLoading] = useState(false);
  const [isApplicationMode, setIsApplicationMode] = useState(false);
  const [applicationData, setApplicationData] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  
  // Form state
  const [formData, setFormData] = useState({
    // Partner Info
    name: '',
    type: 'pusat',
    ownerName: '',
    email: '',
    phone: '',
    website: '',
    
    // Address
    address: '',
    city: '',
    province: '',
    postalCode: '',
    
    // Business Info
    businessLicenseNumber: '',
    taxId: '',
    pharmacistName: '',
    pharmacistLicenseNumber: '',
    
    // Subscription
    subscriptionPlan: 'basic',
    subscriptionDuration: '1',
    
    // If branch, connect to HQ
    parentId: '',
    
    // Status
    status: 'pending',
    
    // Application related
    applicationRemarks: '',
    approvalNotes: '',
  });
  
  // Fetch application data if we have an applicationId
  useEffect(() => {
    if (applicationId) {
      setIsApplicationMode(true);
      setIsLoading(true);
      
      // Simulate API call to fetch application data
      setTimeout(() => {
        // Mock application data
        const mockApplication = {
          id: applicationId,
          name: 'Apotek Sehat Mulia',
          ownerName: 'Adi Suryanto',
          email: 'adi@apoteksehatmulia.co.id',
          phone: '081234567899',
          address: 'Jl. Pemuda No. 123',
          city: 'Surabaya',
          province: 'Jawa Timur',
          postalCode: '60271',
          businessLicenseNumber: 'AP/2025/123456',
          taxId: '09.876.543.2-111.000',
          pharmacistName: 'Dr. Apriani, S.Farm, Apt',
          pharmacistLicenseNumber: 'STRA-2025-00123456',
          applicationDate: '2025-04-25',
          status: 'pending',
          additionalNotes: 'Sudah beroperasi selama 5 tahun dengan 2 apoteker'
        };
        
        // Update form with application data
        setFormData({
          ...formData,
          name: mockApplication.name,
          ownerName: mockApplication.ownerName,
          email: mockApplication.email,
          phone: mockApplication.phone,
          address: mockApplication.address,
          city: mockApplication.city,
          province: mockApplication.province,
          postalCode: mockApplication.postalCode,
          businessLicenseNumber: mockApplication.businessLicenseNumber,
          taxId: mockApplication.taxId,
          pharmacistName: mockApplication.pharmacistName,
          pharmacistLicenseNumber: mockApplication.pharmacistLicenseNumber,
          applicationRemarks: mockApplication.additionalNotes
        });
        
        setApplicationData(mockApplication);
        setIsLoading(false);
      }, 1000);
    }
  }, [applicationId]);
  
  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error for this field if any
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: null
      });
    }
  };
  
  // Validate form
  const validateForm = () => {
    const errors = {};
    const requiredFields = [
      'name', 'type', 'ownerName', 'email', 'phone', 
      'address', 'city', 'province', 'postalCode',
      'businessLicenseNumber', 'pharmacistName', 'pharmacistLicenseNumber',
      'subscriptionPlan', 'subscriptionDuration'
    ];
    
    requiredFields.forEach(field => {
      if (!formData[field]) {
        errors[field] = 'Field ini wajib diisi';
      }
    });
    
    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Format email tidak valid';
    }
    
    // Phone validation (simple)
    if (formData.phone && !/^\d{10,15}$/.test(formData.phone.replace(/\D/g, ''))) {
      errors.phone = 'Nomor telepon harus 10-15 digit';
    }
    
    // Branch validation
    if (formData.type === 'cabang' && !formData.parentId) {
      errors.parentId = 'Wajib pilih pusat untuk cabang';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      window.scrollTo(0, 0);
      return;
    }
    
    setIsLoading(true);
    
    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulate success
      alert(isApplicationMode 
        ? 'Pengajuan partner berhasil disetujui!' 
        : 'Partner baru berhasil ditambahkan!');
      
      router.push('/partner-admin/partners');
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle application approval/rejection
  const handleApplicationAction = async (action) => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (action === 'approve') {
        // Continue with form submission
        handleSubmit({ preventDefault: () => {} });
      } else {
        // Handle rejection
        alert('Pengajuan partner telah ditolak');
        router.push('/partner-admin/applications');
      }
    } catch (error) {
      console.error('Error processing application:', error);
      alert('Terjadi kesalahan. Silakan coba lagi.');
      setIsLoading(false);
    }
  };
  
  // Mock data for parent pharmacy selection
  const parentOptions = [
    { id: 'p1', name: 'Apotek Sehat Selalu' },
    { id: 'p2', name: 'Farmasi Utama' },
    { id: 'p3', name: 'Apotek Sehat Sentosa' }
  ];
  
  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto pb-12">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center">
            <Link href="/partner-admin/partners" className="mr-4 text-gray-500 hover:text-gray-700">
              <FaArrowLeft />
            </Link>
            <h1 className="text-2xl font-bold">
              {isApplicationMode ? 'Review Pengajuan Partner' : 'Tambah Partner Baru'}
            </h1>
          </div>
          
          {isApplicationMode && (
            <div className="flex space-x-3">
              <button
                onClick={() => handleApplicationAction('reject')}
                disabled={isLoading}
                className="px-4 py-2 border border-red-500 text-red-600 rounded-md hover:bg-red-50 flex items-center"
              >
                <FaTimes className="mr-2" /> Tolak
              </button>
              <button
                onClick={() => handleApplicationAction('approve')}
                disabled={isLoading}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center"
              >
                <FaCheck className="mr-2" /> Setujui
              </button>
            </div>
          )}
        </div>
        
        {isLoading && !applicationData ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Form Error Summary */}
            {Object.keys(formErrors).length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                <div className="flex">
                  <FaExclamationCircle className="h-5 w-5 text-red-500 mr-2" />
                  <div>
                    <h3 className="text-sm font-medium text-red-800">Terdapat error pada form:</h3>
                    <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                      {Object.entries(formErrors).map(([field, error]) => (
                        <li key={field}>{error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
            
            {/* Application Info (if in application mode) */}
            {isApplicationMode && applicationData && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
                <div className="flex">
                  <FaInfoCircle className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium text-blue-800">Informasi Pengajuan</h3>
                    <p className="mt-1 text-sm text-blue-700">
                      Pengajuan diterima pada {applicationData.applicationDate}
                    </p>
                    {applicationData.additionalNotes && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-blue-800">Catatan dari Calon Partner:</p>
                        <p className="text-sm text-blue-700">{applicationData.additionalNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {/* Partner Information */}
            <FormSection 
              title="Informasi Partner" 
              description="Informasi dasar tentang partner apotek"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormGroup label="Nama Apotek" required error={formErrors.name}>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="Tipe Partner" required error={formErrors.type}>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="pusat">Pusat</option>
                    <option value="cabang">Cabang</option>
                    <option value="franchise">Franchise</option>
                    <option value="mitra">Mitra</option>
                  </select>
                </FormGroup>
                
                {formData.type === 'cabang' && (
                  <FormGroup label="Partner Pusat" required error={formErrors.parentId}>
                    <select
                      name="parentId"
                      value={formData.parentId}
                      onChange={handleInputChange}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    >
                      <option value="">Pilih Partner Pusat</option>
                      {parentOptions.map(parent => (
                        <option key={parent.id} value={parent.id}>{parent.name}</option>
                      ))}
                    </select>
                  </FormGroup>
                )}
                
                <FormGroup label="Nama Pemilik" required error={formErrors.ownerName}>
                  <input
                    type="text"
                    name="ownerName"
                    value={formData.ownerName}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="Email" required error={formErrors.email}>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="Nomor Telepon" required error={formErrors.phone}>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="Website" error={formErrors.website}>
                  <input
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
              </div>
            </FormSection>
            
            {/* Address */}
            <FormSection 
              title="Alamat" 
              description="Alamat fisik apotek"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <FormGroup label="Alamat Lengkap" required error={formErrors.address}>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows={3}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    />
                  </FormGroup>
                </div>
                
                <FormGroup label="Kota" required error={formErrors.city}>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="Provinsi" required error={formErrors.province}>
                  <input
                    type="text"
                    name="province"
                    value={formData.province}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="Kode Pos" required error={formErrors.postalCode}>
                  <input
                    type="text"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
              </div>
            </FormSection>
            
            {/* Business Information */}
            <FormSection 
              title="Informasi Legalitas" 
              description="Informasi legalitas bisnis dan apoteker"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormGroup label="Nomor Izin Usaha" required error={formErrors.businessLicenseNumber}>
                  <input
                    type="text"
                    name="businessLicenseNumber"
                    value={formData.businessLicenseNumber}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="NPWP" error={formErrors.taxId}>
                  <input
                    type="text"
                    name="taxId"
                    value={formData.taxId}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="Nama Apoteker" required error={formErrors.pharmacistName}>
                  <input
                    type="text"
                    name="pharmacistName"
                    value={formData.pharmacistName}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <FormGroup label="Nomor STRA Apoteker" required error={formErrors.pharmacistLicenseNumber}>
                  <input
                    type="text"
                    name="pharmacistLicenseNumber"
                    value={formData.pharmacistLicenseNumber}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
                
                <div className="md:col-span-2">
                  <FormGroup 
                    label="Upload Dokumen" 
                    helpText="Upload scan SIPA, STRA, dan dokumen legalitas lain (PDF, maks. 5MB)"
                  >
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <FaUpload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label
                            htmlFor="file-upload"
                            className="relative cursor-pointer bg-white rounded-md font-medium text-red-600 hover:text-red-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-red-500"
                          >
                            <span>Upload file</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                          </label>
                          <p className="pl-1">atau drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">PDF, JPG, PNG hingga 5MB</p>
                      </div>
                    </div>
                  </FormGroup>
                </div>
              </div>
            </FormSection>
            
            {/* Subscription */}
            <FormSection 
              title="Informasi Subscription" 
              description="Pilih paket dan durasi subscription"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormGroup label="Paket Subscription" required error={formErrors.subscriptionPlan}>
                  <select
                    name="subscriptionPlan"
                    value={formData.subscriptionPlan}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="basic">Basic - Rp 750.000/bulan</option>
                    <option value="pro">Pro - Rp 1.250.000/bulan</option>
                    <option value="premium">Premium - Rp 1.500.000/bulan</option>
                    <option value="enterprise">Enterprise - Rp 2.250.000/bulan</option>
                  </select>
                </FormGroup>
                
                <FormGroup label="Durasi Langganan" required error={formErrors.subscriptionDuration}>
                  <select
                    name="subscriptionDuration"
                    value={formData.subscriptionDuration}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="1">1 Bulan</option>
                    <option value="3">3 Bulan (Diskon 5%)</option>
                    <option value="6">6 Bulan (Diskon 10%)</option>
                    <option value="12">12 Bulan (Diskon 15%)</option>
                  </select>
                </FormGroup>
                
                <FormGroup label="Status Akun" required error={formErrors.status}>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </FormGroup>
              </div>
            </FormSection>
            
            {/* Notes */}
            <FormSection title="Catatan">
              <div className="grid grid-cols-1 gap-6">
                {isApplicationMode && (
                  <FormGroup 
                    label="Catatan dari Calon Partner" 
                    helpText="Informasi tambahan yang diberikan oleh calon partner"
                  >
                    <textarea
                      name="applicationRemarks"
                      value={formData.applicationRemarks}
                      readOnly
                      rows={3}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-gray-50"
                    />
                  </FormGroup>
                )}
                
                <FormGroup 
                  label={isApplicationMode ? "Catatan Persetujuan" : "Catatan Internal"} 
                  helpText="Catatan internal yang tidak akan ditampilkan ke partner"
                >
                  <textarea
                    name="approvalNotes"
                    value={formData.approvalNotes}
                    onChange={handleInputChange}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </FormGroup>
              </div>
            </FormSection>
            
            {/* Submit buttons */}
            <div className="flex justify-end space-x-3 pt-6">
              <Link 
                href="/partner-admin/partners"
                className="px-6 py-2.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Batal
              </Link>
              
              {!isApplicationMode && (
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-2.5 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 flex items-center"
                >
                  {isLoading && <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>}
                  Simpan Partner
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
};

export default CreatePartnerPage;
