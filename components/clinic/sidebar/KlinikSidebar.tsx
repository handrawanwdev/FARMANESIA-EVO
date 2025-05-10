import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import { 
  FaUserMd, 
  FaHospital, 
  FaProcedures, 
  FaFileMedical, 
  FaFlask, 
  FaPills, 
  FaCalendarAlt, 
  FaChartBar, 
  FaCog,
  FaUserNurse,
  FaStethoscope,
  FaAngleDown,
  FaAngleRight,
  FaClipboardList
} from 'react-icons/fa';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  path: string;
  subItems?: Array<{
    label: string;
    path: string;
  }>;
  isActive: boolean;
  isExpanded?: boolean;
  onClick?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ 
  icon: Icon, 
  label, 
  path, 
  subItems, 
  isActive, 
  isExpanded,
  onClick 
}) => {
  const hasSubItems = subItems && subItems.length > 0;
  
  return (
    <div className="mb-1">
      <div 
        className={`flex items-center justify-between p-2 rounded-md transition-colors cursor-pointer ${
          isActive && !hasSubItems ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium' : 'text-gray-700 hover:bg-red-50'
        }`}
        onClick={onClick}
      >
        <div className="flex items-center">
          <Icon className="mr-3 text-lg" />
          <span>{label}</span>
        </div>
        {hasSubItems && (
          <div>
            {isExpanded ? <FaAngleDown className="text-xs" /> : <FaAngleRight className="text-xs" />}
          </div>
        )}
      </div>
      
      {hasSubItems && isExpanded && (
        <div className="ml-8 mt-1 space-y-1">
          {subItems.map((subItem, idx) => (
            <Link 
              href={subItem.path} 
              key={idx}
              className={`block p-2 rounded-md text-sm ${
                path === subItem.path ? 'text-red-600 font-medium bg-red-50' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {subItem.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

const KlinikSidebar: React.FC = () => {
  const router = useRouter();
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({
    'poli': true,
    'pemeriksaan': false,
    'rme': false,
    'lab': false
  });
  
  const toggleExpand = (key: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  
  const isActive = (path: string) => {
    return router.pathname === path || router.pathname.startsWith(`${path}/`);
  };
  
  const menuItems = [
    { 
      icon: FaHospital, 
      label: 'Dashboard Klinik', 
      path: '/klinik/dashboard' 
    },
    {
      icon: FaUserMd,
      label: 'Poliklinik',
      path: '/klinik/poli',
      key: 'poli',
      subItems: [
        { label: 'Poli Umum', path: '/klinik/poli-umum' },
        { label: 'Poli Gigi', path: '/klinik/poli-gigi' },
        { label: 'Poli Anak', path: '/klinik/poli-anak' },
        { label: 'Poli Penyakit Dalam', path: '/klinik/poli-penyakit-dalam' }
      ]
    },
    {
      icon: FaProcedures,
      label: 'Pemeriksaan',
      path: '/klinik/pemeriksaan',
      key: 'pemeriksaan',
      subItems: [
        { label: 'Antrian Pemeriksaan', path: '/klinik/antrian-pemeriksaan' },
        { label: 'Form Pemeriksaan', path: '/klinik/poli-umum/pemeriksaan' }
      ]
    },
    {
      icon: FaFileMedical,
      label: 'Rekam Medis',
      path: '/klinik/rme',
      key: 'rme',
      subItems: [
        { label: 'Daftar Pasien', path: '/klinik/rme' },
        { label: 'Template Rekam Medis', path: '/klinik/template-rme' }
      ]
    },
    {
      icon: FaFlask,
      label: 'Laboratorium',
      path: '/klinik/lab',
      key: 'lab',
      subItems: [
        { label: 'Permintaan Lab', path: '/klinik/permintaan-lab' },
        { label: 'Hasil Lab', path: '/klinik/hasil-lab' }
      ]
    },
    { 
      icon: FaPills, 
      label: 'Farmasi Klinik', 
      path: '/klinik/farmasi' 
    },
    { 
      icon: FaCalendarAlt, 
      label: 'Jadwal Dokter', 
      path: '/klinik/jadwal-dokter' 
    },
    { 
      icon: FaUserNurse, 
      label: 'Master Dokter', 
      path: '/klinik/master-dokter' 
    },
    { 
      icon: FaStethoscope, 
      label: 'Master Tindakan', 
      path: '/klinik/master-tindakan' 
    },
    { 
      icon: FaChartBar, 
      label: 'Laporan Klinik', 
      path: '/klinik/laporan' 
    }
  ];

  return (
    <aside className="w-64 bg-white h-full border-r border-red-100 overflow-y-auto">
      <div className="p-4 border-b border-red-100 flex items-center">
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-red-500 to-orange-400 flex items-center justify-center text-white mr-3">
          <FaUserMd size={20} />
        </div>
        <div>
          <h2 className="font-bold text-gray-800">Modul Klinik</h2>
          <p className="text-xs text-gray-500">FARMANESIA-EVO</p>
        </div>
      </div>
      
      <nav className="p-4">
        <div className="space-y-1">
          {menuItems.map((item, idx) => (
            <SidebarItem 
              key={idx}
              icon={item.icon}
              label={item.label}
              path={item.path}
              subItems={item.subItems}
              isActive={isActive(item.path)}
              isExpanded={item.key ? expandedItems[item.key] : false}
              onClick={() => item.key ? toggleExpand(item.key) : router.push(item.path)}
            />
          ))}
        </div>
      </nav>
    </aside>
  );
};

export default KlinikSidebar;
