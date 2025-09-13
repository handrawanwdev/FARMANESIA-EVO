import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  FaStethoscope, FaTooth, FaUserMd, FaBaby, 
  FaHeartbeat, FaBrain, FaEye, FaBone, 
  FaNotesMedical, FaCalendarAlt, FaSearch, 
  FaChartLine, FaFileMedical, FaBed
} from 'react-icons/fa';

const KlinikSubMenu: React.FC = () => {
  const router = useRouter();
  
  // Menu items untuk modul klinik
  const klinikMenuItems = [
    { 
      icon: FaStethoscope, 
      label: 'Dashboard', 
      path: '/klinik' 
    },
    { 
      icon: FaUserMd, 
      label: 'Poli Umum', 
      path: '/klinik/poli-umum' 
    },
    { 
      icon: FaTooth, 
      label: 'Poli Gigi', 
      path: '/klinik/poli-gigi' 
    },
    { 
      icon: FaBaby, 
      label: 'Poli Anak', 
      path: '/klinik/poli-anak' 
    },
    { 
      icon: FaHeartbeat, 
      label: 'Poli Jantung', 
      path: '/klinik/poli-jantung' 
    },
    { 
      icon: FaBed, 
      label: 'Rawat Inap', 
      path: '/rawat-inap' 
    },
    { 
      icon: FaFileMedical, 
      label: 'RME', 
      path: '/klinik/rme' 
    },
    { 
      icon: FaCalendarAlt, 
      label: 'Jadwal', 
      path: '/klinik/jadwal' 
    },
    { 
      icon: FaChartLine, 
      label: 'Laporan', 
      path: '/klinik/laporan' 
    }
  ];

  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center overflow-x-auto py-2 no-scrollbar">
          {klinikMenuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = router.pathname === item.path || router.pathname.startsWith(`${item.path}/`);
            
            return (
              <Link href={item.path} key={index}>
                <div className={`flex items-center px-4 py-2 mx-1 rounded-md whitespace-nowrap transition-colors ${
                  isActive 
                    ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white font-medium' 
                    : 'hover:bg-red-50 text-gray-700'
                }`}>
                  <Icon className="mr-2" />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default KlinikSubMenu;
