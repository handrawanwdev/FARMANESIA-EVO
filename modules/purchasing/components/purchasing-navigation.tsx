import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Card } from '@/components/ui/card';
import { 
  FaHome, 
  FaShoppingCart, 
  FaBoxes, 
  FaChartLine, 
  FaMoneyBillWave, 
  FaCalendarAlt,
  FaUsers
} from 'react-icons/fa';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function PurchasingNavigation() {
  const router = useRouter();
  
  const navItems: NavItem[] = [
    {
      label: 'Beranda',
      href: '/purchasing',
      icon: <FaHome className="h-4 w-4" />
    },
    {
      label: 'Pesanan Baru',
      href: '/purchasing/new-order',
      icon: <FaShoppingCart className="h-4 w-4" />
    },
    {
      label: 'Daftar Pesanan',
      href: '/purchasing/orders',
      icon: <FaBoxes className="h-4 w-4" />
    },
    {
      label: 'Supplier',
      href: '/purchasing/suppliers',
      icon: <FaUsers className="h-4 w-4" />
    },
    {
      label: 'Dashboard Terintegrasi',
      href: '/purchasing/integrated-dashboard',
      icon: <FaChartLine className="h-4 w-4" />
    },
    {
      label: 'Optimasi Musiman',
      href: '/purchasing/seasonal-optimization',
      icon: <FaCalendarAlt className="h-4 w-4" />
    },
    {
      label: 'Integrasi Keuangan',
      href: '/purchasing/finance-integration',
      icon: <FaMoneyBillWave className="h-4 w-4" />
    }
  ];
  
  const isActive = (href: string) => {
    return router.pathname === href || router.pathname.startsWith(`${href}/`);
  };
  
  return (
    <Card className="border-red-100 shadow-sm bg-white mb-6">
      <div className="overflow-x-auto">
        <div className="flex space-x-1 p-1 min-w-max">
          {navItems.map((item) => (
            <Link 
              key={item.href}
              href={item.href}
              className={`
                flex items-center px-4 py-2 rounded text-sm font-medium transition-colors
                ${isActive(item.href) 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'text-gray-700 hover:bg-red-50 hover:text-red-600'}
              `}
            >
              <span className="mr-2">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </Card>
  );
}
