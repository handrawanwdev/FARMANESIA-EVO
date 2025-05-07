import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { FaChartBar, FaUsers, FaFileInvoiceDollar, FaClipboardList, FaCalendarCheck, FaWarehouse, FaShoppingCart } from 'react-icons/fa';
import dynamic from 'next/dynamic';
import axios from 'axios';

// Dynamically import components
const Card = dynamic(() => import('@/components/ui/card').then(mod => mod.Card));
const StatDashboard = dynamic(() => import('@/components/common/stat'));
const PieChart = dynamic(() => import('recharts').then(mod => mod.PieChart));
const Pie = dynamic(() => import('recharts').then(mod => mod.Pie));
const Cell = dynamic(() => import('recharts').then(mod => mod.Cell));
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer));

// Set of colors matching red-orange theme
const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#d97706', '#b45309'];

const SuperAdminDashboard: NextPage = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [financialData, setFinancialData] = useState<any>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  
  useEffect(() => {
    // Redirect if not a super admin
    if (!loading && user && user.role !== 'ADMIN') {
      router.push(getRedirectPathByRole(user.role));
    }
    
    // Function to get redirect path by role
    function getRedirectPathByRole(role: string): string {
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
    }
    
    // Load financial data
    const fetchFinancialData = async () => {
      try {
        const cachedData = localStorage.getItem('farmanesia_financial_summary');
        if (cachedData) {
          setFinancialData(JSON.parse(cachedData));
        }
        
        // Try to get fresh data
        const response = await axios.get('/api/finance/summary');
        setFinancialData(response.data);
        localStorage.setItem('farmanesia_financial_summary', JSON.stringify(response.data));
      } catch (error) {
        console.error('Error fetching financial data:', error);
      }
    };
    
    // Load tenant/branch data
    const fetchTenantsAndBranches = async () => {
      // In a real app, these would be API calls
      setTenants([
        { id: 1, name: 'Farmanesia Central', active: true, branches: 5 },
        { id: 2, name: 'Pharmaplus Network', active: true, branches: 3 },
        { id: 3, name: 'MediCare Group', active: false, branches: 2 }
      ]);
      
      setBranches([
        { id: 1, name: 'Cabang Pusat', location: 'Jakarta Selatan', status: 'active' },
        { id: 2, name: 'Cabang Utara', location: 'Jakarta Utara', status: 'active' },
        { id: 3, name: 'Cabang Barat', location: 'Jakarta Barat', status: 'active' },
        { id: 4, name: 'Cabang Timur', location: 'Jakarta Timur', status: 'maintenance' }
      ]);
    };
    
    fetchFinancialData();
    fetchTenantsAndBranches();
  }, [user, loading, router]);
  
  useEffect(() => {
    // Redirect to unified dashboard
    if (!loading) {
      router.replace('/partner-admin/dashboard');
    }
  }, [router, loading]);
  
  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-8">Super Admin Dashboard</h1>
      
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
