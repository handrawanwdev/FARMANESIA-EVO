import React, { useState, useEffect } from 'react';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  FaUsers,
  FaStore,
  FaCreditCard,
  FaServer,
  FaBell,
  FaExclamationCircle,
  FaCheckCircle,
  FaClock,
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaChartArea,
  FaDesktop,
  FaMobile,
  FaTablet,
  FaPuzzlePiece,
  FaCog,
  FaPlus,
  FaCubes,
  FaList,
  FaListUl,
  FaEdit,
  FaCheck,
  FaExclamationTriangle,
  FaFileInvoiceDollar,
  FaClipboardList,
  FaKey,
  FaDatabase,
  FaLock,
  FaSync,
  FaSlidersH,
  FaUsersCog,
  FaShareAlt,
  FaNetworkWired,
  FaWrench,
  FaBan,
  FaUnlink,
  FaRegSave,
  FaTimes,
  FaCode,
  FaThList,
  FaBars,
  FaTachometerAlt,
  FaCloudUploadAlt,
  FaUserLock,
  FaRocket,
  FaSpinner
} from 'react-icons/fa';
import {
  MdInventory,
  MdLocalPharmacy,
  MdAttachMoney,
  MdShoppingCart,
  MdSettings,
  MdAnalytics,
  MdSecurity,
  MdStorage,
  MdPeople,
  MdIntegrationInstructions,
  MdAdminPanelSettings
} from 'react-icons/md';
import { getSubscriptionFeatures, getModuleDisplayName } from '../../../utils/subscriptionUtils';
import {
  defaultFeatureLimits,
  defaultApiEndpoints,
  defaultModuleIntegrations,
  defaultFeatureConfigs,
  defaultRolePermissions,
  formatLimitValue,
  isFeatureAvailable,
  getPackageLimit,
  FeatureLimit,
  ApiEndpoint,
  ModuleIntegration,
  FeatureConfig,
  RolePermission
} from '../../../utils/subscriptionConfigUtils';

// Define interfaces for our types
interface Module {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  active: boolean;
  defaultIn: string[];
}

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

interface SubscriptionPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  popular?: boolean;
  color: string;
  icon: React.ReactNode;
}

