import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import AdminLayout from '../../../components/layouts/AdminLayout';
import Link from 'next/link';
import {
  FaStore,
  FaCog,
  FaEdit,
  FaSave,
  FaTrash,
  FaPlus,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaCubes,
  FaTimesCircle,
  FaPuzzlePiece,
  FaPalette,
  FaArrowLeft,
  FaCheck
} from 'react-icons/fa';
import {
  MdInventory,
  MdLocalPharmacy,
  MdAttachMoney,
  MdShoppingCart,
  MdSettings,
  MdAnalytics,
  MdPerson
} from 'react-icons/md';

// Define type for customization option
interface CustomizationOption {
  id: string;
  name: string;
  description: string;
  availableIn: string[];
  options: {
    id: string;
    name: string;
    price: number;
    includedIn: string[];
  }[];
}

// Define type for partner data with customizations
interface Partner {
  id: string;
  name: string;
  type: string;
  status: string;
  location: string;
  subscription: {
    plan: string;
    status: string;
  } | null;
  enabledModules: string[];
  customizations: {
    [key: string]: string;
  };
}

// Customization page
export default function ModuleCustomization() {
  const router = useRouter();
  const { id: partnerId } = router.query;
  const { data: session, status } = useSession();
  const [partner, setPartner] = useState<Partner | null>(null);
  const [customizationOptions, setCustomizationOptions] = useState<CustomizationOption[]>([]);
  const [selectedCustomizations, setSelectedCustomizations] = useState<{[key: string]: string}>({});
  const [loading, setLoading] = useState(true);
  const [savingChanges, setSavingChanges] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Check user session
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      if (!partnerId) {
        return;
      }
      
      setLoading(true);
      try {
        // In a real implementation, this would be an API call
        // Fetch partner
        const mockPartner: Partner = {
          id: partnerId as string,
          name: 'Apotek Sehat Selalu',
          type: 'Pharmacy',
          status: 'active',
          location: 'Jakarta Selatan',
          subscription: {
            plan: 'premium',
            status: 'active'
          },
          enabledModules: ['inventory', 'pos', 'finance', 'purchasing', 'analytics'],
          customizations: {
            "theme-color": "red-orange",
            "pos-layout": "compact",
            "dashboard-metrics": "comprehensive",
            "logo-position": "top-left",
            "navigation-style": "sidebar"
          }
        };

        // Fetch customization options
        const mockCustomizationOptions: CustomizationOption[] = [
          {
            id: 'theme-color',
            name: 'Skema Warna',
            description: 'Pilih skema warna untuk antarmuka aplikasi',
            availableIn: ['basic', 'pro', 'premium', 'enterprise'],
            options: [
              {
                id: 'red-orange',
                name: 'Merah-Oranye',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'blue-teal',
                name: 'Biru-Hijau',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'purple-pink',
                name: 'Ungu-Pink',
                price: 0,
                includedIn: ['pro', 'premium', 'enterprise']
              },
              {
                id: 'green-yellow',
                name: 'Hijau-Kuning',
                price: 0,
                includedIn: ['pro', 'premium', 'enterprise']
              },
              {
                id: 'custom-color',
                name: 'Warna Kustom',
                price: 50000,
                includedIn: ['premium', 'enterprise']
              }
            ]
          },
          {
            id: 'pos-layout',
            name: 'Layout Kasir',
            description: 'Pilih tata letak antarmuka Point of Sale',
            availableIn: ['basic', 'pro', 'premium', 'enterprise'],
            options: [
              {
                id: 'standard',
                name: 'Standar',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'compact',
                name: 'Kompak',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'split-screen',
                name: 'Layar Terbagi',
                price: 25000,
                includedIn: ['pro', 'premium', 'enterprise']
              },
              {
                id: 'advanced',
                name: 'Advanced dengan Fitur Tambahan',
                price: 50000,
                includedIn: ['premium', 'enterprise']
              }
            ]
          },
          {
            id: 'dashboard-metrics',
            name: 'Metrik Dashboard',
            description: 'Pilih tingkat detail metrik pada dashboard',
            availableIn: ['basic', 'pro', 'premium', 'enterprise'],
            options: [
              {
                id: 'basic',
                name: 'Dasar',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'intermediate',
                name: 'Menengah',
                price: 0,
                includedIn: ['pro', 'premium', 'enterprise']
              },
              {
                id: 'comprehensive',
                name: 'Komprehensif',
                price: 0,
                includedIn: ['premium', 'enterprise']
              },
              {
                id: 'predictive',
                name: 'Prediktif dengan AI',
                price: 100000,
                includedIn: ['enterprise']
              }
            ]
          },
          {
            id: 'logo-position',
            name: 'Posisi Logo',
            description: 'Pilih posisi logo pada aplikasi',
            availableIn: ['basic', 'pro', 'premium', 'enterprise'],
            options: [
              {
                id: 'top-left',
                name: 'Kiri Atas',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'top-center',
                name: 'Tengah Atas',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'top-right',
                name: 'Kanan Atas',
                price: 0,
                includedIn: ['pro', 'premium', 'enterprise']
              },
              {
                id: 'custom',
                name: 'Kustom',
                price: 30000,
                includedIn: ['premium', 'enterprise']
              }
            ]
          },
          {
            id: 'navigation-style',
            name: 'Gaya Navigasi',
            description: 'Pilih gaya navigasi aplikasi',
            availableIn: ['basic', 'pro', 'premium', 'enterprise'],
            options: [
              {
                id: 'sidebar',
                name: 'Sidebar',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'top-navbar',
                name: 'Navbar Atas',
                price: 0,
                includedIn: ['basic', 'pro', 'premium', 'enterprise']
              },
              {
                id: 'tabbed',
                name: 'Berbasis Tab',
                price: 0,
                includedIn: ['pro', 'premium', 'enterprise']
              },
              {
                id: 'combined',
                name: 'Kombinasi',
                price: 25000,
                includedIn: ['premium', 'enterprise']
              }
            ]
          }
        ];

        setPartner(mockPartner);
        setSelectedCustomizations(mockPartner.customizations);
        setCustomizationOptions(mockCustomizationOptions);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setErrorMessage('Gagal memuat data. Silakan coba lagi.');
        setLoading(false);
      }
    };

    fetchData();
  }, [partnerId]);

  // Handle customization selection
  const handleCustomizationChange = (optionId: string, valueId: string) => {
    setSelectedCustomizations(prev => ({
      ...prev,
      [optionId]: valueId
    }));
  };

  // Check if a customization option is included in the partner's plan
  const isOptionIncludedInPlan = (option: {
    id: string;
    name: string;
    price: number;
    includedIn: string[];
  }) => {
    if (!partner || !partner.subscription) return false;
    return option.includedIn.includes(partner.subscription.plan);
  };

  // Format currency
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Save changes
  const handleSaveChanges = async () => {
    if (!partner) return;
    
    setSavingChanges(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    try {
      // Call our API endpoint to save customizations
      const response = await fetch('/api/partner-admin/customize-modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partnerId: partner.id,
          customizations: selectedCustomizations
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Gagal menyimpan perubahan');
      }
      
      // Update the local state
      setPartner(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          customizations: selectedCustomizations
        };
      });
      
      setSuccessMessage('Perubahan berhasil disimpan');
      setSavingChanges(false);
      
      // Redirect after successful save (optional)
      // setTimeout(() => {
      //   router.push('/partner-admin/modules');
      // }, 2000);
    } catch (error) {
      console.error('Error saving changes:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menyimpan perubahan. Silakan coba lagi.');
      setSavingChanges(false);
    }
  };

  // Option badge
  const OptionBadge = ({ price, included }: { price: number, included: boolean }) => {
    if (price === 0) {
      return (
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-800">
          Gratis
        </span>
      );
    } else if (included) {
      return (
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-blue-100 text-blue-800">
          Termasuk dalam Paket
        </span>
      );
    } else {
      return (
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-800">
          {formatRupiah(price)}/bulan
        </span>
      );
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link
              href="/partner-admin/modules"
              className="mr-4 p-2 hover:bg-gray-100 rounded-full"
            >
              <FaArrowLeft className="text-gray-500" />
            </Link>
            <h1 className="text-2xl font-bold">Kustomisasi Modul</h1>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => router.push('/partner-admin/modules')}
              className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              onClick={handleSaveChanges}
              disabled={savingChanges || !partner}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-sm hover:from-red-700 hover:to-orange-600 flex items-center"
            >
              {savingChanges ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" /> Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </div>

        {!partnerId ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 text-yellow-800">
            Partner ID tidak ditemukan. Silakan pilih partner dari halaman manajemen modul.
          </div>
        ) : loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
          </div>
        ) : !partner ? (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-800">
            Partner tidak ditemukan. Silakan pilih partner yang lain.
          </div>
        ) : (
          <>
            {/* Success/Error Messages */}
            {errorMessage && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-800 flex items-center">
                <FaExclamationTriangle className="mr-2" /> {errorMessage}
              </div>
            )}
            {successMessage && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-md text-green-800 flex items-center">
                <FaCheckCircle className="mr-2" /> {successMessage}
              </div>
            )}

            {/* Partner Info */}
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">{partner.name}</h2>
                  <p className="text-sm text-gray-500">{partner.location}</p>
                </div>
                <div className="flex flex-col items-end">
                  <span className="px-3 py-1 bg-gradient-to-r from-red-600 to-orange-500 text-white text-sm rounded-full">
                    {partner.subscription?.plan.charAt(0).toUpperCase()}{partner.subscription?.plan.slice(1)}
                  </span>
                  <span className="text-sm text-gray-500 mt-1">
                    {partner.enabledModules.length} Modul Aktif
                  </span>
                </div>
              </div>
            </div>

            {/* Customization Options */}
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
              <h2 className="text-lg font-semibold flex items-center mb-6">
                <FaPalette className="text-red-500 mr-2" />
                Opsi Kustomisasi
              </h2>

              <div className="space-y-8">
                {customizationOptions.map((option) => (
                  <div key={option.id} className="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
                    <h3 className="font-medium mb-2">{option.name}</h3>
                    <p className="text-sm text-gray-500 mb-4">{option.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {option.options.map((value) => {
                        const isIncluded = isOptionIncludedInPlan(value);
                        const isSelected = selectedCustomizations[option.id] === value.id;
                        
                        return (
                          <div 
                            key={value.id}
                            className={`
                              border rounded-md p-4 relative
                              ${isSelected ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'}
                              ${!isIncluded && 'opacity-60'}
                            `}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-medium">{value.name}</div>
                                <div className="mt-2">
                                  <OptionBadge price={value.price} included={isIncluded} />
                                </div>
                              </div>
                              
                              <div 
                                onClick={() => isIncluded && handleCustomizationChange(option.id, value.id)}
                                className={`
                                  w-6 h-6 rounded-full flex items-center justify-center cursor-pointer
                                  ${isSelected ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'bg-gray-100'}
                                  ${!isIncluded && 'cursor-not-allowed'}
                                `}
                              >
                                {isSelected && <FaCheck size={12} />}
                              </div>
                            </div>
                            
                            {!isIncluded && (
                              <div className="absolute inset-0 bg-white bg-opacity-40 flex items-center justify-center">
                                <div className="bg-white px-3 py-1 rounded-md border border-gray-200 text-xs font-medium">
                                  Perlu Upgrade Paket
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
