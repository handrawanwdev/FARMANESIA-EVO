import React, { useEffect, useState, useCallback } from 'react';
import { NextPage } from 'next';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { 
  FaChartBar, 
  FaUsers, 
  FaFileInvoiceDollar, 
  FaClipboardList, 
  FaCalendarCheck, 
  FaWarehouse, 
  FaShoppingCart,
  FaExclamationTriangle,
  FaSync
} from 'react-icons/fa';
import dynamic from 'next/dynamic';
import axios from 'axios';
import { toast } from 'react-toastify';

// Import recharts components directly to avoid dynamic import issues
import { 
  Pie, 
  Cell, 
  ResponsiveContainer,
  PieChart as RechartsPieChart 
} from 'recharts';

// Create a dynamic import for the PieChart component to handle SSR
const PieChart = dynamic(
  () => import('recharts').then((mod) => mod.PieChart as any),
  { ssr: false }
);

// Dynamically import components
const Card = dynamic(() => import('@/components/ui/card').then(mod => mod.Card));
const StatDashboard = dynamic(() => import('@/components/common/stat'));

// Set of colors matching red-orange theme
const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#d97706', '#b45309'];

interface ErrorState {
  financial: string | null;
  tenants: string | null;
  branches: string | null;
}

interface LoadingState {
  financial: boolean;
  tenants: boolean;
  branches: boolean;
}

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

interface FinancialData {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  totalAssets: number;
  revenueByCategory: {
    prescription: number;
    otc: number;
    consultation: number;
    other: number;
  };
}

// Function to get redirect path by role
const getRedirectPathByRole = (role: string): string => {
  switch (role) {
    case 'ADMIN':
      return '/admins/dashboard';
    case 'MANAGER':
      return '/admin/dashboard';
    case 'PHARMACIST':
      return '/inventory';
    case 'CASHIER':
      return '/pos/kasir';
    default:
      return '/dashboard';
  }
};

