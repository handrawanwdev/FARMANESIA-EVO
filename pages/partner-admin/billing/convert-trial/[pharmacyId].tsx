import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import Link from 'next/link';
import { 
  FaStore, FaArrowLeft, FaCheck, FaCreditCard, 
  FaCalendarAlt, FaListAlt, FaBuilding, FaInfoCircle,
  FaMoneyBill, FaHandshake, FaRegClock, FaRegUser
} from 'react-icons/fa';

// Free Trial Pharmacy interface
interface FreeTrialPharmacy {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  daysLeft: number;
  planType: string;
  modules: string[];
  location: string;
  contactPerson: string;
  phoneNumber: string;
}

// Subscription plan interface
interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  period: string; // 'monthly', 'quarterly', 'biannual', 'annual'
  features: string[];
  recommended: boolean;
  popular: boolean;
}

const ConvertTrialPage = () => {
  const router = useRouter();
  const { pharmacyId } = router.query;
  
  // State for pharmacy data
  const [pharmacy, setPharmacy] = useState<FreeTrialPharmacy | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Subscription selection state
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [billingPeriod, setBillingPeriod] = useState<string>('monthly');
  const [discountCode, setDiscountCode] = useState<string>('');
  const [isApplyingDiscount, setIsApplyingDiscount] = useState(false);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  
  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<string>('bank_transfer');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  // Fetch pharmacy data
  useEffect(() => {
    if (!pharmacyId) return;
    
    const fetchPharmacyData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Mock data based on the ID
        const mockPharmacy: FreeTrialPharmacy = {
          id: pharmacyId as string,
          name: pharmacyId === 'TRIAL-001' ? 'Apotek Sehat Sentosa' :
                pharmacyId === 'TRIAL-002' ? 'Apotek Farma Utama' :
                pharmacyId === 'TRIAL-003' ? 'Apotek Medika Jaya' :
                pharmacyId === 'TRIAL-004' ? 'Apotek Delta Farma' : 'Apotek Trial',
          startDate: '20 Apr 2025',
          endDate: '20 May 2025',
          daysLeft: 14,
          planType: pharmacyId === 'TRIAL-001' ? 'Premium' :
                   pharmacyId === 'TRIAL-002' ? 'Basic' :
                   pharmacyId === 'TRIAL-003' ? 'Pro' :
                   pharmacyId === 'TRIAL-004' ? 'Enterprise' : 'Basic',
          modules: ['Inventory', 'POS', 'Finance', 'CRM'],
          location: 'Jakarta Selatan',
          contactPerson: 'Budi Santoso',
          phoneNumber: '08123456789'
        };
        
        setPharmacy(mockPharmacy);
      } catch (err) {
        console.error('Error fetching pharmacy data:', err);
        setError('Terjadi kesalahan saat mengambil data apotek. Silakan coba lagi.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPharmacyData();
  }, [pharmacyId]);
  
  // Fetch subscription plans
  useEffect(() => {
    const fetchSubscriptionPlans = async () => {
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 600));
        
        // Mock subscription plans
        const mockPlans: SubscriptionPlan[] = [
          {
            id: 'basic',
            name: 'Basic',
            price: 500000,
            period: 'monthly',
            features: [
              'Modul Inventory Management',
              'Modul Point of Sale (POS)',
              'Dukungan email',
              '2 pengguna aktif'
            ],
            recommended: false,
            popular: false
          },
          {
            id: 'pro',
            name: 'Pro',
            price: 950000,
            period: 'monthly',
            features: [
              'Semua fitur Basic',
              'Modul Finance Management',
              'Modul Customer Relationship',
              'Dukungan prioritas 8x5',
              '5 pengguna aktif'
            ],
            recommended: true,
            popular: true
          },
          {
            id: 'premium',
            name: 'Premium',
            price: 1500000,
            period: 'monthly',
            features: [
              'Semua fitur Pro',
              'Modul Analytics Dashboard',
              'Modul Multi-Branch Management',
              'Dukungan prioritas 24x7',
              'Pengguna tidak terbatas'
            ],
            recommended: false,
            popular: false
          },
          {
            id: 'enterprise',
            name: 'Enterprise',
            price: 2500000,
            period: 'monthly',
            features: [
              'Semua fitur Premium',
              'Modul Human Resource',
              'Modul Supply Chain',
              'Integrasi API kustom',
              'Account manager dedicated',
              'Onboarding dan training on-site'
            ],
            recommended: false,
            popular: false
          }
        ];
        
        setPlans(mockPlans);
        
        // Pre-select the plan that matches the pharmacy's trial plan
        if (pharmacy) {
          const matchingPlan = mockPlans.find(p => 
            p.name.toLowerCase() === pharmacy.planType.toLowerCase()
          );
          if (matchingPlan) {
            setSelectedPlan(matchingPlan.id);
          } else {
            setSelectedPlan('basic');
          }
        }
      } catch (err) {
        console.error('Error fetching subscription plans:', err);
      }
    };
    
    fetchSubscriptionPlans();
  }, [pharmacy]);
  
  // Apply discount
  const handleApplyDiscount = () => {
    if (!discountCode) return;
    
    setIsApplyingDiscount(true);
    
    // Simulate API call delay
    setTimeout(() => {
      if (discountCode.toUpperCase() === 'TRIAL2PAID' || discountCode.toUpperCase() === 'WELCOME25') {
        setDiscountApplied(true);
        setDiscountAmount(25); // 25% discount
      } else {
        alert('Kode diskon tidak valid');
        setDiscountCode('');
      }
      setIsApplyingDiscount(false);
    }, 1000);
  };
  
  // Handle subscription conversion
  const handleConvertToPaid = async () => {
    if (!selectedPlan || !pharmacy) return;
    
    setIsProcessing(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful conversion
      setIsSuccess(true);
      
      // Redirect to dashboard after 3 seconds
      setTimeout(() => {
        router.push('/partner-admin/billing');
      }, 3000);
    } catch (err) {
      console.error('Error converting to paid subscription:', err);
      alert('Terjadi kesalahan saat memproses konversi. Silakan coba lagi.');
    } finally {
      setIsProcessing(false);
    }
  };
  
  // Calculate price with discount
  const calculatePrice = () => {
    const plan = plans.find(p => p.id === selectedPlan);
    if (!plan) return 0;
    
    let price = plan.price;
    
    // Apply billing period discounts
    if (billingPeriod === 'quarterly') {
      price = price * 3 * 0.95; // 5% discount for quarterly
    } else if (billingPeriod === 'biannual') {
      price = price * 6 * 0.9; // 10% discount for biannual
    } else if (billingPeriod === 'annual') {
      price = price * 12 * 0.8; // 20% discount for annual
    }
    
    // Apply promo discount if applicable
    if (discountApplied) {
      price = price * (1 - (discountAmount / 100));
    }
    
    return price;
  };
  
  // Format price in IDR
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };
  
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
        </div>
      </AdminLayout>
    );
  }
  
  if (error || !pharmacy) {
    return (
      <AdminLayout>
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="text-red-600 text-5xl mb-4">
            <FaInfoCircle className="inline" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Data tidak ditemukan</h2>
          <p className="text-gray-600 mb-6">{error || 'Apotek tidak ditemukan atau telah dikonversi'}</p>
          <Link href="/partner-admin/billing" className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md">
            <FaArrowLeft className="mr-2" /> Kembali ke Billing
          </Link>
        </div>
      </AdminLayout>
    );
  }
  
  if (isSuccess) {
    return (
      <AdminLayout>
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-6">
            <FaCheck className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Konversi Berhasil!</h2>
          <p className="text-gray-600 mb-6">
            {pharmacy.name} telah berhasil dikonversi ke pelanggan berbayar dengan paket {selectedPlan}.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Anda akan dialihkan ke halaman billing dalam beberapa detik...
          </p>
          <Link href="/partner-admin/billing" className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md">
            <FaArrowLeft className="mr-2" /> Kembali ke Billing
          </Link>
        </div>
      </AdminLayout>
    );
  }
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link href="/partner-admin/billing" className="mr-4 text-gray-500 hover:text-gray-700">
              <FaArrowLeft className="text-xl" />
            </Link>
            <h1 className="text-2xl font-bold">Konversi Pelanggan Trial ke Berbayar</h1>
          </div>
        </div>
        
        {/* Pharmacy Info Card */}
        <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
          <div className="flex items-start md:items-center flex-col md:flex-row">
            <div className="flex-shrink-0 mb-4 md:mb-0">
              <div className="h-20 w-20 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white mr-6">
                <FaStore className="h-10 w-10" />
              </div>
            </div>
            <div className="flex-grow">
              <h2 className="text-xl font-semibold">{pharmacy.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="flex items-center">
                  <FaRegClock className="text-red-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Masa Trial</p>
                    <p className="text-sm font-medium">{pharmacy.startDate} - {pharmacy.endDate}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <FaBuilding className="text-red-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Lokasi</p>
                    <p className="text-sm font-medium">{pharmacy.location}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <FaRegUser className="text-red-600 mr-2" />
                  <div>
                    <p className="text-sm text-gray-500">Kontak</p>
                    <p className="text-sm font-medium">{pharmacy.contactPerson} ({pharmacy.phoneNumber})</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-shrink-0 mt-4 md:mt-0 bg-red-50 px-4 py-2 rounded-md">
              <div className="text-sm text-gray-600">Paket Trial Saat Ini</div>
              <div className="text-lg font-bold text-red-600">{pharmacy.planType}</div>
              <div className="text-xs text-gray-500">
                {pharmacy.daysLeft} hari tersisa
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Plan Selection */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <FaListAlt className="mr-2 text-red-600" /> Pilih Paket Berlangganan
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plans.map((plan) => (
                  <div 
                    key={plan.id}
                    className={`
                      border rounded-lg p-4 cursor-pointer transition-all duration-200
                      ${selectedPlan === plan.id 
                        ? 'border-red-600 bg-red-50 shadow-md' 
                        : 'border-gray-300 hover:border-red-300 hover:bg-red-50'}
                      ${plan.recommended ? 'relative' : ''}
                    `}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    {plan.recommended && (
                      <div className="absolute -top-3 -right-3 bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs px-2 py-1 rounded-full">
                        Direkomendasikan
                      </div>
                    )}
                    {plan.popular && (
                      <div className="absolute -top-3 -left-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs px-2 py-1 rounded-full">
                        Terpopuler
                      </div>
                    )}
                    <div className="flex justify-between items-start">
                      <h4 className="text-lg font-bold">{plan.name}</h4>
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-gray-500">mulai dari</span>
                        <span className="text-lg font-bold text-red-600">
                          {formatPrice(plan.price)}<span className="text-sm font-normal">/bulan</span>
                        </span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start">
                            <FaCheck className="text-green-500 mt-1 mr-2 flex-shrink-0" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6">
                <h4 className="text-md font-semibold mb-3 flex items-center">
                  <FaCalendarAlt className="mr-2 text-red-600" /> Pilih Periode Berlangganan
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div 
                    className={`border rounded-md p-3 cursor-pointer text-center ${billingPeriod === 'monthly' ? 'border-red-600 bg-red-50' : 'border-gray-300'}`}
                    onClick={() => setBillingPeriod('monthly')}
                  >
                    <div className="text-sm font-medium">Bulanan</div>
                    <div className="text-xs text-gray-500">Tanpa diskon</div>
                  </div>
                  <div 
                    className={`border rounded-md p-3 cursor-pointer text-center ${billingPeriod === 'quarterly' ? 'border-red-600 bg-red-50' : 'border-gray-300'}`}
                    onClick={() => setBillingPeriod('quarterly')}
                  >
                    <div className="text-sm font-medium">3 Bulan</div>
                    <div className="text-xs text-green-600">Hemat 5%</div>
                  </div>
                  <div 
                    className={`border rounded-md p-3 cursor-pointer text-center ${billingPeriod === 'biannual' ? 'border-red-600 bg-red-50' : 'border-gray-300'}`}
                    onClick={() => setBillingPeriod('biannual')}
                  >
                    <div className="text-sm font-medium">6 Bulan</div>
                    <div className="text-xs text-green-600">Hemat 10%</div>
                  </div>
                  <div 
                    className={`border rounded-md p-3 cursor-pointer text-center ${billingPeriod === 'annual' ? 'border-red-600 bg-red-50' : 'border-gray-300'}`}
                    onClick={() => setBillingPeriod('annual')}
                  >
                    <div className="text-sm font-medium">12 Bulan</div>
                    <div className="text-xs text-green-600">Hemat 20%</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <FaCreditCard className="mr-2 text-red-600" /> Metode Pembayaran
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div 
                  className={`border rounded-md p-3 cursor-pointer ${paymentMethod === 'bank_transfer' ? 'border-red-600 bg-red-50' : 'border-gray-300'}`}
                  onClick={() => setPaymentMethod('bank_transfer')}
                >
                  <div className="flex items-center">
                    <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mr-2">
                      <FaUniversity className="text-sm" />
                    </div>
                    <div className="text-sm font-medium">Bank Transfer</div>
                  </div>
                </div>
                <div 
                  className={`border rounded-md p-3 cursor-pointer ${paymentMethod === 'credit_card' ? 'border-red-600 bg-red-50' : 'border-gray-300'}`}
                  onClick={() => setPaymentMethod('credit_card')}
                >
                  <div className="flex items-center">
                    <div className="h-6 w-6 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 mr-2">
                      <FaCreditCard className="text-sm" />
                    </div>
                    <div className="text-sm font-medium">Kartu Kredit</div>
                  </div>
                </div>
                <div 
                  className={`border rounded-md p-3 cursor-pointer ${paymentMethod === 'virtual_account' ? 'border-red-600 bg-red-50' : 'border-gray-300'}`}
                  onClick={() => setPaymentMethod('virtual_account')}
                >
                  <div className="flex items-center">
                    <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center text-green-600 mr-2">
                      <FaMoneyBill className="text-sm" />
                    </div>
                    <div className="text-sm font-medium">Virtual Account</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 sticky top-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <FaHandshake className="mr-2 text-red-600" /> Ringkasan Konversi
              </h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Paket</span>
                  <span className="font-medium">{selectedPlan ? plans.find(p => p.id === selectedPlan)?.name : '-'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Periode</span>
                  <span className="font-medium">
                    {billingPeriod === 'monthly' ? 'Bulanan' : 
                     billingPeriod === 'quarterly' ? '3 Bulan' : 
                     billingPeriod === 'biannual' ? '6 Bulan' : '12 Bulan'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Metode Pembayaran</span>
                  <span className="font-medium">
                    {paymentMethod === 'bank_transfer' ? 'Bank Transfer' : 
                     paymentMethod === 'credit_card' ? 'Kartu Kredit' : 'Virtual Account'}
                  </span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-600">Harga Paket</span>
                    <span className="font-medium">
                      {formatPrice(calculatePrice())}
                    </span>
                  </div>
                  {discountApplied && (
                    <div className="flex justify-between items-center text-green-600">
                      <span className="text-sm">Diskon ({discountAmount}%)</span>
                      <span className="font-medium">
                        - {formatPrice(calculatePrice() * (discountAmount / 100))}
                      </span>
                    </div>
                  )}
                </div>
                <div className="border-t border-dashed pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total</span>
                    <span className="text-xl font-bold text-red-600">
                      {formatPrice(calculatePrice())}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Discount code */}
              <div className="mb-6">
                <label className="text-sm text-gray-600 block mb-1">Kode Promo (Opsional)</label>
                <div className="flex">
                  <input
                    type="text"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                    disabled={discountApplied || isApplyingDiscount}
                    placeholder="Masukkan kode promo"
                    className="flex-grow px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleApplyDiscount}
                    disabled={!discountCode || discountApplied || isApplyingDiscount}
                    className={`
                      px-4 py-2 rounded-r-md text-white
                      ${(!discountCode || discountApplied) 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-red-600 to-orange-500'}
                    `}
                  >
                    {isApplyingDiscount 
                      ? 'Memeriksa...' 
                      : discountApplied 
                      ? 'Diterapkan' 
                      : 'Terapkan'}
                  </button>
                </div>
                {discountApplied && (
                  <p className="text-xs text-green-600 mt-1">
                    Kode promo berhasil diterapkan! Anda mendapatkan diskon {discountAmount}%.
                  </p>
                )}
              </div>
              
              {/* Convert button */}
              <button
                onClick={handleConvertToPaid}
                disabled={!selectedPlan || isProcessing}
                className={`
                  w-full py-3 rounded-md text-white font-medium flex justify-center items-center
                  ${!selectedPlan || isProcessing 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-red-600 to-orange-500 hover:opacity-90 transition-opacity'}
                `}
              >
                {isProcessing ? (
                  <>
                    <span className="animate-spin mr-2 h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                    Memproses...
                  </>
                ) : (
                  'Konversi ke Pelanggan Berbayar'
                )}
              </button>
              
              <p className="mt-4 text-xs text-gray-500 text-center">
                Dengan mengklik tombol di atas, pelanggan trial akan dikonversi ke pelanggan berbayar
                dan akan ditagih sesuai dengan paket dan periode yang dipilih.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ConvertTrialPage;
