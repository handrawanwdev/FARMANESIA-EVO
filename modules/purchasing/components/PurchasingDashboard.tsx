import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '@/components/ui/card';
import { 
  FaShoppingCart, 
  FaBoxOpen, 
  FaMoneyBillWave, 
  FaExclamationTriangle 
} from 'react-icons/fa';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useRouter } from 'next/router';
import Link from 'next/link';

const PurchasingDashboard = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    metrics: {
      pendingOrders: 0,
      completedOrders: 0,
      totalSpent: 0,
      lowStockItems: 0
    },
    recentOrders: [],
    ordersByStatus: [],
    monthlySpendings: []
  });

  useEffect(() => {
    // In a real implementation, fetch data from API
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        
        // Simulate API call with mock data
        const mockData = {
          metrics: {
            pendingOrders: 12,
            completedOrders: 48,
            totalSpent: 75000000,
            lowStockItems: 15
          },
          recentOrders: [
            { id: 'PO-20250425-0001', supplier: 'PT Kimia Farma', date: '2025-04-25', total: 12500000, status: 'completed' },
            { id: 'PO-20250424-0003', supplier: 'PT Bina San Prima', date: '2025-04-24', total: 8750000, status: 'partial' },
            { id: 'PO-20250423-0002', supplier: 'PT Merapi Utama Pharma', date: '2025-04-23', total: 5250000, status: 'pending' },
            { id: 'PO-20250421-0005', supplier: 'PT Parit Padang Global', date: '2025-04-21', total: 9800000, status: 'sent' }
          ],
          ordersByStatus: [
            { name: 'Draft', value: 5 },
            { name: 'Sent', value: 8 },
            { name: 'Partial', value: 7 },
            { name: 'Completed', value: 48 },
            { name: 'Cancelled', value: 3 }
          ],
          monthlySpendings: [
            { month: 'Jan', amount: 45000000 },
            { month: 'Feb', amount: 52000000 },
            { month: 'Mar', amount: 48000000 },
            { month: 'Apr', amount: 75000000 },
          ]
        };
        
        // In real implementation, we would fetch data from API
        // const response = await axios.get('/api/purchasing/dashboard');
        // const data = response.data;
        
        setDashboardData(mockData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  // Chart colors using red-orange palette
  const COLORS = ['#ef4444', '#f97316', '#fb923c', '#f59e0b', '#d97706'];
  
  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metrics Cards */}
        <Card className="border-red-100 hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">Pesanan Pending</p>
                <h3 className="text-3xl font-bold text-red-600 mt-1">{dashboardData.metrics.pendingOrders}</h3>
              </div>
              <div className="p-3 bg-gradient-to-br from-red-50 to-red-100 rounded-full">
                <FaShoppingCart className="text-red-600 w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <Link 
                href="/purchasing?tab=pending"
                className="text-xs text-red-600 hover:text-red-700 font-medium inline-flex items-center gap-1"
              >
                Lihat Detail <span>→</span>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-100 hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">Pesanan Selesai</p>
                <h3 className="text-3xl font-bold text-orange-500 mt-1">{dashboardData.metrics.completedOrders}</h3>
              </div>
              <div className="p-3 bg-gradient-to-br from-orange-50 to-orange-100 rounded-full">
                <FaBoxOpen className="text-orange-500 w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <Link 
                href="/purchasing?tab=history"
                className="text-xs text-orange-500 hover:text-orange-600 font-medium inline-flex items-center gap-1"
              >
                Lihat Detail <span>→</span>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-100 hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Pembelian</p>
                <h3 className="text-2xl font-bold text-red-600 mt-1">{formatCurrency(dashboardData.metrics.totalSpent)}</h3>
              </div>
              <div className="p-3 bg-gradient-to-br from-red-50 to-red-100 rounded-full">
                <FaMoneyBillWave className="text-red-600 w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <Link 
                href="/purchasing?tab=analysis"
                className="text-xs text-red-600 hover:text-red-700 font-medium inline-flex items-center gap-1"
              >
                Lihat Analisis <span>→</span>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-100 hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">Stok Rendah</p>
                <h3 className="text-3xl font-bold text-orange-500 mt-1">{dashboardData.metrics.lowStockItems}</h3>
              </div>
              <div className="p-3 bg-gradient-to-br from-orange-50 to-orange-100 rounded-full">
                <FaExclamationTriangle className="text-orange-500 w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <Link 
                href="/purchasing?tab=defecta"
                className="text-xs text-orange-500 hover:text-orange-600 font-medium inline-flex items-center gap-1"
              >
                Lihat Defecta <span>→</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <Card className="lg:col-span-2 border-red-100 hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-red-700">Pesanan Terbaru</CardTitle>
            <CardDescription>Daftar pesanan pembelian terbaru</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left border-b border-red-100">
                    <th className="pb-2 font-medium text-gray-500 text-sm">No. PO</th>
                    <th className="pb-2 font-medium text-gray-500 text-sm">Supplier</th>
                    <th className="pb-2 font-medium text-gray-500 text-sm">Tanggal</th>
                    <th className="pb-2 font-medium text-gray-500 text-sm">Total</th>
                    <th className="pb-2 font-medium text-gray-500 text-sm">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentOrders.map((order: any, index: number) => (
                    <tr key={index} className="border-b border-red-50 last:border-0">
                      <td className="py-2.5 text-sm">
                        <Link href={`/purchasing/orders/${order.id}`} className="text-red-600 hover:underline">
                          {order.id}
                        </Link>
                      </td>
                      <td className="py-2.5 text-sm">{order.supplier}</td>
                      <td className="py-2.5 text-sm">{new Date(order.date).toLocaleDateString('id-ID')}</td>
                      <td className="py-2.5 text-sm">{formatCurrency(order.total)}</td>
                      <td className="py-2.5 text-sm">
                        <span className={`
                          px-2 py-1 rounded-full text-xs font-medium
                          ${order.status === 'completed' ? 'bg-green-100 text-green-700' : ''}
                          ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : ''}
                          ${order.status === 'sent' ? 'bg-blue-100 text-blue-700' : ''}
                          ${order.status === 'partial' ? 'bg-orange-100 text-orange-700' : ''}
                          ${order.status === 'cancelled' ? 'bg-red-100 text-red-700' : ''}
                        `}>
                          {order.status === 'completed' ? 'Selesai' : ''}
                          {order.status === 'pending' ? 'Pending' : ''}
                          {order.status === 'sent' ? 'Terkirim' : ''}
                          {order.status === 'partial' ? 'Sebagian' : ''}
                          {order.status === 'cancelled' ? 'Dibatalkan' : ''}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 text-center">
                <Link 
                  href="/purchasing?tab=history"
                  className="text-sm text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                >
                  Lihat Semua Pesanan <span>→</span>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Status Chart */}
        <Card className="border-red-100 hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-red-700">Status Pesanan</CardTitle>
            <CardDescription>Distribusi pesanan berdasarkan status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboardData.ordersByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {dashboardData.ordersByStatus.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} Pesanan`, '']} />
                  <Legend 
                    align="center" 
                    verticalAlign="bottom" 
                    layout="horizontal" 
                    formatter={(value) => <span className="text-xs">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Spending Chart */}
      <Card className="border-red-100 hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg text-red-700">Pengeluaran Bulanan</CardTitle>
          <CardDescription>Total pembelian per bulan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dashboardData.monthlySpendings}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f1" />
                <XAxis dataKey="month" />
                <YAxis 
                  tickFormatter={(value) => 
                    new Intl.NumberFormat('id-ID', {
                      notation: 'compact',
                      compactDisplay: 'short',
                      style: 'currency',
                      currency: 'IDR'
                    }).format(value)
                  }
                />
                <Tooltip 
                  formatter={(value: any) => [formatCurrency(value), 'Total Pengeluaran']}
                  labelFormatter={(label) => `Bulan ${label}`}
                />
                <Bar 
                  dataKey="amount" 
                  name="Pengeluaran"
                  fill="#ef4444"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PurchasingDashboard;
