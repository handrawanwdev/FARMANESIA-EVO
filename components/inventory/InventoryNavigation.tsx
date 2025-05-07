import React from 'react';
import Link from 'next/link';
import { 
  HomeIcon, 
  ArchiveIcon, 
  ClipboardCheckIcon, 
  ClockIcon, 
  DocumentReportIcon,
  TruckIcon,
  AdjustmentsIcon,
  ChartBarIcon
} from '@heroicons/react/outline';
import { useInventoryNavigation } from '../../hooks/useNavigation';

const InventoryNavigation: React.FC = () => {
  const { navigation, isActive } = useInventoryNavigation();
  
  // Map icons to navigation items
  const getIcon = (name: string) => {
    switch (name) {
      case 'Beranda': return <HomeIcon className="w-5 h-5" />;
      case 'Produk': return <ArchiveIcon className="w-5 h-5" />;
      case 'Stock Opname': return <ClipboardCheckIcon className="w-5 h-5" />;
      case 'Kadaluarsa': return <ClockIcon className="w-5 h-5" />;
      case 'Laporan': return <DocumentReportIcon className="w-5 h-5" />;
      case 'Penerimaan Barang': return <TruckIcon className="w-5 h-5" />;
      case 'Penyesuaian': return <AdjustmentsIcon className="w-5 h-5" />;
      case 'Grafik Stok': return <ChartBarIcon className="w-5 h-5" />;
      default: return <HomeIcon className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden mb-6">
      <nav className="flex overflow-x-auto">
        {navigation.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                  : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <span className={`mr-2 ${active ? 'text-white' : 'text-red-600'}`}>
                {getIcon(item.name)}
              </span>
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default InventoryNavigation;
