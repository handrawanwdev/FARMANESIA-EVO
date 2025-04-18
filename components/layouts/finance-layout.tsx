import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  FaChartLine, FaFileInvoiceDollar, FaMoneyBillWave, FaWallet, 
  FaExchangeAlt, FaChartBar, FaCog, FaArrowLeft, FaBars, 
  FaChevronLeft, FaChevronRight, FaTimes, FaUserCircle, FaBook,
  FaCalculator, FaPercent, FaReceipt, FaBuilding, FaIdCard,
  FaClipboardList, FaServer, FaChevronDown
} from 'react-icons/fa';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PosNavbar from '@/components/pos/pos-navbar';

interface FinanceLayoutProps {
  children: React.ReactNode;
}

// Menu items for finance sidebar
const financeMenuItems = [
  {
    title: 'Dashboard',
    icon: <FaChartLine className="h-5 w-5" />,
    path: '/finance',
  },
  {
    title: 'Buku Besar',
    icon: <FaBook className="h-5 w-5" />,
    path: '/finance/ledger',
  },
  {
    title: 'Pemasukan',
    icon: <FaMoneyBillWave className="h-5 w-5" />,
    path: '/finance/income',
  },
  {
    title: 'Pengeluaran',
    icon: <FaWallet className="h-5 w-5" />,
    path: '/finance/expenses',
  },
  {
    title: 'Faktur',
    icon: <FaFileInvoiceDollar className="h-5 w-5" />,
    path: '/finance/invoices',
  },
  {
    title: 'Transfer',
    icon: <FaExchangeAlt className="h-5 w-5" />,
    path: '/finance/transfers',
  },
  {
    title: 'Laporan',
    icon: <FaChartBar className="h-5 w-5" />,
    path: '/finance/reports',
  },
  {
    title: 'Manajemen Pajak',
    icon: <FaPercent className="h-5 w-5" />,
    children: [
      {
        title: 'Dashboard Pajak',
        path: '/finance/tax',
        icon: <FaChartLine className="h-4 w-4" />,
      },
      {
        title: 'PPN',
        path: '/finance/tax/ppn',
        icon: <FaCalculator className="h-4 w-4" />,
      },
      {
        title: 'PPh 21',
        path: '/finance/tax/pph21',
        icon: <FaIdCard className="h-4 w-4" />,
      },
      {
        title: 'PPh Badan',
        path: '/finance/tax/pphbadan',
        icon: <FaBuilding className="h-4 w-4" />,
      },
      {
        title: 'Faktur Pajak',
        path: '/finance/tax/invoices',
        icon: <FaReceipt className="h-4 w-4" />,
      },
      {
        title: 'Integrasi DJP',
        path: '/finance/tax/integration',
        icon: <FaServer className="h-4 w-4" />,
      },
    ],
  },
  {
    title: 'Pengaturan',
    icon: <FaCog className="h-5 w-5" />,
    path: '/finance/settings',
  },
];

