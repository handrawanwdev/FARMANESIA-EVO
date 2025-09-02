import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { X, Building2, Users, FileText, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

interface OnboardingPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: () => void;
}

function OnboardingPopup({ isOpen, onClose, onProceed }: OnboardingPopupProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Selamat Datang di Farmanesia! 🎉
          </h2>
          <p className="text-gray-600">
            Lengkapi data apotek Anda untuk mulai menggunakan semua fitur
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center mt-0.5">
              <Building2 className="w-3 h-3 text-orange-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Profil Bisnis</h3>
              <p className="text-sm text-gray-600">Lengkapi data apotek/klinik Anda</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center mt-0.5">
              <Users className="w-3 h-3 text-orange-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Tim & Akses</h3>
              <p className="text-sm text-gray-600">Tambah user dan atur hak akses</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center mt-0.5">
              <FileText className="w-3 h-3 text-orange-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Dokumen Legal</h3>
              <p className="text-sm text-gray-600">Upload izin usaha dan dokumen</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={onProceed}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-4 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <span>Lengkapi Data Sekarang</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          
          <button
            onClick={onClose}
            className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-all duration-200"
          >
            Nanti Saja
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          Anda dapat melengkapi data ini kapan saja melalui menu Pengaturan
        </p>
      </div>
    </div>
  );
}

export default function DashboardWelcome() {
  const router = useRouter();
  const [showOnboardingPopup, setShowOnboardingPopup] = useState(true);
  const [isBlurred, setIsBlurred] = useState(false);
  const [registrationData, setRegistrationData] = useState<any>(null);

  useEffect(() => {
    // Get registration data
    const data = sessionStorage.getItem('registrationData');
    if (data) {
      setRegistrationData(JSON.parse(data));
    }
  }, []);

  const handleClosePopup = () => {
    setShowOnboardingPopup(false);
    setIsBlurred(true);
  };

  const handleProceedToRegistration = () => {
    router.push('/onboarding/business-registration');
  };

  const handleMenuClick = (menuName: string) => {
    if (isBlurred) {
      alert('Silakan lengkapi data bisnis Anda terlebih dahulu.');
      return;
    }
    // Handle normal menu navigation
    console.log(`Navigating to ${menuName}`);
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${isBlurred ? 'blur-sm' : ''}`}>
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Farmanesia</h1>
                <p className="text-sm text-gray-600">
                  {registrationData?.businessName || 'Dashboard'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {isBlurred && (
                <div className="flex items-center space-x-2 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm text-yellow-800">Lengkapi data bisnis</span>
                </div>
              )}
              <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Indicator */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <div className="w-12 h-1 bg-green-300"></div>
              <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <div className="w-12 h-1 bg-orange-300"></div>
              <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-600 text-center mt-2">
            Langkah 3 dari 3 - Setup Dashboard
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 text-white mb-8">
          <h2 className="text-3xl font-bold mb-2">
            Selamat Datang, {registrationData?.businessName || 'Pengguna'}! 👋
          </h2>
          <p className="text-orange-100 mb-4">
            Akun Anda telah berhasil dibuat. Mari mulai setup bisnis Anda.
          </p>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-300" />
              <span className="text-sm">Akun Terverifikasi</span>
            </div>
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-300" />
              <span className="text-sm">Menunggu Setup Bisnis</span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Cabang</p>
                <p className="text-2xl font-bold text-gray-900">-</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Tim</p>
                <p className="text-2xl font-bold text-gray-900">1</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Produk</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="text-sm font-medium text-orange-600">Setup Required</p>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[
            { name: 'Inventory', icon: '📦', description: 'Kelola stok obat' },
            { name: 'POS Kasir', icon: '💰', description: 'Sistem kasir' },
            { name: 'Laporan', icon: '📊', description: 'Analisis bisnis' },
            { name: 'Keuangan', icon: '💳', description: 'Manajemen keuangan' },
            { name: 'Supplier', icon: '🏢', description: 'Data pemasok' },
            { name: 'Klinik', icon: '🏥', description: 'Manajemen klinik' },
            { name: 'Pengaturan', icon: '⚙️', description: 'Konfigurasi sistem' },
            { name: 'Bantuan', icon: '❓', description: 'Pusat bantuan' }
          ].map((menu, index) => (
            <div
              key={index}
              onClick={() => handleMenuClick(menu.name)}
              className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="text-3xl mb-3">{menu.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{menu.name}</h3>
              <p className="text-sm text-gray-600">{menu.description}</p>
            </div>
          ))}
        </div>

        {/* Getting Started Section */}
        <div className="mt-12 bg-white rounded-2xl p-8 shadow-sm border">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Langkah Selanjutnya</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-6 h-6 text-orange-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">1. Lengkapi Profil</h4>
              <p className="text-sm text-gray-600">Setup informasi apotek/klinik Anda</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">2. Tambah Tim</h4>
              <p className="text-sm text-gray-600">Undang apoteker dan staff</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-orange-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">3. Input Produk</h4>
              <p className="text-sm text-gray-600">Mulai kelola inventory</p>
            </div>
          </div>
        </div>
      </main>

      {/* Onboarding Popup */}
      <OnboardingPopup
        isOpen={showOnboardingPopup}
        onClose={handleClosePopup}
        onProceed={handleProceedToRegistration}
      />

      {/* Blur Overlay Message */}
      {isBlurred && (
        <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 border border-yellow-200 max-w-sm">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-gray-900">Setup Diperlukan</h4>
              <p className="text-sm text-gray-600 mb-3">
                Lengkapi data bisnis untuk mengakses semua fitur
              </p>
              <button
                onClick={handleProceedToRegistration}
                className="text-sm bg-orange-500 text-white px-3 py-1 rounded-md hover:bg-orange-600"
              >
                Lengkapi Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
