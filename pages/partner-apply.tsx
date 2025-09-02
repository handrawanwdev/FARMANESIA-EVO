import React, { useState } from 'react';
import { FaStore, FaCheck, FaExclamationCircle, FaUpload } from 'react-icons/fa';
import Head from 'next/head';
import Link from 'next/link';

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

// Partner Application Form Page
const PartnerApplicationForm = () => {
  const [formData, setFormData] = useState({
    // Business Info
    businessName: '',
    businessType: 'apotek_mandiri', // apotek_mandiri, apotek_jaringan, klinik, rumah_sakit
    businessAddress: '',
    city: '',
    province: '',
    postalCode: '',
    businessPhone: '',
    businessEmail: '',
    yearEstablished: '',
    employeeCount: '',
    
    // Owner Info
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    
    // Licensing
    businessLicenseNumber: '',
    pharmacistName: '',
    pharmacistLicense: '',
    
    // Additional Information
    referralSource: '',
    additionalNotes: '',
    
    // Agreements
    agreeToTerms: false,
    agreeToDataProcessing: false
  });
  
  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  // Handle input change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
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
      'businessName', 'businessType', 'businessAddress', 'city', 'province',
      'businessPhone', 'businessEmail', 'ownerName', 'ownerPhone', 'ownerEmail',
      'businessLicenseNumber', 'pharmacistName', 'pharmacistLicense'
    ];
    
    requiredFields.forEach(field => {
      if (!formData[field]) {
        errors[field] = 'Field ini wajib diisi';
      }
    });
    
    // Email validation
    if (formData.businessEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.businessEmail)) {
      errors.businessEmail = 'Format email tidak valid';
    }
    
    if (formData.ownerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.ownerEmail)) {
      errors.ownerEmail = 'Format email tidak valid';
    }
    
    // Phone validation (simple)
    if (formData.businessPhone && !/^\d{10,15}$/.test(formData.businessPhone.replace(/\D/g, ''))) {
      errors.businessPhone = 'Nomor telepon harus 10-15 digit';
    }
    
    if (formData.ownerPhone && !/^\d{10,15}$/.test(formData.ownerPhone.replace(/\D/g, ''))) {
      errors.ownerPhone = 'Nomor telepon harus 10-15 digit';
    }
    
    // Agreement validation
    if (!formData.agreeToTerms) {
      errors.agreeToTerms = 'Anda harus menyetujui Syarat dan Ketentuan untuk melanjutkan';
    }
    
    if (!formData.agreeToDataProcessing) {
      errors.agreeToDataProcessing = 'Anda harus menyetujui Kebijakan Privasi untuk melanjutkan';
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
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Show success
      setIsSubmitted(true);
      window.scrollTo(0, 0);
    } catch (error) {
      console.error('Error submitting form:', error);
      setFormErrors({
        ...formErrors,
        general: 'Terjadi kesalahan saat mengirim pengajuan. Silakan coba lagi nanti.'
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Business type options
  const businessTypeOptions = [
    { value: 'apotek_mandiri', label: 'Apotek Mandiri/Independen' },
    { value: 'apotek_jaringan', label: 'Apotek Jaringan/Franchise' },
    { value: 'klinik', label: 'Klinik dengan Apotek' },
    { value: 'rumah_sakit', label: 'Apotek Rumah Sakit' }
  ];
  
  // Referral source options
  const referralOptions = [
    { value: 'search_engine', label: 'Mesin Pencari (Google, dll)' },
    { value: 'social_media', label: 'Media Sosial' },
    { value: 'friend', label: 'Rekomendasi Teman/Kolega' },
    { value: 'advertisement', label: 'Iklan' },
    { value: 'event', label: 'Event/Seminar' },
    { value: 'other', label: 'Lainnya' }
  ];
  
  return (
    <>
      <Head>
        <title>Pengajuan Kemitraan Farmanesia | Farmanesia</title>
        <meta name="description" content="Ajukan kemitraan dengan Farmanesia untuk mengelola apotek Anda dengan lebih efisien" />
      </Head>
      
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Link href="/" className="flex items-center">
                  <span className="text-red-600 text-2xl font-bold">Farmanesia</span>
                </Link>
              </div>
              <div>
                <Link 
                  href="/" 
                  className="text-sm text-gray-600 hover:text-red-600"
                >
                  Kembali ke Halaman Utama
                </Link>
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content */}
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {isSubmitted ? (
            <div className="bg-white shadow-sm rounded-lg p-8 text-center">
              <div className="mx-auto h-20 w-20 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-6">
                <FaCheck className="h-10 w-10" />
              </div>
              <h1 className="text-2xl font-bold mb-2">Pengajuan Terkirim!</h1>
              <p className="text-gray-600 mb-6">
                Terima kasih telah mengajukan kemitraan dengan Farmanesia. Pengajuan Anda sedang kami proses. 
                Tim kami akan menghubungi Anda dalam 1-3 hari kerja untuk informasi lebih lanjut.
              </p>
              <p className="text-sm text-gray-500 mb-8" suppressHydrationWarning>
                Nomor referensi pengajuan Anda: <span className="font-semibold">APP-{Math.floor(Math.random() * 900000) + 100000}-{new Date().getFullYear()}</span>
              </p>
              <div className="flex justify-center space-x-4">
                <Link 
                  href="/" 
                  className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Kembali ke Beranda
                </Link>
                <button 
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormData({
                      businessName: '',
                      businessType: 'apotek_mandiri',
                      businessAddress: '',
                      city: '',
                      province: '',
                      postalCode: '',
                      businessPhone: '',
                      businessEmail: '',
                      yearEstablished: '',
                      employeeCount: '',
                      ownerName: '',
                      ownerPhone: '',
                      ownerEmail: '',
                      businessLicenseNumber: '',
                      pharmacistName: '',
                      pharmacistLicense: '',
                      referralSource: '',
                      additionalNotes: '',
                      agreeToTerms: false,
                      agreeToDataProcessing: false
                    });
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Buat Pengajuan Baru
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center mb-8">
                <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center text-red-600 mb-4">
                  <FaStore className="h-10 w-10" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Formulir Pengajuan Kemitraan</h1>
                <p className="text-gray-600">
                  Lengkapi formulir di bawah ini untuk bergabung dengan Farmanesia dan tingkatkan efisiensi apotek Anda
                </p>
              </div>
              
              {/* Form Error Summary */}
              {Object.keys(formErrors).length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                  <div className="flex">
                    <FaExclamationCircle className="h-5 w-5 text-red-500 mr-2" />
                    <div>
                      <h3 className="text-sm font-medium text-red-800">Ada beberapa error pada form:</h3>
                      <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                        {Object.entries(formErrors).map(([field, error]) => (
                          <li key={field}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Business Information */}
                <FormSection 
                  title="Informasi Bisnis" 
                  description="Berikan informasi mengenai apotek atau bisnis farmasi Anda"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <FormGroup label="Nama Apotek/Bisnis" required error={formErrors.businessName}>
                        <input
                          type="text"
                          name="businessName"
                          value={formData.businessName}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                        />
                      </FormGroup>
                    </div>
                    
                    <div className="md:col-span-2">
                      <FormGroup label="Jenis Bisnis" required error={formErrors.businessType}>
                        <select
                          name="businessType"
                          value={formData.businessType}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                        >
                          {businessTypeOptions.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </FormGroup>
                    </div>
                    
                    <div className="md:col-span-2">
                      <FormGroup label="Alamat Lengkap" required error={formErrors.businessAddress}>
                        <textarea
                          name="businessAddress"
                          value={formData.businessAddress}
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
                    
                    <FormGroup label="Kode Pos" error={formErrors.postalCode}>
                      <input
                        type="text"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                    
                    <FormGroup label="Telepon Bisnis" required error={formErrors.businessPhone}>
                      <input
                        type="text"
                        name="businessPhone"
                        value={formData.businessPhone}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                    
                    <FormGroup label="Email Bisnis" required error={formErrors.businessEmail}>
                      <input
                        type="email"
                        name="businessEmail"
                        value={formData.businessEmail}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                    
                    <FormGroup label="Tahun Berdiri" error={formErrors.yearEstablished}>
                      <input
                        type="text"
                        name="yearEstablished"
                        value={formData.yearEstablished}
                        onChange={handleInputChange}
                        placeholder="Contoh: 2018"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                    
                    <FormGroup label="Jumlah Karyawan" error={formErrors.employeeCount}>
                      <input
                        type="text"
                        name="employeeCount"
                        value={formData.employeeCount}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                  </div>
                </FormSection>
                
                {/* Owner Information */}
                <FormSection 
                  title="Informasi Pemilik" 
                  description="Informasi mengenai pemilik atau penanggungjawab apotek"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <FormGroup label="Nama Pemilik/Penanggungjawab" required error={formErrors.ownerName}>
                        <input
                          type="text"
                          name="ownerName"
                          value={formData.ownerName}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                        />
                      </FormGroup>
                    </div>
                    
                    <FormGroup label="Telepon Pemilik" required error={formErrors.ownerPhone}>
                      <input
                        type="text"
                        name="ownerPhone"
                        value={formData.ownerPhone}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                    
                    <FormGroup label="Email Pemilik" required error={formErrors.ownerEmail}>
                      <input
                        type="email"
                        name="ownerEmail"
                        value={formData.ownerEmail}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                  </div>
                </FormSection>
                
                {/* Licensing Information */}
                <FormSection 
                  title="Informasi Legalitas" 
                  description="Informasi legalitas bisnis dan apoteker"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <FormGroup label="Nomor Izin Usaha (SIA/SIPA)" required error={formErrors.businessLicenseNumber}>
                        <input
                          type="text"
                          name="businessLicenseNumber"
                          value={formData.businessLicenseNumber}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                        />
                      </FormGroup>
                    </div>
                    
                    <FormGroup label="Nama Apoteker" required error={formErrors.pharmacistName}>
                      <input
                        type="text"
                        name="pharmacistName"
                        value={formData.pharmacistName}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                    
                    <FormGroup label="Nomor STRA Apoteker" required error={formErrors.pharmacistLicense}>
                      <input
                        type="text"
                        name="pharmacistLicense"
                        value={formData.pharmacistLicense}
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
                
                {/* Additional Information */}
                <FormSection title="Informasi Tambahan">
                  <div className="grid grid-cols-1 gap-6">
                    <FormGroup label="Darimana Anda mengetahui Farmanesia?" error={formErrors.referralSource}>
                      <select
                        name="referralSource"
                        value={formData.referralSource}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      >
                        <option value="">Pilih sumber informasi</option>
                        {referralOptions.map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </FormGroup>
                    
                    <FormGroup 
                      label="Catatan Tambahan" 
                      helpText="Informasi tambahan yang ingin Anda sampaikan"
                      error={formErrors.additionalNotes}
                    >
                      <textarea
                        name="additionalNotes"
                        value={formData.additionalNotes}
                        onChange={handleInputChange}
                        rows={4}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      />
                    </FormGroup>
                  </div>
                </FormSection>
                
                {/* Terms and Agreements */}
                <div className="space-y-4 bg-white shadow-sm rounded-lg p-6">
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="agreeToTerms"
                          name="agreeToTerms"
                          type="checkbox"
                          checked={formData.agreeToTerms}
                          onChange={handleInputChange}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="agreeToTerms" className="font-medium text-gray-700">
                          Saya menyetujui <Link href="#" className="text-red-600 hover:underline">Syarat dan Ketentuan</Link> Farmanesia
                        </label>
                        {formErrors.agreeToTerms && (
                          <p className="text-xs text-red-500 mt-1">{formErrors.agreeToTerms}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="agreeToDataProcessing"
                          name="agreeToDataProcessing"
                          type="checkbox"
                          checked={formData.agreeToDataProcessing}
                          onChange={handleInputChange}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="agreeToDataProcessing" className="font-medium text-gray-700">
                          Saya menyetujui <Link href="#" className="text-red-600 hover:underline">Kebijakan Privasi</Link> dan pengolahan data oleh Farmanesia
                        </label>
                        {formErrors.agreeToDataProcessing && (
                          <p className="text-xs text-red-500 mt-1">{formErrors.agreeToDataProcessing}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Submit button */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-3 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 flex items-center"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                        Memproses...
                      </>
                    ) : (
                      'Kirim Pengajuan'
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <div className="md:flex md:items-center md:justify-between">
              <div className="flex justify-center space-x-6 md:order-2">
                <p className="text-sm text-gray-500" suppressHydrationWarning>
                  © {new Date().getFullYear()} Farmanesia. Hak Cipta Dilindungi.
                </p>
              </div>
              <div className="mt-4 md:mt-0 md:order-1">
                <p className="text-center text-sm text-gray-500">
                  Untuk bantuan, hubungi 
                  <a href="mailto:support@farmanesia.co.id" className="text-red-600 hover:underline ml-1">
                    support@farmanesia.co.id
                  </a>
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default PartnerApplicationForm;
