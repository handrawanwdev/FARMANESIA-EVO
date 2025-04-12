import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaSearch, FaBell, FaEnvelope, FaBuilding, FaChevronDown, FaBars, FaTimes } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface FixedHeaderProps {
  toggleSidebar?: () => void;
  sidebarCollapsed?: boolean;
  showBilling?: boolean;
  showBusinessSettings?: boolean;
}

const FixedHeader: React.FC<FixedHeaderProps> = ({ 
  toggleSidebar = () => {},
  sidebarCollapsed = true,
  showBilling = true,
  showBusinessSettings = true
}) => {
  return (
    <div className="fixed top-0 left-0 right-0 z-[150] w-full bg-white shadow-md">
      {/* Fixed decorative pattern background */}
      <div className="fixed inset-0 w-full h-full z-0 opacity-[0.03] pointer-events-none" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f97316' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px',
          backgroundAttachment: 'fixed'
        }}
      ></div>
      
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
              <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600">
                <FaBuilding className="h-5 w-5" />
              </button>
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
    </div>
  );
};

export default FixedHeader;
