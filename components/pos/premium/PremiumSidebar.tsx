import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import {
  FaShoppingBag,
  FaChartLine,
  FaClipboardList,
  FaCog,
  FaSignOutAlt,
  FaTachometerAlt,
  FaBoxOpen,
  FaUsers,
  FaReceipt,
  FaRegCreditCard,
  FaUserShield,
  FaChevronRight,
  FaChevronLeft,
  FaBars,
  FaStethoscope
} from 'react-icons/fa';

interface MenuItem {
  name: string;
  icon: React.ReactNode;
  href: string;
  badge?: string | number;
  badgeColor?: string;
  subitems?: { name: string; href: string }[];
}

const PremiumSidebar: React.FC = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const [activeItem, setActiveItem] = React.useState<string | null>(null);
  const [collapsed, setCollapsed] = React.useState(true);

  const userRole = session?.user?.role || "GUEST";

  const menuItems: MenuItem[] = [
    {
      name: 'Dashboard',
      icon: <FaTachometerAlt />,
      href: '/',
    },
    {
      name: 'POS Kasir',
      icon: <FaShoppingBag />,
      href: '/pos/kasir',
      badge: 'Active',
      badgeColor: 'bg-emerald-500',
    },
    {
      name: 'Laporan',
      icon: <FaChartLine />,
      href: '#',
      subitems: [
        { name: 'Penjualan Harian', href: '/reports/daily-sales' },
        { name: 'Laporan Bulanan', href: '/reports/monthly' },
        { name: 'Statistik Produk', href: '/reports/product-stats' },
      ]
    },
    {
      name: 'Inventori',
      icon: <FaBoxOpen />,
      href: '/inventory',
      badge: 12,
      badgeColor: 'bg-amber-500',
    },
    {
      name: 'Pelanggan',
      icon: <FaUsers />,
      href: '/customers',
    },
    {
      name: 'Klinik',
      icon: <FaStethoscope />,
      href: '/klinik',
      subitems: [
        { name: 'Dashboard Klinik', href: '/klinik' },
        { name: 'Antrian', href: '/klinik/antrian-dashboard' },
        { name: 'Sistem Panggilan', href: '/klinik/antrian-dashboard/sound-system' },
        { name: 'Antrian Mobile', href: '/klinik/mobile-queue' },
        { name: 'Laporan', href: '/klinik/reports' },
      ]
    },
    {
      name: 'Transaksi',
      icon: <FaReceipt />,
      href: '/transactions',
    },
  ];

  const adminMenuItems: MenuItem[] = [
    {
      name: 'Pengaturan',
      icon: <FaCog />,
      href: '/settings',
    },
    {
      name: 'Pengguna',
      icon: <FaUserShield />,
      href: '/users',
    },
    {
      name: 'Pembayaran',
      icon: <FaRegCreditCard />,
      href: '/payments',
    },
  ];

  const toggleSubMenu = (name: string) => {
    if (collapsed) return; 
    if (activeItem === name) {
      setActiveItem(null);
    } else {
      setActiveItem(name);
    }
  };

  const isActive = (href: string) => {
    return router.pathname === href || router.pathname.startsWith(`${href}/`);
  };

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
    if (!collapsed) {
      setActiveItem(null);
    }
  };

  return (
    <div className={`h-full flex flex-col bg-white text-black shadow-md overflow-hidden transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
      <div className="flex items-center justify-between h-20 border-b border-gray-200 px-4">
        {!collapsed && (
          <div className="flex items-center h-full py-2">
            <Link href="/pos" className="relative h-full w-[140px] flex items-center">
              <Image
                src="/assets/images/farmanesia.png"
                alt="Farmanesia Logo"
                fill
                sizes="140px"
                className="object-contain"
                priority
              />
            </Link>
          </div>
        )}
        
        {collapsed && (
          <div className="flex justify-center items-center w-full h-full py-2">
            <Link href="/pos" className="relative h-10 w-10 flex items-center justify-center">
              <Image
                src="/assets/images/farmanesia.png"
                alt="Farmanesia Logo"
                fill
                sizes="40px"
                className="object-contain"
                priority
              />
            </Link>
          </div>
        )}

        <button 
          onClick={toggleCollapse}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>
      </div>

      <div className={`${collapsed ? 'px-2' : 'px-4'} py-4 border-b border-gray-200`}>
        <div className={`flex ${collapsed ? 'justify-center' : 'items-center'} bg-gray-50 p-2 rounded-xl`}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center text-white font-bold shadow-lg">
            {session?.user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          {!collapsed && (
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium text-gray-800 truncate">
                {session?.user?.name || 'User Name'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {userRole === 'ADMIN' 
                  ? 'Super Admin' 
                  : userRole === 'MANAGER' 
                    ? 'Manager'
                    : userRole === 'STAFF' 
                      ? 'Staff'
                      : userRole === 'CASHIER' 
                        ? 'Kasir'
                        : 'Guest'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2 px-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400">
        {menuItems.map((item) => (
          <div key={item.name} className="mb-1">
            <div 
              onClick={() => {
                if (item.subitems) {
                  toggleSubMenu(item.name);
                } else {
                  router.push(item.href);
                }
              }}
              className={`
                group flex items-center ${collapsed ? 'justify-center px-2' : 'px-3'} py-2.5 text-sm font-medium rounded-xl transition-all duration-150 cursor-pointer
                ${isActive(item.href) 
                  ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-lg shadow-orange-600/20' 
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}
              `}
            >
              <span className={`
                ${isActive(item.href) ? 'text-white' : 'text-gray-600 group-hover:text-gray-800'}
                ${collapsed ? '' : 'mr-3'} flex-shrink-0 h-6 w-6
              `}>
                {item.icon}
              </span>
              
              {!collapsed && (
                <>
                  <span className="flex-1">{item.name}</span>
                  
                  {item.badge && (
                    <span className={`
                      ml-2 text-xs font-semibold px-1.5 py-0.5 rounded-full
                      ${item.badgeColor || 'bg-gray-200 text-gray-800'}
                    `}>
                      {item.badge}
                    </span>
                  )}
                  
                  {item.subitems && (
                    <FaChevronRight 
                      className={`
                        ml-2 h-3 w-3 transform transition-transform duration-150
                        ${activeItem === item.name ? 'rotate-90' : ''}
                      `}
                    />
                  )}
                </>
              )}
            </div>
            
            {!collapsed && item.subitems && activeItem === item.name && (
              <div className="mt-1 ml-4 pl-3 border-l border-gray-200">
                {item.subitems.map((subitem) => (
                  <Link href={subitem.href} key={subitem.name}>
                    <div 
                      className={`
                        group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-150 cursor-pointer
                        ${isActive(subitem.href) 
                          ? 'text-orange-600' 
                          : 'text-gray-600 hover:text-gray-900'}
                      `}
                    >
                      <span className="h-1 w-1 bg-gray-300 rounded-full mr-2 group-hover:bg-red-500"></span>
                      {subitem.name}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
        
        {(userRole === 'ADMIN' || userRole === 'MANAGER') && (
          <>
            <div className="py-2">
              <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-1"></div>
              {!collapsed && <p className="px-3 my-2 text-xs font-semibold uppercase text-gray-500">Admin Area</p>}
            </div>
            
            {adminMenuItems.map((item) => (
              <Link href={item.href} key={item.name}>
                <div 
                  className={`
                    group flex items-center ${collapsed ? 'justify-center px-2' : 'px-3'} py-2.5 text-sm font-medium rounded-xl transition-all duration-150 cursor-pointer
                    ${isActive(item.href) 
                      ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-lg shadow-orange-600/20' 
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'}
                  `}
                >
                  <span className={`
                    ${isActive(item.href) ? 'text-white' : 'text-gray-600 group-hover:text-gray-800'}
                    ${collapsed ? '' : 'mr-3'} flex-shrink-0 h-6 w-6
                  `}>
                    {item.icon}
                  </span>
                  
                  {!collapsed && (
                    <>
                      <span className="flex-1">{item.name}</span>
                      
                      {item.badge && (
                        <span className={`
                          ml-2 text-xs font-semibold px-1.5 py-0.5 rounded-full
                          ${item.badgeColor || 'bg-gray-200 text-gray-800'}
                        `}>
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </Link>
            ))}
          </>
        )}
      </div>
      
      <div className={`p-${collapsed ? '2' : '4'} border-t border-gray-200`}>
        <Link href="/api/auth/signout">
          <button className={`w-full flex items-center ${collapsed ? 'justify-center' : ''} px-${collapsed ? '2' : '4'} py-2.5 text-sm font-medium rounded-xl bg-gray-100 text-gray-700 hover:bg-red-500 hover:text-white transition-all duration-150`}>
            <FaSignOutAlt className={`${collapsed ? '' : 'mr-2'} h-6 w-6`} />
            {!collapsed && 'Sign Out'}
          </button>
        </Link>
      </div>
    </div>
  );
};

export default PremiumSidebar;
