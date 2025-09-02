import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { ArrowLeft, ArrowRight, Upload, Building, Building2, Users, Clock, FileText, CheckCircle } from 'lucide-react';
import { useOnboardingProgress } from '../../hooks/useOnboardingProgress';
import BadgeNotification from '../../components/onboarding/BadgeNotification';

interface BusinessFormData {
  // Basic Info
  businessName: string;
  businessType: 'apotek' | 'klinik' | 'both';
  address: string;
  city: string;
  province: string;
  postalCode: string;
  phone: string;
  email: string;
  website: string;
  
  // Legal Documents
  npwp: string;
  siup: string;
  izinUsaha: string;
  
  // Business Details
  branchCount: number;
  userCount: number;
  operatingHours: {
    open: string;
    close: string;
    days: string[];
  };
  
  // Document Uploads
  documents: {
    npwpFile: File | null;
    siupFile: File | null;
    izinUsahaFile: File | null;
    logoFile: File | null;
  };
}

export default function BusinessRegistration() {
  const router = useRouter();
  const { completeStep, newBadges, clearNewBadges } = useOnboardingProgress();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showBadgeNotification, setShowBadgeNotification] = useState(false);
  const [currentBadge, setCurrentBadge] = useState<any>(null);
  const [formData, setFormData] = useState<BusinessFormData>({
    businessName: '',
    businessType: 'apotek',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    phone: '',
    email: '',
    website: '',
    npwp: '',
    siup: '',
    izinUsaha: '',
    branchCount: 1,
    userCount: 1,
    operatingHours: {
      open: '08:00',
      close: '22:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    },
    documents: {
      npwpFile: null,
      siupFile: null,
      izinUsahaFile: null,
      logoFile: null
    }
  });

  const provinces = [
    'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Banten',
    'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Sumatera Selatan',
    'Lampung', 'Kalimantan Barat', 'Kalimantan Timur', 'Sulawesi Selatan',
    'Sulawesi Utara', 'Bali', 'Nusa Tenggara Barat', 'Papua'
  ];

  const days = [
    { id: 'monday', label: 'Senin' },
    { id: 'tuesday', label: 'Selasa' },
    { id: 'wednesday', label: 'Rabu' },
    { id: 'thursday', label: 'Kamis' },
    { id: 'friday', label: 'Jumat' },
    { id: 'saturday', label: 'Sabtu' },
    { id: 'sunday', label: 'Minggu' }
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOperatingHoursChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      operatingHours: {
        ...prev.operatingHours,
        [field]: value
      }
    }));
  };

  const handleFileUpload = (field: string, file: File | null) => {
    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [field]: file
      }
    }));
  };

  const handleDayToggle = (dayId: string) => {
    const currentDays = formData.operatingHours.days;
    const newDays = currentDays.includes(dayId)
      ? currentDays.filter(d => d !== dayId)
      : [...currentDays, dayId];
    
    handleOperatingHoursChange('days', newDays);
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    
    try {
      // Create FormData for file uploads
      const submitData = new FormData();
      
      // Add form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key !== 'documents' && key !== 'operatingHours') {
          submitData.append(key, value as string);
        }
      });
      
      // Add operating hours
      submitData.append('operatingHours', JSON.stringify(formData.operatingHours));
      
      // Add files
      Object.entries(formData.documents).forEach(([key, file]) => {
        if (file) {
          submitData.append(key, file);
        }
      });

      const response = await fetch('/api/onboarding/business-registration', {
        method: 'POST',
        body: submitData
      });

      if (response.ok) {
        // Complete business-setup step
        const result = await completeStep('business-setup');
        
        // Clear session storage
        sessionStorage.removeItem('registrationData');
        
        // Show badge notification if earned
        if (result.success && result.newBadges && result.newBadges.length > 0) {
          setCurrentBadge(result.newBadges[0]);
          setShowBadgeNotification(true);
          setTimeout(() => {
            router.push('/onboarding/quick-tour');
          }, 2000);
        } else {
          router.push('/onboarding/quick-tour');
        }
      } else {
        throw new Error('Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('Terjadi kesalahan saat menyimpan data. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <Building2 className="w-12 h-12 text-orange-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Profil Bisnis</h2>
        <p className="text-gray-600">Informasi dasar apotek/klinik Anda</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nama Bisnis
          </label>
          <input
            type="text"
            value={formData.businessName}
            onChange={(e) => handleInputChange('businessName', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Apotek Sehat Sentosa"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Jenis Bisnis
          </label>
          <select
            value={formData.businessType}
            onChange={(e) => handleInputChange('businessType', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="apotek">Apotek</option>
            <option value="klinik">Klinik</option>
            <option value="both">Apotek & Klinik</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Alamat Lengkap
          </label>
          <textarea
            value={formData.address}
            onChange={(e) => handleInputChange('address', e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Jl. Kesehatan No. 123, RT 01/RW 02"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Kota
          </label>
          <input
            type="text"
            value={formData.city}
            onChange={(e) => handleInputChange('city', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Jakarta Selatan"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Provinsi
          </label>
          <select
            value={formData.province}
            onChange={(e) => handleInputChange('province', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">Pilih Provinsi</option>
            {provinces.map(province => (
              <option key={province} value={province}>{province}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Kode Pos
          </label>
          <input
            type="text"
            value={formData.postalCode}
            onChange={(e) => handleInputChange('postalCode', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="12345"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nomor Telepon
          </label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="021-12345678"
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <FileText className="w-12 h-12 text-orange-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Dokumen Legal</h2>
        <p className="text-gray-600">Upload dokumen izin usaha Anda</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            NPWP
          </label>
          <input
            type="text"
            value={formData.npwp}
            onChange={(e) => handleInputChange('npwp', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="12.345.678.9-012.345"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            SIUP
          </label>
          <input
            type="text"
            value={formData.siup}
            onChange={(e) => handleInputChange('siup', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Nomor SIUP"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nomor Izin Usaha
          </label>
          <input
            type="text"
            value={formData.izinUsaha}
            onChange={(e) => handleInputChange('izinUsaha', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Nomor izin apotek/klinik"
          />
        </div>
      </div>

      {/* File Uploads */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Upload Dokumen</h3>
        
        {[
          { key: 'npwpFile', label: 'File NPWP' },
          { key: 'siupFile', label: 'File SIUP' },
          { key: 'izinUsahaFile', label: 'File Izin Usaha' },
          { key: 'logoFile', label: 'Logo Bisnis (Opsional)' }
        ].map(({ key, label }) => (
          <div key={key} className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 transition-colors">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-2">{label}</p>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => handleFileUpload(key, e.target.files?.[0] || null)}
              className="hidden"
              id={key}
            />
            <label
              htmlFor={key}
              className="inline-block bg-orange-500 text-white px-4 py-2 rounded-lg text-sm cursor-pointer hover:bg-orange-600"
            >
              Pilih File
            </label>
            {formData.documents[key as keyof typeof formData.documents] && (
              <p className="text-sm text-green-600 mt-2">
                ✓ {formData.documents[key as keyof typeof formData.documents]?.name}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <Users className="w-12 h-12 text-orange-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Setup Operasional</h2>
        <p className="text-gray-600">Konfigurasi tim dan jam operasional</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Jumlah Cabang
          </label>
          <select
            value={formData.branchCount}
            onChange={(e) => handleInputChange('branchCount', parseInt(e.target.value))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            {[1,2,3,4,5,10,15,20].map(num => (
              <option key={num} value={num}>
                {num} {num === 1 ? 'Cabang' : 'Cabang'}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Jumlah User/Staff
          </label>
          <select
            value={formData.userCount}
            onChange={(e) => handleInputChange('userCount', parseInt(e.target.value))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            {[1,2,3,5,10,15,20,30,50].map(num => (
              <option key={num} value={num}>
                {num} {num === 1 ? 'User' : 'Users'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Operating Hours */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Jam Operasional</h3>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Jam Buka
            </label>
            <input
              type="time"
              value={formData.operatingHours.open}
              onChange={(e) => handleOperatingHoursChange('open', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Jam Tutup
            </label>
            <input
              type="time"
              value={formData.operatingHours.close}
              onChange={(e) => handleOperatingHoursChange('close', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Hari Operasional
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {days.map(day => (
              <label key={day.id} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.operatingHours.days.includes(day.id)}
                  onChange={() => handleDayToggle(day.id)}
                  className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                />
                <span className="text-sm text-gray-700">{day.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Review & Konfirmasi</h2>
        <p className="text-gray-600">Periksa kembali data yang telah Anda masukkan</p>
      </div>

      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Profil Bisnis</h3>
          <p className="text-sm text-gray-600">
            {formData.businessName} - {formData.businessType}
          </p>
          <p className="text-sm text-gray-600">
            {formData.address}, {formData.city}, {formData.province}
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Dokumen Legal</h3>
          <p className="text-sm text-gray-600">NPWP: {formData.npwp}</p>
          <p className="text-sm text-gray-600">SIUP: {formData.siup}</p>
          <p className="text-sm text-gray-600">Izin Usaha: {formData.izinUsaha}</p>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Operasional</h3>
          <p className="text-sm text-gray-600">
            {formData.branchCount} Cabang, {formData.userCount} User
          </p>
          <p className="text-sm text-gray-600">
            Jam: {formData.operatingHours.open} - {formData.operatingHours.close}
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Catatan:</strong> Data yang Anda masukkan akan diverifikasi oleh tim kami. 
          Proses verifikasi membutuhkan waktu 1-2 hari kerja.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <button
              onClick={() => router.back()}
              className="absolute left-4 flex items-center space-x-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Kembali</span>
            </button>
            
            <div className="flex items-center space-x-2">
              {[1,2,3,4].map(step => (
                <React.Fragment key={step}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step <= currentStep 
                      ? 'bg-orange-500 text-white' 
                      : 'bg-gray-200 text-gray-400'
                  }`}>
                    {step}
                  </div>
                  {step < 4 && (
                    <div className={`w-12 h-1 ${
                      step < currentStep ? 'bg-orange-300' : 'bg-gray-200'
                    }`}></div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Langkah {currentStep} dari 4 - Registrasi Bisnis
          </p>
        </div>

        {/* Form Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>

            {currentStep < 4 ? (
              <button
                onClick={nextStep}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600"
              >
                Selanjutnya
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Selesai & Mulai Tour</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Badge Notification */}
      {showBadgeNotification && currentBadge && (
        <BadgeNotification
          badge={currentBadge}
          show={showBadgeNotification}
          onClose={() => {
            setShowBadgeNotification(false);
            setCurrentBadge(null);
            clearNewBadges();
          }}
        />
      )}
    </div>
  );
}
