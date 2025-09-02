import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Building2, 
  Users, 
  Package, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  BarChart3, 
  Settings, 
  Bell, 
  Calendar,
  FileText,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  LogOut
} from 'lucide-react';

interface PharmacyStats {
  totalRevenue: number;
  totalTransactions: number;
  totalProducts: number;
  activeStaff: number;
  lowStockItems: number;
  pendingOrders: number;
}

interface RecentActivity {
  id: string;
  type: 'sale' | 'inventory' | 'staff' | 'order';
  description: string;
  time: string;
  amount?: number;
}

interface Alert {
  id: string;
  type: 'warning' | 'info' | 'success';
  message: string;
  time: string;
}

export default function PartnerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<PharmacyStats>({
    totalRevenue: 0,
    totalTransactions: 0,
    totalProducts: 0,
    activeStaff: 0,
    lowStockItems: 0,
    pendingOrders: 0
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if not authenticated or not a partner/owner
  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session) {
      router.push('/partner/login');
      return;
    }

    if (session.user?.role !== 'OWNER' && session.user?.role !== 'PARTNER') {
      router.push('/auth/login');
      return;
    }
  }, [session, status, router]);

  // Load dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data for partner dashboard
        setStats({
          totalRevenue: 125750000,
          totalTransactions: 1247,
          totalProducts: 2856,
          activeStaff: 12,
          lowStockItems: 23,
          pendingOrders: 8
        });

        setRecentActivity([
          {
            id: '1',
            type: 'sale',
            description: 'Penjualan obat flu dan batuk',
            time: '10 menit lalu',
            amount: 125000
          },
          {
            id: '2',
            type: 'inventory',
            description: 'Stok Paracetamol mencapai batas minimum',
            time: '25 menit lalu'
          },
          {
            id: '3',
            type: 'staff',
            description: 'Kasir baru mulai shift pagi',
            time: '1 jam lalu'
          },
          {
            id: '4',
            type: 'order',
            description: 'Purchase Order #PO-2025-001 diterima',
            time: '2 jam lalu',
            amount: 15750000
          }
        ]);

        setAlerts([
          {
            id: '1',
            type: 'warning',
            message: '23 produk memiliki stok di bawah minimum',
            time: '30 menit lalu'
          },
          {
            id: '2',
            type: 'info',
            message: 'Laporan bulanan siap untuk diunduh',
            time: '2 jam lalu'
          },
          {
            id: '3',
            type: 'success',
            message: 'Backup data berhasil dilakukan',
            time: '6 jam lalu'
          }
        ]);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (session?.user?.role === 'OWNER' || session?.user?.role === 'PARTNER') {
      loadDashboardData();
    }
  }, [session]);

  const formatRupiah = (amount: number) => {
    if (typeof window === 'undefined') return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'sale': return <ShoppingCart className="w-4 h-4" />;
      case 'inventory': return <Package className="w-4 h-4" />;
      case 'staff': return <Users className="w-4 h-4" />;
      case 'order': return <FileText className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'info': return <Bell className="w-4 h-4 text-blue-500" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  if (status === 'loading' || isLoading || !mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="relative w-8 h-8">
                <Image
                  src="/images/farmanesia.png"
                  alt="Farmanesia Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Partner Dashboard</h1>
                <p className="text-sm text-gray-600">
                  {session?.user?.name || 'Pemilik Apotek'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-600">
                <Bell className="w-5 h-5" />
              </button>
              <button 
                onClick={() => router.push('/api/auth/signout')}
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Selamat datang, {session?.user?.name || 'Partner'}!
          </h2>
          <p className="text-gray-600">
            Kelola apotek Anda dengan mudah melalui dashboard partner ini.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Pendapatan</p>
                <p className="text-2xl font-bold text-gray-900" suppressHydrationWarning>
                  {formatRupiah(stats.totalRevenue)}
                </p>
                <p className="text-sm text-green-600 mt-1">+12% dari bulan lalu</p>
              </div>
              <div className="bg-gradient-to-r from-green-500 to-green-600 p-3 rounded-full">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Transaksi</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalTransactions}</p>
                <p className="text-sm text-blue-600 mt-1">+8% dari bulan lalu</p>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-full">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Produk</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
                <p className="text-sm text-orange-600 mt-1">{stats.lowStockItems} stok rendah</p>
              </div>
              <div className="bg-gradient-to-r from-orange-500 to-red-500 p-3 rounded-full">
                <Package className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Aksi Cepat</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link href="/inventory" className="flex flex-col items-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-colors">
                  <Package className="w-8 h-8 text-blue-600 mb-2" />
                  <span className="text-sm font-medium text-blue-900">Inventaris</span>
                </Link>
                
                <Link href="/pos/kasir" className="flex flex-col items-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg hover:from-green-100 hover:to-green-200 transition-colors">
                  <ShoppingCart className="w-8 h-8 text-green-600 mb-2" />
                  <span className="text-sm font-medium text-green-900">POS Kasir</span>
                </Link>
                
                <Link href="/finance" className="flex flex-col items-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg hover:from-orange-100 hover:to-orange-200 transition-colors">
                  <DollarSign className="w-8 h-8 text-orange-600 mb-2" />
                  <span className="text-sm font-medium text-orange-900">Keuangan</span>
                </Link>
                
                <Link href="/admin/staff" className="flex flex-col items-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg hover:from-purple-100 hover:to-purple-200 transition-colors">
                  <Users className="w-8 h-8 text-purple-600 mb-2" />
                  <span className="text-sm font-medium text-purple-900">Staff</span>
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Aktivitas Terbaru</h3>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                    <div className="bg-white p-2 rounded-full">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{activity.time}</span>
                        {activity.amount && (
                          <span className="text-xs font-medium text-green-600" suppressHydrationWarning>
                            {formatRupiah(activity.amount)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Alerts */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifikasi</h3>
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div key={alert.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{alert.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{alert.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Ringkasan</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Staff Aktif</span>
                  </div>
                  <span className="font-semibold text-gray-900">{stats.activeStaff}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Package className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Total Produk</span>
                  </div>
                  <span className="font-semibold text-gray-900">{stats.totalProducts}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm text-gray-600">Stok Rendah</span>
                  </div>
                  <span className="font-semibold text-yellow-600">{stats.lowStockItems}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Order Pending</span>
                  </div>
                  <span className="font-semibold text-blue-600">{stats.pendingOrders}</span>
                </div>
              </div>
            </div>

            {/* Management Links */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Manajemen</h3>
              <div className="space-y-2">
                <Link href="/admin/settings" className="flex items-center space-x-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <Settings className="w-4 h-4" />
                  <span className="text-sm">Pengaturan Apotek</span>
                </Link>
                
                <Link href="/admin/staff" className="flex items-center space-x-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <Users className="w-4 h-4" />
                  <span className="text-sm">Manajemen Staff</span>
                </Link>
                
                <Link href="/analytics" className="flex items-center space-x-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <BarChart3 className="w-4 h-4" />
                  <span className="text-sm">Laporan & Analytics</span>
                </Link>
                
                <Link href="/purchasing" className="flex items-center space-x-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <FileText className="w-4 h-4" />
                  <span className="text-sm">Pembelian</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Helper function to format currency
function formatRupiah(amount: number): string {
  if (typeof window === 'undefined') return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
}

// Helper function to get activity icons
function getActivityIcon(type: string) {
  switch (type) {
    case 'sale': return <ShoppingCart className="w-4 h-4 text-green-600" />;
    case 'inventory': return <Package className="w-4 h-4 text-blue-600" />;
    case 'staff': return <Users className="w-4 h-4 text-purple-600" />;
    case 'order': return <FileText className="w-4 h-4 text-orange-600" />;
    default: return <Activity className="w-4 h-4 text-gray-600" />;
  }
}

// Helper function to get alert icons
function getAlertIcon(type: string) {
  switch (type) {
    case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'info': return <Bell className="w-4 h-4 text-blue-500" />;
    default: return <Bell className="w-4 h-4 text-gray-500" />;
  }
}
