import React from 'react';
import Link from 'next/link';
import { FaBuilding, FaBell, FaEnvelope, FaFileInvoiceDollar, FaBars, FaSearch, FaChevronDown } from 'react-icons/fa';

// Custom Dashboard Header component that matches the markup provided
const CustomDashboardHeader: React.FC = () => {
  return (
    <div className="fixed top-0 right-0 left-0 z-50 bg-white shadow-sm">
      <div className="h-1.5 w-full bg-gradient-to-r from-orange-600 to-amber-500"></div>
      <div className="relative z-[150]">
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-600 to-amber-500"></div>
        <header className="w-full h-16 bg-white border-b border-gray-100 px-4 transition-all duration-200 shadow-sm">
          <div 
            className="absolute inset-0 z-0 opacity-[0.03]" 
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f97316' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: '60px 60px'
            }}
          ></div>
          <div className="max-w-[1280px] relative z-10 h-full mx-auto flex items-center justify-between">
            {/* Left side - Logo */}
            <div className="flex items-center">
              <Link href="/dashboard" className="flex items-center group">
                <div className="h-10 flex items-center justify-center group-hover:scale-105 transition-all duration-200">
                  <img 
                    alt="Farmanesia Logo" 
                    width="48" 
                    height="48" 
                    className="object-contain" 
                    src="http://localhost:7071/assets/images/farmanesia.png"
                    style={{ color: 'transparent' }}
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

            {/* Center - Search */}
            <div className="flex-1 hidden md:flex justify-center max-w-md mx-4">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  placeholder="Cari produk, supplier, atau transaksi..." 
                  className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" 
                  value="" 
                />
              </div>
            </div>

            {/* Right side - Icons */}
            <div className="flex items-center space-x-3">
              {/* Billing Management Button - Only on md or larger screens */}
              <Link href="/finance/billing" className="hidden md:block">
                <button className="inline-flex items-center justify-center rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary hover:bg-primary/90 px-4 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg border-0 mr-1">
                  <FaFileInvoiceDollar className="mr-2 h-4 w-4" />
                  Kelola Langganan
                </button>
              </Link>

              {/* Business Button */}
              <Link href="/settings">
                <button className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600 group">
                  <FaBuilding className="h-5 w-5" />
                  <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                    Pengaturan Bisnis
                  </span>
                </button>
              </Link>

              {/* Notifications Button */}
              <button 
                className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600" 
                type="button"
              >
                <FaBell className="h-5 w-5" />
                <div className="rounded-md border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent text-primary-foreground shadow hover:bg-primary/80 absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
                  2
                </div>
              </button>

              {/* Messages Button */}
              <button 
                className="relative p-2 rounded-md hover:bg-orange-50 text-gray-600 hover:text-orange-600" 
                type="button"
              >
                <FaEnvelope className="h-5 w-5" />
                <div className="rounded-md border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent text-primary-foreground shadow hover:bg-primary/80 absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-orange-500">
                  3
                </div>
              </button>

              {/* User Profile Button */}
              <button 
                className="flex items-center space-x-1 p-1 rounded-md hover:bg-orange-50" 
                type="button"
              >
                <span className="relative flex shrink-0 overflow-hidden rounded-full h-7 w-7 border border-gray-200">
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-orange-100 text-orange-600 text-xs">
                    AP
                  </span>
                </span>
                <FaChevronDown className="h-3 w-3 text-gray-500" />
              </button>

              {/* Menu Button */}
              <button className="flex items-center justify-center ml-2 w-9 h-9 rounded-lg text-gray-600 bg-gray-100 hover:bg-orange-50 hover:text-orange-500 transition-colors duration-200">
                <FaBars className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Bottom dots */}
          <div className="absolute bottom-0 left-0 right-0 flex justify-center space-x-1 pb-1">
            <div className="h-1 w-1 rounded-full bg-orange-300 opacity-70"></div>
            <div className="h-1 w-1 rounded-full bg-amber-300 opacity-70"></div>
            <div className="h-1 w-1 rounded-full bg-orange-300 opacity-70"></div>
          </div>
        </header>
      </div>
    </div>
  );
};

export default CustomDashboardHeader;
