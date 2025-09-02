import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Play, Pause, SkipForward, CheckCircle, ArrowRight, ArrowLeft, Target, Users, Package, ShoppingCart, BarChart3, Building2 } from 'lucide-react';
import { useOnboardingProgress } from '../../hooks/useOnboardingProgress';
import BadgeNotification from '../../components/onboarding/BadgeNotification';

interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: 'business' | 'master-data' | 'operations';
  target?: string;
  action?: string;
  completed: boolean;
}

export default function QuickTour() {
  const router = useRouter();
  const { completeStep, newBadges, clearNewBadges } = useOnboardingProgress();
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [showBadgeNotification, setShowBadgeNotification] = useState(false);
  const [currentBadge, setCurrentBadge] = useState<any>(null);
  
  const tourSteps: TourStep[] = [
    // Business Setup
    {
      id: 'business-profile',
      title: 'Lengkapi Profil Bisnis',
      description: 'Upload logo, atur jam operasional, dan lengkapi informasi kontak apotek/klinik Anda.',
      icon: <Building2 className="w-6 h-6" />,
      category: 'business',
      target: '#business-setup',
      action: 'Setup Profil',
      completed: false
    },
    {
      id: 'add-users',
      title: 'Tambah Tim Anda',
      description: 'Undang apoteker, kasir, dan staff lainnya untuk bergabung dengan sistem.',
      icon: <Users className="w-6 h-6" />,
      category: 'business',
      target: '#user-management',
      action: 'Tambah User',
      completed: false
    },

    // Master Data Setup
    {
      id: 'add-product',
      title: 'Input Produk',
      description: 'Tambahkan obat-obatan dan produk kesehatan ke dalam inventory.',
      icon: <Package className="w-6 h-6" />,
      category: 'master-data',
      target: '#product-management',
      action: 'Tambah Produk',
      completed: false
    },
    {
      id: 'setup-categories',
      title: 'Atur Kategori',
      description: 'Buat kategori produk untuk memudahkan pengelolaan inventory.',
      icon: <Target className="w-6 h-6" />,
      category: 'master-data',
      target: '#category-setup',
      action: 'Buat Kategori',
      completed: false
    },
    {
      id: 'add-suppliers',
      title: 'Daftar Supplier',
      description: 'Tambahkan informasi supplier/PBF untuk pembelian produk.',
      icon: <Building2 className="w-6 h-6" />,
      category: 'master-data',
      target: '#supplier-management',
      action: 'Tambah Supplier',
      completed: false
    },

    // Operations
    {
      id: 'create-purchase-order',
      title: 'Buat Purchase Order',
      description: 'Lakukan pemesanan produk dari supplier untuk mengisi stok.',
      icon: <ShoppingCart className="w-6 h-6" />,
      category: 'operations',
      target: '#purchase-order',
      action: 'Buat PO',
      completed: false
    },
    {
      id: 'pos-transaction',
      title: 'Transaksi POS',
      description: 'Simulasi penjualan produk menggunakan sistem Point of Sale.',
      icon: <BarChart3 className="w-6 h-6" />,
      category: 'operations',
      target: '#pos-system',
      action: 'Coba POS',
      completed: false
    }
  ];

  const categories = [
    { id: 'business', name: 'Setup Bisnis', color: 'from-blue-500 to-blue-600', count: 2 },
    { id: 'master-data', name: 'Master Data', color: 'from-purple-500 to-purple-600', count: 3 },
    { id: 'operations', name: 'Operasional', color: 'from-green-500 to-green-600', count: 2 }
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && currentStep < tourSteps.length - 1) {
      interval = setInterval(() => {
        setCurrentStep(prev => prev + 1);
      }, 5000); // Auto-advance every 5 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentStep, tourSteps.length]);

  const handleStepComplete = (stepId: string) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps(prev => [...prev, stepId]);
    }
    
    // Update tour step
    const stepIndex = tourSteps.findIndex(step => step.id === stepId);
    if (stepIndex !== -1) {
      tourSteps[stepIndex].completed = true;
    }
  };

  const handleSkipTour = () => {
    router.push('/onboarding/knowledge-center');
  };

  const handleFinishTour = async () => {
    // Complete quick-tour step
    const result = await completeStep('quick-tour');
    
    // Show badge notification if earned
    if (result.success && result.newBadges && result.newBadges.length > 0) {
      setCurrentBadge(result.newBadges[0]);
      setShowBadgeNotification(true);
      setTimeout(() => {
        router.push('/onboarding/knowledge-center');
      }, 2000);
    } else {
      router.push('/onboarding/knowledge-center');
    }
  };

  const nextStep = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleAutoPlay = () => {
    setIsPlaying(!isPlaying);
  };

  const currentTourStep = tourSteps[currentStep];
  const currentCategory = categories.find(cat => cat.id === currentTourStep.category);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Quick Tour</h1>
                <p className="text-sm text-gray-600">Pelajari fitur-fitur utama Farmanesia</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleSkipTour}
                className="text-gray-600 hover:text-gray-800 font-medium"
              >
                Lewati Tour
              </button>
              <button
                onClick={toggleAutoPlay}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                  isPlaying 
                    ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Pause' : 'Auto Play'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress Tour</span>
            <span>{currentStep + 1} dari {tourSteps.length}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((currentStep + 1) / tourSteps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex space-x-1 mb-8 bg-gray-100 p-1 rounded-xl">
          {categories.map(category => {
            const categorySteps = tourSteps.filter(step => step.category === category.id);
            const completedInCategory = categorySteps.filter(step => completedSteps.includes(step.id)).length;
            const isCurrentCategory = currentTourStep.category === category.id;
            
            return (
              <div
                key={category.id}
                className={`flex-1 px-4 py-3 rounded-lg text-center transition-all ${
                  isCurrentCategory
                    ? `bg-gradient-to-r ${category.color} text-white shadow-md`
                    : 'text-gray-600 hover:bg-white hover:shadow-sm'
                }`}
              >
                <div className="font-semibold">{category.name}</div>
                <div className="text-sm opacity-75">
                  {completedInCategory}/{categorySteps.length} selesai
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Tour Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tour Steps Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Langkah-langkah</h3>
              
              <div className="space-y-3">
                {tourSteps.map((step, index) => (
                  <div
                    key={step.id}
                    onClick={() => setCurrentStep(index)}
                    className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all ${
                      index === currentStep
                        ? 'bg-orange-100 border border-orange-200'
                        : completedSteps.includes(step.id)
                        ? 'bg-green-50 border border-green-200'
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <div className={`flex-shrink-0 ${
                      index === currentStep ? 'text-orange-600' :
                      completedSteps.includes(step.id) ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      {step.icon}
                    </div>
                    <div className="flex-grow">
                      <div className={`font-medium text-sm ${
                        index === currentStep ? 'text-orange-800' :
                        completedSteps.includes(step.id) ? 'text-green-800' : 'text-gray-700'
                      }`}>
                        {step.title}
                      </div>
                      <div className={`text-xs ${
                        index === currentStep ? 'text-orange-600' :
                        completedSteps.includes(step.id) ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        {step.description}
                      </div>
                    </div>
                    {completedSteps.includes(step.id) && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              {/* Current Step Header */}
              <div className="flex items-center space-x-4 mb-6">
                <div className={`w-12 h-12 bg-gradient-to-r ${currentCategory?.color} rounded-xl flex items-center justify-center text-white`}>
                  {currentTourStep.icon}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{currentTourStep.title}</h2>
                  <p className="text-gray-600">{currentTourStep.description}</p>
                </div>
              </div>

              {/* Demo Content */}
              <div className="mb-8">
                {currentTourStep.id === 'business-profile' && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <h4 className="font-medium text-gray-900 mb-3">Demo: Setup Profil Bisnis</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          placeholder="Nama Apotek/Klinik"
                          className="px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <input 
                          type="text" 
                          placeholder="Alamat"
                          className="px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <input 
                          type="time" 
                          defaultValue="08:00"
                          className="px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <input 
                          type="time" 
                          defaultValue="22:00"
                          className="px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {currentTourStep.id === 'add-users' && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <h4 className="font-medium text-gray-900 mb-3">Demo: Tambah User Baru</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          type="text" 
                          placeholder="Nama Lengkap"
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <input 
                          type="email" 
                          placeholder="Email"
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                          <option>Pilih Role</option>
                          <option>Apoteker</option>
                          <option>Kasir</option>
                          <option>Admin</option>
                        </select>
                        <button className="px-3 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600">
                          Undang
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {currentTourStep.id === 'add-product' && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <h4 className="font-medium text-gray-900 mb-3">Demo: Form Produk Baru</h4>
                      <div className="space-y-3">
                        <input 
                          type="text" 
                          placeholder="Nama Produk (contoh: Paracetamol 500mg)"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <div className="grid grid-cols-3 gap-3">
                          <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                            <option>Kategori</option>
                            <option>Obat Keras</option>
                            <option>Obat Bebas</option>
                            <option>Suplemen</option>
                          </select>
                          <input 
                            type="number" 
                            placeholder="Harga Beli"
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          <input 
                            type="number" 
                            placeholder="Harga Jual"
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {currentTourStep.id === 'setup-categories' && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <h4 className="font-medium text-gray-900 mb-3">Demo: Kategori Produk</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <input 
                            type="text" 
                            placeholder="Nama Kategori"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          <textarea 
                            placeholder="Deskripsi kategori"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm h-20"
                          />
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-gray-700">Preview Kategori:</div>
                          <div className="space-y-1">
                            <div className="px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm">Obat Keras</div>
                            <div className="px-3 py-2 bg-green-100 text-green-800 rounded-lg text-sm">Obat Bebas</div>
                            <div className="px-3 py-2 bg-purple-100 text-purple-800 rounded-lg text-sm">Suplemen</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {currentTourStep.id === 'add-suppliers' && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <h4 className="font-medium text-gray-900 mb-3">Demo: Data Supplier</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <input 
                            type="text" 
                            placeholder="Nama Supplier/PBF"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          <input 
                            type="text" 
                            placeholder="Kontak Person"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          <input 
                            type="tel" 
                            placeholder="No. Telepon"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                        <div className="space-y-3">
                          <textarea 
                            placeholder="Alamat Supplier"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm h-20"
                          />
                          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                            <option>Term Pembayaran</option>
                            <option>Cash</option>
                            <option>Credit 30 hari</option>
                            <option>Credit 60 hari</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {currentTourStep.id === 'create-purchase-order' && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <h4 className="font-medium text-gray-900 mb-3">Demo: Purchase Order</h4>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                            <option>Pilih Supplier</option>
                            <option>PT. Kimia Farma</option>
                            <option>PT. Kalbe Farma</option>
                          </select>
                          <input 
                            type="date" 
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                        <div className="border border-gray-200 rounded-lg p-3">
                          <div className="text-sm font-medium text-gray-700 mb-2">Item Pesanan:</div>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                              <span>Paracetamol 500mg</span>
                              <span>100 pcs × Rp 500 = Rp 50,000</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span>Amoxicillin 250mg</span>
                              <span>50 pcs × Rp 1,200 = Rp 60,000</span>
                            </div>
                            <div className="border-t pt-2 flex justify-between font-semibold">
                              <span>Total:</span>
                              <span>Rp 110,000</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {currentTourStep.id === 'pos-transaction' && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <h4 className="font-medium text-gray-900 mb-3">Demo: Simulasi Transaksi POS</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Scan/Input Produk</p>
                          <input 
                            type="text" 
                            placeholder="Barcode atau nama produk"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          <div className="mt-3 space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>Paracetamol 500mg</span>
                              <span>Rp 2,000</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Vitamin C 1000mg</span>
                              <span>Rp 15,000</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Total Belanja</p>
                          <div className="text-3xl font-bold text-green-600 mb-4">Rp 17,000</div>
                          <button className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">
                            Proses Pembayaran
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <div className="mt-6 flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Tip: Klik tombol aksi untuk mencoba fitur sesungguhnya
                  </div>
                  <button
                    onClick={() => handleStepComplete(currentTourStep.id)}
                    disabled={completedSteps.includes(currentTourStep.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      completedSteps.includes(currentTourStep.id)
                        ? 'bg-green-100 text-green-800 cursor-not-allowed'
                        : 'bg-orange-500 text-white hover:bg-orange-600'
                    }`}
                  >
                    {completedSteps.includes(currentTourStep.id) ? (
                      <>
                        <CheckCircle className="w-4 h-4 inline mr-1" />
                        Selesai
                      </>
                    ) : (
                      currentTourStep.action || 'Coba Sekarang'
                    )}
                  </button>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t">
                <button
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </button>

                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {completedSteps.length} dari {tourSteps.length} selesai
                  </span>
                </div>

                {currentStep === tourSteps.length - 1 ? (
                  <button
                    onClick={handleFinishTour}
                    className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Selesai Tour</span>
                  </button>
                ) : (
                  <button
                    onClick={nextStep}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600"
                  >
                    <span>Selanjutnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Completion Celebration */}
            {completedSteps.length === tourSteps.length && (
              <div className="mt-6 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-8 text-white text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-2xl font-bold mb-2">
                  Selamat! Tour Selesai
                </h3>
                <p className="text-green-100 mb-6">
                  Anda sudah siap mengelola apotek/klinik dengan Farmanesia
                </p>
                <button
                  onClick={handleFinishTour}
                  className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-50"
                >
                  Mulai Menggunakan Farmanesia 🚀
                </button>
              </div>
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
