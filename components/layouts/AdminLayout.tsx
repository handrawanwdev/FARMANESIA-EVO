import React, { ReactNode, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { 
  FaHome, FaUserCog, FaBuilding, FaUsers, FaFileInvoiceDollar, 
  FaCog, FaChartLine, FaCalendarAlt, FaBoxes, FaShoppingCart, 
  FaClinicMedical, FaSignOutAlt, FaBars, FaBell, FaEnvelope,
  FaCheckSquare, FaCode
} from 'react-icons/fa';

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Periksa status autentikasi
  if (status === 'loading') {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  // Jika belum login, redirect ke halaman login
  if (status === 'unauthenticated') {
    router.push('/auth/login-simple');
    return null;
  }

  // Periksa jika user tidak memiliki akses admin
  if (session?.user && session.user.role && !['ADMIN', 'MANAGER'].includes(session.user.role)) {
    router.push('/dashboard');
    return null;
  }

  // Menu navigasi
  const menuItems = [
    { 
      name: 'Dashboard', 
      icon: <FaHome className="text-xl" />, 
      href: '/partner-admin/dashboard',
      active: router.pathname === '/partner-admin/dashboard' || router.pathname === '/admin/dashboard'
    },
    { 
      name: 'Pengaturan Bisnis', 
      icon: <FaBuilding className="text-xl" />, 
      href: '/admin/business',
      active: router.pathname.startsWith('/admin/business')
    },
    { 
      name: 'Manajemen Staff', 
      icon: <FaUserCog className="text-xl" />, 
      href: '/admin/staff',
      active: router.pathname.startsWith('/admin/staff')
    },
    { 
      name: 'Manajemen User', 
      icon: <FaUsers className="text-xl" />, 
      href: '/admin/users',
      active: router.pathname.startsWith('/admin/users')
    },
    { 
      name: 'Billing & Langganan', 
      icon: <FaFileInvoiceDollar className="text-xl" />, 
      href: '/billing',
      active: router.pathname.startsWith('/billing')
    },
    { 
      name: 'Laporan & Analitik', 
      icon: <FaChartLine className="text-xl" />, 
      href: '/admin/reports',
      active: router.pathname.startsWith('/admin/reports')
    },
    { 
      name: 'Test Coverage', 
      icon: <FaCheckSquare className="text-xl" />, 
      href: '/admin/test-coverage',
      active: router.pathname.startsWith('/admin/test-coverage')
    },
    { 
      name: 'Inventory', 
      icon: <FaBoxes className="text-xl" />, 
      href: '/inventory',
      active: router.pathname.startsWith('/inventory')
    },
    { 
      name: 'POS', 
      icon: <FaShoppingCart className="text-xl" />, 
      href: '/pos',
      active: router.pathname.startsWith('/pos')
    },
    { 
      name: 'Klinik', 
      icon: <FaClinicMedical className="text-xl" />, 
      href: '/clinic',
      active: router.pathname.startsWith('/clinic')
    },
    { 
      name: 'Jadwal', 
      icon: <FaCalendarAlt className="text-xl" />, 
      href: '/admin/schedule',
      active: router.pathname.startsWith('/admin/schedule')
    },
    { 
      name: 'Pengaturan Sistem', 
      icon: <FaCog className="text-xl" />, 
      href: '/admin/settings',
      active: router.pathname.startsWith('/admin/settings')
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-md transition duration-300 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 border-b">
            <Link href="/admins/dashboard" className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-gradient-to-r from-red-600 to-orange-500 rounded-md flex items-center justify-center text-white font-bold">
                F
              </div>
              <span className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-500">
                FARMANESIA
              </span>
            </Link>
          </div>
          
          {/* Menu Items */}
          <div className="flex-1 overflow-y-auto py-4 px-3">
            <ul className="space-y-2">
              {menuItems.map((item, index) => (
                <li key={index}>
                  <Link 
                    href={item.href}
                    className={`flex items-center p-2 text-base font-normal rounded-md transition-all duration-200 ${
                      item.active 
                      ? 'bg-gradient-to-r from-red-500/10 to-orange-500/10 text-orange-600' 
                      : 'text-gray-700 hover:bg-orange-50'
                    }`}
                  >
                    <div className={`${item.active ? 'text-orange-600' : 'text-gray-500'}`}>
                      {item.icon}
                    </div>
                    <span className="ml-3">{item.name}</span>
                    {item.name === 'Billing & Langganan' && (
                      <span className="ml-auto bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                        Aktif
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Logout Button */}
          <div className="p-4 border-t">
            <button 
              onClick={() => router.push('/auth/logout')}
              className="flex items-center w-full p-2 text-base font-normal text-gray-700 rounded-md hover:bg-red-50 hover:text-red-600"
            >
              <FaSignOutAlt className="text-gray-500" />
              <span className="ml-3">Keluar</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm z-10">
          <div className="h-1.5 w-full bg-gradient-to-r from-red-500 to-orange-500"></div>
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center">
              <button 
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
              >
                <FaBars className="h-5 w-5" />
              </button>
              <h1 className="ml-2 lg:ml-0 text-lg font-medium text-gray-800">
                {menuItems.find(item => item.active)?.name || 'Admin Panel'}
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <button className="relative p-2 rounded-full text-gray-600 hover:bg-gray-100">
                <FaBell className="h-5 w-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              
              {/* Messages */}
              <button className="relative p-2 rounded-full text-gray-600 hover:bg-gray-100">
                <FaEnvelope className="h-5 w-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              
              {/* User Menu */}
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center text-white">
                  {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="ml-2 text-sm font-medium text-gray-700 hidden md:block">
                  {session?.user?.name || 'User'}
                </span>
              </div>
            </div>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4">
          {children}
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t py-3 px-4 text-xs text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} Farmanesia. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
