import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import useSidebar from '@/hooks/use-sidebar';
import { 
  FaSearch, 
  FaBell, 
  FaUser, 
  FaBars, 
  FaTimes, 
  FaMoon, 
  FaSignOutAlt, 
  FaCog, 
  FaFileInvoiceDollar, 
  FaEnvelope,
  FaBuilding,
  FaChevronDown,
  FaStamp
} from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import UserProfileDropdown from '@/components/profile/UserProfileDropdown';

interface PosNavbarProps {
  scrolled?: boolean;
  sidebarCollapsed?: boolean;
  toggleSidebar?: () => void;
  showBilling?: boolean;
  showBusinessSettings?: boolean;
}

const PosNavbar: React.FC<PosNavbarProps> = ({ 
  scrolled = false, 
  sidebarCollapsed = true, 
  toggleSidebar = () => {}, 
  showBilling = true,
  showBusinessSettings = true
}) => {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const { isOpen, toggle } = useSidebar();
  const [notifications, setNotifications] = useState([
    { id: 1, message: "Produk hampir kadaluarsa", time: "2 jam yang lalu", read: false, url: "/inventory/expiry" },
    { id: 2, message: "Stok obat sedang menipis", time: "6 jam yang lalu", read: false, url: "/inventory/products" },
    { id: 3, message: "Laporan bulanan sudah tersedia", time: "1 hari yang lalu", read: true, url: "/finance/reports" }
  ]);
  const [messages, setMessages] = useState(3);
  const [searchTerm, setSearchTerm] = useState("");
  const [mounted, setMounted] = useState(false);
  
  // Mounted check for client-side rendering
  useEffect(() => {
    setMounted(true);
  }, []);
  
  // If not mounted, show a placeholder to prevent layout shift
  if (!mounted) {
    return <div className="h-16 bg-white" />;
  }
  
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };
  
  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };
  
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed top-0 left-0 right-0 z-[150] w-full bg-white shadow-md">
      {/* Decorative top gradient bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-orange-600 to-amber-500"></div>
      
      <div className="w-full h-16 border-b border-gray-100 px-4 transition-all duration-200 bg-white">
        <div className="max-w-[1280px] relative z-10 h-full mx-auto flex items-center justify-between">
          {/* Left section with Logo & Brand */}
          <div className="flex items-center">
            <Link href="/dashboard" className="flex items-center group">
              <div className="h-10 flex items-center justify-center group-hover:scale-105 transition-all duration-200">
                <Image
                  src="/assets/images/farmanesia.png"
                  alt="Farmanesia Logo"
                  width={48}
                  height={48}
                  className="object-contain"
                  priority
                />
              </div>
              <div className="ml-2">
                <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-amber-500">
                  Farmanesia
                </h1>
                <p className="text-[10px] text-gray-500 -mt-1">Pharmacy System</p>
              </div>
            </Link>
          </div>
          
          {/* Center section */}
          <div className="flex-1 hidden md:flex justify-center max-w-md mx-4">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="h-4 w-4 text-gray-400" />
              </div>
              <input 
                type="text" 
                placeholder="Cari produk, supplier, atau transaksi..." 
                className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          {/* Right section */}
          <div className="flex items-center space-x-3">
            {/* Business Settings Button */}
            {showBusinessSettings && (
              <Link href="/settings" passHref>
                <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600 group">
                  <FaBuilding className="h-5 w-5" />
                  <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                    Pengaturan Bisnis
                  </span>
                </button>
              </Link>
            )}
            
            {/* Billing Management Button */}
            {showBilling && (
              <Link href="/billing" passHref>
                <button className="inline-flex items-center px-3 py-2 rounded-md text-sm font-medium text-white bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg">
                  <FaFileInvoiceDollar className="h-4 w-4 mr-2" />
                  Kelola Langganan
                </button>
              </Link>
            )}
            
            {/* Approvals Button */}
            <Link href="/approvals" passHref>
              <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600 group">
                <FaStamp className="h-5 w-5" />
                <Badge className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
                  5
                </Badge>
                <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                  Persetujuan
                </span>
              </button>
            </Link>
            
            {/* Notifications Button */}
            <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
              <FaBell className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
                {unreadCount}
              </Badge>
            </button>
            
            {/* Messages Button */}
            <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
              <FaEnvelope className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
                {messages}
              </Badge>
            </button>
            
            {/* User Profile Dropdown */}
            <UserProfileDropdown />
            
            {/* Toggle sidebar button (visible only on mobile) */}
            <button onClick={toggleSidebar} className="lg:hidden p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
              {sidebarCollapsed ? <FaBars className="h-5 w-5" /> : <FaTimes className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Bottom decorative dots */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center space-x-1 pb-1">
        <div className="h-1 w-1 rounded-full bg-orange-300 opacity-70"></div>
        <div className="h-1 w-1 rounded-full bg-amber-300 opacity-70"></div>
        <div className="h-1 w-1 rounded-full bg-orange-300 opacity-70"></div>
      </div>
    </div>
  );
};

export default PosNavbar;
