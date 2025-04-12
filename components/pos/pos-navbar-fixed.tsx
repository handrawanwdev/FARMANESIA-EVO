import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaSearch, FaBell, FaEnvelope, FaBuilding, FaChevronDown, FaBars, FaTimes } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface PosNavbarProps {
  scrolled?: boolean;
  sidebarCollapsed?: boolean;
  toggleSidebar?: () => void;
  showBilling?: boolean;
  showBusinessSettings?: boolean;
}

const PosNavbar = ({ 
  scrolled = false, 
  sidebarCollapsed = true, 
  toggleSidebar = () => {}, 
  showBilling = true,
  showBusinessSettings = true
}: PosNavbarProps) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-[150] w-full bg-white shadow-md">
      {/* Fixed decorative pattern background for the entire page */}
      <div className="fixed inset-0 w-full h-full z-0 opacity-[0.03] pointer-events-none" style={{ 
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f97316' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        backgroundSize: '60px 60px',
        backgroundAttachment: 'fixed'
      }}></div>
      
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
              />
            </div>
          </div>
          
          {/* Right section */}
          <div className="flex items-center space-x-3">
            {/* Business Settings Button */}
            {showBusinessSettings && (
              <Link href="/settings">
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
              <Link href="/billing">
                <button className="inline-flex items-center px-3 py-2 rounded-md text-sm font-medium text-white bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg">
                  <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 384 512" className="h-4 w-4 mr-2" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <path d="M377 105L279.1 7c-4.5-4.5-10.6-7-17-7H256v128h128v-6.1c0-6.3-2.5-12.4-7-16.9zm-153 31V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zM64 72c0-4.42 3.58-8 8-8h80c4.42 0 8 3.58 8 8v16c0 4.42-3.58 8-8 8H72c-4.42 0-8-3.58-8-8V72zm0 80v-16c0-4.42 3.58-8 8-8h80c4.42 0 8 3.58 8 8v16c0 4.42-3.58 8-8 8H72c-4.42 0-8-3.58-8-8zm144 263.88V440c0 4.42-3.58 8-8 8h-16c-4.42 0-8-3.58-8-8v-24.29c-11.29-.58-22.27-4.52-31.37-11.35-3.9-2.93-4.1-8.77-.57-12.14l11.75-11.21c2.77-2.64 6.89-2.76 10.13-.73 3.87 2.42 8.26 3.72 12.82 3.72h28.11c6.5 0 11.8-5.92 11.8-13.19 0-5.95-3.61-11.19-8.77-12.73l-45-13.5c-18.59-5.58-31.58-23.42-31.58-43.39 0-24.52 19.05-44.44 42.67-45.07V232c0-4.42 3.58-8 8-8h16c4.42 0 8 3.58 8 8v24.29c11.29.58 22.27 4.51 31.37 11.35 3.9 2.93 4.1 8.77.57 12.14l-11.75 11.21c-2.77 2.64-6.89 2.76-10.13.73-3.87-2.43-8.26-3.72-12.82-3.72h-28.11c-6.5 0-11.8 5.92-11.8 13.19 0 5.95 3.61 11.19 8.77 12.73l45 13.5c18.59 5.58 31.58 23.42 31.58 43.39 0 24.53-19.05 44.44-42.67 45.07z"></path>
                  </svg>
                  Kelola Langganan
                </button>
              </Link>
            )}
            
            {/* Notifications Button */}
            <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
              <FaBell className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
                2
              </Badge>
            </button>
            
            {/* Messages Button */}
            <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
              <FaEnvelope className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
                3
              </Badge>
            </button>
            
            {/* User Profile Button */}
            <button className="flex items-center space-x-1 p-1 rounded-md hover:bg-orange-50">
              <Avatar className="h-7 w-7 border border-gray-200">
                <AvatarFallback className="bg-orange-100 text-orange-600 text-xs">AP</AvatarFallback>
              </Avatar>
              <FaChevronDown className="h-3 w-3 text-gray-500" />
            </button>
            
            {/* Toggle sidebar button (only on small screens) */}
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
    </header>
  );
};

export default PosNavbar;
