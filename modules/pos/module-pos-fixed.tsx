import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { 
  FaHome, FaCashRegister, FaBoxes, FaChartLine, FaUsers, FaCog, 
  FaBars, FaChevronLeft, FaChevronRight, FaSignOutAlt, FaMoneyBillWave, 
  FaShoppingCart, FaStore, FaPlus, FaSync 
} from 'react-icons/fa';
import useBranchInfo from '@/hooks/useBranchInfo';

const ModulePos = () => {
  const router = useRouter();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDaytime, setIsDaytime] = useState(true);
  const { branchInfo, isLoading } = useBranchInfo();

  useEffect(() => {
    setIsDaytime(new Date().getHours() >= 6 && new Date().getHours() < 18);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <div 
        className={`fixed left-0 top-0 bottom-0 bg-white shadow-md z-40 transition-all duration-300 ease-in-out ${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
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
            <li>
              <Link href="/dashboard" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-orange-50 hover:text-orange-600">
                <span className="text-center"><FaHome size={18} /></span>
                {!isSidebarCollapsed && <span>Dashboard</span>}
              </Link>
            </li>
            <li>
              <Link href="/pos/kasir" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-orange-50 text-orange-600">
                <span className="text-center"><FaCashRegister size={18} /></span>
                {!isSidebarCollapsed && <span>Kasir</span>}
              </Link>
            </li>
            <li>
              <Link href="/inventory" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-orange-50 hover:text-orange-600">
                <span className="text-center"><FaBoxes size={18} /></span>
                {!isSidebarCollapsed && <span>Inventory</span>}
              </Link>
            </li>
            <li>
              <Link href="/finance" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-orange-50 hover:text-orange-600">
                <span className="text-center"><FaMoneyBillWave size={18} /></span>
                {!isSidebarCollapsed && <span>Finance</span>}
              </Link>
            </li>
            <li>
              <Link href="/reports" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-orange-50 hover:text-orange-600">
                <span className="text-center"><FaChartLine size={18} /></span>
                {!isSidebarCollapsed && <span>Reports</span>}
              </Link>
            </li>
            <li>
              <Link href="/customers" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-orange-50 hover:text-orange-600">
                <span className="text-center"><FaUsers size={18} /></span>
                {!isSidebarCollapsed && <span>Customers</span>}
              </Link>
            </li>
            <li>
              <Link href="/settings" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-orange-50 hover:text-orange-600">
                <span className="text-center"><FaCog size={18} /></span>
                {!isSidebarCollapsed && <span>Settings</span>}
              </Link>
            </li>
          </ul>
        </div>
        
        {/* Sidebar Footer with Toggle Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100">
          <button 
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
          >
            {isSidebarCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
          </button>
        </div>
      </div>
      
      {/* Main Content */}
      <div className={`flex-1 ml-${isSidebarCollapsed ? '20' : '64'} transition-all duration-300`}>
        <header className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center gap-4 relative z-10">
            <div className="relative">
              <div className="absolute inset-0 w-14 h-14 bg-gradient-to-br from-orange-400/20 to-amber-500/30 rounded-full blur-sm animate-pulse-slow"></div>
              <div className="relative bg-gradient-to-br from-orange-500 to-amber-600 text-white h-12 w-12 rounded-xl flex items-center justify-center shadow-md z-10">
                <FaStore className="h-6 w-6" />
              </div>
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-400 rounded-full"></div>
              <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-amber-400 rounded-full"></div>
            </div>
            <div className="relative">
              <div className="absolute -top-3 left-0 w-12 h-0.5 bg-gradient-to-r from-orange-400 to-transparent rounded-full"></div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-amber-600 bg-clip-text text-transparent">
                {isLoading ? 'FARMAX' : branchInfo?.name || 'FARMAX'}
              </h1>
              <p className="text-sm text-gray-600">{isLoading ? 'Apotek & Retail Farmasi' : branchInfo?.type || 'Apotek & Retail Farmasi'}</p>
              <div className="absolute -bottom-2 right-0 w-16 h-0.5 bg-gradient-to-r from-transparent to-amber-500 rounded-full"></div>
            </div>
          </div>
        </header>
        
        <main className="p-6">
          <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Point of Sale Module</h2>
            <p className="text-gray-600">
              Welcome to the POS system for {isLoading ? 'FARMAX' : branchInfo?.name || 'FARMAX'}. 
              This simplified module demonstrates the dynamic branch name integration.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ModulePos;