function PartnerAdminSettings() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(true);

  // State for module management
  const [availableModules, setAvailableModules] = useState<Module[]>([]);
  const [customizationOptions, setCustomizationOptions] = useState<CustomizationOption[]>([]);
  const [subscriptionPackages, setSubscriptionPackages] = useState<SubscriptionPackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState('pro');
  const [editingPackage, setEditingPackage] = useState(false);
  const [editPackageData, setEditPackageData] = useState<SubscriptionPackage | null>(null);

  // State for advanced configuration
  const [featureLimits, setFeatureLimits] = useState<FeatureLimit[]>(defaultFeatureLimits);
  const [apiEndpoints, setApiEndpoints] = useState<ApiEndpoint[]>(defaultApiEndpoints);
  const [moduleIntegrations, setModuleIntegrations] = useState<ModuleIntegration[]>(defaultModuleIntegrations);
  const [featureConfigs, setFeatureConfigs] = useState<FeatureConfig[]>(defaultFeatureConfigs);
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>(defaultRolePermissions);

  // Navigation state
  const [activeTab, setActiveTab] = useState('packages');
  const [editingFeatureConfig, setEditingFeatureConfig] = useState<string | null>(null);
  const [editingLimit, setEditingLimit] = useState<string | null>(null);
  const [editingApiEndpoint, setEditingApiEndpoint] = useState<string | null>(null);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);

  // Utility functions for formatting and display
  const formatLimitValue = (value: number | boolean | string, unit?: string): React.ReactNode => {
    if (value === true) return 'Ya';
    if (value === false) return 'Tidak';
    if (value === -1) return 'Unlimited';
    if (value === 0) return 'Tidak Tersedia';

    // Ensure value is treated as number for numeric operations
    const numValue = typeof value === 'number' ? value : 0;

    if (unit === 'bytes') {
      if (numValue >= 1073741824) return `${(numValue / 1073741824).toFixed(1)} GB`;
      if (numValue >= 1048576) return `${(numValue / 1048576).toFixed(1)} MB`;
      if (numValue >= 1024) return `${(numValue / 1024).toFixed(1)} KB`;
      return `${numValue} B`;
    }

    if (unit === 'currency' && typeof value === 'number') {
      return `Rp ${value.toLocaleString('id-ID')}`;
    }
    if (unit) return `${value} ${unit}`;
    return value;
  };

  // Fetch data
  useEffect(() => {
    // This would be an API call in production
    setIsLoading(true);
    setTimeout(() => {
      setAvailableModules([
        {
          id: 'inventory',
          name: 'Manajemen Inventaris',
          description: 'Manajemen stok obat dan produk dengan fitur peringatan stok minimum dan expired date',
          icon: <MdInventory />,
          active: true,
          defaultIn: ['basic', 'pro', 'premium', 'enterprise']
        },
        {
          id: 'pos',
          name: 'Kasir / Point of Sale',
          description: 'Transaksi penjualan dengan dukungan e-resep, antrian, dan pembayaran digital',
          icon: <MdShoppingCart />,
          active: true,
          defaultIn: ['basic', 'pro', 'premium', 'enterprise']
        },
        {
          id: 'finance',
          name: 'Keuangan',
          description: 'Manajemen keuangan lengkap dengan laporan laba rugi dan arus kas',
          icon: <MdAttachMoney />,
          active: true,
          defaultIn: ['pro', 'premium', 'enterprise']
        },
        {
          id: 'finance-basic',
          name: 'Keuangan Dasar',
          description: 'Fitur keuangan dasar dengan pencatatan pendapatan dan pengeluaran',
          icon: <MdAttachMoney />,
          active: true,
          defaultIn: ['basic']
        },
        {
          id: 'purchasing',
          name: 'Pembelian & Procurement',
          description: 'Manajemen pembelian, PO, dan procurement terintegrasi dengan inventaris',
          icon: <FaStore />,
          active: true,
          defaultIn: ['pro', 'premium', 'enterprise']
        },
        {
          id: 'analytics',
          name: 'Analytics & Reporting',
          description: 'Dashboard analitik bisnis, laporan penjualan, dan prediksi',
          icon: <MdAnalytics />,
          active: true,
          defaultIn: ['premium', 'enterprise']
        },
        {
          id: 'crm',
          name: 'Customer Relationship',
          description: 'Manajemen pelanggan, program loyalitas, dan riwayat pembelian',
          icon: <FaUsers />,
          active: true,
          defaultIn: ['premium', 'enterprise']
        },
        {
          id: 'multi-branches',
          name: 'Multi Cabang',
          description: 'Dukungan untuk mengelola beberapa cabang apotek secara terpusat',
          icon: <FaStore />,
          active: true,
          defaultIn: ['enterprise']
        },
        {
          id: 'telemedicine',
          name: 'Telemedicine',
          description: 'Konsultasi online, e-prescribing, dan integrasi dengan platform kesehatan',
          icon: <FaDesktop />,
          active: true,
          defaultIn: ['enterprise']
        },
        {
          id: 'api',
          name: 'API Integration',
          description: 'API dan webhook untuk integrasi dengan sistem eksternal',
          icon: <FaCog />,
          active: true,
          defaultIn: ['enterprise']
        },
        {
          id: 'mobile-app',
          name: 'Mobile App',
          description: 'Aplikasi mobile custom untuk pelanggan apotek (Android & iOS)',
          icon: <FaMobile />,
          active: false,
          defaultIn: []
        }
      ]);

      setCustomizationOptions([
        {
          id: 'branding',
          name: 'Branding & White Label',
          description: 'Kustomisasi logo, warna, dan domain untuk apotek Anda',
          availableIn: ['premium', 'enterprise'],
          options: [
            {
              id: 'logo-branding',
              name: 'Logo & Warna Custom',
              price: 1000000,
              includedIn: ['premium', 'enterprise']
            },
            {
              id: 'custom-domain',
              name: 'Domain Custom',
              price: 500000,
              includedIn: ['enterprise']
            },
            {
              id: 'white-label',
              name: 'White Label Lengkap',
              price: 3000000,
              includedIn: ['enterprise']
            },
            {
              id: 'app-branding',
              name: 'Branding Aplikasi Mobile',
              price: 2500000,
              includedIn: []
            }
          ]
        },
        {
          id: 'training',
          name: 'Pelatihan & Onboarding',
          description: 'Pelatihan dan dukungan untuk tim Anda',
          availableIn: ['basic', 'pro', 'premium', 'enterprise'],
          options: [
            {
              id: 'basic-training',
              name: 'Pelatihan Dasar (Online)',
              price: 0,
              includedIn: ['basic', 'pro', 'premium', 'enterprise']
            },
            {
              id: 'advanced-training',
              name: 'Pelatihan Lanjutan (Online)',
              price: 0,
              includedIn: ['pro', 'premium', 'enterprise']
            },
            {
              id: 'onsite-training',
              name: 'Pelatihan di Lokasi',
              price: 5000000,
              includedIn: ['enterprise']
            },
            {
              id: 'custom-manual',
              name: 'Manual Penggunaan Kustom',
              price: 3000000,
              includedIn: ['enterprise']
            }
          ]
        }
      ]);

      setSubscriptionPackages([
        {
          id: 'basic',
          name: 'Basic',
          price: 750000,
          description: 'Untuk apotek kecil yang baru mulai',
          features: [
            'Modul Inventaris dasar',
            'Point of Sale (POS)',
            'Keuangan dasar',
            'Maksimum 3 pengguna',
            'Maksimum 1.000 produk',
            'Dukungan email'
          ],
          icon: <FaStore />,
          color: 'from-gray-500 to-gray-700',
          popular: false
        },
        {
          id: 'pro',
          name: 'Pro',
          price: 1500000,
          description: 'Solusi lengkap untuk apotek menengah',
          features: [
            'Semua fitur Basic',
            'Modul Keuangan lengkap',
            'Modul Pembelian',
            'Maksimum 10 pengguna',
            'Maksimum 10.000 produk',
            'Dukungan prioritas',
            'Laporan bisnis dasar'
          ],
          icon: <FaStore />,
          color: 'from-red-600 to-orange-500',
          popular: true
        },
        {
          id: 'premium',
          name: 'Premium',
          price: 3500000,
          description: 'Untuk apotek berkembang dengan kebutuhan kompleks',
          features: [
            'Semua fitur Pro',
            'Analytics & Reporting',
            'Customer Relationship Management',
            'Maksimum 25 pengguna',
            'Maksimum 100.000 produk',
            'Dukungan prioritas 24/7',
            'Customisasi dasar',
            'Integrasi dengan sistem eksternal'
          ],
          icon: <FaStore />,
          color: 'from-blue-600 to-indigo-500',
          popular: false
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          price: 10000000,
          description: 'Solusi customisasi penuh untuk jaringan apotek',
          features: [
            'Semua fitur Premium',
            'Multi cabang tak terbatas',
            'Pengguna tak terbatas',
            'Produk tak terbatas',
            'Account manager dedicated',
            'SLA prioritas',
            'Deployment private cloud',
            'Telemedicine',
            'Customisasi penuh',
            'Integrasi API lengkap'
          ],
          icon: <FaStore />,
          color: 'from-indigo-600 to-purple-500',
          popular: false
        }
      ]);

      setIsLoading(false);
    }, 1000);
  }, []);

  // Format currency
  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Module Card Component

  const ModuleCard = ({ isAvailable, module }: any) => {
    return (
      <div className={`p-4 border rounded-lg ${isAvailable ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
        <div className="flex justify-between items-start">
          <h3 className="font-medium text-gray-900">{module.name}</h3>
          <span className={`px-2 py-1 text-xs rounded-full ${isAvailable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
            {isAvailable ? 'Tersedia' : 'Tidak Tersedia'}
          </span>
        </div>
        <p className="mt-1 text-sm text-gray-600">{module.description}</p>
      </div>
    );
  };

  const CustomizationCard: React.FC<{ option: CustomizationOption, selectedPackage: any }> = ({ option, selectedPackage }) => {
    const isAvailable = option.availableIn.includes(selectedPackage as 'basic' | 'pro' | 'premium' | 'enterprise');

    return (
      <div className={`p-4 border rounded-lg ${isAvailable ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
        <div className="flex justify-between items-start">
          <h3 className="font-medium text-gray-900">{option.name}</h3>
          <span className={`px-2 py-1 text-xs rounded-full ${isAvailable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
            {isAvailable ? 'Tersedia' : 'Tidak Tersedia'}
          </span>
        </div>
        <p className="mt-1 text-sm text-gray-600">{option.description}</p>
      </div>
    );
  };

  const PackageCard: React.FC<{ pkg: SubscriptionPackage }> = ({ pkg }) => {
    const isSelected = selectedPackage === pkg.id;

    return (
      <div className={`bg-white rounded-lg overflow-hidden border ${isSelected ? 'border-red-300 ring-2 ring-red-300' : 'border-gray-200'}`}>
        <div className={`p-4 bg-gradient-to-r ${pkg.color} text-white`}>
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold">{pkg.name}</h3>
            {pkg.popular && (
              <span className="bg-white text-red-600 text-xs px-2 py-1 rounded-full font-medium">
                Popular
              </span>
            )}
          </div>
          <p className="text-white text-opacity-90 text-sm mt-1">{pkg.description}</p>
          <p className="text-2xl font-bold mt-2">{formatRupiah(pkg.price)}<span className="text-sm font-normal">/bulan</span></p>
        </div>

        <div className="p-4">
          <ul className="space-y-2">
            {pkg.features.map((feature, index) => (
              <li key={index} className="flex items-start">
                <FaCheck className="text-green-500 mt-1 mr-2 flex-shrink-0" />
                <span className="text-sm">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center gap-2">
          <button
            onClick={() => setSelectedPackage(pkg.id)}
            className={`flex-1 py-2 rounded-md text-sm font-medium ${isSelected
              ? 'bg-gray-100 text-gray-700'
              : 'bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600'
              }`}
          >
            {isSelected ? 'Terpilih' : 'Pilih Paket'}
          </button>
          {!editingPackage && (
            <button
              onClick={() => handleEditPackage(pkg)}
              className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              <FaEdit className="text-gray-500" />
            </button>
          )}
        </div>
      </div>
    );
  };

  const handleEditPackage = (pkg: SubscriptionPackage) => {
    setEditPackageData(pkg);
    setEditingPackage(true);
  };

  const handleSavePackage = () => {
    if (!editPackageData) return;

    // In a real implementation, this would update the package in the database
    setSubscriptionPackages(
      subscriptionPackages.map(pkg =>
        pkg.id === editPackageData.id ? editPackageData : pkg
      )
    );

    setEditingPackage(false);
    setEditPackageData(null);
  };

  const handleCancelEdit = () => {
    setEditingPackage(false);
    setEditPackageData(null);
  };

  const TabNavigation = ({ activeTab, setActiveTab }: any) => (
    <div className="mb-6 overflow-x-auto">
      <div className="flex space-x-1 bg-white rounded-lg shadow-sm border border-red-100 p-1">
        <button
          onClick={() => setActiveTab('packages')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'packages'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
            }`}
        >
          <FaCubes className="inline-block mr-2" /> Paket Subscription
        </button>
        <button
          onClick={() => setActiveTab('modules')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'modules'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
            }`}
        >
          <FaPuzzlePiece className="inline-block mr-2" /> Modul & Services
        </button>
        <button
          onClick={() => setActiveTab('customization')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'customization'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
            }`}
        >
          <FaCog className="inline-block mr-2" /> Opsi Kustomisasi
        </button>
        <button
          onClick={() => setActiveTab('limits')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'limits'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
            }`}
        >
          <FaSlidersH className="inline-block mr-2" /> Batasan Akses & Penggunaan
        </button>
        <button
          onClick={() => setActiveTab('integrations')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'integrations'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
            }`}
        >
          <FaShareAlt className="inline-block mr-2" /> Integrasi System
        </button>
        <button
          onClick={() => setActiveTab('api')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'api'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
            }`}
        >
          <FaCode className="inline-block mr-2" /> API Endpoints
        </button>
        <button
          onClick={() => setActiveTab('permissions')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'permissions'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
            }`}
        >
          <FaUserLock className="inline-block mr-2" /> Otorisasi User
        </button>
      </div>
    </div>
  );

  const FeatureLimitsTable = ({ showAdvancedOptions, setShowAdvancedOptions, featureLimits, setEditingLimit }: any) => (
    <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center">
          <FaSlidersH className="text-red-500 mr-2" />
          Batasan Fitur & Kapasitas
        </h2>
        <button
          onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
          className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded-md hover:bg-red-100"
        >
          {showAdvancedOptions ? 'Sembunyikan Detail' : 'Tampilkan Detail'}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-red-50">
              <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Fitur/Kapasitas</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-red-700 uppercase tracking-wider">Basic</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-red-700 uppercase tracking-wider">Pro</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-red-700 uppercase tracking-wider">Premium</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-red-700 uppercase tracking-wider">Enterprise</th>
              {showAdvancedOptions && (
                <th className="px-4 py-3 text-center text-xs font-medium text-red-700 uppercase tracking-wider">Tindakan</th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {featureLimits.map((limit: any) => (
              <tr key={limit.id} className="hover:bg-red-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{limit.name}</div>
                  <div className="text-xs text-gray-500">{limit.description}</div>
                </td>
                <td className="px-4 py-3 text-center text-sm">
                  {formatLimitValue(limit.basic, limit.unit)}
                </td>
                <td className="px-4 py-3 text-center text-sm">
                  {formatLimitValue(limit.pro, limit.unit)}
                </td>
                <td className="px-4 py-3 text-center text-sm">
                  {formatLimitValue(limit.premium, limit.unit)}
                </td>
                <td className="px-4 py-3 text-center text-sm">
                  {formatLimitValue(limit.enterprise, limit.unit)}
                </td>
                {showAdvancedOptions && (
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => setEditingLimit(limit.id)}
                      className="text-red-600 hover:text-red-800 mr-2"
                    >
                      <FaEdit />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const ApiEndpointsTable = ({ apiEndpoints }: any) => (
    <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center">
          <FaCode className="text-red-500 mr-2" />
          API Endpoints & Rate Limits
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-red-50">
              <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">API Endpoint</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Path</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">HTTP Methods</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-red-700 uppercase tracking-wider">Paket</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-red-700 uppercase tracking-wider">Rate Limit</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {apiEndpoints.map((endpoint: any) => (
              <tr key={endpoint.id} className="hover:bg-red-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{endpoint.name}</div>
                  <div className="text-xs text-gray-500">{endpoint.description}</div>
                </td>
                <td className="px-4 py-3 text-sm font-mono">{endpoint.path}</td>
                <td className="px-4 py-3">
                  <div className="flex space-x-1">
                    {endpoint.methods.map((method: any) => (
                      <span key={method} className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                        ${method === 'GET' ? 'bg-blue-100 text-blue-800' :
                          method === 'POST' ? 'bg-green-100 text-green-800' :
                            method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
                              method === 'DELETE' ? 'bg-red-100 text-red-800' :
                                'bg-purple-100 text-purple-800'
                        }
                      `}>
                        {method}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex flex-wrap justify-center gap-1">
                    {endpoint.availableIn.map((plan: any) => (
                      <span key={plan} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                        {plan.charAt(0).toUpperCase() + plan.slice(1)}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="space-y-1">
                    {Object.entries(endpoint.rateLimit as Record<string, number>)
                      .filter(([plan, limit]) => limit > 0)
                      .map(([plan, limit]) => (
                        <div key={plan} className="text-xs">
                          <span className="font-medium">{plan.charAt(0).toUpperCase() + plan.slice(1)}</span>: {limit} req/day
                        </div>
                      ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const ModuleIntegrationsTable = ({ moduleIntegrations }: any) => (
    <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center">
          <FaShareAlt className="text-red-500 mr-2" />
          Integrasi Antar Modul
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {moduleIntegrations.map((integration: any) => (
          <div key={integration.id} className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
            <div className="px-4 py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white">
              <h3 className="font-bold flex items-center">
                <FaNetworkWired className="mr-2" /> {integration.name}
              </h3>
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-600 mb-3">{integration.description}</p>

              {integration.dependentModules && integration.dependentModules.length > 0 && (
                <div className="mb-3">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Modul Terkait:</h4>
                  <div className="flex flex-wrap gap-1">
                    {integration.dependentModules.map((module: any) => (
                      <span key={module} className="px-2 py-1 rounded-full text-xs bg-red-50 text-red-700">
                        {module.charAt(0).toUpperCase() + module.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-3">
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Tersedia di Paket:</h4>
                <div className="flex flex-wrap gap-1">
                  {integration.availableIn.map((plan: any) => (
                    <span key={plan} className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-700">
                      {plan.charAt(0).toUpperCase() + plan.slice(1)}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Izin yang Diperlukan:</h4>
                <div className="flex flex-wrap gap-1">
                  {integration.permissions.map((permission: any) => (
                    <span key={permission} className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const RolePermissionsTable = ({ rolePermissions }: any) => (
    <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center">
          <FaUserLock className="text-red-500 mr-2" />
          Otorisasi User & Izin Akses
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-red-50">
              <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Izin</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Kategori</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">Deskripsi</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-red-700 uppercase tracking-wider">Paket</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rolePermissions.map((permission: any) => (
              <tr key={permission.id} className="hover:bg-red-50">
                <td className="px-4 py-3 font-mono text-sm">{permission.id}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {permission.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm">{permission.description}</td>
                <td className="px-4 py-3 text-center">
                  <div className="flex flex-wrap justify-center gap-1">
                    {permission.availableIn.map((plan: any) => (
                      <span key={plan} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                        {plan.charAt(0).toUpperCase() + plan.slice(1)}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const FeatureConfigurationList = ({ featureConfigs, editingFeatureConfig, setEditingFeatureConfig }: any) => (
    <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center">
          <FaWrench className="text-red-500 mr-2" />
          Konfigurasi Detail Fitur
        </h2>
      </div>
      <div className="space-y-4">
        {featureConfigs.map((config: any) => (
          <div key={config.id} className="border border-red-100 rounded-lg overflow-hidden">
            <div className="bg-red-50 px-4 py-3 flex justify-between items-center">
              <div>
                <h3 className="font-medium text-gray-900">{config.name}</h3>
                <p className="text-sm text-gray-500">{config.description}</p>
              </div>
              <div className="flex items-center">
                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full mr-2">
                  {config.category}
                </span>
                <button
                  onClick={() => setEditingFeatureConfig(config.id === editingFeatureConfig ? null : config.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  {editingFeatureConfig === config.id ? <FaTimes /> : <FaEdit />}
                </button>
              </div>
            </div>

            {editingFeatureConfig === config.id && (
              <div className="p-4 bg-gray-50 border-t border-red-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {config.configOptions.map((option: any) => (
                    <div key={option.id} className="bg-white p-3 rounded-md shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {option.name}
                          </label>
                          <p className="text-xs text-gray-500 mb-2">{option.description}</p>
                        </div>
                        <div className="flex flex-wrap">
                          {option.availableIn.map((plan: any) => (
                            <span key={plan} className="ml-1 text-xs bg-red-50 text-red-700 px-1.5 py-0.5 rounded">
                              {plan.charAt(0).toUpperCase() + plan.slice(1)}
                            </span>
                          ))}
                        </div>
                      </div>

                      {option.type === 'boolean' && (
                        <div className="mt-1">
                          <label className="inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              defaultChecked={option.defaultValue}
                              className="form-checkbox h-4 w-4 text-red-600 transition duration-150 ease-in-out"
                            />
                            <span className="ml-2 text-sm text-gray-700">
                              {option.defaultValue ? 'Diaktifkan' : 'Nonaktif'}
                            </span>
                          </label>
                        </div>
                      )}

                      {option.type === 'select' && option.options && (
                        <div className="mt-1">
                          <select
                            defaultValue={option.defaultValue}
                            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
                          >
                            {option.options.map((opt: any) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {option.type === 'number' && (
                        <div className="mt-1">
                          <input
                            type="number"
                            defaultValue={option.defaultValue}
                            className="block w-full shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm border-gray-300 rounded-md"
                          />
                        </div>
                      )}

                      {option.type === 'text' && (
                        <div className="mt-1">
                          <input
                            type="text"
                            defaultValue={option.defaultValue}
                            className="block w-full shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm border-gray-300 rounded-md"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-sm hover:from-red-700 hover:to-orange-600"
                  >
                    <FaRegSave className="mr-2" /> Simpan Perubahan
                  </button>
                </div>
              </div>
            )}

            <div className="px-4 py-3 bg-white border-t border-red-100">
              <div className="flex space-x-2">
                <span className="text-xs text-gray-500">Tersedia di paket:</span>
                {config.availableIn.map((plan: any) => (
                  <span key={plan} className="text-xs font-medium text-gray-700">
                    {plan.charAt(0).toUpperCase() + plan.slice(1)}
                    {config.availableIn.indexOf(plan) < config.availableIn.length - 1 && ','}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Produk & Subscription</h1>
          <div className="flex space-x-2">
            <Link
              href="/partner-admin/dashboard"
              className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 flex items-center"
            >
              Kembali ke Dashboard
            </Link>
            <button
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-sm hover:from-red-700 hover:to-orange-600 flex items-center"
            >
              <FaRegSave className="mr-2" /> Simpan Semua Perubahan
            </button>
          </div>
        </div>

        <TabNavigation />

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-red-500 text-3xl" />
          </div>
        ) : (
          <>
            {/* Packages Tab */}
            {activeTab === 'packages' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                {subscriptionPackages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            )}

            {/* Modules Tab */}
            {activeTab === 'modules' && (
              <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                  <FaPuzzlePiece className="text-red-500 mr-2" />
                  Modul & Services Tersedia
                </h2>
                <div className="space-y-3">
                  {availableModules.map((module) => (
                    <ModuleCard key={module.id} module={module} isAvailable={module.active} />
                  ))}
                </div>
              </div>
            )}

            {/* Customization Tab */}
            {activeTab === 'customization' && (
              <div>
                <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 mb-6">
                  <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
                    <FaCog className="text-red-500 mr-2" />
                    Opsi Kustomisasi
                    <span className="ml-2 bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full">
                      Berdasarkan Paket: {selectedPackage.charAt(0).toUpperCase() + selectedPackage.slice(1)}
                    </span>
                  </h2>
                  <div className="space-y-3">
                    {customizationOptions.map((option) => (
                      <CustomizationCard key={option.id} option={option} selectedPackage={selectedPackage} />
                    ))}
                  </div>
                </div>
                <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-700 flex items-center">
                    <FaExclamationTriangle className="mr-2 text-yellow-600" />
                    Opsi kustomisasi tambahan tersedia untuk paket Premium dan Enterprise. Upgrade paket untuk mengakses fitur kustomisasi lebih lanjut.
                  </p>
                </div>
              </div>
            )}
          </>
        )};
      </div>
    </AdminLayout>
  );
}

export default PartnerAdminSettings;