export default function FinanceLayout({ children }: FinanceLayoutProps) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [isCompact, setIsCompact] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    'Manajemen Pajak': false
  });
  const [hoverMenuItem, setHoverMenuItem] = useState<string | null>(null);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 1024);
      if (width < 1024) {
        setIsSidebarOpen(false);
      } else {
        // Keep sidebar in compact state on desktop by default
        setIsSidebarOpen(false);
      }
    };

    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleCompactMode = () => {
    setIsCompact(!isCompact);
  };

  const isActive = (path: string) => {
    return router.pathname === path || router.pathname.startsWith(`${path}/`);
  };

  // Toggle menu expansion
  const toggleMenu = (title: string) => {
    setExpandedMenus(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
  };

  // Animated gradient style
  const AnimatedGradientStyle = () => {
    return (
      <style jsx global>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        .bg-animated-gradient {
          background: linear-gradient(-45deg, #ff7e5f, #feb47b, #ffb56b, #ff8e53);
          background-size: 400% 400%;
          animation: gradient 15s ease infinite;
        }
        
        .bg-radial-gradient {
          background: radial-gradient(circle, rgba(255,154,0,0.1) 0%, rgba(255,154,0,0) 70%);
        }
        
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .neo-shadow {
          box-shadow: 8px 8px 16px #e6e6e6, -8px -8px 16px #ffffff;
        }
        
        .hover-scale {
          transition: transform 0.3s ease;
        }
        
        .hover-scale:hover {
          transform: translateY(-5px);
        }
        
        .sidebar-transition {
          transition: all 0.3s ease;
        }
      `}</style>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="fixed top-0 right-0 left-0 z-50 bg-white shadow-sm">
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-600 to-amber-500"></div>
        <PosNavbar 
          scrolled={scrolled} 
          sidebarCollapsed={isCompact} 
          toggleSidebar={toggleSidebar}
          showBilling={true}
          showBusinessSettings={true}
        />
      </div>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <aside
          className={`
            fixed top-16 pt-4 left-0 z-30 h-full bg-white border-r border-orange-100 transition-all duration-300 sidebar-transition
            ${isSidebarOpen ? 'translate-x-0 shadow-lg' : 'translate-x-[-100%] lg:translate-x-0'}
            ${isCompact ? 'w-16 lg:w-16' : 'w-72 lg:w-72'}
          `}
        >
          {/* Logo */}
          <div className={`flex items-center h-16 px-4 border-b border-gray-200 ${isCompact ? 'justify-center' : 'justify-between'}`}>
            <Link href="/finance" className="flex items-center">
              <div className="flex items-center">
                <div className="flex items-center justify-center w-10 h-10 rounded bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xl">
                  F
                </div>
                {!isCompact && (
                  <span className="ml-2 text-xl font-semibold text-gray-800">Finance</span>
                )}
              </div>
            </Link>
            
            <div className="flex items-center space-x-1">
              {!isCompact && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={toggleCompactMode}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaChevronLeft className="h-4 w-4" />
                </Button>
              )}
              
              {isCompact && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={toggleCompactMode}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaChevronRight className="h-4 w-4" />
                </Button>
              )}
              
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={toggleSidebar}
                className="lg:hidden text-gray-500 hover:text-gray-700"
              >
                <FaTimes className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* User profile */}
          {!isCompact && (
            <div className="px-4 py-4 border-b border-gray-200">
              <div className="flex items-center">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-orange-100 text-orange-600">
                  <FaUserCircle className="h-6 w-6" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-800">Farmasi Admin</p>
                  <p className="text-xs text-gray-500">Manajemen Keuangan</p>
                </div>
              </div>
            </div>
          )}

          {/* Menu items */}
          <div className="flex-grow overflow-y-auto py-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            <ul className="space-y-1 px-2">
              {financeMenuItems.map((item) => (
                <li key={item.title} className="relative group">
                  {item.children ? (
                    <div 
                      className={`flex items-center px-3 py-2 rounded-lg group transition-colors text-gray-700 hover:bg-orange-50 hover:text-orange-600 cursor-pointer ${expandedMenus[item.title] ? 'bg-orange-50' : ''}`}
                      onClick={() => toggleMenu(item.title)}
                      onMouseEnter={() => setHoverMenuItem(item.title)}
                      onMouseLeave={() => setHoverMenuItem(null)}
                    >
                      <span className={`text-gray-500 group-hover:text-orange-600 ${expandedMenus[item.title] ? 'text-orange-600' : ''}`}>
                        {item.icon}
                      </span>
                      {!isCompact && (
                        <span className={`ml-3 text-sm font-medium ${expandedMenus[item.title] ? 'text-orange-600' : ''}`}>{item.title}</span>
                      )}
                      {!isCompact && (
                        <FaChevronDown className={`h-4 w-4 ml-auto text-gray-500 group-hover:text-orange-600 transition-transform ${expandedMenus[item.title] ? 'transform rotate-180 text-orange-600' : ''}`} />
                      )}
                      
                      {/* Floating submenu on hover when compact */}
                      {isCompact && hoverMenuItem === item.title && (
                        <div className="absolute left-16 bg-white rounded-lg shadow-lg border border-orange-100 min-w-48 z-50 overflow-hidden">
                          <div className="py-2 px-3 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100">
                            <span className="font-medium text-orange-800">{item.title}</span>
                          </div>
                          <div className="py-2">
                            {item.children.map((child) => (
                              <Link
                                key={child.title}
                                href={child.path}
                                className={`flex items-center px-4 py-2 text-sm transition-colors ${
                                  isActive(child.path) 
                                    ? 'bg-orange-50 text-orange-600'
                                    : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
                                }`}
                              >
                                <span className={`${isActive(child.path) ? 'text-orange-600' : 'text-gray-500'} mr-2`}>
                                  {child.icon}
                                </span>
                                <span>{child.title}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      href={item.path}
                      className={`flex items-center px-3 py-2 rounded-lg group transition-colors ${
                        isActive(item.path) 
                          ? 'bg-orange-50 text-orange-600'
                          : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
                      } ${isCompact ? 'justify-center' : ''} relative`}
                      onMouseEnter={() => setHoverMenuItem(item.title)}
                      onMouseLeave={() => setHoverMenuItem(null)}
                    >
                      <span className={`${isActive(item.path) ? 'text-orange-600' : 'text-gray-500 group-hover:text-orange-600'}`}>
                        {item.icon}
                      </span>
                      
                      {!isCompact && (
                        <span className="ml-3 text-sm font-medium">{item.title}</span>
                      )}
                      
                      {/* Floating label on hover when compact */}
                      {isCompact && hoverMenuItem === item.title && (
                        <div className="absolute left-16 bg-white rounded-lg shadow-lg border border-orange-100 py-2 px-3 min-w-32 z-50">
                          <span className="text-sm font-medium text-orange-800">{item.title}</span>
                        </div>
                      )}
                    </Link>
                  )}
                  {item.children && (
                    <ul className={`pl-4 ${expandedMenus[item.title] ? 'block' : 'hidden'}`}>
                      {item.children.map((child) => (
                        <li key={child.title} className="relative group">
                          <Link
                            href={child.path}
                            className={`flex items-center px-3 py-2 rounded-lg group transition-colors ${
                              isActive(child.path) 
                                ? 'bg-orange-50 text-orange-600'
                                : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
                            } ${isCompact ? 'justify-center' : ''}`}
                          >
                            <span className={`${isActive(child.path) ? 'text-orange-600' : 'text-gray-500 group-hover:text-orange-600'}`}>
                              {child.icon}
                            </span>
                            
                            {!isCompact && (
                              <span className="ml-3 text-sm font-medium">{child.title}</span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
          
          {/* Back link */}
          <div className="p-4 border-t border-gray-200">
            <Link 
              href="/pos" 
              className={`flex items-center px-3 py-2 rounded-lg text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors ${isCompact ? 'justify-center' : ''}`}
            >
              <FaArrowLeft className={`${isCompact ? '' : 'mr-2'} h-5 w-5 text-gray-500`} />
              {!isCompact && <span className="text-sm font-medium">Kembali</span>}
            </Link>
          </div>
        </aside>
        
        {/* Mobile menu button */}
        <button 
          onClick={toggleSidebar}
          className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-md border border-gray-200 text-gray-700"
        >
          <FaBars className="h-5 w-5" />
        </button>

        {/* Main content */}
        <div className={`flex-1 transition-all duration-300 ${isCompact ? 'lg:ml-20' : 'lg:ml-64'}`}>
          {/* Page content */}
          <main className="min-h-screen flex flex-col overflow-hidden bg-gradient-to-b from-orange-50/20 to-white/80">
            {/* Decorative elements */}
            <div className="fixed top-40 right-10 w-64 h-64 bg-orange-200 rounded-full opacity-10 blur-3xl -z-10"></div>
            <div className="fixed bottom-40 left-10 w-80 h-80 bg-amber-300 rounded-full opacity-10 blur-3xl -z-10"></div>
            
            {/* Header Dekoratif dengan Gradien */}
            <div className="relative mb-4 overflow-hidden bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl p-6 shadow-lg mx-4 md:mx-6 mt-20 md:mt-24">
              <div className="relative z-10">
                <h1 className="text-2xl font-bold text-white">Manajemen Keuangan</h1>
                <p className="text-orange-100 mt-1">Kelola semua transaksi keuangan, pembelian, penjualan, dan laporan keuangan apotek Anda dengan mudah.</p>
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full transform translate-x-16 -translate-y-16"></div>
              <div className="absolute bottom-0 left-10 w-24 h-24 bg-white opacity-10 rounded-full transform -translate-x-6 translate-y-12"></div>
              <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white opacity-10 rounded-full"></div>
              
              {/* Pill Decorations */}
              <div className="absolute bottom-3 right-6 flex space-x-1">
                <div className="h-1.5 w-6 bg-white opacity-30 rounded-full"></div>
                <div className="h-1.5 w-10 bg-white opacity-50 rounded-full"></div>
                <div className="h-1.5 w-4 bg-white opacity-20 rounded-full"></div>
              </div>
            </div>

            {/* Finance Module Navigation Bar */}
            <div className="bg-white shadow-sm border-b border-gray-200 mx-4 md:mx-6 mb-4 rounded-lg">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center py-3">
                  <h1 className="text-xl font-bold text-gray-800 mb-3 md:mb-0">FARMANESIA Finance</h1>
                  <div className="flex flex-wrap gap-2">
                    <Link 
                      href="/finance" 
                      className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                        router.pathname === '/finance' 
                          ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                          : 'text-gray-600 hover:bg-red-50'
                      }`}
                    >
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="mr-2" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <path d="M496 384H64V80c0-8.84-7.16-16-16-16H16C7.16 64 0 71.16 0 80v336c0 17.67 14.33 32 32 32h464c8.84 0 16-7.16 16-16v-32c0-8.84-7.16-16-16-16zM464 96H345.94c-21.38 0-32.09 25.85-16.97 40.97l32.4 32.4L288 242.75l-73.37-73.37c-12.5-12.5-32.76-12.5-45.25 0l-68.69 68.69c-6.25 6.25-6.25 16.38 0 22.63l22.62 22.62c6.25 6.25 16.38 6.25 22.63 0L192 237.25l73.37 73.37c12.5 12.5 32.76 12.5 45.25 0l96-96 32.4 32.4c15.12 15.12 40.97 4.41 40.97-16.97V112c.01-8.84-7.15-16-15.99-16z"></path>
                      </svg>
                      Dashboard
                    </Link>
                    
                    <Link 
                      href="/finance/income" 
                      className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                        router.pathname === '/finance/income' 
                          ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                          : 'text-gray-600 hover:bg-red-50'
                      }`}
                    >
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 640 512" className={`mr-2 ${router.pathname !== '/finance/income' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <path d="M621.16 54.46C582.37 38.19 543.55 32 504.75 32c-123.17-.01-246.33 62.34-369.5 62.34-30.89 0-61.76-3.92-92.65-13.72-3.47-1.1-6.95-1.62-10.35-1.62C15.04 79 0 92.32 0 110.81v317.26c0 12.63 7.23 24.6 18.84 29.46C57.63 473.81 96.45 480 135.25 480c123.17 0 246.34-62.35 369.51-62.35 30.89 0 61.76 3.92 92.65 13.72 3.47 1.1 6.95 1.62 10.35 1.62 17.21 0 32.25-13.32 32.25-31.81V83.93c-.01-12.64-7.24-24.6-18.85-29.47zM48 132.22c20.12 5.04 41.12 7.57 62.72 8.93C104.84 170.54 79 192.69 48 192.69v-60.47zm0 285v-47.78c34.37 0 62.18 27.27 63.71 61.4-22.53-1.81-43.59-6.31-63.71-13.62zM320 352c-44.19 0-80-42.99-80-96 0-53.02 35.82-96 80-96s80 42.98 80 96c0 53.03-35.83 96-80 96zm272 27.78c-17.52-4.39-35.71-6.85-54.32-8.44 5.87-26.08 27.5-45.88 54.32-49.28v57.72zm0-236.11c-30.89-3.91-54.86-29.7-55.81-61.55 19.54 2.17 38.09 6.23 55.81 12.66v48.89z"></path>
                      </svg>
                      Pendapatan
                    </Link>
                    
                    <Link 
                      href="/finance/expenses" 
                      className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                        router.pathname === '/finance/expenses' 
                          ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                          : 'text-gray-600 hover:bg-red-50'
                      }`}
                    >
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 384 512" className={`mr-2 ${router.pathname !== '/finance/expenses' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <path d="M377 105L279.1 7c-4.5-4.5-10.6-7-17-7H256v128h128v-6.1c0-6.3-2.5-12.4-7-16.9zm-153 31V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zM64 72c0-4.42 3.58-8 8-8h80c4.42 0 8 3.58 8 8v16c0 4.42-3.58 8-8 8H72c-4.42 0-8-3.58-8-8V72zm0 80v-16c0-4.42 3.58-8 8-8h80c4.42 0 8 3.58 8 8v16c0 4.42-3.58 8-8 8H72c-4.42 0-8-3.58-8-8zm144 263.88V440c0 4.42-3.58 8-8 8h-16c-4.42 0-8-3.58-8-8v-24.29c-11.29-.58-22.27-4.52-31.37-11.35-3.9-2.93-4.1-8.77-.57-12.14l11.75-11.21c2.77-2.64 6.89-2.76 10.13-.73 3.87 2.42 8.26 3.72 12.82 3.72h28.11c6.5 0 11.8-5.92 11.8-13.19 0-5.95-3.61-11.19-8.77-12.73l-45-13.5c-18.59-5.58-31.58-23.42-31.58-43.39 0-24.52 19.05-44.44 42.67-45.07V232c0-4.42 3.58-8 8-8h16c4.42 0 8 3.58 8 8v24.29c11.29.58 22.27 4.51 31.37 11.35 3.9 2.93 4.1 8.77.57 12.14l-11.75 11.21c-2.77 2.64-6.89 2.76-10.13.73-3.87-2.43-8.26-3.72-12.82-3.72h-28.11c-6.5 0-11.8 5.92-11.8 13.19 0 5.95 3.61 11.19 8.77 12.73l45 13.5c18.59 5.58 31.58 23.42 31.58 43.39 0 24.53-19.05 44.44-42.67 45.07z"></path>
                      </svg>
                      Pengeluaran
                    </Link>
                    
                    <Link 
                      href="/finance/transfers" 
                      className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                        router.pathname === '/finance/transfers' 
                          ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                          : 'text-gray-600 hover:bg-red-50'
                      }`}
                    >
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className={`mr-2 ${router.pathname !== '/finance/transfers' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 168v-16c0-13.255 10.745-24 24-24h360V80c0-21.367 25.899-32.042 40.971-16.971l80 80c9.372 9.373 9.372 24.569 0 33.941l-80 80C409.956 271.982 384 261.456 384 240v-48H24c-13.255 0-24-10.745-24-24zm488 152H128v-48c0-21.314-25.862-32.08-40.971-16.971l-80 80c-9.372 9.373-9.372 24.569 0 33.941l80 80C102.057 463.997 128 453.437 128 432v-48h360c13.255 0 24-10.745 24-24v-16c0-13.255-10.745-24-24-24z"></path>
                      </svg>
                      Transfer
                    </Link>
                    
                    <Link 
                      href="/finance/ledger" 
                      className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                        router.pathname === '/finance/ledger' 
                          ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                          : 'text-gray-600 hover:bg-red-50'
                      }`}
                    >
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" className={`mr-2 ${router.pathname !== '/finance/ledger' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <path d="M448 360V24c0-13.3-10.7-24-24-24H96C43 0 0 43 0 96v320c0 53 43 96 96 96h328c13.3 0 24-10.7 24-24v-16c0-7.5-3.5-14.3-8.9-18.7-4.2-15.4-4.2-59.3 0-74.7 5.4-4.3 8.9-11.1 8.9-18.6zM128 134c0-3.3 2.7-6 6-6h212c3.3 0 6 2.7 6 6v20c0 3.3-2.7 6-6 6H134c-3.3 0-6-2.7-6-6v-20zm0 64c0-3.3 2.7-6 6-6h212c3.3 0 6 2.7 6 6v20c0 3.3-2.7 6-6 6H134c-3.3 0-6-2.7-6-6v-20zm253.4 250H96c-17.7 0-32-14.3-32-32 0-17.6 14.4-32 32-32h285.4c-1.9 17.1-1.9 46.9 0 64z"></path>
                      </svg>
                      Buku Besar
                    </Link>
                    
                    <Link 
                      href="/finance/invoices" 
                      className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                        router.pathname === '/finance/invoices' 
                          ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                          : 'text-gray-600 hover:bg-red-50'
                      }`}
                    >
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 384 512" className={`mr-2 ${router.pathname !== '/finance/invoices' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <path d="M358.4 3.2L320 48 265.6 3.2a15.9 15.9 0 0 0-19.2 0L192 48 137.6 3.2a15.9 15.9 0 0 0-19.2 0L64 48 25.6 3.2C15-4.7 0 2.8 0 16v480c0 13.2 15 20.7 25.6 12.8L64 464l54.4 44.8a15.9 15.9 0 0 0 19.2 0L192 464l54.4 44.8a15.9 15.9 0 0 0 19.2 0L320 464l38.4 44.8c10.5 7.9 25.6.4 25.6-12.8V16c0-13.2-15-20.7-25.6-12.8zM320 360c0 4.4-3.6 8-8 8H72c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h240c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H72c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h240c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H72c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h240c4.4 0 8 3.6 8 8v16z"></path>
                      </svg>
                      Faktur
                    </Link>
                    
                    <Link 
                      href="/finance/reports" 
                      className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                        router.pathname === '/finance/reports' 
                          ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                          : 'text-gray-600 hover:bg-red-50'
                      }`}
                    >
                      <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className={`mr-2 ${router.pathname !== '/finance/reports' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                        <path d="M332.8 320h38.4c6.4 0 12.8-6.4 12.8-12.8V172.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v134.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V76.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v230.4c0 6.4 6.4 12.8 12.8 12.8zm-288 0h38.4c6.4 0 12.8-6.4 12.8-12.8v-70.4c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v70.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V108.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v198.4c0 6.4 6.4 12.8 12.8 12.8zM496 384H64V80c0-8.84-7.16-16-16-16H16C7.16 64 0 71.16 0 80v336c0 17.67 14.33 32 32 32h464c8.84 0 16-7.16 16-16v-32c0-8.84-7.16-16-16-16z"></path>
                      </svg>
                      Laporan
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content Container */}
            <div className="flex-1 overflow-auto px-4 md:px-6 pb-6">
              <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 border border-orange-100 neo-shadow mb-6">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
