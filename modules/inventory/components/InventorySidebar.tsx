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

const InventorySidebar: React.FC = () => {
  const router = useRouter();
  
  // Define sidebar menu items
  const menuItems = [
    { path: '/inventory', icon: FaHome, label: 'Beranda' },
    { path: '/inventory/products', icon: FaBarcode, label: 'Produk' },
    { path: '/inventory/stocktake', icon: FaClipboardCheck, label: 'Stock Opname' },
    { path: '/inventory/expiry', icon: FaCalendarAlt, label: 'Kadaluarsa' },
    { path: '/inventory/reports', icon: FaChartBar, label: 'Laporan' },
    { path: '/inventory/receive', icon: FaTruck, label: 'Penerimaan dan Retur' },
    { path: '/inventory/adjustment', icon: FaExchangeAlt, label: 'Penyesuaian' },
    { path: '/inventory/stock-graph', icon: FaChartBar, label: 'Grafik Stok' }
  ];

  // Check if menu item is active
  const isActive = (path: string) => {
    return router.pathname === path;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center p-4 border-b">
        <button className="rounded-full p-2 bg-orange-100 hover:bg-orange-200 text-orange-600 transition-all mx-auto">
          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="16" width="16" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 132h416c8.837 0 16-7.163 16-16V76c0-8.837-7.163-16-16-16H16C7.163 60 0 67.163 0 76v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16z"></path>
          </svg>
        </button>
      </div>
      <div className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-2 px-2">
          {menuItems.map((item) => (
            <li key={item.path} className="relative group">
              <Link href={item.path}>
                <div 
                  className={`flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 ${
                    isActive(item.path) 
                      ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' 
                      : 'text-gray-700 hover:bg-orange-50'
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <item.icon className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">
                      {item.label}
                    </div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="p-4 border-t">
        <button className="flex items-center rounded-lg p-3 w-full cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50 group">
          <div className="flex items-center justify-center">
            <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="text-xl" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
              <path d="M497 273L329 441c-15 15-41 4.5-41-17v-96H152c-13.3 0-24-10.7-24-24v-96c0-13.3 10.7-24 24-24h136V88c0-21.4 25.9-32 41-17l168 168c9.3 9.4 9.3 24.6 0 34zM192 436v-40c0-6.6-5.4-12-12-12H96c-17.7 0-32-14.3-32-32V160c0-17.7 14.3-32 32-32h84c6.6 0 12-5.4 12-12V76c0-6.6-5.4-12-12-12H96c-53 0-96 43-96 96v192c0 53 43 96 96 96h84c6.6 0 12-5.4 12-12z"></path>
            </svg>
          </div>
          <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Logout</div>
            <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
          </div>
        </button>
      </div>
    </div>
  );
};

export default InventorySidebar;
