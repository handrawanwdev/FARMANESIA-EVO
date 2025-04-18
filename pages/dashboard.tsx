import React, { useState, useEffect } from "react";
import type { NextPage } from "next";
import dynamic from "next/dynamic";
import { FaChartLine, FaBoxOpen, FaShoppingCart, FaUsers, FaMoneyBillWave, FaCalendarAlt, FaLock } from "react-icons/fa";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Import layout component with dynamic import
const FarmanesiaDashboardLayout = dynamic(
  () => import("@/components/layouts/farmanesia-dashboard-layout"),
  { ssr: false }
);

const Dashboard: NextPage = () => {
  // Role-based redirects following the system's URL structure
  const [userRole, setUserRole] = useState<string>("ADMIN");
  const [redirectPath, setRedirectPath] = useState<string>("/dashboard");
  
  useEffect(() => {
    switch(userRole) {
      case "ADMIN":
        setRedirectPath("/admins/dashboard");
        break;
      case "MANAGER":
        setRedirectPath("/admin/dashboard");
        break;
      case "PHARMACIST":
        setRedirectPath("/inventory");
        break;
      case "CASHIER":
        setRedirectPath("/pos/kasir");
        break;
      default:
        setRedirectPath("/dashboard");
    }
  }, [userRole]);
  
  // Get current date and time
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  
  // Update current time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);
  
  // Format date options with correct TypeScript types
  const dateOptions: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  
  // Sample data for transaction chart
  const transactionData = [
    { name: '1 Apr', total: 4000, penjualan: 3200, keuntungan: 1800 },
    { name: '5 Apr', total: 3000, penjualan: 1900, keuntungan: 1200 },
    { name: '10 Apr', total: 5000, penjualan: 4300, keuntungan: 2400 },
    { name: '15 Apr', total: 2780, penjualan: 2100, keuntungan: 1000 },
    { name: '20 Apr', total: 1890, penjualan: 1500, keuntungan: 950 },
    { name: '25 Apr', total: 2390, penjualan: 2000, keuntungan: 1100 },
    { name: 'Hari Ini', total: 3490, penjualan: 3000, keuntungan: 1700 },
  ];
  
  // Quick summary metrics for the header boxes
  const summaryMetrics = [
    { 
      id: 1, 
      title: 'Total Penjualan', 
      value: 'Rp 45.280.000', 
      subtitle: 'Bulan ini',
      change: '+3.2%', 
      changeText: 'vs bulan lalu',
      changeType: 'positive', 
      icon: <FaMoneyBillWave className="w-6 h-6" />, 
      iconClass: 'from-orange-500 to-amber-500'
    },
    { 
      id: 2, 
      title: 'Stok Menipis', 
      value: '18', 
      subtitle: 'Produk perlu pemesanan',
      change: '+4%', 
      changeText: 'dari minggu lalu',
      changeType: 'negative', 
      icon: <FaBoxOpen className="w-6 h-6" />, 
      iconClass: 'from-amber-500 to-orange-500'
    },
    { 
      id: 3, 
      title: 'Transaksi Hari Ini', 
      value: '38', 
      subtitle: 'Per tanggal hari ini',
      change: '+1.8%', 
      changeText: 'vs kemarin',
      changeType: 'positive', 
      icon: <FaShoppingCart className="w-6 h-6" />, 
      iconClass: 'from-blue-500 to-indigo-500'
    },
    { 
      id: 4, 
      title: 'Pelanggan Aktif', 
      value: '364', 
      subtitle: 'Total pelanggan aktif',
      change: '+2.4%', 
      changeText: 'vs bulan lalu',
      changeType: 'positive', 
      icon: <FaUsers className="w-6 h-6" />, 
      iconClass: 'from-emerald-500 to-green-500'
    },
  ];
  
  // Activities data
  const recentActivities = [
    { id: 1, type: 'transaction', message: 'Transaksi baru: #INV2023001', time: '5 menit yang lalu' },
    { id: 2, type: 'inventory', message: 'Stok produk Paracetamol menipis', time: '32 menit yang lalu' },
    { id: 3, type: 'user', message: 'Pengguna baru terdaftar: John Doe', time: '1 jam yang lalu' },
    { id: 4, type: 'transaction', message: 'Laporan harian telah dibuat', time: '3 jam yang lalu' },
    { id: 5, type: 'transaction', message: 'Pembayaran dikonfirmasi: #INV2023089', time: '4 jam yang lalu' },
  ];
  
  return (
    <FarmanesiaDashboardLayout title="Dashboard">
      <div className="bg-gray-50 min-h-screen pb-6">
        {/* Welcome section */}
        <div className="p-5 mx-6 mt-6 mb-6 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold mb-1">Selamat Datang, {userRole === "ADMIN" ? "Super Admin" : userRole === "MANAGER" ? "Manager" : userRole === "PHARMACIST" ? "Apoteker" : userRole === "CASHIER" ? "Kasir" : "Admin"}</h1>
              <p className="text-white/80">
                {currentDateTime.toLocaleDateString('id-ID', dateOptions)}
              </p>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <div className="text-right">
                <div className="text-white/80 text-sm">Status Akses</div>
                <div className="flex items-center space-x-1">
                  <span className="h-2 w-2 bg-green-400 rounded-full inline-block"></span>
                  <span className="font-medium flex items-center">
                    {userRole === "ADMIN" ? (
                      <>
                        <FaLock className="mr-1" size={10} /> Akses Penuh
                      </>
                    ) : (
                      <>Akses {userRole}</>
                    )}
                  </span>
                </div>
              </div>
              <div className="h-12 w-12 bg-white/20 rounded-lg flex items-center justify-center">
                <FaCalendarAlt className="text-white" size={20} />
              </div>
            </div>
          </div>
        </div>
        
        {/* Business Summary Cards with modern design */}
        <div className="mb-6 px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-2 mb-6">
            {summaryMetrics.map((metric) => (
              <div key={metric.id} className="bg-white rounded-xl border border-orange-100 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md hover:border-orange-200 hover:scale-102 relative group">
                {/* Decorative background effects */}
                <div className="absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 bg-gradient-to-br from-amber-300/20 to-orange-300/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute bottom-0 left-0 w-16 h-16 -ml-4 -mb-4 bg-gradient-to-tr from-orange-400/20 to-amber-400/20 blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="p-5 flex items-start justify-between relative z-10">
                  <div>
                    <p className="text-orange-700 text-xs uppercase tracking-wider font-medium mb-1">{metric.title}</p>
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">{metric.value}</h3>
                    <p className="text-xs text-orange-600/70 font-medium">{metric.subtitle}</p>
                    <div className="mt-3 flex items-center">
                      <span className={`flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${metric.changeType === 'positive' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" className="h-2.5 w-2.5 mr-1" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                          <path d="M34.9 289.5l-22.2-22.2c-9.4-9.4-9.4-24.6 0-33.9L207 39c9.4-9.4 24.6-9.4 33.9 0l194.3 194.3c9.4 9.4 9.4 24.6 0 33.9L413 289.4c-9.5 9.5-25 9.3-34.3-.4L264 168.6V456c0 13.3-10.7 24-24 24h-32c-13.3 0-24-10.7-24-24V168.6L69.2 289.1c-9.3 9.8-24.8 10-34.3.4z"></path>
                        </svg>
                        {metric.change} {metric.changeText}
                      </span>
                    </div>
                  </div>
                  <div className={`bg-gradient-to-r ${metric.iconClass} text-white p-3 rounded-lg shadow-md relative group-hover:shadow-lg transition-all duration-300 transform group-hover:scale-110`}>
                    {metric.icon}
                    <div className="absolute -right-1 -top-1 w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </div>
                <div className="h-2 bg-gradient-to-r from-orange-500 to-amber-500 animate-gradient-x"></div>
              </div>
            ))}
          </div>
          
          {/* Transactions Area Chart */}
          <div className="bg-white rounded-xl border border-orange-100 shadow-sm overflow-hidden mb-6">
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-800">Grafik Transaksi</h2>
                <div className="flex space-x-2">
                  <button className="text-xs px-3 py-1 rounded-full bg-orange-100 text-orange-700 font-medium">Minggu Ini</button>
                  <button className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 font-medium">Bulan Ini</button>
                  <button className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 font-medium">Tahun Ini</button>
                </div>
              </div>
              
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={transactionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorPenjualan" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorKeuntungan" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{fontSize: 12}} stroke="#94a3b8" />
                    <YAxis tick={{fontSize: 12}} stroke="#94a3b8" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'white',
                        borderRadius: '0.5rem',
                        border: '1px solid #fed7aa',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                      }}
                      labelStyle={{ fontWeight: 'bold', color: '#1e293b' }}
                      itemStyle={{ padding: '2px 0' }}
                      formatter={(value) => [`Rp ${value.toLocaleString('id-ID')}`, null]}
                    />
                    <Area type="monotone" dataKey="total" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorTotal)" name="Total Transaksi" />
                    <Area type="monotone" dataKey="penjualan" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorPenjualan)" name="Penjualan" />
                    <Area type="monotone" dataKey="keuntungan" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorKeuntungan)" name="Keuntungan" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="flex justify-center space-x-6 mt-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-orange-500 mr-2"></div>
                  <span className="text-sm text-gray-600">Total Transaksi</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                  <span className="text-sm text-gray-600">Penjualan</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                  <span className="text-sm text-gray-600">Keuntungan</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main content area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-6 mb-6">
          {/* Main dashboard component - takes up 2 columns */}
          <div className="lg:col-span-2">
            {/* Activity sidebar */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-5">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Aktivitas Terbaru</h2>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start border-b border-gray-100 pb-3">
                    <div className="bg-orange-100 rounded-md p-2 mr-3">
                      {activity.type === 'transaction' && <FaShoppingCart className="text-orange-600" size={14} />}
                      {activity.type === 'inventory' && <FaBoxOpen className="text-orange-600" size={14} />}
                      {activity.type === 'user' && <FaUsers className="text-orange-600" size={14} />}
                      {activity.type === 'report' && <FaChartLine className="text-orange-600" size={14} />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-800">{activity.message}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <button className="w-full py-2 px-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-md text-sm font-medium hover:from-orange-600 hover:to-amber-600 transition-all shadow-sm hover:shadow-md">Tampilkan Semua Aktivitas</button>
              </div>
            </div>
          </div>
          
          {/* Sidebar column - takes up 1 column */}
          <div className="lg:col-span-1">
            {/* Online Staff Card */}
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <div className="h-2 w-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                Petugas Online
              </h2>
              <div className="space-y-3">
                <div className="flex items-center p-2 hover:bg-gray-50 rounded-md transition-colors">
                  <div className="relative">
                    <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-medium">DS</div>
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="font-medium text-gray-800 text-sm">Dr. Sintya</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="font-medium text-blue-600">Cabang Pusat</span>
                      <span className="mx-1">•</span>
                      <span>Shift Pagi</span>
                    </div>
                  </div>
                  <div className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-medium">Apoteker</div>
                </div>
                
                <div className="flex items-center p-2 hover:bg-gray-50 rounded-md transition-colors">
                  <div className="relative">
                    <div className="h-10 w-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-medium">RA</div>
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="font-medium text-gray-800 text-sm">Ratna Ayu</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="font-medium text-blue-600">Cabang Utara</span>
                      <span className="mx-1">•</span>
                      <span>Shift Siang</span>
                    </div>
                  </div>
                  <div className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-xs font-medium">Kasir</div>
                </div>
                
                <div className="flex items-center p-2 hover:bg-gray-50 rounded-md transition-colors">
                  <div className="relative">
                    <div className="h-10 w-10 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full flex items-center justify-center text-white font-medium">BD</div>
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="font-medium text-gray-800 text-sm">Budi Darmawan</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="font-medium text-blue-600">Cabang Timur</span>
                      <span className="mx-1">•</span>
                      <span>Shift Malam</span>
                    </div>
                  </div>
                  <div className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-xs font-medium">Admin</div>
                </div>
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-100">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Total Petugas Online:</span>
                  <span className="font-medium text-gray-800">3 dari 12</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default Dashboard;
