import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  FaHome, FaCashRegister, FaBoxes, FaChartLine, FaUsers, 
  FaCog, FaBars, FaChevronLeft, FaChevronRight, FaSignOutAlt, 
  FaMoneyBillWave, FaShoppingCart, FaStore, FaUserCog
} from 'react-icons/fa';
import useBranchInfo from '@/hooks/useBranchInfo';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SidebarItemProps {
  icon: React.ReactNode;
  title: string;
  collapsed: boolean;
  isActive: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  title,
  collapsed,
  isActive,
  onClick,
}) => {
  return (
    <li>
      <button
        onClick={onClick}
        className={`w-full flex items-center p-3 ${
          isActive ? 'bg-red-600/30' : 'hover:bg-red-600/20'
        } transition-colors duration-200`}
      >
        <span className="inline-flex items-center justify-center w-8">
          {icon}
        </span>
        {!collapsed && <span className="ml-2">{title}</span>}
      </button>
    </li>
  );
};

const ModulePos = () => {
  const router = useRouter();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState('dashboard');
  const { branchInfo, isLoading } = useBranchInfo();

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div 
        className={`${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        } bg-gradient-to-b from-red-500 to-orange-500 text-white transition-all duration-300 ease-in-out`}
      >
        <div className="flex items-center justify-between p-4 border-b border-red-400">
          <div className={`${isSidebarCollapsed ? 'hidden' : 'block'}`}>
            <h2 className="font-bold text-xl">POS System</h2>
            <p className="text-sm font-light text-white/80">{branchInfo?.name || 'Loading branch...'}</p>
          </div>
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-2 rounded-full hover:bg-red-400/20"
          >
            {isSidebarCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
          </button>
        </div>

        <nav className="mt-4">
          <ul>
            <SidebarItem
              icon={<FaHome size={20} />}
              title="Dashboard"
              collapsed={isSidebarCollapsed}
              isActive={activeNavItem === 'dashboard'}
              onClick={() => {
                setActiveNavItem('dashboard');
                handleNavigation('/pos');
              }}
            />
            <SidebarItem
              icon={<FaCashRegister size={20} />}
              title="Kasir"
              collapsed={isSidebarCollapsed}
              isActive={activeNavItem === 'kasir'}
              onClick={() => {
                setActiveNavItem('kasir');
                handleNavigation('/pos/kasir');
              }}
            />
            <SidebarItem
              icon={<FaBoxes size={20} />}
              title="Inventory"
              collapsed={isSidebarCollapsed}
              isActive={activeNavItem === 'inventory'}
              onClick={() => {
                setActiveNavItem('inventory');
                handleNavigation('/inventory');
              }}
            />
            <SidebarItem
              icon={<FaChartLine size={20} />}
              title="Laporan"
              collapsed={isSidebarCollapsed}
              isActive={activeNavItem === 'reports'}
              onClick={() => {
                setActiveNavItem('reports');
                handleNavigation('/pos/reports');
              }}
            />
            <SidebarItem
              icon={<FaUsers size={20} />}
              title="Pelanggan"
              collapsed={isSidebarCollapsed}
              isActive={activeNavItem === 'customers'}
              onClick={() => {
                setActiveNavItem('customers');
                handleNavigation('/pos/customers');
              }}
            />
            <SidebarItem
              icon={<FaCog size={20} />}
              title="Pengaturan"
              collapsed={isSidebarCollapsed}
              isActive={activeNavItem === 'settings'}
              onClick={() => {
                setActiveNavItem('settings');
                handleNavigation('/pos/settings');
              }}
            />
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-red-400">
          <button
            onClick={() => router.push('/login')}
            className="flex items-center justify-center p-2 w-full rounded-md hover:bg-red-400/20"
          >
            <FaSignOutAlt size={20} />
            {!isSidebarCollapsed && <span className="ml-2">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="lg:hidden mr-2 p-2 rounded-md hover:bg-gray-100"
            >
              <FaBars />
            </button>
            <h1 className="text-xl font-semibold text-gray-800">POS Dashboard</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 hidden md:inline-block">
              <span className="font-bold text-red-600">{branchInfo?.name || 'Loading branch...'}</span>
            </span>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white">
              <FaUserCog />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Transaksi Hari Ini</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">0</div>
                <p className="text-xs text-gray-500 mt-1">Total transaksi hari ini</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Pendapatan Hari Ini</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">Rp 0</div>
                <p className="text-xs text-gray-500 mt-1">Total pendapatan hari ini</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Status Shift</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-medium text-gray-800">Tidak Aktif</div>
                <Button className="mt-3 bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700">
                  Mulai Shift
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Grafik Penjualan (Demo)</CardTitle>
                </CardHeader>
                <CardContent className="h-80 flex items-center justify-center bg-gray-50">
                  <div className="text-center text-gray-500">
                    <FaChartLine className="mx-auto mb-2 text-red-500" size={40} />
                    <p>Grafik penjualan akan ditampilkan di sini</p>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Top Produk (Demo)</CardTitle>
                </CardHeader>
                <CardContent className="h-80 flex items-center justify-center bg-gray-50">
                  <div className="text-center text-gray-500">
                    <FaShoppingCart className="mx-auto mb-2 text-orange-500" size={40} />
                    <p>Daftar produk terlaris akan ditampilkan di sini</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Left Sidebar */}
      <div 
        className={`fixed left-0 top-0 h-full bg-white shadow-md z-20 transition-all duration-300 ${
          isSidebarCollapsed ? 'w-[70px]' : 'w-64'
        }`}
      >
        {/* Sidebar Toggle Button */}
        <div className="absolute -right-3 top-6 z-30">
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="bg-white rounded-full p-1.5 shadow-md text-orange-500 hover:text-orange-600 transition-all duration-300"
          >
            {isSidebarCollapsed ? (
              <FaChevronRight className="h-4 w-4" />
            ) : (
              <FaChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>
        
        {/* Sidebar Header with Logo */}
        <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} p-4 border-b border-gray-100`}>
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-orange-500 to-amber-600 text-white h-10 w-10 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
              <FaStore className="h-5 w-5" />
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden">
                <h1 className="text-lg font-bold bg-gradient-to-r from-orange-500 to-amber-600 bg-clip-text text-transparent truncate">
                  {isLoading ? 'FARMAX' : branchInfo?.name || 'FARMAX'}
                </h1>
                <p className="text-xs text-gray-500 truncate">
                  {isLoading ? 'POS System' : branchInfo?.type || 'POS System'}
                </p>
              </div>
            )}
          </div>
        </div>
        
        {/* Sidebar Menu */}
        <div className="p-3">
          <ul className="space-y-2">
            {[
              { icon: <FaHome size={18} />, title: 'Dashboard', path: '/dashboard' },
              { icon: <FaCashRegister size={18} />, title: 'POS', path: '/pos', active: true },
              { icon: <FaBoxes size={18} />, title: 'Inventory', path: '/inventory' },
              { icon: <FaClipboardList size={18} />, title: 'Orders', path: '/orders' },
              { icon: <FaChartBar size={18} />, title: 'Reports', path: '/reports' },
              { icon: <FaUsers size={18} />, title: 'Customers', path: '/customers' },
              { icon: <FaMoneyBillWave size={18} />, title: 'Finance', path: '/finance' },
              { icon: <FaCog size={18} />, title: 'Settings', path: '/settings' },
            ].map((item, index) => (
              <li key={index}>
                <Link 
                  href={item.path} 
                  className={`flex items-center ${!isSidebarCollapsed ? 'justify-start' : 'justify-center'} p-2.5 rounded-lg text-sm transition-all duration-200 ${
                    item.active 
                      ? 'bg-gradient-to-r from-orange-500/10 to-amber-500/10 text-orange-600 border-l-2 border-orange-500' 
                      : 'text-gray-600 hover:bg-orange-50'
                  }`}
                  onMouseEnter={() => setSidebarHoverItem(item.title)}
                  onMouseLeave={() => setSidebarHoverItem(null)}
                >
                  <div className={`${item.active ? 'text-orange-500' : 'text-gray-500'}`}>
                    {item.icon}
                  </div>
                  
                  {!isSidebarCollapsed && (
                    <span className="ml-3 truncate">{item.title}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Tooltips for collapsed sidebar */}
        {isSidebarCollapsed && sidebarHoverItem && (
          <div className="fixed left-[70px] top-0 mt-[58px] ml-1 bg-white px-3 py-1.5 rounded-md shadow-md text-sm font-medium z-50 pointer-events-none">
            {sidebarHoverItem}
            <div className="absolute left-0 top-1/2 transform -translate-x-1 -translate-y-1/2 border-8 border-transparent border-r-white"></div>
          </div>
        )}
      </div>
      
      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 overflow-y-auto ${isSidebarCollapsed ? 'ml-[70px]' : 'ml-64'}`}>
        {/* Page Content */}
        <div className="container mx-auto max-w-[1280px] p-6">
          {/* Pharmacy Name and Logo Header */}
          <div className="flex items-center justify-between mb-8 relative">
            {/* Decorative elements */}
            <div className="absolute -top-8 -left-8 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-amber-500/5 rounded-full blur-md"></div>
            <div className="absolute top-1/2 -translate-y-1/2 -left-4 w-1.5 h-10 bg-gradient-to-b from-orange-400 to-amber-500 rounded-full"></div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-orange-500/5 to-amber-500/10 rounded-full blur-xl"></div>
            
            {/* Small decorative dots */}
            <div className="absolute top-1 left-40 w-1.5 h-1.5 bg-orange-500 rounded-full opacity-60"></div>
            <div className="absolute top-12 left-36 w-1 h-1 bg-amber-500 rounded-full opacity-40"></div>
            <div className="absolute top-6 right-40 w-1.5 h-1.5 bg-orange-500 rounded-full opacity-50"></div>
            <div className="absolute bottom-1 right-32 w-1 h-1 bg-amber-500 rounded-full opacity-30"></div>
            
            <div className="flex items-center gap-4 relative z-10">
              {/* Logo with decorative ring */}
              <div className="relative">
                <div className="absolute inset-0 w-14 h-14 bg-gradient-to-br from-orange-400/20 to-amber-500/30 rounded-full blur-sm animate-pulse-slow"></div>
                <div className="relative bg-gradient-to-br from-orange-500 to-amber-600 text-white h-12 w-12 rounded-xl flex items-center justify-center shadow-md z-10">
                  <FaStore className="h-6 w-6" />
                </div>
                
                {/* Decorative corner dots */}
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-400 rounded-full"></div>
                <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-amber-400 rounded-full"></div>
              </div>
              
              <div className="relative">
                {/* Decorative line above text */}
                <div className="absolute -top-3 left-0 w-12 h-0.5 bg-gradient-to-r from-orange-400 to-transparent rounded-full"></div>
                
                <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-amber-600 bg-clip-text text-transparent">
                  {isLoading ? 'FARMAX' : branchInfo?.name || 'FARMAX'}
                </h1>
                <p className="text-sm text-gray-600">{isLoading ? 'Apotek & Retail Farmasi' : branchInfo?.type || 'Apotek & Retail Farmasi'}</p>
                
                {/* Decorative line below text */}
                <div className="absolute -bottom-2 right-0 w-16 h-0.5 bg-gradient-to-r from-transparent to-amber-500 rounded-full"></div>
              </div>
            </div>
            
            <div className="text-right relative z-10">
              {/* Decorative corner */}
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-orange-500/20 to-amber-400/10 rounded-br-xl"></div>
              
              <p className="text-sm font-medium text-gray-800">Sabtu, 29 Maret 2025</p>
              <p className="text-xs text-gray-500">Shift: Pagi (08:00 - 17:00)</p>
              
              {/* Decorative line below date */}
              <div className="absolute -bottom-2 right-0 w-20 h-0.5 bg-gradient-to-r from-amber-400 to-orange-500/50 rounded-full"></div>
            </div>
          </div>
          
          {/* Welcome Section with Modern Design */}
          <div className="rounded-xl shadow-md mb-8 overflow-hidden">
            <div className="relative h-32">
              {/* New gradient background matching the image */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-500 to-rose-500">
                {/* Circular decorative element */}
                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 h-24 w-24 bg-white/10 rounded-full blur-xl"></div>
                
                {/* Small decorative bars in top right */}
                <div className="absolute top-6 right-6 flex space-x-2">
                  <div className="h-1 w-6 bg-white/30 rounded-full"></div>
                  <div className="h-1 w-10 bg-white/30 rounded-full"></div>
                  <div className="h-1 w-4 bg-white/30 rounded-full"></div>
                </div>
              </div>
              
              <div className="relative p-6 z-10 h-full flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-xl font-bold text-white">Selamat Datang, Admin</h1>
                  <p className="text-white/80 text-sm mt-1">Point of Sale dashboard untuk mengelola penjualan dan inventori toko Anda.</p>
                </div>
                
                <div className="mt-4 md:mt-0 flex gap-2">
                  <Link href="/pos/kasir">
                    <Button className="bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 shadow-sm hover:shadow-md border-0 text-xs py-2 h-9 transition-all duration-300">
                      <FaCashRegister className="mr-1.5 h-3.5 w-3.5" /> Mulai Transaksi Baru
                    </Button>
                  </Link>
                  <Button 
                    className="bg-white/20 backdrop-blur-sm border border-white/30 hover:bg-white/30 text-white shadow-sm hover:shadow text-xs py-2 h-9 transition-all duration-300"
                    onClick={() => setIsShiftModalOpen(true)}
                  >
                    <FaPowerOff className="mr-1.5 h-3.5 w-3.5 text-white" /> Tutup Shift
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Menu Grid */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-800 flex items-center">
                <span className="w-1 h-4 bg-gradient-to-b from-orange-400 to-amber-500 rounded-full mr-2"></span>
                Menu Cepat
              </h2>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <MenuItem 
                icon={<FaCashRegister size={20} />}
                title="Kasir"
                subtitle="Proses transaksi"
                href="/pos/kasir"
                color="orange"
              />
              <MenuItem 
                icon={<FaBoxes size={20} />}
                title="Produk"
                subtitle="Kelola barang"
                href="/inventory"
                color="blue"
              />
              <MenuItem 
                icon={<FaChartBar size={20} />}
                title="Laporan"
                subtitle="Analisis data"
                href="/reports"
                color="purple"
              />
              <MenuItem 
                icon={<FaFileInvoiceDollar size={20} />}
                title="Transaksi"
                subtitle="Riwayat order"
                href="/pos/transactions"
                color="green"
              />
              <MenuItem 
                icon={<FaPercentage size={20} />}
                title="Diskon"
                subtitle="Promo & diskon"
                href="/pos/discounts"
                color="red"
              />
              <MenuItem 
                icon={<FaUsers size={20} />}
                title="Pelanggan"
                subtitle="Data customer"
                href="/customers"
                color="orange"
              />
            </div>
          </div>
          
          {/* New Metrics Grid */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-800 flex items-center">
                <span className="w-1 h-4 bg-gradient-to-b from-orange-400 to-amber-500 rounded-full mr-2"></span>
                Ringkasan Hari Ini
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Transaction Count Card */}
              <Card className="overflow-hidden border-0 shadow-md">
                <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-400"></div>
                <CardContent className="p-4 pt-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">Total Transaksi</p>
                      <div className="flex items-baseline gap-1">
                        <h3 className="text-xl font-bold text-gray-800">{dailySales.transactionCount}</h3>
                        <span className="text-xs font-medium text-green-600 flex items-center">
                          <FaArrowUp className="h-2.5 w-2.5 mr-0.5" />
                          18%
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-600 mt-1">
                        {formatRupiah(dailySales.totalSales)}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 shadow-sm">
                      <FaReceipt className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 flex items-center">
                      <FaArrowUp className="h-2.5 w-2.5 mr-1 text-green-500" />
                      <span className="font-medium">+5</span> dari kemarin
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Cash in Register Card */}
              <Card className="overflow-hidden border-0 shadow-md">
                <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-400"></div>
                <CardContent className="p-4 pt-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">Kas di Mesin Kasir</p>
                      <div className="flex items-baseline gap-1">
                        <h3 className="text-xl font-bold text-gray-800">{formatRupiah(4250000)}</h3>
                      </div>
                      <p className="text-sm font-medium text-gray-600 mt-1">
                        Terakhir update: 15:30
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 shadow-sm">
                      <FaMoneyBillWave className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 flex items-center">
                      <FaCheckCircle className="h-2.5 w-2.5 mr-1 text-green-500" />
                      Jumlah sesuai dengan transaksi
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Average Transaction Card */}
              <Card className="overflow-hidden border-0 shadow-md">
                <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-400"></div>
                <CardContent className="p-4 pt-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">Rata-rata Transaksi</p>
                      <div className="flex items-baseline gap-1">
                        <h3 className="text-xl font-bold text-gray-800">{formatRupiah(dailySales.averageSales)}</h3>
                        <span className="text-xs font-medium text-green-600 flex items-center">
                          <FaArrowUp className="h-2.5 w-2.5 mr-0.5" />
                          5%
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-600 mt-1">
                        Per transaksi
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 shadow-sm">
                      <FaCalculator className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 flex items-center">
                      <span className="font-medium">{dailySales.transactionCount}</span> transaksi hari ini
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Stagnant Products Card */}
              <Card className="overflow-hidden border-0 shadow-md">
                <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-400"></div>
                <CardContent className="p-4 pt-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-1">Produk Tidak Bergerak</p>
                      <div className="flex items-baseline gap-1">
                        <h3 className="text-xl font-bold text-gray-800">24</h3>
                        <span className="text-xs font-medium text-amber-600 flex items-center">
                          <FaExclamationTriangle className="h-2.5 w-2.5 mr-0.5" />
                          8 item
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-600 mt-1">
                        Nilai: {formatRupiah(3680000)}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 shadow-sm">
                      <FaBoxOpen className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 flex items-center">
                      <FaArrowUp className="h-2.5 w-2.5 mr-1 text-amber-500" />
                      <span className="font-medium">+3</span> dari minggu lalu
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {/* Sales Charts Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-800 flex items-center">
                <span className="w-1 h-4 bg-gradient-to-b from-orange-400 to-amber-500 rounded-full mr-2"></span>
                Grafik Penjualan
              </h2>
              
              {/* Date Filter Controls */}
              <div className="flex space-x-2">
                <div className="flex items-center bg-white border border-gray-200 rounded-lg shadow-sm p-1">
                  <button 
                    onClick={() => setDateFilterType('month')}
                    className={`px-3 py-1 text-xs rounded-md flex items-center transition-all duration-200 ${
                      dateFilterType === 'month' 
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm' 
                        : 'text-gray-600 hover:bg-orange-50'
                    }`}
                  >
                    <FaCalendarDay className="mr-1.5 h-3 w-3" />
                    Bulan
                  </button>
                  <button 
                    onClick={() => setDateFilterType('week')}
                    className={`px-3 py-1 text-xs rounded-md flex items-center transition-all duration-200 ${
                      dateFilterType === 'week' 
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm' 
                        : 'text-gray-600 hover:bg-orange-50'
                    }`}
                  >
                    <FaCalendarWeek className="mr-1.5 h-3 w-3" />
                    Minggu
                  </button>
                </div>
                
                {dateFilterType === 'month' ? (
                  <input 
                    type="month" 
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="rounded-lg border border-gray-200 text-xs p-2 bg-white shadow-sm"
                  />
                ) : (
                  <input 
                    type="date" 
                    value={selectedWeek}
                    onChange={(e) => setSelectedWeek(e.target.value)}
                    className="rounded-lg border border-gray-200 text-xs p-2 bg-white shadow-sm"
                  />
                )}
              </div>
            </div>
            
            {/* Area Chart Card */}
            <Card className="overflow-hidden border-0 shadow-md mb-6 relative">
              {/* Enhanced decorative header with gradient */}
              <div className="h-1.5 bg-gradient-to-r from-red-500 via-orange-500 to-amber-400"></div>
              
              {/* Professional decorative elements */}
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-gradient-to-br from-orange-500/20 to-amber-500/10 rounded-full blur-lg"></div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-orange-500/10 to-amber-500/5 rounded-full blur-xl"></div>
              <div className="absolute bottom-0 left-1/3 w-16 h-16 bg-gradient-to-tr from-amber-500/10 to-orange-500/5 rounded-full blur-md"></div>
              
              {/* Small decorative elements */}
              <div className="absolute top-8 right-12 w-1.5 h-1.5 bg-orange-500 rounded-full opacity-40"></div>
              <div className="absolute top-12 right-24 w-1 h-1 bg-amber-500 rounded-full opacity-30"></div>
              <div className="absolute bottom-16 left-16 w-1.5 h-1.5 bg-orange-500 rounded-full opacity-40"></div>
              <div className="absolute bottom-24 left-28 w-1 h-1 bg-amber-500 rounded-full opacity-30"></div>
              
              {/* Decorative corner accent */}
              <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden">
                <div className="absolute -top-6 -right-6 w-12 h-12 bg-gradient-to-bl from-orange-500/30 to-amber-400/20 transform rotate-45"></div>
              </div>
              
              <CardContent className="p-5 relative">
                <div className="mb-3 flex justify-between items-center">
                  <div>
                    <div className="flex items-center">
                      <span className="w-1 h-8 bg-gradient-to-b from-red-500 to-amber-500 rounded-full mr-2"></span>
                      <div>
                        <h3 className="text-base font-semibold text-gray-800">Trend Penjualan</h3>
                        <p className="text-xs text-gray-500">
                          {dateFilterType === 'month' 
                            ? 'Penjualan bulanan selama 1 tahun terakhir' 
                            : 'Penjualan harian selama 1 minggu terakhir'}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Professional indicator with subtle animation */}
                  <div className="flex items-center bg-gradient-to-r from-green-50 to-green-100 px-2 py-1 rounded-lg">
                    <div className="h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                    <span className="text-xs font-medium text-green-700">Live Data</span>
                  </div>
                </div>
                
                {/* Decorative separator with gradient */}
                <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent mb-4"></div>
                
                <div className="h-72 relative">
                  {/* Chart frame with subtle border */}
                  <div className="absolute inset-0 rounded-lg border border-gray-100"></div>
                  
                  {/* Decorative corner elements */}
                  <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-orange-400 rounded-tl-lg"></div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-orange-400 rounded-tr-lg"></div>
                  <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-orange-400 rounded-bl-lg"></div>
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-orange-400 rounded-br-lg"></div>
                  
                  {mounted && (
                    <RechartsAreaChart 
                      data={dateFilterType === 'month' ? formattedMonthlySalesData : formattedWeeklySalesData}
                      xAxisKey={dateFilterType === 'month' ? 'bulan' : 'hari'}
                      areaKey="penjualan"
                      areaName="Total Penjualan"
                    />
                  )}
                </div>
                
                {/* Legend with elegant design */}
                <div className="mt-4 flex justify-center items-center space-x-6">
                  <div className="flex items-center">
                    <div className="h-3 w-8 bg-gradient-to-r from-red-500 to-orange-500 rounded-full mr-2"></div>
                    <span className="text-xs text-gray-600">Transaksi Tunai</span>
                  </div>
                  <div className="flex items-center">
                    <div className="h-3 w-8 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full mr-2"></div>
                    <span className="text-xs text-gray-600">Transaksi Non-Tunai</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Category Distribution Card */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="overflow-hidden border-0 shadow-md relative">
                {/* Enhanced decorative header with gradient */}
                <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-400"></div>
                
                {/* Professional decorative elements */}
                <div className="absolute -top-3 -left-3 w-20 h-20 bg-gradient-to-br from-orange-500/20 to-amber-500/10 rounded-full blur-lg"></div>
                <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-orange-500/10 to-amber-500/5 rounded-full blur-xl"></div>
                <div className="absolute bottom-0 left-1/4 w-16 h-16 bg-gradient-to-tr from-amber-500/10 to-orange-500/5 rounded-full blur-md"></div>
                
                {/* Small decorative elements */}
                <div className="absolute top-6 right-10 w-1.5 h-1.5 bg-orange-500 rounded-full opacity-40"></div>
                <div className="absolute top-10 right-20 w-1 h-1 bg-amber-500 rounded-full opacity-30"></div>
                <div className="absolute bottom-12 left-12 w-1.5 h-1.5 bg-orange-500 rounded-full opacity-40"></div>
                <div className="absolute bottom-20 left-24 w-1 h-1 bg-amber-500 rounded-full opacity-30"></div>
                
                {/* Decorative corner accent */}
                <div className="absolute top-0 right-0 w-10 h-10 overflow-hidden">
                  <div className="absolute -top-5 -right-5 w-10 h-10 bg-gradient-to-bl from-orange-500/30 to-amber-400/20 transform rotate-45"></div>
                </div>
                
                <CardContent className="p-5 relative">
                  <div className="mb-3 flex justify-between items-center">
                    <div className="flex items-center">
                      <span className="w-1 h-8 bg-gradient-to-b from-orange-500 to-amber-500 rounded-full mr-2"></span>
                      <div>
                        <h3 className="text-base font-semibold text-gray-800">Penjualan per Kategori</h3>
                        <p className="text-xs text-gray-500">Distribusi penjualan berdasarkan kategori produk</p>
                      </div>
                    </div>
                    
                    {/* Elegant summary */}
                    <div className="flex items-center bg-orange-50 px-2 py-1 rounded-lg border border-orange-100">
                      <span className="text-xs font-medium text-orange-700">{categorySalesData.labels.length} kategori</span>
                    </div>
                  </div>
                  
                  {/* Decorative separator with gradient */}
                  <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent mb-4"></div>
                  
                  <div className="flex items-start">
                    <div className="w-1/2 h-48 relative">
                      {/* Decorative circle frame */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border-2 border-dashed border-orange-200 opacity-30"></div>
                      
                      {mounted && (
                        <ClientOnlyRecharts height={200}>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie 
                                data={formattedCategorySalesData}
                                cx="50%" 
                                cy="50%" 
                                innerRadius={60} 
                                outerRadius={80} 
                                fill="#8884d8" 
                                paddingAngle={5} 
                                dataKey="value"
                              >
                                {formattedCategorySalesData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={categorySalesData.colors[index % categorySalesData.colors.length]} />
                                ))}
                              </Pie>
                              <Tooltip 
                                formatter={(value: number) => [`${value}`, 'Jumlah']}
                                contentStyle={{
                                  fontSize: '12px',
                                  fontFamily: 'Inter, sans-serif',
                                  borderRadius: '4px'
                                }}
                              />
                              <Legend
                                layout="vertical"
                                align="right"
                                verticalAlign="middle"
                                wrapperStyle={{
                                  fontSize: '12px',
                                  fontFamily: 'Inter, sans-serif'
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </ClientOnlyRecharts>
                      )}
                    </div>
                    
                    <div className="w-1/2 mt-2 pl-2 relative">
                      {/* Decorative category indicator */}
                      <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-0.5 h-24 bg-gradient-to-b from-orange-500/50 to-transparent rounded-full"></div>
                      
                      {categorySalesData.labels.map((label, index) => (
                        <div key={index} className="mb-2">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center">
                              <div 
                                className="h-3 w-3 rounded-sm mr-2" 
                                style={{ backgroundColor: categorySalesData.colors[index] }}
                              ></div>
                              <span className="text-xs font-medium text-gray-600">{label}</span>
                            </div>
                            <span className="text-xs font-semibold text-gray-800">{categorySalesData.series[index]}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full" 
                              style={{ 
                                width: `${categorySalesData.series[index]}%`,
                                backgroundColor: categorySalesData.colors[index]
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Top selling products card */}
              <Card className="overflow-hidden border-0 shadow-md relative">
                {/* Enhanced decorative header with gradient */}
                <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-400"></div>
                
                {/* Professional decorative elements */}
                <div className="absolute -top-3 -right-3 w-20 h-20 bg-gradient-to-bl from-orange-500/20 to-amber-500/10 rounded-full blur-lg"></div>
                <div className="absolute top-0 left-0 w-28 h-28 bg-gradient-to-br from-orange-500/10 to-amber-500/5 rounded-full blur-xl"></div>
                <div className="absolute bottom-0 right-1/4 w-16 h-16 bg-gradient-to-tl from-amber-500/10 to-orange-500/5 rounded-full blur-md"></div>
                
                {/* Small decorative elements */}
                <div className="absolute top-6 left-10 w-1.5 h-1.5 bg-orange-500 rounded-full opacity-40"></div>
                <div className="absolute top-10 left-20 w-1 h-1 bg-amber-500 rounded-full opacity-30"></div>
                <div className="absolute bottom-12 right-12 w-1.5 h-1.5 bg-orange-500 rounded-full opacity-40"></div>
                <div className="absolute bottom-20 right-24 w-1 h-1 bg-amber-500 rounded-full opacity-30"></div>
                
                {/* Decorative corner accent */}
                <div className="absolute top-0 left-0 w-10 h-10 overflow-hidden">
                  <div className="absolute -top-5 -left-5 w-10 h-10 bg-gradient-to-br from-orange-500/30 to-amber-400/20 transform rotate-45"></div>
                </div>
                
                <CardContent className="p-5 relative">
                  <div className="mb-3 flex justify-between items-center">
                    <div className="flex items-center">
                      <span className="w-1 h-8 bg-gradient-to-b from-orange-500 to-amber-500 rounded-full mr-2"></span>
                      <div>
                        <h3 className="text-base font-semibold text-gray-800">Produk Terlaris</h3>
                        <p className="text-xs text-gray-500">Produk dengan penjualan tertinggi hari ini</p>
                      </div>
                    </div>
                    
                    {/* Professional indicator with badge */}
                    <div className="bg-orange-50 px-2 py-1 rounded-lg border border-orange-100">
                      <span className="text-xs font-medium text-orange-700">Top 5</span>
                    </div>
                  </div>
                  
                  {/* Decorative separator with gradient */}
                  <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent mb-4"></div>
                  
                  <div className="space-y-3 relative">
                    {/* Decorative line */}
                    <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gradient-to-b from-orange-500/30 to-transparent"></div>
                    
                    {dailySales.topSellingProducts.slice(0, 5).map((product, index: number) => (
                      <div key={index} className="flex items-start justify-between pl-3">
                        <div className="flex items-center space-x-3">
                          <div className={`bg-gradient-to-br from-orange-400 to-amber-500 h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm text-white`}>
                            <span className="text-xs font-bold">{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-800">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.qty} item</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-800">{formatRupiah(product.total)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {/* Recent Transactions and Expiring Products - Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Recent Transactions */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden h-full">
              <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h3 className="text-base font-semibold text-gray-800">Transaksi Terbaru</h3>
                  <p className="text-xs text-gray-500">Transaksi yang baru saja selesai</p>
                </div>
                <Button variant="ghost" size="sm" className="text-xs text-orange-500 hover:text-orange-600 p-1 h-auto">
                  <FaEllipsisV className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-5 py-3 border-b border-gray-100 text-left">
                        <div className="flex items-center text-xs font-medium text-gray-500 hover:text-gray-700">
                          INVOICE
                          <SortIcon field="invoice" />
                        </div>
                      </th>
                      <th className="px-5 py-3 border-b border-gray-100 text-left">
                        <div className="flex items-center text-xs font-medium text-gray-500 hover:text-gray-700">
                          CUSTOMER
                          <SortIcon field="customer" />
                        </div>
                      </th>
                      <th className="px-5 py-3 border-b border-gray-100 text-right">
                        <div className="flex items-center justify-end text-xs font-medium text-gray-500 hover:text-gray-700">
                          TOTAL
                          <SortIcon field="total" />
                        </div>
                      </th>
                      <th className="px-5 py-3 border-b border-gray-100 text-center">
                        <div className="flex items-center justify-center text-xs font-medium text-gray-500 hover:text-gray-700">
                          STATUS
                          <SortIcon field="status" />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailySales.recentTransactions
                      .slice(0, 5)
                      .map((transaction, idx: number) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-5 py-4 border-b border-gray-100 text-left">
                          <span className="text-xs text-gray-800 font-medium">{transaction.invoice}</span>
                        </td>
                        <td className="px-5 py-4 border-b border-gray-100">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-medium">
                              {transaction.customer.charAt(0)}
                            </div>
                            <span className="text-xs text-gray-800">{transaction.customer}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 border-b border-gray-100 text-right">
                          <span className="text-xs font-medium text-gray-800">{formatRupiah(transaction.total)}</span>
                        </td>
                        <td className="px-5 py-4 border-b border-gray-100 text-center">
                          <Badge className={`
                            px-2 py-0.5 text-[10px] font-medium
                            ${transaction.status === 'Complete' ? 'bg-green-100 text-green-800' : ''}
                            ${transaction.status === 'Processing' ? 'bg-blue-100 text-blue-800' : ''}
                            ${transaction.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                          `}>
                            {transaction.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-4 border-t border-gray-100 bg-gray-50">
                <Link href="/pos/transactions" className="text-xs font-medium text-orange-500 hover:text-orange-600 flex items-center">
                  Lihat Semua Transaksi <FaArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </div>
            </div>
            
            {/* Products Expiring Soon */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden h-full">
              <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h3 className="text-base font-semibold text-gray-800">Produk Akan Expired</h3>
                  <p className="text-xs text-gray-500">Produk yang mendekati tanggal kadaluarsa</p>
                </div>
                <Button variant="ghost" size="sm" className="text-xs text-orange-500 hover:text-orange-600 p-1 h-auto">
                  <FaEllipsisV className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-5 py-3 border-b border-gray-100 text-left">
                        <span className="text-xs font-medium text-gray-500">NAMA PRODUK</span>
                      </th>
                      <th className="px-5 py-3 border-b border-gray-100 text-center">
                        <span className="text-xs font-medium text-gray-500">STOK</span>
                      </th>
                      <th className="px-5 py-3 border-b border-gray-100 text-center">
                        <span className="text-xs font-medium text-gray-500">TGL EXPIRED</span>
                      </th>
                      <th className="px-5 py-3 border-b border-gray-100 text-right">
                        <span className="text-xs font-medium text-gray-500">SISA HARI</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: "Paracetamol 500mg", code: "PR500", stock: 24, expiry: "2025-04-15", daysLeft: 17 },
                      { name: "Amoxicillin 500mg", code: "AM500", stock: 18, expiry: "2025-04-10", daysLeft: 12 },
                      { name: "Vitamin C 1000mg", code: "VC1000", stock: 32, expiry: "2025-04-08", daysLeft: 10 },
                      { name: "Antasida Tablet", code: "AT001", stock: 15, expiry: "2025-04-05", daysLeft: 7 },
                      { name: "Cetirizine 10mg", code: "CE010", stock: 27, expiry: "2025-04-02", daysLeft: 4 }
                    ].map((product, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-5 py-4 border-b border-gray-100">
                          <div>
                            <span className="text-xs text-gray-800 font-medium">{product.name}</span>
                            <div className="text-[10px] text-gray-500 mt-0.5">{product.code}</div>
                          </div>
                        </td>
                        <td className="px-5 py-4 border-b border-gray-100 text-center">
                          <span className="text-xs text-gray-800">{product.stock}</span>
                        </td>
                        <td className="px-5 py-4 border-b border-gray-100 text-center">
                          <span className="text-xs text-gray-800">{product.expiry}</span>
                        </td>
                        <td className="px-5 py-4 border-b border-gray-100 text-right">
                          <Badge className={`
                            px-2 py-0.5 text-[10px] font-medium
                            ${product.daysLeft > 15 ? 'bg-green-100 text-green-800' : ''}
                            ${product.daysLeft > 7 && product.daysLeft <= 15 ? 'bg-yellow-100 text-yellow-800' : ''}
                            ${product.daysLeft <= 7 ? 'bg-red-100 text-red-800' : ''}
                          `}>
                            {product.daysLeft} hari
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-4 border-t border-gray-100 bg-gray-50">
                <Link href="/inventory/expired" className="text-xs font-medium text-orange-500 hover:text-orange-600 flex items-center">
                  Lihat Semua Produk Expired <FaArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Shift Close Modal */}
      <ShiftCloseModal isOpen={isShiftModalOpen} onClose={() => setIsShiftModalOpen(false)} />
    </div>
  );
};

// Add animation styles to document
const ModulePosWithAnimation = () => {
  // Add animation styles to document
  React.useEffect(() => {
    // Define custom animation styles
    const animationStyles = document.createElement('style');
    animationStyles.innerHTML = `
      @keyframes pulse-slow {
        0%, 100% {
          opacity: 0.4;
          transform: scale(1);
        }
        50% {
          opacity: 0.7;
          transform: scale(1.1);
        }
      }
      .animate-pulse-slow {
        animation: pulse-slow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
      }
    `;
    
    // Add styles to document head
    document.head.appendChild(animationStyles);
    
    // Clean up on unmount
    return () => {
      document.head.removeChild(animationStyles);
    };
  }, []);

  return <ModulePos />;
};

// Export the component with animations
export default ModulePosWithAnimation;
