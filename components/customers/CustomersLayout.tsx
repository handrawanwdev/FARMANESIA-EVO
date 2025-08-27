import React, { ReactNode, useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import CustomersNavigation from './CustomersNavigation';
import PosNavbar from '@/components/pos/pos-navbar';
import CollapsedSidebar from '@/components/shared/collapsed-sidebar';
import Footer from '@/components/shared/footer';
import useSidebar from '@/hooks/use-sidebar';
import { FaArrowLeft } from 'react-icons/fa';

interface CustomersLayoutProps {
  children: ReactNode;
  title?: string;
  hideNavigation?: boolean;
  showBackButton?: boolean;
}

const CustomersLayout: React.FC<CustomersLayoutProps> = ({
  children,
  title = 'Customers Module',
  hideNavigation = false,
  showBackButton = true
}) => {
  const router = useRouter();
  const { isOpen } = useSidebar();
  const [scrolled, setScrolled] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  return (
    <div className="h-screen flex flex-col">
      <Head>
        <title>{title} | FARMANESIA-EVO</title>
      </Head>
      
      {/* Header */}
      <div className="fixed top-0 right-0 left-0 z-50 bg-white shadow-sm">
        <div className="h-1.5 w-full bg-gradient-to-r from-red-600 to-orange-500"></div>
        <PosNavbar 
          scrolled={scrolled}
          showBilling={true}
          showBusinessSettings={true}
        />
      </div>
      
      {/* Collapsible Sidebar */}
      <CollapsedSidebar />
      
      {/* Content Area with padding-top to account for fixed header */}
      <div className={`flex flex-1 mt-[4.5rem] ${isOpen ? 'ml-56' : 'ml-16'} transition-all duration-300`}>
        {/* Main scrollable content */}
        <div className="flex-1 overflow-y-auto w-full">
          <div className="max-w-[1280px] mx-auto px-4 py-4 w-full">
            {/* Back button and section title */}
            <div className="flex items-center justify-between mb-4">
              {showBackButton && (
                <Link href="/dashboard" className="flex items-center text-sm text-gray-600 hover:text-red-600 transition-colors">
                  <FaArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                  <span>Kembali ke Dashboard</span>
                </Link>
              )}
              
              <div className="text-lg font-bold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent">
                Manajemen Pelanggan
              </div>
              
              <div className="w-28">
                {/* Placeholder to balance the layout */}
              </div>
            </div>
            
            {/* Navigation */}
            <div className="mb-6 bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
              {!hideNavigation && <CustomersNavigation />}
            </div>
            
            {/* Main content */}
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6 mb-6">
              {children}
            </div>
          </div>
          
          {/* Footer with red/orange theme */}
          <div className="bg-white border-t mt-auto">
            <div className="max-w-[1280px] mx-auto">
              <Footer themeColor="orange" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomersLayout;
