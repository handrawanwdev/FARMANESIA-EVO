import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { 
  FaUsers, 
  FaUserPlus, 
  FaChartBar, 
  FaHistory,
  FaClipboardList,
  FaUserTag,
  FaUserCog
} from 'react-icons/fa';

interface NavItem {
  name: string;
  href: string;
  icon: React.FC<React.ComponentProps<'svg'>>;
}

const CustomersNavigation: React.FC = () => {
  const router = useRouter();
  const currentPath = router.pathname;

  const navItems: NavItem[] = [
    { 
      name: 'Dashboard', 
      href: '/customers', 
      icon: FaChartBar 
    },
    { 
      name: 'Daftar Pelanggan', 
      href: '/customers/list', 
      icon: FaUsers 
    },
    { 
      name: 'Pelanggan Baru', 
      href: '/customers/new', 
      icon: FaUserPlus 
    },
    { 
      name: 'Riwayat Pembelian', 
      href: '/customers/history', 
      icon: FaHistory 
    },
    { 
      name: 'Program Loyalitas', 
      href: '/customers/loyalty', 
      icon: FaUserTag
    },
    { 
      name: 'Laporan', 
      href: '/customers/reports', 
      icon: FaClipboardList 
    },
    { 
      name: 'Pengaturan', 
      href: '/customers/settings', 
      icon: FaUserCog 
    }
  ];

  const isActive = (path: string) => {
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  return (
    <div className="w-full mb-6">
      <div className="bg-white border border-red-100 rounded-lg shadow-sm p-1">
        <nav className="flex space-x-1 overflow-x-auto hide-scrollbar px-2">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link href={item.href} key={item.name}>
                <a
                  className={`flex items-center px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <item.icon className={`mr-2 h-5 w-5 ${active ? 'text-white' : 'text-gray-400'}`} />
                  {item.name}
                </a>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default CustomersNavigation;
