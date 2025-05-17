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
import EmptyState from '@/components/common/EmptyState';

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
  const { user, loading } = useAuth();
  const router = useRouter();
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
  
  // Initial data fetch
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      
      try {
        // Reset loading states
        setIsLoading(prev => ({ ...prev, financial: true, tenants: true, branches: true }));
        
        // Fetch data in parallel
        const [financialRes, tenantsRes, branchesRes] = await Promise.all([
          axios.get('/api/finance/summary'),
          axios.get('/api/tenants'),
          axios.get('/api/branches')
        ]);
        
        setFinancialData(financialRes.data);
        setTenants(tenantsRes.data || []);
        setBranches(branchesRes.data || []);
        
        // Clear any previous errors
        setError({
          financial: null,
          tenants: null,
          branches: null
        });
        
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
    };
    
    // Redirect if not a super admin
    if (!loading && user && user.role !== 'ADMIN') {
      const redirectPath = getRedirectPathByRole(user.role);
      router.push(redirectPath);
      return;
    }
    
    if (user) {
      loadData();
      
      // Set up auto-refresh every 5 minutes
      const interval = setInterval(loadData, 5 * 60 * 1000);
      
      return () => clearInterval(interval);
    }
  }, [user, loading, router]);
          
          setFinancialData(financialRes.data);
          setTenants(tenantsRes.data || []);
          setBranches(branchesRes.data || []);
          
          // Clear any previous errors
          setError({
            financial: null,
            tenants: null,
            branches: null
          });
          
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
            setError(prev => ({
              ...prev,
              financial: errorMessage,
              tenants: errorMessage,
              branches: errorMessage
            }));
            
            toast.error('Gagal memuat beberapa data. Menampilkan data terakhir yang tersedia.');
          } catch (cacheError) {
            console.error('Error reading from cache:', cacheError);
            setError(prev => ({
              ...prev,
              financial: 'Gagal memuat data',
              tenants: 'Gagal memuat data',
              branches: 'Gagal memuat data'
            }));
          }
        }
      } finally {
        setIsLoading({
          financial: false,
          tenants: false,
          branches: false
        });
      }
    }, []);
    
    fetchData();
  }, [user, loading, router, fetchData]);
  
  useEffect(() => {
    // Redirect to unified dashboard
    if (!loading) {
      router.replace('/partner-admin/dashboard');
    }
  }, [router, loading]);
  
  const renderLoadingState = () => (
    <div className="flex justify-center items-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat dashboard...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Super Admin Dashboard</h1>
        <button
          onClick={() => {
            setIsLoading({ financial: true, tenants: true, branches: true });
            fetchData();
          }}
          disabled={isLoading.financial || isLoading.tenants || isLoading.branches}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FaSync className={`mr-2 ${isLoading.financial || isLoading.tenants || isLoading.branches ? 'animate-spin' : ''}`} />
          {isLoading.financial || isLoading.tenants || isLoading.branches ? 'Memuat...' : 'Muat Ulang Data'}
        </button>
      </div>
      
      {error.financial && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <FaExclamationTriangle className="h-5 w-5 text-yellow-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                {error.financial} Menampilkan data terakhir yang tersedia.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Stats Overview */}
      <div className="mb-10">
        <StatDashboard />
      </div>
      
      {/* Financial Overview & Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-2">
          <Card className="p-5 shadow-md rounded-lg border border-orange-100 h-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Ikhtisar Keuangan</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-red-500 to-orange-500 text-white rounded-lg p-4">
                <div className="text-sm opacity-80">Total Pendapatan</div>
                <div className="text-2xl font-bold">
                  Rp {financialData?.totalRevenue?.toLocaleString() || '0'}
                </div>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-lg p-4">
                <div className="text-sm opacity-80">Total Pengeluaran</div>
                <div className="text-2xl font-bold">
                  Rp {financialData?.totalExpenses?.toLocaleString() || '0'}
                </div>
              </div>
              <div className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-lg p-4">
                <div className="text-sm opacity-80">Untung Bersih</div>
                <div className="text-2xl font-bold">
                  Rp {financialData?.netProfit?.toLocaleString() || '0'}
                </div>
              </div>
              <div className="bg-gradient-to-br from-orange-600 to-red-500 text-white rounded-lg p-4">
                <div className="text-sm opacity-80">Total Aset</div>
                <div className="text-2xl font-bold">
                  Rp {financialData?.totalAssets?.toLocaleString() || '0'}
                </div>
              </div>
            </div>
          </Card>
        </div>
        <div>
          <Card className="p-5 shadow-md rounded-lg border border-orange-100 h-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribusi Pendapatan</h3>
            {financialData ? (
              <ResponsiveContainer width="100%" height={200}>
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
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                    label={({name}) => name}
                  >
                    {[
                      { name: 'Obat Resep', value: financialData.revenueByCategory?.prescription || 0 },
                      { name: 'OTC', value: financialData.revenueByCategory?.otc || 0 },
                      { name: 'Konsultasi', value: financialData.revenueByCategory?.consultation || 0 },
                      { name: 'Lainnya', value: financialData.revenueByCategory?.other || 0 }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex justify-center items-center h-48 text-gray-500">
                Loading chart data...
              </div>
            )}
          </Card>
        </div>
      </div>
      
      {/* Tenant & Branch Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <Card className="p-5 shadow-md rounded-lg border border-orange-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Manajemen Tenant</h3>
            <button className="text-sm bg-orange-100 hover:bg-orange-200 text-orange-800 py-1 px-3 rounded">
              Kelola
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cabang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tenants.map(tenant => (
                  <tr key={tenant.id} className="hover:bg-orange-50">
                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-700">{tenant.name}</td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm">
                      <span className={`px-2 py-1 text-xs rounded-full ${tenant.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {tenant.active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-700">{tenant.branches}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="p-5 shadow-md rounded-lg border border-orange-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Status Cabang</h3>
            <button className="text-sm bg-orange-100 hover:bg-orange-200 text-orange-800 py-1 px-3 rounded">
              Kelola
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lokasi</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {branches.map(branch => (
                  <tr key={branch.id} className="hover:bg-orange-50">
                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-700">{branch.name}</td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-700">{branch.location}</td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        branch.status === 'active' ? 'bg-green-100 text-green-800' :
                        branch.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {branch.status === 'active' ? 'Aktif' : 
                         branch.status === 'maintenance' ? 'Pemeliharaan' : 'Nonaktif'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      
      {/* Quick Actions & Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <a href="/finance" className="block p-5 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-white transform transition hover:scale-105">
          <FaFileInvoiceDollar className="text-2xl mb-3" />
          <div className="font-semibold mb-1">Finance</div>
          <div className="text-sm opacity-80">Manage financial transactions</div>
        </a>
        <a href="/inventory" className="block p-5 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 text-white transform transition hover:scale-105">
          <FaWarehouse className="text-2xl mb-3" />
          <div className="font-semibold mb-1">Inventory</div>
          <div className="text-sm opacity-80">Manage stock and products</div>
        </a>
        <a href="/pos" className="block p-5 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white transform transition hover:scale-105">
          <FaShoppingCart className="text-2xl mb-3" />
          <div className="font-semibold mb-1">POS</div>
          <div className="text-sm opacity-80">Point of Sale operations</div>
        </a>
        <a href="/admin/users" className="block p-5 rounded-lg bg-gradient-to-br from-orange-600 to-red-500 text-white transform transition hover:scale-105">
          <FaUsers className="text-2xl mb-3" />
          <div className="font-semibold mb-1">Users</div>
          <div className="text-sm opacity-80">Manage system users</div>
        </a>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