const EmptyState: React.FC<EmptyStateProps> = ({ title, description, icon, action }) => (
  <div className="text-center py-8">
    <div className="mx-auto h-12 w-12 text-orange-500 mb-3">
      {icon || <FaExclamationTriangle className="w-full h-full" />}
    </div>
    <h3 className="text-lg font-medium text-gray-900">{title}</h3>
    {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

const SuperAdminDashboard: NextPage = (): JSX.Element => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  // State management
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  
  const [isLoading, setIsLoading] = useState<LoadingState>({
    financial: true,
    tenants: true,
    branches: true
  });
  
  const [error, setError] = useState<ErrorState>({
    financial: null,
    tenants: null,
    branches: null
  });

  // Fetch data function
  const fetchData = useCallback(async () => {
    if (!user) return;
    
    try {
      // Reset loading states
      setIsLoading(prev => ({
        ...prev,
        financial: true,
        tenants: true,
        branches: true
      }));
      
      // Clear any previous errors
      setError({
        financial: null,
        tenants: null,
        branches: null
      });

      // Fetch data in parallel
      const [financialRes, tenantsRes, branchesRes] = await Promise.all([
        axios.get('/api/finance/summary'),
        axios.get('/api/tenants'),
        axios.get('/api/branches')
      ]);
      
      // Update state with new data
      setFinancialData(financialRes.data);
      setTenants(tenantsRes.data || []);
      setBranches(branchesRes.data || []);
      
      // Cache the data
      localStorage.setItem('farmanesia_financial_summary', JSON.stringify(financialRes.data));
      localStorage.setItem('farmanesia_tenants', JSON.stringify(tenantsRes.data || []));
      localStorage.setItem('farmanesia_branches', JSON.stringify(branchesRes.data || []));
      
    } catch (error) {
      console.error('Error fetching data:', error);
      const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan saat memuat data';
      
      // Try to use cached data if available
      try {
        const cachedFinancial = localStorage.getItem('farmanesia_financial_summary');
        const cachedTenants = localStorage.getItem('farmanesia_tenants');
        const cachedBranches = localStorage.getItem('farmanesia_branches');
        
        if (cachedFinancial) setFinancialData(JSON.parse(cachedFinancial));
        if (cachedTenants) setTenants(JSON.parse(cachedTenants));
        if (cachedBranches) setBranches(JSON.parse(cachedBranches));
        
        // Set error states
        setError({
          financial: errorMessage,
          tenants: errorMessage,
          branches: errorMessage
        });
        
        toast.error('Gagal memuat beberapa data. Menampilkan data terakhir yang tersedia.');
      } catch (cacheError) {
        console.error('Error reading from cache:', cacheError);
        setError({
          financial: 'Gagal memuat data',
          tenants: 'Gagal memuat data',
          branches: 'Gagal memuat data'
        });
      }
    } finally {
      setIsLoading({
        financial: false,
        tenants: false,
        branches: false
      });
    }
  }, [user]);

  // Initial data fetch
  useEffect(() => {
    // Redirect if not a super admin
    if (!authLoading && user && user.role !== 'ADMIN') {
      const redirectPath = getRedirectPathByRole(user.role);
      router.push(redirectPath);
      return;
    }
    
    if (user) {
      fetchData();
      
      // Set up auto-refresh every 5 minutes
      const interval = setInterval(fetchData, 5 * 60 * 1000);
      
      return () => clearInterval(interval);
    }
  }, [user, authLoading, router, fetchData]);

  // Loading state
  if (authLoading || isLoading.financial || isLoading.tenants || isLoading.branches) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error.financial || error.tenants || error.branches) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <FaExclamationTriangle className="h-5 w-5 text-red-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                Gagal memuat beberapa data. Silakan muat ulang halaman atau coba lagi nanti.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main dashboard content
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Super Admin Dashboard</h1>
        <button
          onClick={fetchData}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
        >
          <FaSync className="mr-2" />
          Muat Ulang Data
        </button>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-2">
          <Card className="p-5 shadow-md rounded-lg border border-orange-100 h-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Ikhtisar Keuangan</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <p className="text-sm font-medium text-gray-500">Total Pendapatan</p>
                <p className="text-2xl font-bold text-gray-900">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                  }).format(financialData?.totalRevenue || 0)}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <p className="text-sm font-medium text-gray-500">Total Pengeluaran</p>
                <p className="text-2xl font-bold text-gray-900">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                  }).format(financialData?.totalExpenses || 0)}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <p className="text-sm font-medium text-gray-500">Laba Bersih</p>
                <p className="text-2xl font-bold text-green-600">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                  }).format(financialData?.netProfit || 0)}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <p className="text-sm font-medium text-gray-500">Total Aset</p>
                <p className="text-2xl font-bold text-gray-900">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                  }).format(financialData?.totalAssets || 0)}
                </p>
              </div>
            </div>
          </Card>
        </div>
        
        <div className="h-full">
          <Card className="p-5 shadow-md rounded-lg border border-orange-100 h-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Pendapatan per Kategori</h3>
            <div className="h-64">
              {financialData?.revenueByCategory ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Resep', value: financialData.revenueByCategory.prescription },
                        { name: 'OTC', value: financialData.revenueByCategory.otc },
                        { name: 'Konsultasi', value: financialData.revenueByCategory.consultation },
                        { name: 'Lainnya', value: financialData.revenueByCategory.other },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {[0, 1, 2, 3].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState 
                  title="Tidak ada data" 
                  description="Data pendapatan per kategori tidak tersedia"
                />
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Tenants and Branches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <Card className="p-5 shadow-md rounded-lg border border-orange-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Manajemen Tenant</h3>
            <button className="text-sm bg-orange-100 hover:bg-orange-200 text-orange-800 py-1 px-3 rounded">
              Lihat Semua
            </button>
          </div>
          {tenants.length > 0 ? (
            <div className="space-y-4">
              {tenants.slice(0, 5).map((tenant) => (
                <div key={tenant.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
                  <div>
                    <p className="font-medium text-gray-900">{tenant.name}</p>
                    <p className="text-sm text-gray-500">{tenant.email}</p>
                  </div>
                  <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                    {tenant.status || 'Active'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState 
              title="Tidak ada tenant" 
              description="Belum ada data tenant yang tersedia"
            />
          )}
        </Card>

        <Card className="p-5 shadow-md rounded-lg border border-orange-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Manajemen Cabang</h3>
            <button className="text-sm bg-orange-100 hover:bg-orange-200 text-orange-800 py-1 px-3 rounded">
              Lihat Semua
            </button>
          </div>
          {branches.length > 0 ? (
            <div className="space-y-4">
              {branches.slice(0, 5).map((branch) => (
                <div key={branch.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
                  <div>
                    <p className="font-medium text-gray-900">{branch.name}</p>
                    <p className="text-sm text-gray-500">{branch.address}</p>
                  </div>
                  <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                    {branch.status || 'Active'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState 
              title="Tidak ada cabang" 
              description="Belum ada data cabang yang tersedia"
            />
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <a href="/finance" className="block p-5 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-white transform transition hover:scale-105">
          <FaFileInvoiceDollar className="text-2xl mb-3" />
          <div className="font-semibold mb-1">Finance</div>
          <div className="text-sm opacity-80">Manage financial transactions</div>
        </a>
        <a href="/inventory" className="block p-5 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 text-white transform transition hover:scale-105">
          <FaWarehouse className="text-2xl mb-3" />
          <div className="font-semibold mb-1">Inventory</div>
          <div className="text-sm opacity-80">Manage products and stock</div>
        </a>
        <a href="/pos/kasir" className="block p-5 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-500 text-white transform transition hover:scale-105">
          <FaShoppingCart className="text-2xl mb-3" />
          <div className="font-semibold mb-1">POS</div>
          <div className="text-sm opacity-80">Point of Sale system</div>
        </a>
        <a href="/reports" className="block p-5 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-400 text-white transform transition hover:scale-105">
          <FaChartBar className="text-2xl mb-3" />
          <div className="font-semibold mb-1">Reports</div>
          <div className="text-sm opacity-80">View and export reports</div>
        </a>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
