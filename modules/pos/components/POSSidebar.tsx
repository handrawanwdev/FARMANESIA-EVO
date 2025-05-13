import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaHome, FaChevronLeft, FaChevronRight, FaShoppingCart, FaList, 
  FaChartLine, FaUsers, FaCogs, FaReceipt, FaBoxes, FaTag, FaPercentage, FaStethoscope } from 'react-icons/fa';

interface POSSidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

const POSSidebar: React.FC<POSSidebarProps> = ({ isCollapsed, toggleSidebar }) => {
  const router = useRouter();
  
  const menuItems = [
    { icon: <FaHome />, label: 'Dashboard', path: '/pos' },
    { icon: <FaShoppingCart />, label: 'POS Kasir', path: '/pos/kasir' },
    { icon: <FaReceipt />, label: 'Transaksi', path: '/pos/transaksi' },
    { icon: <FaPercentage />, label: 'Diskon', path: '/pos/discounts' },
    { icon: <FaBoxes />, label: 'Produk', path: '/inventory/products' },
    { icon: <FaUsers />, label: 'Pelanggan', path: '/customers' },
    { icon: <FaStethoscope />, label: 'Klinik', path: '/klinik' },
    { icon: <FaChartLine />, label: 'Laporan', path: '/pos/reports' },
    { icon: <FaCogs />, label: 'Pengaturan', path: '/pos/settings' },
  ];
  
  const isActive = (path: string) => {
    return router.pathname === path || router.pathname.startsWith(`${path}/`);
  };
  
  return (
    <div 
      className={`bg-gradient-to-b from-red-700 to-red-900 text-white flex flex-col h-full transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-56'
      }`}
    >
      {/* Sidebar Header */}
      <div className="p-3 border-b border-red-800 flex items-center justify-between h-14">
        {!isCollapsed && (
          <div className="font-bold text-white">
            FARMANESIA POS
          </div>
        )}
        <button 
          onClick={toggleSidebar}
          className={`text-white p-1 rounded hover:bg-red-800 ml-auto ${isCollapsed ? 'w-full flex justify-center' : ''}`}
        >
          {isCollapsed ? <FaChevronRight size={16} /> : <FaChevronLeft size={16} />}
        </button>
      </div>
      
      {/* Navigation Menu */}
      <div className="flex-1 overflow-y-auto hide-scrollbar">
        <nav className="mt-2">
          {menuItems.map((item, index) => (
            <Link 
              href={item.path} 
              key={index}
              className={`flex items-center px-3 py-2.5 ${
                isActive(item.path) 
                  ? 'bg-red-800 text-white' 
                  : 'text-red-100 hover:bg-red-800 hover:text-white'
              } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
            >
              <span className="text-xl">{item.icon}</span>
              {!isCollapsed && <span className="ml-3 text-sm">{item.label}</span>}
            </Link>
          ))}
        </nav>
      </div>
      
      {/* Sidebar Footer */}
      <div className="p-3 border-t border-red-800 flex items-center justify-center">
        {!isCollapsed ? (
          <div className="text-xs text-red-200">
            &copy; 2025 FARMANESIA
          </div>
        ) : (
          <div className="text-xs text-red-200">
            &copy;
          </div>
        )}
      </div>
    </div>
  );
};

export default POSSidebar;
