import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  FaHome,
  FaUserInjured,
  FaStethoscope,
  FaTooth,
  FaUserMd,
  FaFlask,
  FaXRay,
  FaBell,
  FaChartBar,
  FaMobile
} from 'react-icons/fa';

const KlinikSidebar: React.FC = () => {
  const router = useRouter();
  
  // Define sidebar menu items for Klinik
  const menuItems = [
    { path: '/klinik', icon: FaHome, label: 'Dashboard Klinik' },
    { path: '/klinik/pendaftaran', icon: FaUserInjured, label: 'Pendaftaran & Antrian' },
    { path: '/klinik/antrian-dashboard', icon: FaBell, label: 'Dashboard Antrian' },
    { path: '/klinik/antrian-dashboard/sound-system', icon: FaBell, label: 'Sistem Panggilan' },
    { path: '/klinik/display-antrian', icon: FaMobile, label: 'Display Antrian' },
    { path: '/klinik/mobile-queue', icon: FaMobile, label: 'Antrian Mobile' },
    { path: '/klinik/poli-umum', icon: FaStethoscope, label: 'Poliklinik Umum' },
    { path: '/klinik/poli-gigi', icon: FaTooth, label: 'Poliklinik Gigi' },
    { path: '/klinik/poli-spesialis', icon: FaUserMd, label: 'Poli Spesialis' },
    { path: '/klinik/laboratorium', icon: FaFlask, label: 'Laboratorium' },
    { path: '/klinik/radiologi', icon: FaXRay, label: 'Radiologi' },
    { path: '/klinik/reports', icon: FaChartBar, label: 'Laporan' }
  ];

  // Check if menu item is active
  const isActive = (path: string) => {
    return router.pathname === path || 
           (path !== '/klinik' && router.pathname.startsWith(path));
  };

  return (
    <div className="space-y-2 px-2">
      {menuItems.map((item) => (
        <li key={item.path} className="relative group list-none">
          <Link href={item.path} className={`flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 ${
                isActive(item.path) 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'text-gray-700 hover:bg-red-50'
              }`}>
            <div className="flex items-center justify-center mr-3">
              <item.icon className="text-xl" />
            </div>
            <span className="text-sm font-medium">{item.label}</span>
          </Link>
        </li>
      ))}
    </div>
  );
};

export default KlinikSidebar;
