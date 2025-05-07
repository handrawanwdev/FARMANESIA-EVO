import React, { useState, useEffect } from 'react';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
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
  FaCalendarCheck, 
  FaWarehouse, 
  FaShoppingCart
} from 'react-icons/fa';
import { 
  MdInventory, 
  MdLocalPharmacy, 
  MdAttachMoney, 
  MdShoppingCart, 
  MdSettings, 
  MdAnalytics,
  MdDashboard,
  MdPerson,
  MdReceipt,
  MdSchedule
} from 'react-icons/md';
import { getSubscriptionFeatures, getModuleDisplayName } from '../../../utils/subscriptionUtils';

// Import komponen recharts yang dibutuhkan untuk dashboard Super Admin
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

// Define interfaces for our types
interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: number;
  changeType?: 'positive' | 'negative' | 'neutral';
  footer?: string;
}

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

interface AlertItem {
  type: 'error' | 'warning' | 'success';
  message: string;
  time: string;
}

interface UserActivity {
  id: number;
  name: string;
  pharmacy: string;
  loginTime: string;
  activity: string;
}

interface UsageProgressProps {
  title: string;
  used: number;
  limit: number;
  unit?: string;
}

// Dynamic import for client-only components
const ClientOnlyChart = dynamic(
  () => import('../../../components/charts/ClientOnlyChart'),
  { ssr: false }
);

// Stats card component
const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, change, changeType = 'neutral', footer }) => {
  let changeColor = 'text-gray-500';
  let changeIcon = null;
  
  if (changeType === 'positive') {
    changeColor = 'text-green-500';
    changeIcon = <FaChartLine className="h-3 w-3 mr-1" />;
  } else if (changeType === 'negative') {
    changeColor = 'text-red-500';
    changeIcon = <FaChartLine className="h-3 w-3 mr-1 transform rotate-180" />;
  }
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-red-100 p-5">
      <div className="flex justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {change !== undefined && (
            <p className={`text-xs ${changeColor} flex items-center mt-1`}>
              {changeIcon}
              {change > 0 ? '+' : ''}{change}%
            </p>
          )}
        </div>
        <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white p-3 rounded-full">
          {icon}
        </div>
      </div>
      {footer && (
        <p className="text-xs text-gray-500 mt-3 pt-3 border-t">{footer}</p>
      )}
    </div>
  );
};

// Alert component
const Alert: React.FC<AlertItem> = ({ type, message, time }) => {
  let bgColor = 'bg-yellow-50';
  let textColor = 'text-yellow-800';
  let borderColor = 'border-yellow-200';
  let icon = <FaExclamationCircle className="h-4 w-4 text-yellow-500" />;
  
  if (type === 'success') {
    bgColor = 'bg-green-50';
    textColor = 'text-green-800';
    borderColor = 'border-green-200';
    icon = <FaCheckCircle className="h-4 w-4 text-green-500" />;
  } else if (type === 'error') {
    bgColor = 'bg-red-50';
    textColor = 'text-red-800';
    borderColor = 'border-red-200';
    icon = <FaExclamationCircle className="h-4 w-4 text-red-500" />;
  }
  
  return (
    <div className={`${bgColor} ${borderColor} ${textColor} border rounded-md p-3 mb-2`}>
      <div className="flex">
        <div className="flex-shrink-0 mr-2">{icon}</div>
        <div>
          <p className="text-sm font-medium">{message}</p>
          <p className="text-xs mt-1 flex items-center">
            <FaClock className="h-3 w-3 mr-1" /> {time}
          </p>
        </div>
      </div>
    </div>
  );
};

