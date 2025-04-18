import React from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { FaChartLine, FaMoneyBillWave, FaCalculator, FaHome, FaSignOutAlt, FaCog } from 'react-icons/fa';

/**
 * AppShell component
 * 
 * Main layout wrapper for authenticated pages in the finance module.
 * Features the branded red-orange gradient design scheme.
 */
const AppShell = ({ children }) => {
  const router = useRouter();
  const currentPath = router.pathname;
  
  const isActive = (path) => {
    return currentPath.startsWith(path) ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' : 'text-gray-700 hover:bg-gradient-to-r hover:from-red-100 hover:to-orange-100';
  };

  const handleLogout = () => {
    // Placeholder for logout functionality
    console.log('Logging out...');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>FARMANESIA EVO | Finance Module</title>
        <meta name="description" content="Finance management module for FARMANESIA EVO" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <div className="hidden md:flex md:flex-shrink-0">
          <div className="flex flex-col w-64">
            <div className="flex flex-col flex-grow pt-5 overflow-y-auto bg-white border-r border-gray-200">
              <div className="flex items-center flex-shrink-0 px-4 mb-5">
                <img
                  className="h-8 w-auto"
                  src="/logo.png"
                  alt="FARMANESIA EVO"
                />
                <span className="ml-2 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-orange-500">
                  FARMANESIA
                </span>
              </div>
              <nav className="flex-1 px-2 space-y-1 bg-white">
                <Link href="/dashboard" className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${isActive('/dashboard')}`}>
                  <FaHome className="mr-3 h-5 w-5" />
                  Dashboard
                </Link>
                <Link href="/finance" className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${isActive('/finance')}`}>
                  <FaChartLine className="mr-3 h-5 w-5" />
                  Finance
                </Link>
                <Link href="/finance/income" className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${isActive('/finance/income')}`}>
                  <FaMoneyBillWave className="mr-3 h-5 w-5" />
                  Income
                </Link>
                <Link href="/finance/expenses" className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${isActive('/finance/expenses')}`}>
                  <FaCalculator className="mr-3 h-5 w-5" />
                  Expenses
                </Link>
              </nav>
              <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
                <button
                  onClick={handleLogout}
                  className="flex-shrink-0 group block text-sm text-red-500 hover:text-red-700"
                >
                  <div className="flex items-center">
                    <FaSignOutAlt className="mr-3 h-5 w-5" />
                    <span className="font-medium">Logout</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Top navigation */}
          <header className="bg-white shadow-sm">
            <div className="flex justify-between items-center px-4 py-3 sm:px-6 lg:px-8">
              <h1 className="text-lg font-medium text-gray-900">Finance Module</h1>
              <div className="flex items-center space-x-4">
                <Link href="/settings" className="text-gray-500 hover:text-gray-700">
                  <FaCog className="h-5 w-5" />
                </Link>
                <button 
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
                >
                  <FaSignOutAlt className="mr-2 h-4 w-4" />
                  Logout
                </button>
              </div>
            </div>
          </header>

          {/* Main content area */}
          <main className="flex-1 relative overflow-y-auto p-4 bg-gray-50">
            {children}
          </main>
        </div>
      </div>
      
      {/* Mobile floating action button for logout */}
      <div className="md:hidden fixed bottom-4 right-4">
        <button
          onClick={handleLogout}
          className="p-3 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg"
        >
          <FaSignOutAlt className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};

export default AppShell;
