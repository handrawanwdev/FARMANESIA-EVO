import React, { ReactNode, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import {
  FaHome, FaStore, FaFileInvoiceDollar, FaBox, 
  FaChartLine, FaUsers, FaCreditCard, FaCog,
  FaBars, FaSearch, FaBell, FaSignOutAlt, FaUserShield,
  FaEnvelope, FaTachometerAlt, FaMoneyBillWave, FaClipboardList,
  FaChevronLeft, FaChevronRight, FaExchangeAlt, FaAngleRight,
  FaShoppingCart, FaUserCog, FaChartBar
} from 'react-icons/fa';

interface AdminLayoutProps {
  children: ReactNode;
}

interface MenuItem {
  title: string;
  path: string;
  icon: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notifications, setNotifications] = useState(3);
  const [messages, setMessages] = useState(2);
  const [isMobile, setIsMobile] = useState(false);
  
  // Menu structure
  const menuItems: MenuItem[] = [
    {
      title: 'Dashboard',
      path: '/partner-admin/dashboard',
      icon: <FaTachometerAlt className="h-5 w-5" />
    },
    {
      title: 'Partner Apotek',
      path: '/partner-admin/partners',
      icon: <FaStore className="h-5 w-5" />
    },
    {
      title: 'Aplikasi Partner',
      path: '/partner-admin/applications',
      icon: <FaFileInvoiceDollar className="h-5 w-5" />
    },
    {
      title: 'Pengguna Partner',
      path: '/partner-admin/users',
      icon: <FaUserCog className="h-5 w-5" />
    },
    {
      title: 'Subscription',
      path: '/partner-admin/subscriptions',
      icon: <FaCreditCard className="h-5 w-5" />
    },
    {
      title: 'Billing',
      path: '/partner-admin/billing',
      icon: <FaMoneyBillWave className="h-5 w-5" />
    },
    {
      title: 'Payment Gateway',
      path: '/partner-admin/payment-gateway',
      icon: <FaExchangeAlt className="h-5 w-5" />
    },
    {
      title: 'Inventori',
      path: '/partner-admin/inventory-monitoring',
      icon: <FaBox className="h-5 w-5" />
    },
    {
      title: 'Laporan',
      path: '/partner-admin/reports',
      icon: <FaChartLine className="h-5 w-5" />
    },
    {
      title: 'Pengaturan',
      path: '/partner-admin/settings',
      icon: <FaCog className="h-5 w-5" />
    }
  ];

  // Handle screen resize and set initial values
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      const tablet = window.innerWidth < 1280 && window.innerWidth >= 1024;
      setIsMobile(mobile);
      
      // Auto collapse on mobile
      if (mobile) {
        setSidebarOpen(false);
      } else if (tablet) {
        // On tablet, auto-collapse to icons only
        setSidebarOpen(true);
        setSidebarCollapsed(true);
      } else {
        // On desktop, show full sidebar by default
        setSidebarOpen(true);
        setSidebarCollapsed(false);
      }
    };
    
    // Set initial values
    handleResize();
    
    // Add event listener
    window.addEventListener('resize', handleResize);
    
    // Clean up
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Toggle sidebar collapsed state (mini version)
  const toggleSidebarCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };
  
  // Auto-collapse sidebar when scrolling on mobile/tablet
  useEffect(() => {
    if (isMobile) return; // Skip on mobile as sidebar is already hidden
    
    const handleScroll = () => {
      if (window.scrollY > 100 && !sidebarCollapsed) {
        setSidebarCollapsed(true);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobile, sidebarCollapsed]);

  // Active link style for sidebar
  const isActive = (path: string) => {
    return router.pathname.startsWith(path) 
      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
      : 'text-gray-700 hover:bg-red-50 hover:text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Fixed header with gradient decoration */}
      <div className="fixed top-0 left-0 right-0 z-50 w-full bg-white shadow-md">
        {/* Decorative top gradient bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-red-600 to-orange-500"></div>
        
        <div className="w-full h-16 border-b border-gray-100 px-4 transition-all duration-200 bg-white">
          <div className="max-w-[1280px] relative z-10 h-full mx-auto flex items-center justify-between">
            {/* Left section with Logo & Brand */}
            <div className="flex items-center">
              <button 
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 mr-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600 lg:hidden"
              >
                <FaBars className="h-5 w-5" />
              </button>
              <Link href="/partner-admin/dashboard" className="flex items-center group">
                <div className="h-10 flex items-center justify-center group-hover:scale-105 transition-all duration-200">
                  <Image
                    src="/assets/images/farmanesia.png"
                    alt="Farmanesia Logo"
                    width={48}
                    height={48}
                    className="object-contain"
                    priority
                  />
                </div>
                <div className="ml-2">
                  <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-500">
                    Farmanesia Admin
                  </h1>
                  <p className="text-[10px] text-gray-500 -mt-1">Partner Management System</p>
                </div>
              </Link>
            </div>
            
            {/* Center section */}
            <div className="flex-1 hidden md:flex justify-center max-w-md mx-4">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  placeholder="Cari partner, subscription, atau transaksi..." 
                  className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent" 
                />
              </div>
            </div>
            
            {/* Right section */}
            <div className="flex items-center space-x-3">
              {/* Sidebar collapse toggle button (visible only on desktop) */}
              <button 
                onClick={toggleSidebarCollapse}
                className="hidden lg:block p-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600"
                title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              >
                {sidebarCollapsed ? <FaChevronRight className="h-5 w-5" /> : <FaChevronLeft className="h-5 w-5" />}
              </button>
              
              {/* Notifications */}
              <button className="relative p-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600">
                <FaBell className="h-5 w-5" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 text-xs text-white bg-red-500 rounded-full">
                    {notifications}
                  </span>
                )}
              </button>
              
              {/* Messages */}
              <button className="relative p-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600">
                <FaEnvelope className="h-5 w-5" />
                {messages > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 text-xs text-white bg-red-500 rounded-full">
                    {messages}
                  </span>
                )}
              </button>
              
              {/* Admin profile */}
              <div className="flex items-center space-x-2 border-l pl-3 border-gray-200">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-red-600 to-orange-500 text-white flex items-center justify-center">
                  <FaUserShield className="h-4 w-4" />
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-900">Admin</p>
                  <p className="text-xs text-gray-500">Super Admin</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex pt-16"> {/* Space for header */}
        {/* Sidebar with auto-collapse functionality */}
        <aside 
          className={`bg-white text-gray-800 border-r border-gray-200 fixed h-full transition-all duration-300 ease-in-out z-30 
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
            ${sidebarCollapsed ? 'w-20' : 'w-64'} 
            lg:translate-x-0`}
        >
          <div className={`p-4 border-b border-gray-200 ${sidebarCollapsed ? 'text-center' : ''}`}>
            {!sidebarCollapsed ? (
              <>
                <h2 className="text-lg font-semibold text-gray-900">Partner Dashboard</h2>
                <p className="text-sm text-gray-500">Manage pharmacy partners</p>
              </>
            ) : (
              <div className="flex justify-center">
                <FaStore className="h-6 w-6 text-red-600" />
              </div>
            )}
          </div>
          
          <nav className="p-4">
            <ul className="space-y-2">
              {menuItems.map((item, index) => (
                <li key={index}>
                  <Link 
                    href={item.path} 
                    className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'space-x-3'} px-3 py-2.5 rounded-md ${isActive(item.path)}`}
                    title={item.title}
                  >
                    {item.icon}
                    {!sidebarCollapsed && <span>{item.title}</span>}
                  </Link>
                </li>
              ))}
            </ul>
            
            <div className="border-t border-gray-200 mt-6 pt-4">
              <button 
                className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'w-full space-x-3'} px-3 py-2.5 rounded-md text-gray-700 hover:bg-red-50 hover:text-red-600`}
                title="Keluar"
              >
                <FaSignOutAlt className="h-5 w-5" />
                {!sidebarCollapsed && <span>Keluar</span>}
              </button>
            </div>
          </nav>
        </aside>
        
        {/* Backdrop overlay when sidebar is open on mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-gray-600 bg-opacity-50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}
        
        {/* Main content */}
        <main className={`flex-1 transition-all duration-300 
          ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'} 
          ${sidebarOpen ? 'ml-0' : 'ml-0'}`}
        >
          {/* Partner admin navigation tabs */}
          <div className="bg-white shadow-sm border-b mb-6">
            <div className="max-w-[1280px] mx-auto px-4">
              <div className="flex space-x-6 overflow-x-auto py-3">
                <Link
                  href="/partner-admin/dashboard"
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    router.pathname === '/partner-admin/dashboard' 
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <FaHome className="w-4 h-4 mr-2" />
                  <span>Beranda</span>
                </Link>
                <Link
                  href="/partner-admin/partners"
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    router.pathname.startsWith('/partner-admin/partners') 
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <FaStore className="w-4 h-4 mr-2" />
                  <span>Partner</span>
                </Link>
                <Link
                  href="/partner-admin/subscriptions"
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    router.pathname.startsWith('/partner-admin/subscriptions') 
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <FaCreditCard className="w-4 h-4 mr-2" />
                  <span>Subscription</span>
                </Link>
                <Link
                  href="/partner-admin/billing"
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    router.pathname.startsWith('/partner-admin/billing') 
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <FaMoneyBillWave className="w-4 h-4 mr-2" />
                  <span>Billing</span>
                </Link>
                <Link
                  href="/partner-admin/payment-gateway"
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    router.pathname.startsWith('/partner-admin/payment-gateway') 
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <FaExchangeAlt className="w-4 h-4 mr-2" />
                  <span>Payment Gateway</span>
                </Link>
                <Link
                  href="/partner-admin/reports"
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    router.pathname.startsWith('/partner-admin/reports') 
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <FaClipboardList className="w-4 h-4 mr-2" />
                  <span>Laporan</span>
                </Link>
              </div>
            </div>
          </div>
          
          {/* Page content */}
          <div className="px-4 py-6 mx-auto max-w-[1280px]">
            {children}
          </div>
          
          {/* Footer */}
          <div className="border-t border-red-100 bg-white mt-6">
            <div className="max-w-[1280px] mx-auto p-4 text-center text-sm text-gray-500">
              <p>&copy; {new Date().getFullYear()} Farmanesia Partner Admin. All rights reserved.</p>
            </div>
          </div>
        </main>
      </div>
      
      {/* Mobile floating action button for sidebar toggle */}
      <div className="lg:hidden fixed bottom-4 right-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-3 rounded-full bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-lg"
        >
          <FaBars className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};

export default AdminLayout;
