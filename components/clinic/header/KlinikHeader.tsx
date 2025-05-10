import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { 
  FaUserMd, 
  FaSearch, 
  FaBell, 
  FaCalendarAlt, 
  FaUserCircle, 
  FaCog, 
  FaSignOutAlt,
  FaChevronDown,
  FaBars,
  FaHospital
} from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface KlinikHeaderProps {
  toggleSidebar?: () => void;
  title?: string;
  subTitle?: string;
}

const KlinikHeader: React.FC<KlinikHeaderProps> = ({ 
  toggleSidebar, 
  title = "Rekam Medis Elektronik", 
  subTitle = "Pusat manajemen rekam medis dan data pasien" 
}) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const router = useRouter();

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const notifications = [
    {
      id: 1,
      title: 'Hasil lab pasien Budi Santoso',
      time: '10 menit yang lalu',
      read: false
    },
    {
      id: 2,
      title: 'Rujukan baru dari Poli Umum',
      time: '30 menit yang lalu',
      read: false
    },
    {
      id: 3,
      title: 'Jadwal dokter diperbarui',
      time: '2 jam yang lalu',
      read: true
    }
  ];

  // Get page title based on route
  const getPageTitle = () => {
    const path = router.pathname;
    
    if (path.includes('/klinik/rme')) {
      return "Rekam Medis Elektronik";
    } else if (path.includes('/klinik/poli-umum')) {
      return "Poli Umum";
    } else if (path.includes('/klinik/dashboard')) {
      return "Dashboard Klinik";
    }
    
    return title;
  };

  // Get page subtitle based on route
  const getPageSubtitle = () => {
    const path = router.pathname;
    
    if (path.includes('/klinik/rme')) {
      return "Manajemen rekam medis dan riwayat pasien";
    } else if (path.includes('/klinik/poli-umum')) {
      return "Pelayanan pemeriksaan umum";
    } else if (path.includes('/klinik/dashboard')) {
      return "Informasi dan statistik klinik";
    }
    
    return subTitle;
  };

  return (
    <header className="bg-white border-b border-red-100 py-2 px-4 sticky top-0 z-30">
      <div className="flex justify-between items-center">
        {/* Left side (hamburger + title) */}
        <div className="flex items-center">
          <button 
            onClick={toggleSidebar}
            className="p-2 mr-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
          >
            <FaBars />
          </button>
          
          <div className="hidden md:block">
            <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-500">
              {getPageTitle()}
            </h1>
            <p className="text-xs text-gray-500">{getPageSubtitle()}</p>
          </div>
        </div>

        {/* Center (Search) */}
        <div className="hidden lg:block max-w-md w-full">
          <Input
            placeholder="Cari pasien, dokter, atau diagnosa..."
            className="border-red-100 focus:ring-red-500 focus:border-red-500"
            prefix={<FaSearch className="text-red-400" />}
          />
        </div>

        {/* Right side (notifications, date, user menu) */}
        <div className="flex items-center space-x-4">
          {/* Date */}
          <div className="hidden md:flex items-center text-gray-600 text-sm">
            <FaCalendarAlt className="mr-2 text-red-500" />
            <span>{currentDate}</span>
          </div>
          
          {/* Notifications */}
          <div className="relative">
            <button 
              className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors relative"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
            >
              <FaBell />
              <Badge className="absolute -top-1 -right-1 px-1.5 py-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500">
                {notifications.filter(n => !n.read).length}
              </Badge>
            </button>
            
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg border border-red-100 z-50">
                <div className="p-3 border-b border-red-100">
                  <h3 className="font-medium">Notifikasi</h3>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      Tidak ada notifikasi
                    </div>
                  ) : (
                    <div>
                      {notifications.map(notification => (
                        <div 
                          key={notification.id} 
                          className={`p-3 border-b border-red-50 cursor-pointer hover:bg-red-50 transition-colors ${!notification.read ? 'bg-red-50' : ''}`}
                        >
                          <div className="flex items-start">
                            <div className="mr-3 mt-1 bg-gradient-to-r from-red-500 to-orange-500 w-2 h-2 rounded-full"></div>
                            <div>
                              <p className={`text-sm ${!notification.read ? 'font-medium' : ''}`}>{notification.title}</p>
                              <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="p-2 border-t border-red-100">
                  <Button variant="link" className="w-full text-red-600 text-sm">
                    Lihat Semua Notifikasi
                  </Button>
                </div>
              </div>
            )}
          </div>
          
          {/* User menu */}
          <div className="relative">
            <button 
              className="flex items-center space-x-2 p-1 hover:bg-red-50 rounded-md transition-colors"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center text-white">
                <FaUserMd />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium">dr. Anisa Wijaya</p>
                <p className="text-xs text-gray-500">Dokter Umum</p>
              </div>
              <FaChevronDown className="text-gray-400 text-xs" />
            </button>
            
            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-md shadow-lg border border-red-100 z-50">
                <div className="p-3 border-b border-red-100">
                  <p className="font-medium">dr. Anisa Wijaya</p>
                  <p className="text-sm text-gray-500">anisa.wijaya@farmanesia.com</p>
                </div>
                <div>
                  <Link href="/profile" className="flex items-center p-3 hover:bg-red-50 transition-colors">
                    <FaUserCircle className="mr-3 text-red-500" />
                    <span className="text-sm">Profil Saya</span>
                  </Link>
                  <Link href="/settings" className="flex items-center p-3 hover:bg-red-50 transition-colors">
                    <FaCog className="mr-3 text-red-500" />
                    <span className="text-sm">Pengaturan</span>
                  </Link>
                  <div className="border-t border-red-100">
                    <button className="w-full flex items-center p-3 text-red-600 hover:bg-red-50 transition-colors">
                      <FaSignOutAlt className="mr-3" />
                      <span className="text-sm">Keluar</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default KlinikHeader;
