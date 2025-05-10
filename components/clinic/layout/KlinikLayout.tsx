import React, { useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/shared/sidebar';
import KlinikHeader from '../header/KlinikHeader';
import KlinikSubMenu from '../submenu/KlinikSubMenu';

interface KlinikLayoutProps {
  children: ReactNode;
}

const KlinikLayout: React.FC<KlinikLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();

  // Check if we're on mobile screen on initial render and on window resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    // Run on mount
    checkMobile();

    // Set up event listener for resize
    window.addEventListener('resize', checkMobile);

    // Clean up
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Toggle sidebar
  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar - menggunakan sidebar standard */}
      <div className="h-full">
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        {/* Header */}
        <KlinikHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={toggleSidebar}
        />
        
        {/* Submenu Klinik - ditempatkan di bawah header */}
        <KlinikSubMenu />

        {/* Main content */}
        <main className="flex-grow p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default KlinikLayout;
