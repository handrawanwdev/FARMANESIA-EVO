import React, { useState } from 'react';
import { 
  FaSearch, FaCalendarAlt, FaUserPlus, FaUserMd, FaFileMedical, 
  FaRegBell, FaRegUser, FaChevronDown, FaQuestion, 
  FaCog, FaSignOutAlt, FaBuilding, FaFileInvoiceDollar,
  FaBell, FaEnvelope, FaExclamationTriangle
} from 'react-icons/fa';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/router';

interface ClinicNavbarProps {
  scrolled: boolean;
  showPatientSearch?: boolean;
  showDoctorFilter?: boolean;
}

const ClinicNavbar = ({ scrolled, showPatientSearch = true, showDoctorFilter = true }: ClinicNavbarProps) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  
  const handleSignOut = async () => {
    await signOut({ redirect: true, callbackUrl: '/auth/login-simple' });
  };
  
  return (
    <div className="w-full h-16 border-b border-gray-100 px-4 transition-all duration-200 bg-white">
      <div className="max-w-[1280px] relative z-10 h-full mx-auto flex items-center justify-between">
        {/* Left side - Branding */}
        <div className="flex items-center">
          <Link href="/dashboard" className="flex items-center group">
            <div className="h-10 flex items-center justify-center group-hover:scale-105 transition-all duration-200">
              <img 
                alt="Farmanesia Logo" 
                width="48" 
                height="48" 
                decoding="async" 
                className="object-contain" 
                src="/assets/images/farmanesia.png" 
                style={{ color: 'transparent' }}
              />
            </div>
            <div className="ml-2">
              <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-amber-500">
                Farmanesia
              </h1>
              <p className="text-[10px] text-gray-500 -mt-1">
                Pharmacy System
              </p>
            </div>
          </Link>
        </div>
        
        {/* Middle - Search */}
        <div className="flex-1 hidden md:flex justify-center max-w-md mx-4">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Cari pasien, dokter, atau rekam medis..."
              className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>
        
        {/* Right side - Actions and Profile */}
        <div className="flex items-center space-x-3">
          {/* Business Settings */}
          <Link href="/settings" className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600 group">
            <FaBuilding className="h-5 w-5" />
            <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              Pengaturan Klinik
            </span>
          </Link>
          
          {/* Subscription Management */}
          <Link href="/billing" className="inline-flex items-center px-3 py-2 rounded-md text-sm font-medium text-white bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg">
            <FaFileInvoiceDollar className="h-4 w-4 mr-2" />
            Kelola Langganan
          </Link>
          
          {/* Approvals */}
          <Link href="/approvals" className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600 group">
            <FaExclamationTriangle className="h-5 w-5" />
            <div className="rounded-md border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent text-primary-foreground shadow hover:bg-primary/80 absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
              5
            </div>
            <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              Persetujuan
            </span>
          </Link>
          
          {/* Notifications */}
          <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
            <FaBell className="h-5 w-5" />
            <div className="rounded-md border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent text-primary-foreground shadow hover:bg-primary/80 absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
              2
            </div>
          </button>
          
          {/* Messages */}
          <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
            <FaEnvelope className="h-5 w-5" />
            <div className="rounded-md border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent text-primary-foreground shadow hover:bg-primary/80 absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
              3
            </div>
          </button>
          
          {/* User Profile */}
          <button 
            className="flex items-center space-x-1 p-1 rounded-md hover:bg-red-50 transition-colors"
            type="button"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
          >
            <span className="relative flex shrink-0 overflow-hidden rounded-full h-7 w-7 border border-gray-200">
              <span className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-red-100 text-red-600 text-xs">
                  {session?.user?.name ? session.user.name.charAt(0).toUpperCase() + (session.user.name.split(' ')[1]?.charAt(0) || '') : 'AP'}
                </span>
              </span>
            </span>
            <FaChevronDown className="h-3 w-3 text-gray-500" />
            
            {userMenuOpen && (
              <div className="absolute right-0 top-12 mt-2 w-56 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                <div className="py-1 border-b border-gray-100 px-4">
                  <p className="text-sm font-medium text-gray-900">{session?.user?.name || 'User'}</p>
                  <p className="text-xs text-gray-500">{session?.user?.email || 'Email'}</p>
                </div>
                <div className="py-1">
                  <Link href="/profile" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50">
                    <FaRegUser className="mr-3 h-4 w-4 text-gray-400" />
                    <span>Profil Saya</span>
                  </Link>
                  <Link href="/settings/account" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50">
                    <FaCog className="mr-3 h-4 w-4 text-gray-400" />
                    <span>Pengaturan</span>
                  </Link>
                </div>
                <div className="py-1 border-t border-gray-100">
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-orange-50"
                  >
                    <FaSignOutAlt className="mr-3 h-4 w-4 text-gray-400" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </button>
          
          {/* Mobile Menu Button - Only visible on small screens */}
          <button className="lg:hidden p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
            <svg 
              stroke="currentColor" 
              fill="currentColor" 
              strokeWidth="0" 
              viewBox="0 0 448 512" 
              className="h-5 w-5" 
              height="1em" 
              width="1em" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M16 132h416c8.837 0 16-7.163 16-16V76c0-8.837-7.163-16-16-16H16C7.163 60 0 67.163 0 76v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16zm0 160h416c8.837 0 16-7.163 16-16v-40c0-8.837-7.163-16-16-16H16c-8.837 0-16 7.163-16 16v40c0 8.837 7.163 16 16 16z"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClinicNavbar;
