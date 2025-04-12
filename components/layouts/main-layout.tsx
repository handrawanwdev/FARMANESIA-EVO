import React, { ReactNode, useState, useEffect } from 'react';
import Head from 'next/head';
import FixedHeader from '@/components/pos/fixed-header';
import CollapsedSidebar from '@/components/shared/collapsed-sidebar';
import useSidebar from '@/hooks/use-sidebar';
import { useRouter } from 'next/router';

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  showHeader?: boolean;
  showFooter?: boolean;
}

const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  title = 'FARMAX Pharmacy Management System',
  description = 'Modern pharmacy management system for streamlined operations',
  showHeader = true,
  showFooter = true,
}) => {
  const { isOpen, toggle } = useSidebar();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  
  // Determine if we should show Billing and Business Settings buttons based on page
  const showBilling = router.pathname.includes('/dashboard') || router.pathname.includes('/pos');
  const showBusinessSettings = !router.pathname.includes('/settings');
  
  // Hide footer on purchasing page
  const isPurchasingPage = router.pathname.includes('/purchasing');

  // Add scroll listener for header styling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 to-white">
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Collapsible Sidebar */}
      <CollapsedSidebar />

      <div className={`flex flex-col ${isOpen ? 'ml-56' : 'ml-16'} transition-all duration-300`}>
        {showHeader && (
          <FixedHeader 
            sidebarCollapsed={!isOpen}
            toggleSidebar={toggle} 
            showBilling={showBilling}
            showBusinessSettings={showBusinessSettings}
          />
        )}

        <main className="flex-grow pt-20">
          {children}
        </main>

        {showFooter && !isPurchasingPage && (
          <footer className="bg-white border-t border-gray-200 py-4">
            <div className="container mx-auto px-4">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                  <p className="text-sm text-gray-500">
                    {new Date().getFullYear()} FARMANESIA Solusi Bisnis Farmasi dan klinik anda 
                  </p>
                </div>
                <div className="flex space-x-4">
                  <a href="#" className="text-sm text-gray-500 hover:text-orange-500 transition-colors">Terms</a>
                  <a href="#" className="text-sm text-gray-500 hover:text-orange-500 transition-colors">Privacy</a>
                  <a href="#" className="text-sm text-gray-500 hover:text-orange-500 transition-colors">Support</a>
                </div>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};

export default MainLayout;
