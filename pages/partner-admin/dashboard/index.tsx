import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { 
  FaStore, FaUsers, FaCreditCard, FaExclamationTriangle, 
  FaBoxOpen, FaChartLine, FaCalendarCheck, FaArrowUp, FaArrowDown 
} from 'react-icons/fa';

// Dynamically import chart components
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

// Stats Card Component
const StatsCard = ({ title, value, icon, change, changeType, footer }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold">{value}</h3>
          {change && (
            <p className={`text-xs flex items-center mt-2 ${changeType === 'positive' ? 'text-green-500' : 'text-red-500'}`}>
              {changeType === 'positive' ? <FaArrowUp className="mr-1" /> : <FaArrowDown className="mr-1" />}
              {change}
            </p>
          )}
        </div>
        <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center text-red-500">
          {icon}
        </div>
      </div>
      {footer && <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">{footer}</div>}
    </div>
  );
};

// Alert Component
const AlertCard = ({ title, items, type = 'warning' }) => {
  const getColorClass = () => {
    switch(type) {
      case 'danger': return 'bg-red-50 border-red-200 text-red-700';
      case 'warning': return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      case 'success': return 'bg-green-50 border-green-200 text-green-700';
      default: return 'bg-yellow-50 border-yellow-200 text-yellow-700';
    }
  };
  
  return (
    <div className={`rounded-lg shadow-sm p-4 border ${getColorClass()}`}>
      <div className="flex items-center mb-3">
        <FaExclamationTriangle className="mr-2" />
        <h3 className="font-bold">{title}</h3>
      </div>
      <ul className="space-y-2 text-sm">
        {items.map((item, index) => (
          <li key={index} className="flex items-center justify-between">
            <span>{item.text}</span>
            {item.action && (
              <button className="underline text-xs hover:no-underline">{item.action}</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

const PartnerAdminDashboard = () => {
  // Mock data would normally come from an API
  const [stats, setStats] = useState({
    partnerPharmacies: { total: 0, change: '+0%' },
    activeSubscriptions: { total: 0, change: '+0%' },
    pendingPayments: { total: 0, value: 0 },
    inventory: { total: 0, lowStock: 0 }
  });
  
  const [alerts, setAlerts] = useState([]);
  const [revenueData, setRevenueData] = useState({ series: [], categories: [] });
  const [partnerActivity, setPartnerActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Fetch data
  useEffect(() => {
    // This would be an API call in production
    const fetchData = async () => {
      setIsLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      setStats({
        partnerPharmacies: { total: 85, change: '+12%' },
        activeSubscriptions: { total: 72, change: '+8%' },
        pendingPayments: { total: 15, value: 28500000 },
        inventory: { total: 8750, lowStock: 127 }
      });
      
      setAlerts([
        { 
          title: 'Pembayaran Jatuh Tempo',
          type: 'warning',
          items: [
            { text: 'Apotek Sehat Selalu - 3 hari lagi', action: 'Kirim Pengingat' },
            { text: 'Farmasi Utama - 5 hari lagi', action: 'Kirim Pengingat' }
          ]
        },
        {
          title: 'Pembayaran Terlambat',
          type: 'danger',
          items: [
            { text: 'Apotek Jaya Abadi - 2 hari terlambat', action: 'Hubungi' },
            { text: 'Kimia Farma Cabang X - 7 hari terlambat', action: 'Hubungi' }
          ]
        }
      ]);
      
      setRevenueData({
        series: [
          {
            name: 'Pendapatan',
            data: [182000000, 165000000, 192000000, 210000000, 208000000, 225000000]
          }
        ],
        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']
      });
      
      setPartnerActivity([
        { name: 'Apotek Sehat Selalu', action: 'Perpanjang langganan', date: '15 Apr 2025', value: 'Rp 1.500.000' },
        { name: 'Kimia Farma Cabang X', action: 'Upgrade paket', date: '12 Apr 2025', value: 'Rp 2.250.000' },
        { name: 'Farmasi Utama', action: 'Pembayaran invoice', date: '10 Apr 2025', value: 'Rp 1.750.000' },
        { name: 'Apotek Medika Sentosa', action: 'Partner baru', date: '08 Apr 2025', value: 'Rp 1.500.000' }
      ]);
      
      setIsLoading(false);
    };
    
    fetchData();
  }, []);
  
  // Format currency
  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Dashboard Admin Partner</h1>
          <div className="flex space-x-2">
            <select className="border border-gray-300 rounded-md px-3 py-1.5 bg-white text-sm">
              <option>30 Hari Terakhir</option>
              <option>90 Hari Terakhir</option>
              <option>Tahun Ini</option>
              <option>Semua Waktu</option>
            </select>
            <button className="bg-red-600 text-white px-4 py-1.5 rounded-md text-sm hover:bg-red-700">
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
                title="Pending Payment" 
                value={stats.pendingPayments.total} 
                icon={<FaExclamationTriangle className="h-6 w-6" />} 
                footer={formatRupiah(stats.pendingPayments.value)}
              />
              <StatsCard 
                title="Inventori Produk" 
                value={stats.inventory.total} 
                icon={<FaBoxOpen className="h-6 w-6" />} 
                footer={`${stats.inventory.lowStock} produk stok rendah`}
              />
            </div>
            
            {/* Charts and Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Revenue Chart - Takes up 2/3 of the width on large screens */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-4">Pendapatan Subscription</h2>
                {typeof window !== 'undefined' && (
                  <Chart 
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
                      colors: ['#ef4444'],
                      fill: {
                        type: 'gradient',
                        gradient: {
                          shadeIntensity: 1,
                          opacityFrom: 0.7,
                          opacityTo: 0.2,
                          stops: [0, 90, 100]
                        }
                      },
                      xaxis: {
                        categories: revenueData.categories
                      },
                      yaxis: {
                        labels: {
                          formatter: function (value) {
                            return (value / 1000000) + ' Jt';
                          }
                        }
                      },
                      tooltip: {
                        y: {
                          formatter: function (value) {
                            return formatRupiah(value);
                          }
                        }
                      }
                    }}
                    series={revenueData.series}
                    type="area"
                    height={300}
                  />
                )}
              </div>
              
              {/* Alerts - Takes up 1/3 of the width on large screens */}
              <div className="space-y-4">
                {alerts.map((alert, index) => (
                  <AlertCard 
                    key={index}
                    title={alert.title}
                    items={alert.items}
                    type={alert.type}
                  />
                ))}
              </div>
            </div>
            
            {/* Recent Partner Activity */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Aktivitas Partner Terbaru</h2>
                <button className="text-sm text-red-600 hover:underline">Lihat Semua</button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Partner
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aktivitas
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tanggal
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nilai
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {partnerActivity.map((activity, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center text-red-500 mr-3">
                              <FaStore className="h-4 w-4" />
                            </div>
                            <div className="text-sm font-medium text-gray-900">{activity.name}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {activity.action}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {activity.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                          {activity.value}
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
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default PartnerAdminDashboard;
