import React, { ReactNode, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  FaHome, FaStore, FaFileInvoiceDollar, FaBox, 
  FaChartLine, FaUsers, FaCreditCard, FaCog,
  FaBars, FaSearch, FaBell, FaSignOutAlt, FaUserShield
} from 'react-icons/fa';

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Active link style
  const isActive = (path: string) => {
    return router.pathname.startsWith(path) ? 'bg-red-700 text-white' : 'text-gray-300 hover:bg-red-600 hover:text-white';
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-red-800 text-white shadow-md z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-md hover:bg-red-700 focus:outline-none"
            >
              <FaBars className="h-6 w-6" />
            </button>
            <h1 className="text-xl font-bold">Farmanesia Admin</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari partner..."
                className="bg-red-700 text-white placeholder-gray-300 rounded-full px-4 py-1 pr-8 focus:outline-none focus:ring-2 focus:ring-white"
              />
              <FaSearch className="absolute right-3 top-2 text-gray-300" />
            </div>
            
            <button className="p-2 rounded-full hover:bg-red-700 relative">
              <FaBell className="h-5 w-5" />
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-yellow-400 ring-2 ring-red-800"></span>
            </button>
            
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-full bg-white text-red-800 flex items-center justify-center">
                <FaUserShield className="h-4 w-4" />
              </div>
              <span className="hidden md:inline font-medium">Super Admin</span>
            </div>
          </div>
        </div>
      </header>
      
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside 
          className={`bg-red-800 text-white w-64 flex-shrink-0 transition-all duration-300 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed md:relative h-full md:translate-x-0 z-10`}
        >
          <nav className="py-4 px-2">
            <ul className="space-y-1">
              <li>
                <Link href="/partner-admin/dashboard" className={`flex items-center space-x-3 px-4 py-2.5 rounded-md ${isActive('/partner-admin/dashboard')}`}>
                  <FaHome className="h-5 w-5" />
                  <span>Dashboard</span>
                </Link>
              </li>
              <li>
                <Link href="/partner-admin/partners" className={`flex items-center space-x-3 px-4 py-2.5 rounded-md ${isActive('/partner-admin/partners')}`}>
                  <FaStore className="h-5 w-5" />
                  <span>Partner Apotek</span>
                </Link>
              </li>
              <li>
                <Link href="/partner-admin/subscriptions" className={`flex items-center space-x-3 px-4 py-2.5 rounded-md ${isActive('/partner-admin/subscriptions')}`}>
                  <FaCreditCard className="h-5 w-5" />
                  <span>Subscription</span>
                </Link>
              </li>
              <li>
                <Link href="/partner-admin/billing" className={`flex items-center space-x-3 px-4 py-2.5 rounded-md ${isActive('/partner-admin/billing')}`}>
                  <FaFileInvoiceDollar className="h-5 w-5" />
                  <span>Billing</span>
                </Link>
              </li>
              <li>
                <Link href="/partner-admin/inventory-monitoring" className={`flex items-center space-x-3 px-4 py-2.5 rounded-md ${isActive('/partner-admin/inventory-monitoring')}`}>
                  <FaBox className="h-5 w-5" />
                  <span>Inventori</span>
                </Link>
              </li>
              <li>
                <Link href="/partner-admin/reports" className={`flex items-center space-x-3 px-4 py-2.5 rounded-md ${isActive('/partner-admin/reports')}`}>
                  <FaChartLine className="h-5 w-5" />
                  <span>Laporan</span>
                </Link>
              </li>
              <li>
                <Link href="/partner-admin/settings" className={`flex items-center space-x-3 px-4 py-2.5 rounded-md ${isActive('/partner-admin/settings')}`}>
                  <FaCog className="h-5 w-5" />
                  <span>Pengaturan</span>
                </Link>
              </li>
            </ul>
            
            <div className="border-t border-red-700 mt-6 pt-4">
              <button className="flex items-center w-full space-x-3 px-4 py-2.5 rounded-md text-gray-300 hover:bg-red-600 hover:text-white">
                <FaSignOutAlt className="h-5 w-5" />
                <span>Keluar</span>
              </button>
            </div>
          </nav>
        </aside>
        
        {/* Main content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
