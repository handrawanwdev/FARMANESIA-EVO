import React, { useState } from 'react';
import { useRouter } from 'next/router';
import {
  FaHome, FaCashRegister, FaBoxes, FaChartLine, FaUsers, 
  FaCog, FaBars, FaChevronLeft, FaChevronRight, FaSignOutAlt, 
  FaShoppingCart, FaUserCog, FaExclamationTriangle
} from 'react-icons/fa';
import useBranchInfo from '@/hooks/useBranchInfo';

// Basic fallback button component
const SimpleButton = ({ children, onClick, className = '' }: { children: React.ReactNode, onClick?: () => void, className?: string }) => (
  <button 
    onClick={onClick} 
    className={`px-4 py-2 rounded bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600 ${className}`}
  >
    {children}
  </button>
);

// Simplified card component
const SimpleCard = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="border rounded-lg shadow-sm bg-white overflow-hidden">
    <div className="p-4 border-b font-medium">{title}</div>
    <div className="p-4">{children}</div>
  </div>
);

// Sidebar item component props
interface SidebarItemProps {
  icon: React.ReactNode;
  title: string;
  collapsed: boolean;
  isActive: boolean;
  onClick: () => void;
}

// Sidebar item component for navigation
const SidebarItem = ({ icon, title, collapsed, isActive, onClick }: SidebarItemProps) => {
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

// Simple error fallback component
const SimpleFallback = () => (
  <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
    <div className="text-red-500 mb-4">
      <FaExclamationTriangle size={48} />
    </div>
    <h2 className="text-xl font-semibold mb-2">POS Module Error</h2>
    <p className="text-gray-600 mb-4">The simplified POS module encountered a problem</p>
    <SimpleButton onClick={() => window.location.href = '/pos'}>
      Reload Page
    </SimpleButton>
  </div>
);

// Main POS module component with minimal dependencies
const SimpleModulePos = () => {
  try {
    const router = useRouter();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [activeNavItem, setActiveNavItem] = useState('dashboard');
    const { branchInfo } = useBranchInfo();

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
              <SimpleCard title="Transaksi Hari Ini">
                <div className="text-2xl font-bold text-red-600">0</div>
                <p className="text-xs text-gray-500 mt-1">Total transaksi hari ini</p>
              </SimpleCard>

              <SimpleCard title="Pendapatan Hari Ini">
                <div className="text-2xl font-bold text-orange-600">Rp 0</div>
                <p className="text-xs text-gray-500 mt-1">Total pendapatan hari ini</p>
              </SimpleCard>

              <SimpleCard title="Status Shift">
                <div className="text-lg font-medium text-gray-800">Tidak Aktif</div>
                <SimpleButton className="mt-3">
                  Mulai Shift
                </SimpleButton>
              </SimpleCard>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <SimpleCard title="Grafik Penjualan (Demo)">
                  <div className="text-center text-gray-500">
                    <FaChartLine className="mx-auto mb-2 text-red-500" size={40} />
                    <p>Grafik penjualan akan ditampilkan di sini</p>
                  </div>
                </SimpleCard>
              </div>
              <div>
                <SimpleCard title="Top Produk (Demo)">
                  <div className="text-center text-gray-500">
                    <FaShoppingCart className="mx-auto mb-2 text-orange-500" size={40} />
                    <p>Daftar produk terlaris akan ditampilkan di sini</p>
                  </div>
                </SimpleCard>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  } catch (error) {
    return <SimpleFallback />;
  }
};

export default SimpleModulePos;
