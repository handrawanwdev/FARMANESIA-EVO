import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession, signOut } from 'next-auth/react';

type LayoutProps = {
  children: React.ReactNode;
  pageTitle?: string;
};

const Layout: React.FC<LayoutProps> = ({ children, pageTitle }) => {
  const router = useRouter();
  const { data: session } = useSession();
  
  const isActive = (path: string) => {
    return router.pathname.startsWith(path) ? 'bg-orange-700' : '';
  };
  
  const currentPageTitle = pageTitle || 
    (router.pathname.split('/')[1].charAt(0).toUpperCase() + router.pathname.split('/')[1].slice(1));
  
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-30 w-64 bg-gradient-to-b from-red-600 to-orange-600 text-white">
        <div className="flex h-16 items-center justify-center border-b border-white/10">
          <Link href="/">
            <span className="text-xl font-bold tracking-tight">FARMANESIA-EVO</span>
          </Link>
        </div>
        <nav className="mt-5 px-2 space-y-1">
          {/* Dashboard */}
          <Link href="/dashboard" className={`group flex items-center rounded-md px-2 py-2 text-base font-medium ${isActive('/dashboard')}`}>
            <svg className="mr-4 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Dashboard
          </Link>
          
          {/* Admin */}
          {session?.user?.role === 'ADMIN' && (
            <Link href="/admin" className={`group flex items-center rounded-md px-2 py-2 text-base font-medium ${isActive('/admin')}`}>
              <svg className="mr-4 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Admin
            </Link>
          )}
          
          {/* Inventory */}
          {['ADMIN', 'MANAGER', 'PHARMACIST'].includes(session?.user?.role as string) && (
            <Link href="/inventory" className={`group flex items-center rounded-md px-2 py-2 text-base font-medium ${isActive('/inventory')}`}>
              <svg className="mr-4 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Inventory
            </Link>
          )}
          
          {/* POS */}
          {['ADMIN', 'MANAGER', 'CASHIER'].includes(session?.user?.role as string) && (
            <Link href="/pos" className={`group flex items-center rounded-md px-2 py-2 text-base font-medium ${isActive('/pos')}`}>
              <svg className="mr-4 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              POS
            </Link>
          )}
          
          {/* Finance */}
          {['ADMIN', 'MANAGER', 'FINANCE'].includes(session?.user?.role as string) && (
            <Link href="/finance" className={`group flex items-center rounded-md px-2 py-2 text-base font-medium ${isActive('/finance')}`}>
              <svg className="mr-4 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Finance
            </Link>
          )}
          
          {/* Notifications */}
          <Link href="/notifications" className={`group flex items-center rounded-md px-2 py-2 text-base font-medium ${isActive('/notifications')}`}>
            <svg className="mr-4 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            Notifikasi
          </Link>
          
          {/* Clinic */}
          {['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'CLINICIAN'].includes(session?.user?.role as string) && (
            <div className="space-y-1">
              <Link href="/clinic" className={`group flex items-center rounded-md px-2 py-2 text-base font-medium ${isActive('/clinic')}`}>
                <svg className="mr-4 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                Clinic
              </Link>
              
              {/* Clinic Submenu */}
              <div className="pl-10 space-y-1">
                <Link href="/clinic/patients" className={`group flex items-center rounded-md px-2 py-1 text-sm font-medium ${isActive('/clinic/patients') ? 'text-red-600' : 'text-white text-opacity-60 hover:text-white'}`}>
                  Pasien
                </Link>
                <Link href="/clinic/appointments" className={`group flex items-center rounded-md px-2 py-1 text-sm font-medium ${isActive('/clinic/appointments') ? 'text-red-600' : 'text-white text-opacity-60 hover:text-white'}`}>
                  Jadwal
                </Link>
                <Link href="/clinic/ai-analysis" className={`group flex items-center rounded-md px-2 py-1 text-sm font-medium ${isActive('/clinic/ai-analysis') ? 'text-red-600' : 'text-white text-opacity-60 hover:text-white'}`}>
                  AI Analysis
                </Link>
              </div>
            </div>
          )}
        </nav>
        
        {/* User Section */}
        {session && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-orange-300 text-red-600">
                  {session.user?.name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{session.user?.name}</p>
                <p className="text-xs font-medium text-orange-200">{session.user?.role}</p>
              </div>
              <button 
                className="ml-auto flex-shrink-0 rounded-md p-1 text-orange-200 hover:bg-red-700 hover:text-white"
                onClick={() => signOut()}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Main Content */}
      <div className="ml-64 flex flex-col flex-1 overflow-hidden">
        <Head>
          <title>{currentPageTitle} | FARMANESIA-EVO</title>
        </Head>
        {/* Top Nav */}
        <div className="flex-shrink-0 bg-white h-16 border-b border-gray-200 shadow-sm flex items-center px-6">
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-gray-900">
              {currentPageTitle}
            </h1>
          </div>
          <div className="ml-4 flex items-center space-x-4">
            <button className="rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>
          </div>
        </div>
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
export { Layout };