// Usage Progress component
const UsageProgress: React.FC<UsageProgressProps> = ({ title, used, limit, unit = "" }) => {
  const percentage = Math.min(100, Math.round((used / limit) * 100));
  let barColor = "bg-green-500";
  
  if (percentage > 70) barColor = "bg-yellow-500";
  if (percentage > 90) barColor = "bg-red-500";
  
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-sm font-medium">{title}</h3>
        <span className="text-xs text-gray-500">
          {used}{unit && unit !== "" ? ` ${unit}` : ""} / {limit}{unit && unit !== "" ? ` ${unit}` : ""}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className={`${barColor} h-2 rounded-full`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

// Donut chart data
const subscriptionDistributionData = [
  { name: 'Basic', value: 45, color: '#FF5A5F' },
  { name: 'Standard', value: 30, color: '#FFA726' },
  { name: 'Premium', value: 15, color: '#5C6BC0' },
  { name: 'Enterprise', value: 10, color: '#26A69A' }
];

function PartnerAdminDashboard() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    partnerPharmacies: { total: 0, change: 0 },
    activeSubscriptions: { total: 0, change: 0 },
    activeUsers: { total: 0, change: 0 },
    resourceUsage: { total: 0, limit: 0 }
  });
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [recentUsers, setRecentUsers] = useState<UserActivity[]>([]);
  
  // State for module management
  const [availableModules, setAvailableModules] = useState<Module[]>([]);
  const [customizationOptions, setCustomizationOptions] = useState<CustomizationOption[]>([]);
  const [subscriptionPackages, setSubscriptionPackages] = useState<SubscriptionPackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState('standard');
  const [editingPackage, setEditingPackage] = useState(false);
  const [editPackageData, setEditPackageData] = useState<SubscriptionPackage | null>(null);
  
  // State untuk data dari SuperAdminDashboard
  const [financialData, setFinancialData] = useState<any>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  
  // Function to update real-time user count (simulated)
  const updateRealTimeUsers = () => {
    // In a real implementation, this would be connected to a WebSocket
    const newUsers = [...recentUsers];
    
    // Simulate users logging in/out randomly
    const shouldAdd = Math.random() > 0.5;
    if (shouldAdd && newUsers.length < 25) {
      newUsers.push({
        id: Date.now(),
        name: `User ${Math.floor(Math.random() * 100)}`,
        pharmacy: ['Apotek Sehat', 'Kimia Farma', 'Farmasi Utama', 'Apotek Medika'][Math.floor(Math.random() * 4)],
        loginTime: new Date().toLocaleTimeString(),
        activity: ['View Dashboard', 'Manage Inventory', 'Process Sales', 'View Reports'][Math.floor(Math.random() * 4)]
      });
    } else if (newUsers.length > 0) {
      newUsers.pop(); // Remove a random user
    }
    
    setRecentUsers(newUsers);
  };
  
  // Fetch data
  useEffect(() => {
    // This would be an API call in production
    const fetchData = async () => {
      setIsLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock data
      setStats({
        partnerPharmacies: { total: 85, change: 12 },
        activeSubscriptions: { total: 72, change: 8 },
        activeUsers: { total: 243, change: 15 },
        resourceUsage: { total: 68, limit: 100 }
      });
      
      setAlerts([
        {
          type: 'error',
          message: 'Partner Apotek Sehat Sejahtera memiliki pembayaran yang tertunda',
          time: '2 jam yang lalu'
        },
        {
          type: 'warning',
          message: 'Penggunaan storage akan mendekati batas pada cluster PROD-01',
          time: '5 jam yang lalu'
        }
      ]);
      
      // Initial user activity
      setRecentUsers([
        { id: 1, name: 'User 1', pharmacy: 'Apotek Sehat', loginTime: '10:23:45', activity: 'View Dashboard' },
        { id: 2, name: 'User 2', pharmacy: 'Kimia Farma', loginTime: '10:24:12', activity: 'Process Sales' },
        { id: 3, name: 'User 3', pharmacy: 'Farmasi Utama', loginTime: '10:25:30', activity: 'Manage Inventory' }
      ]);
      
      // New data for modules, customization, and packages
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
          icon: <MdPerson />,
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
        },
        { 
          id: 'ai-assistant', 
          name: 'AI Assistant', 
          description: 'Asisten berbasis AI untuk rekomendasi obat dan analisis data',
          icon: <MdSettings />,
          active: false,
          defaultIn: []
        }
      ]);
      
      setCustomizationOptions([
        {
          id: 'branding',
          name: 'Customisasi Branding',
          description: 'Kustomisasi tampilan aplikasi sesuai branding apotek Anda',
          availableIn: ['pro', 'premium', 'enterprise'],
          options: [
            {
              id: 'brand-logo',
              name: 'Logo & Tema Warna',
              price: 0,
              includedIn: ['pro', 'premium', 'enterprise']
            },
            {
              id: 'receipt-custom',
              name: 'Kustomisasi Struk & Invoice',
              price: 0,
              includedIn: ['premium', 'enterprise']
            },
            {
              id: 'landing-page',
              name: 'Landing Page Kustom',
              price: 5000000,
              includedIn: ['enterprise']
            }
          ]
        },
        {
          id: 'hardware',
          name: 'Integrasi Hardware',
          description: 'Dukungan untuk perangkat keras khusus apotek',
          availableIn: ['pro', 'premium', 'enterprise'],
          options: [
            {
              id: 'barcode-scanner',
              name: 'Barcode Scanner',
              price: 0,
              includedIn: ['pro', 'premium', 'enterprise']
            },
            {
              id: 'thermal-printer',
              name: 'Thermal Printer',
              price: 0,
              includedIn: ['pro', 'premium', 'enterprise']
            },
            {
              id: 'cash-drawer',
              name: 'Cash Drawer',
              price: 1000000,
              includedIn: ['enterprise']
            },
            {
              id: 'customer-display',
              name: 'Customer Display',
              price: 3000000,
              includedIn: ['enterprise']
            }
          ]
        },
        {
          id: 'integrations',
          name: 'Integrasi Sistem',
          description: 'Integrasi dengan sistem dan platform lain',
          availableIn: ['premium', 'enterprise'],
          options: [
            {
              id: 'accounting',
              name: 'Software Akuntansi',
              price: 0,
              includedIn: ['premium', 'enterprise']
            },
            {
              id: 'bpjs',
              name: 'Integrasi BPJS',
              price: 5000000,
              includedIn: ['enterprise']
            },
            {
              id: 'e-pharmacy',
              name: 'Platform E-Pharmacy',
              price: 7500000,
              includedIn: ['enterprise']
            },
            {
              id: 'custom-integration',
              name: 'Integrasi Kustom',
              price: 15000000,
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
    };
    
    fetchData();
  }, []);
  
  // Set up real-time user simulation
  useEffect(() => {
    if (!isLoading) {
      const interval = setInterval(updateRealTimeUsers, 3000);
      return () => clearInterval(interval);
    }
  }, [isLoading]);
  
  // Mengambil data statistik tenant dan cabang untuk Admin
  useEffect(() => {
    // Hanya memuat data jika pengguna adalah Super Admin (ADMIN)
    if (session?.user?.role === 'ADMIN') {
      const fetchFinancialData = async () => {
        try {
          const response = await fetch('/api/finance/analytics/dashboard');
          if (response.ok) {
            const data = await response.json();
            setFinancialData(data);
          }
        } catch (error) {
          console.error('Error fetching financial data:', error);
        }
      };

      const fetchTenantsAndBranches = async () => {
        try {
          // Fetch tenants data
          const tenantsResponse = await fetch('/api/partner-admin/tenants');
          if (tenantsResponse.ok) {
            const tenantsData = await tenantsResponse.json();
            setTenants(tenantsData.tenants || []);
          }
          
          // Fetch branches data
          const branchesResponse = await fetch('/api/partner-admin/branches');
          if (branchesResponse.ok) {
            const branchesData = await branchesResponse.json();
            setBranches(branchesData.branches || []);
          }
        } catch (error) {
          console.error('Error fetching tenants/branches data:', error);
        }
      };

      fetchFinancialData();
      fetchTenantsAndBranches();
    }
  }, [session]);
  
  // Format currency
  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };
  
  // Format data size
  const formatSize = (size: number): string => {
    return `${size} GB`;
  };
  
  // Module Card Component
  const ModuleCard = ({ module }: { module: Module }) => {
    const isIncludedInSelected = module.defaultIn.includes(selectedPackage);
    
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-4 ${isIncludedInSelected ? 'border-red-200' : 'border-gray-200'}`}>
        <div className="flex items-start">
          <div className={`rounded-full p-3 mr-3 ${isIncludedInSelected ? 'bg-red-100 text-red-500' : 'bg-gray-100 text-gray-500'}`}>
            {module.icon}
          </div>
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-medium">{module.name}</h3>
              {isIncludedInSelected && (
                <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full">
                  Included
                </span>
              )}
              {!module.active && (
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                  Coming Soon
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1">{module.description}</p>
            <div className="flex mt-3 flex-wrap gap-1">
              {module.defaultIn.map(plan => (
                <span 
                  key={plan} 
                  className={`text-xs px-2 py-0.5 rounded-full ${plan === selectedPackage ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-gray-100 text-gray-600'}`}
                >
                  {plan.charAt(0).toUpperCase() + plan.slice(1)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  // Customization Card Component
  const CustomizationCard = ({ customization }: { customization: CustomizationOption }) => {
    const isAvailable = customization.availableIn.includes(selectedPackage);
    
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-4 ${isAvailable ? 'border-red-200' : 'border-gray-200'}`}>
        <h3 className="font-medium">{customization.name}</h3>
        <p className="text-sm text-gray-500 mt-1">{customization.description}</p>
        <div className="mt-3 space-y-2">
          {customization.options.map(option => (
            <div key={option.id} className="flex items-center justify-between bg-gray-50 p-2 rounded text-sm">
              <span>{option.name}</span>
              <div className="flex items-center">
                {option.price > 0 && (
                  <span className="text-gray-500 mr-2">
                    {formatRupiah(option.price)}
                  </span>
                )}
                {option.includedIn.includes(selectedPackage) ? (
                  <span className="bg-green-100 text-green-600 text-xs px-2 py-0.5 rounded-full">
                    Included
                  </span>
                ) : isAvailable ? (
                  <span className="bg-yellow-100 text-yellow-600 text-xs px-2 py-0.5 rounded-full">
                    Add-on
                  </span>
                ) : (
                  <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
                    Unavailable
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  // Subscription Package Card
  const PackageCard = ({ pkg }: { pkg: SubscriptionPackage }) => {
    const isSelected = selectedPackage === pkg.id;
    
    return (
      <div 
        className={`bg-white rounded-lg shadow-sm border p-5 relative ${isSelected ? 'border-red-300 ring-2 ring-red-200' : 'border-gray-200'}`}
      >
        {pkg.popular && (
          <div className="absolute top-0 right-0 bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs font-bold py-1 px-3 rounded-bl-lg rounded-tr-lg">
            Populer
          </div>
        )}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold">{pkg.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{pkg.description}</p>
          </div>
          <div className={`rounded-full p-3 bg-gradient-to-r ${pkg.color} text-white`}>
            {pkg.icon}
          </div>
        </div>
        <div className="mt-4">
          <span className="text-2xl font-bold">{formatRupiah(pkg.price)}</span>
          <span className="text-gray-500 text-sm ml-1">per bulan</span>
        </div>
        <div className="mt-4 space-y-2">
          {pkg.features.map((feature, index) => (
            <div key={index} className="flex items-start">
              <FaCheck className="text-green-500 mt-1 mr-2 flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 flex space-x-2">
          <button 
            onClick={() => setSelectedPackage(pkg.id)}
            className={`flex-1 py-2 rounded-md text-sm font-medium ${
              isSelected 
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
  
  // Handle edit package
  const handleEditPackage = (pkg: SubscriptionPackage) => {
    setEditPackageData(pkg);
    setEditingPackage(true);
  };
  
  // Handle save package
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
  
  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingPackage(false);
    setEditPackageData(null);
  };
  
  // Render bagian Admin-specific content
  const renderAdminDashboardContent = () => {
    if (session?.user?.role !== 'ADMIN') return null;
    
    return (
      <div className="mt-10 mb-12">
        <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Dashboard Super Admin</h2>
          
          {/* Financial Overview & Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            <div className="lg:col-span-2">
              <div className="p-5 shadow-md rounded-lg border border-orange-100 h-full">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Ikhtisar Keuangan</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-red-500 to-orange-500 text-white rounded-lg p-4">
                    <div className="text-sm opacity-80">Total Pendapatan</div>
                    <div className="text-2xl font-bold">
                      {formatRupiah(financialData?.totalRevenue || 0)}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-lg p-4">
                    <div className="text-sm opacity-80">Total Pengeluaran</div>
                    <div className="text-2xl font-bold">
                      {formatRupiah(financialData?.totalExpenses || 0)}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-lg p-4">
                    <div className="text-sm opacity-80">Untung Bersih</div>
                    <div className="text-2xl font-bold">
                      {formatRupiah(financialData?.netProfit || 0)}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-orange-600 to-red-500 text-white rounded-lg p-4">
                    <div className="text-sm opacity-80">Total Aset</div>
                    <div className="text-2xl font-bold">
                      {formatRupiah(financialData?.totalAssets || 0)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <div className="p-5 shadow-md rounded-lg border border-orange-100 h-full">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribusi Pendapatan</h3>
                {financialData ? (
                  <div className="h-48">
                    {typeof window !== 'undefined' && (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Obat Resep', value: financialData.revenueByCategory?.prescription || 0 },
                              { name: 'OTC', value: financialData.revenueByCategory?.otc || 0 },
                              { name: 'Konsultasi', value: financialData.revenueByCategory?.consultation || 0 },
                              { name: 'Lainnya', value: financialData.revenueByCategory?.other || 0 }
                            ]}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {[
                              { name: 'Obat Resep', color: '#FF5A5F' },
                              { name: 'OTC', color: '#FFA726' },
                              { name: 'Konsultasi', color: '#FF8A65' },
                              { name: 'Lainnya', color: '#FF7043' }
                            ].map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: number) => formatRupiah(value)} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                ) : (
                  <div className="flex justify-center items-center h-48">
                    <div className="text-gray-400">Loading data...</div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Tenants & Branches Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
            <div className="p-5 shadow-md rounded-lg border border-orange-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Daftar Tenant</h3>
                <Link href="/partner-admin/tenants" className="text-red-600 hover:text-red-800 text-sm">
                  Lihat Semua
                </Link>
              </div>
              {tenants.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="bg-orange-50">
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Nama</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Status</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Cabang</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tenants.slice(0, 5).map((tenant) => (
                        <tr key={tenant.id} className="border-b border-orange-100 hover:bg-orange-50">
                          <td className="px-4 py-3 text-sm">{tenant.name}</td>
                          <td className="px-4 py-3 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              tenant.status === 'active' ? 'bg-green-100 text-green-800' : 
                              tenant.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                              'bg-red-100 text-red-800'
                            }`}>
                              {tenant.status === 'active' ? 'Aktif' : 
                               tenant.status === 'pending' ? 'Tertunda' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">{tenant.branchCount}</td>
                          <td className="px-4 py-3 text-sm">
                            <Link href={`/partner-admin/tenants/${tenant.id}`} className="text-red-600 hover:text-red-800">
                              Detail
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex justify-center items-center h-48">
                  <div className="text-gray-400">Tidak ada data tenant</div>
                </div>
              )}
            </div>
            
            <div className="p-5 shadow-md rounded-lg border border-orange-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Daftar Cabang</h3>
                <Link href="/partner-admin/branches" className="text-red-600 hover:text-red-800 text-sm">
                  Lihat Semua
                </Link>
              </div>
              {branches.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="bg-orange-50">
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Nama</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Alamat</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Tenant</th>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branches.slice(0, 5).map((branch) => (
                        <tr key={branch.id} className="border-b border-orange-100 hover:bg-orange-50">
                          <td className="px-4 py-3 text-sm">{branch.name}</td>
                          <td className="px-4 py-3 text-sm">{branch.address}</td>
                          <td className="px-4 py-3 text-sm">{branch.tenantName}</td>
                          <td className="px-4 py-3 text-sm">
                            <Link href={`/partner-admin/branches/${branch.id}`} className="text-red-600 hover:text-red-800">
                              Detail
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex justify-center items-center h-48">
                  <div className="text-gray-400">Tidak ada data cabang</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Business Intelligence Dashboard</h1>
          <div className="flex space-x-2">
            <select className="border border-gray-300 rounded-md px-3 py-1.5 bg-white text-sm">
              <option>30 Hari Terakhir</option>
              <option>90 Hari Terakhir</option>
              <option>Tahun Ini</option>
              <option>Semua Waktu</option>
            </select>
            <Link 
              href="/partner-admin/modules" 
              className="flex items-center bg-white border border-red-100 text-red-600 px-4 py-1.5 rounded-md text-sm hover:bg-red-50"
            >
              <FaPuzzlePiece className="mr-2" /> Kelola Modul
            </Link>
            <button className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-1.5 rounded-md text-sm hover:from-red-700 hover:to-orange-600">
              Export Laporan
            </button>
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard 
                title="Partner Apotek" 
                value={stats.partnerPharmacies.total} 
                icon={<FaStore className="h-6 w-6" />} 
                change={stats.partnerPharmacies.change}
                changeType="positive"
                footer="Total partner aktif dan non-aktif"
              />
              <StatsCard 
                title="Subscription Aktif" 
                value={stats.activeSubscriptions.total} 
                icon={<FaCreditCard className="h-6 w-6" />} 
                change={stats.activeSubscriptions.change}
                changeType="positive"
                footer={`${Math.round((stats.activeSubscriptions.total / stats.partnerPharmacies.total) * 100)}% dari total partner`}
              />
              <StatsCard 
                title="Pengguna Aktif" 
                value={stats.activeUsers.total} 
                icon={<FaUsers className="h-6 w-6" />} 
                change={stats.activeUsers.change}
                changeType="positive"
                footer="Total pengguna aktif bulan ini"
              />
              <StatsCard 
                title="Resource Usage" 
                value={`${stats.resourceUsage.total}%`} 
                icon={<FaServer className="h-6 w-6" />} 
                footer={`${stats.resourceUsage.total}/${stats.resourceUsage.limit} GB terpakai`}
              />
            </div>
            
            {/* Link to Subscription Management */}
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold flex items-center">
                    <FaCubes className="text-red-500 mr-2" />
                    Manajemen Produk & Subscription
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">Kelola paket subscription, modul, dan opsi kustomisasi untuk partners</p>
                </div>
                <Link 
                  href="/partner-admin/settings"
                  className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-sm hover:from-red-700 hover:to-orange-600 flex items-center"
                >
                  <FaCog className="mr-2" /> Kelola Subscription
                </Link>
              </div>
            </div>
            
            {/* Real-time Monitor & Current Usage */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Real-time User Monitor */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-red-100 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold flex items-center">
                    <FaClock className="text-red-500 mr-2" />
                    Monitor Pengguna Real-time
                    <span className="ml-2 text-xs bg-red-100 text-red-600 py-1 px-2 rounded-full">{recentUsers.length} Aktif</span>
                  </h2>
                  <button className="text-sm text-red-600 hover:underline">Refresh</button>
                </div>
                <div className="overflow-y-auto max-h-64 border border-red-100 rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-red-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                          Pengguna
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                          Apotek
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                          Login
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                          Aktivitas
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {recentUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-red-50">
                          <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                            {user.name}
                          </td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                            {user.pharmacy}
                          </td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                            {user.loginTime}
                          </td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                            {user.activity}
                          </td>
                        </tr>
                      ))}
                      {recentUsers.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-4 text-center text-sm text-gray-500">
                            Tidak ada pengguna yang sedang aktif
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {/* Resource Usage */}
              <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center">
                  <FaChartBar className="text-red-500 mr-2" />
                  Resource Usage
                </h2>
                <UsageProgress 
                  title="Storage" 
                  used={stats.resourceUsage.total} 
                  limit={stats.resourceUsage.limit} 
                  unit="GB" 
                />
                <UsageProgress 
                  title="Bandwidth" 
                  used={stats.resourceUsage.total} 
                  limit={stats.resourceUsage.limit} 
                  unit="GB" 
                />
                <UsageProgress 
                  title="Transactions" 
                  used={stats.resourceUsage.total} 
                  limit={stats.resourceUsage.limit} 
                  unit="" 
                />
                <div className="mt-4 pt-4 border-t border-red-100">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Subscription Distribution</h3>
                  {typeof window !== 'undefined' && (
                    <ClientOnlyChart 
                      options={{
                        chart: {
                          type: 'donut',
                        },
                        labels: subscriptionDistributionData.map(data => data.name),
                        colors: subscriptionDistributionData.map(data => data.color),
                        legend: {
                          position: 'bottom'
                        },
                        dataLabels: {
                          enabled: false
                        },
                        plotOptions: {
                          pie: {
                            donut: {
                              size: '70%'
                            }
                          }
                        }
                      }}
                      series={subscriptionDistributionData.map(data => data.value)}
                      type="donut"
                      height={200}
                    />
                  )}
                </div>
              </div>
            </div>
            
            {/* Charts and Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Revenue Chart - Takes up 2/3 of the width on large screens */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-red-100 p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center">
                  <FaChartLine className="text-red-500 mr-2" />
                  Pendapatan Subscription
                </h2>
                {typeof window !== 'undefined' && (
                  <ClientOnlyChart 
                    options={{
                      chart: {
                        type: 'area',
                        toolbar: {
                          show: false
                        }
                      },
                      dataLabels: {
                        enabled: false
                      },
                      stroke: {
                        curve: 'smooth',
                        width: 2
                      },
                      colors: ['#F87171'],
                      fill: {
                        type: 'gradient',
                        gradient: {
                          shadeIntensity: 1,
                          opacityFrom: 0.7,
                          opacityTo: 0.3,
                          stops: [0, 90, 100],
                          colorStops: [
                            {
                              offset: 0,
                              color: '#F87171',
                              opacity: 0.8
                            },
                            {
                              offset: 100,
                              color: '#FCD34D',
                              opacity: 0.2
                            }
                          ]
                        }
                      },
                      xaxis: {
                        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']
                      },
                      yaxis: {
                        labels: {
                          formatter: function(value: number) {
                            return formatRupiah(value);
                          }
                        }
                      },
                      tooltip: {
                        y: {
                          formatter: function(value: number) {
                            return formatRupiah(value);
                          }
                        }
                      }
                    }}
                    series={[
                      {
                        name: 'Pendapatan',
                        data: [182000000, 165000000, 192000000, 210000000, 208000000, 225000000]
                      }
                    ]}
                    type="area"
                    height={300}
                  />
                )}
              </div>
              
              {/* Alerts - Takes up 1/3 of the width on large screens */}
              <div className="space-y-4">
                {alerts.map((alert, index) => (
                  <Alert 
                    key={index}
                    message={alert.message}
                    time={alert.time}
                    type={alert.type}
                  />
                ))}
              </div>
            </div>
            
            {/* Analytics Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Partner Growth */}
              <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center">
                  <MdAnalytics className="text-red-500 mr-2" />
                  Statistik Subscription
                </h2>
                {typeof window !== 'undefined' && (
                  <ClientOnlyChart 
                    options={{
                      chart: {
                        type: 'bar',
                        toolbar: {
                          show: false
                        }
                      },
                      plotOptions: {
                        bar: {
                          borderRadius: 4,
                          horizontal: false,
                          columnWidth: '55%',
                        }
                      },
                      dataLabels: {
                        enabled: false
                      },
                      colors: ['#F87171'],
                      xaxis: {
                        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                      },
                    }}
                    series={[
                      {
                        name: 'Partner Baru',
                        data: [5, 8, 12, 7, 10, 15]
                      }
                    ]}
                    type="bar"
                    height={250}
                  />
                )}
              </div>
              
              {/* User Activity Heatmap */}
              <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center">
                  <FaUsers className="text-red-500 mr-2" />
                  Aktivitas Pengguna
                </h2>
                {typeof window !== 'undefined' && (
                  <ClientOnlyChart 
                    options={{
                      chart: {
                        type: 'heatmap',
                        toolbar: {
                          show: false
                        }
                      },
                      dataLabels: {
                        enabled: false
                      },
                      colors: ["#F87171"],
                      xaxis: {
                        categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
                      },
                      plotOptions: {
                        heatmap: {
                          colorScale: {
                            ranges: [
                              {
                                from: 0,
                                to: 10,
                                color: '#FECACA',
                                name: 'low',
                              },
                              {
                                from: 11,
                                to: 20,
                                color: '#F87171',
                                name: 'medium',
                              },
                              {
                                from: 21,
                                to: 50,
                                color: '#EF4444',
                                name: 'high',
                              }
                            ]
                          }
                        }
                      }
                    }}
                    series={[
                      {
                        name: '9-10',
                        data: [
                          { x: 'Mon', y: 15 },
                          { x: 'Tue', y: 8 },
                          { x: 'Wed', y: 12 },
                          { x: 'Thu', y: 19 },
                          { x: 'Fri', y: 25 },
                          { x: 'Sat', y: 5 },
                          { x: 'Sun', y: 3 }
                        ]
                      },
                      {
                        name: '11-12',
                        data: [
                          { x: 'Mon', y: 21 },
                          { x: 'Tue', y: 17 },
                          { x: 'Wed', y: 15 },
                          { x: 'Thu', y: 20 },
                          { x: 'Fri', y: 18 },
                          { x: 'Sat', y: 12 },
                          { x: 'Sun', y: 7 }
                        ]
                      },
                      {
                        name: '13-14',
                        data: [
                          { x: 'Mon', y: 25 },
                          { x: 'Tue', y: 22 },
                          { x: 'Wed', y: 18 },
                          { x: 'Thu', y: 21 },
                          { x: 'Fri', y: 23 },
                          { x: 'Sat', y: 18 },
                          { x: 'Sun', y: 10 }
                        ]
                      },
                      {
                        name: '15-16',
                        data: [
                          { x: 'Mon', y: 15 },
                          { x: 'Tue', y: 12 },
                          { x: 'Wed', y: 10 },
                          { x: 'Thu', y: 14 },
                          { x: 'Fri', y: 17 },
                          { x: 'Sat', y: 15 },
                          { x: 'Sun', y: 8 }
                        ]
                      },
                      {
                        name: '17-18',
                        data: [
                          { x: 'Mon', y: 12 },
                          { x: 'Tue', y: 8 },
                          { x: 'Wed', y: 9 },
                          { x: 'Thu', y: 10 },
                          { x: 'Fri', y: 15 },
                          { x: 'Sat', y: 8 },
                          { x: 'Sun', y: 5 }
                        ]
                      }
                    ]}
                    type="heatmap"
                    height={350}
                  />
                )}
              </div>
            </div>
            
            {/* Recent Partner Activity */}
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold flex items-center">
                  <FaStore className="text-red-500 mr-2" />
                  Aktivitas Partner Terbaru
                </h2>
                <button className="text-sm text-red-600 hover:underline">Lihat Semua</button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-red-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Partner
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Aktivitas
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Tanggal
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                        Nilai
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-red-700 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentUsers.map((activity, index) => (
                      <tr key={index} className="hover:bg-red-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center text-red-500 mr-3">
                              <FaStore className="h-4 w-4" />
                            </div>
                            <div className="text-sm font-medium text-gray-900">{activity.name}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {activity.activity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {activity.loginTime}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                          {activity.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <button className="text-red-600 hover:text-red-800">Detail</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            {renderAdminDashboardContent()}
          </>
        )}
      </div>
    </AdminLayout>
  );
}

export default PartnerAdminDashboard;
