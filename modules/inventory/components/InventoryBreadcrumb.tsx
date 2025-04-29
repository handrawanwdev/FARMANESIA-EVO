import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  FaHome,
  FaBoxOpen,
  FaClipboardCheck,
  FaCalendarAlt,
  FaChartBar,
  FaTruck,
  FaExchangeAlt,
  FaBarcode
} from 'react-icons/fa';

interface BreadcrumbItem {
  path: string;
  icon: React.ElementType;
  label: string;
}

const InventoryBreadcrumb: React.FC = () => {
  const router = useRouter();
  
  // Define breadcrumb items (same as sidebar for consistency)
  const breadcrumbItems: BreadcrumbItem[] = [
    { path: '/inventory', icon: FaHome, label: 'Beranda' },
    { path: '/inventory/products', icon: FaBarcode, label: 'Produk' },
    { path: '/inventory/stocktake', icon: FaClipboardCheck, label: 'Stock Opname' },
    { path: '/inventory/expiry', icon: FaCalendarAlt, label: 'Kadaluarsa' },
    { path: '/inventory/reports', icon: FaChartBar, label: 'Laporan' },
    { path: '/inventory/receive', icon: FaTruck, label: 'Penerimaan dan Retur' },
    { path: '/inventory/adjustment', icon: FaExchangeAlt, label: 'Penyesuaian' },
    { path: '/inventory/stock-graph', icon: FaChartBar, label: 'Grafik Stok' }
  ];

  // Find current path's item
  const currentItem = breadcrumbItems.find(item => router.pathname === item.path);
  
  return (
    <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
      {breadcrumbItems.map((item) => (
        <Link 
          key={item.path} 
          href={item.path}
          className={`
            flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
            ${router.pathname === item.path
              ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm'
              : 'hover:bg-red-50 text-gray-700 hover:text-red-600'
            }
          `}
        >
          <span className="mr-1.5">
            <item.icon className="w-4 h-4" />
          </span>
          <span>{item.label}</span>
        </Link>
      ))}
    </div>
  );
};

export default InventoryBreadcrumb;
