import React from 'react';
import Link from 'next/link';
import MainHeader from '@/components/shared/MainHeader';
import VerticalSidebar from '@/components/shared/VerticalSidebar';

const FinanceLayout = ({ children, activeModule }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Global Header */}
      <MainHeader />
      
      {/* Add padding for fixed header */}
      <div className="pt-16"></div>
      
      {/* Vertical Sidebar */}
      <VerticalSidebar activeModule={activeModule} />
      
      {/* Finance Module Subheader - adjusted with left margin for sidebar */}
      <div className="bg-white shadow-sm border-b border-gray-200 ml-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center py-3">
            <h1 className="text-xl font-bold text-gray-800 mb-3 md:mb-0">FARMANESIA Finance</h1>
            <div className="flex flex-wrap gap-2">
              <Link 
                href="/finance" 
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                  activeModule === '/finance' 
                    ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                    : 'text-gray-600 hover:bg-red-50'
                }`}
              >
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="mr-2" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M496 384H64V80c0-8.84-7.16-16-16-16H16C7.16 64 0 71.16 0 80v336c0 17.67 14.33 32 32 32h464c8.84 0 16-7.16 16-16v-32c0-8.84-7.16-16-16-16zM464 96H345.94c-21.38 0-32.09 25.85-16.97 40.97l32.4 32.4L288 242.75l-73.37-73.37c-12.5-12.5-32.76-12.5-45.25 0l-68.69 68.69c-6.25 6.25-6.25 16.38 0 22.63l22.62 22.62c6.25 6.25 16.38 6.25 22.63 0L192 237.25l73.37 73.37c12.5 12.5 32.76 12.5 45.25 0l96-96 32.4 32.4c15.12 15.12 40.97 4.41 40.97-16.97V112c.01-8.84-7.15-16-15.99-16z"></path>
                </svg>
                Dashboard
              </Link>
              
              <Link 
                href="/finance/income" 
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                  activeModule === '/finance/income' 
                    ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                    : 'text-gray-600 hover:bg-red-50'
                }`}
              >
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 640 512" className={`mr-2 ${activeModule !== '/finance/income' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M621.16 54.46C582.37 38.19 543.55 32 504.75 32c-123.17-.01-246.33 62.34-369.5 62.34-30.89 0-61.76-3.92-92.65-13.72-3.47-1.1-6.95-1.62-10.35-1.62C15.04 79 0 92.32 0 110.81v317.26c0 12.63 7.23 24.6 18.84 29.46C57.63 473.81 96.45 480 135.25 480c123.17 0 246.34-62.35 369.51-62.35 30.89 0 61.76 3.92 92.65 13.72 3.47 1.1 6.95 1.62 10.35 1.62 17.21 0 32.25-13.32 32.25-31.81V83.93c-.01-12.64-7.24-24.6-18.85-29.47zM48 132.22c20.12 5.04 41.12 7.57 62.72 8.93C104.84 170.54 79 192.69 48 192.69v-60.47zm0 285v-47.78c34.37 0 62.18 27.27 63.71 61.4-22.53-1.81-43.59-6.31-63.71-13.62zM320 352c-44.19 0-80-42.99-80-96 0-53.02 35.82-96 80-96s80 42.98 80 96c0 53.03-35.83 96-80 96zm272 27.78c-17.52-4.39-35.71-6.85-54.32-8.44 5.87-26.08 27.5-45.88 54.32-49.28v57.72zm0-236.11c-30.89-3.91-54.86-29.7-55.81-61.55 19.54 2.17 38.09 6.23 55.81 12.66v48.89z"></path>
                </svg>
                Pendapatan
              </Link>
              
              <Link 
                href="/finance/expenses" 
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                  activeModule === '/finance/expenses' 
                    ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                    : 'text-gray-600 hover:bg-red-50'
                }`}
              >
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 384 512" className={`mr-2 ${activeModule !== '/finance/expenses' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M377 105L279.1 7c-4.5-4.5-10.6-7-17-7H256v128h128v-6.1c0-6.3-2.5-12.4-7-16.9zm-153 31V0H24C10.7 0 0 10.7 0 24v464c0 13.3 10.7 24 24 24h336c13.3 0 24-10.7 24-24V160H248c-13.2 0-24-10.8-24-24zM64 72c0-4.42 3.58-8 8-8h80c4.42 0 8 3.58 8 8v16c0 4.42-3.58 8-8 8H72c-4.42 0-8-3.58-8-8V72zm0 80v-16c0-4.42 3.58-8 8-8h80c4.42 0 8 3.58 8 8v16c0 4.42-3.58 8-8 8H72c-4.42 0-8-3.58-8-8zm144 263.88V440c0 4.42-3.58 8-8 8h-16c-4.42 0-8-3.58-8-8v-24.29c-11.29-.58-22.27-4.52-31.37-11.35-3.9-2.93-4.1-8.77-.57-12.14l11.75-11.21c2.77-2.64 6.89-2.76 10.13-.73 3.87 2.42 8.26 3.72 12.82 3.72h28.11c6.5 0 11.8-5.92 11.8-13.19 0-5.95-3.61-11.19-8.77-12.73l-45-13.5c-18.59-5.58-31.58-23.42-31.58-43.39 0-24.52 19.05-44.44 42.67-45.07V232c0-4.42 3.58-8 8-8h16c4.42 0 8 3.58 8 8v24.29c11.29.58 22.27 4.51 31.37 11.35 3.9 2.93 4.1 8.77.57 12.14l-11.75 11.21c-2.77 2.64-6.89 2.76-10.13.73-3.87-2.43-8.26-3.72-12.82-3.72h-28.11c-6.5 0-11.8 5.92-11.8 13.19 0 5.95 3.61 11.19 8.77 12.73l45 13.5c18.59 5.58 31.58 23.42 31.58 43.39 0 24.53-19.05 44.44-42.67 45.07z"></path>
                </svg>
                Pengeluaran
              </Link>
              
              <Link 
                href="/finance/transfers" 
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                  activeModule === '/finance/transfers' 
                    ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                    : 'text-gray-600 hover:bg-red-50'
                }`}
              >
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className={`mr-2 ${activeModule !== '/finance/transfers' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 168v-16c0-13.255 10.745-24 24-24h360V80c0-21.367 25.899-32.042 40.971-16.971l80 80c9.372 9.373 9.372 24.569 0 33.941l-80 80C409.956 271.982 384 261.456 384 240v-48H24c-13.255 0-24-10.745-24-24zm488 152H128v-48c0-21.314-25.862-32.08-40.971-16.971l-80 80c-9.372 9.373-9.372 24.569 0 33.941l80 80C102.057 463.997 128 453.437 128 432v-48h360c13.255 0 24-10.745 24-24v-16c0-13.255-10.745-24-24-24z"></path>
                </svg>
                Transfer
              </Link>
              
              <Link 
                href="/finance/ledger" 
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                  activeModule === '/finance/ledger' 
                    ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                    : 'text-gray-600 hover:bg-red-50'
                }`}
              >
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" className={`mr-2 ${activeModule !== '/finance/ledger' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M448 360V24c0-13.3-10.7-24-24-24H96C43 0 0 43 0 96v320c0 53 43 96 96 96h328c13.3 0 24-10.7 24-24v-16c0-7.5-3.5-14.3-8.9-18.7-4.2-15.4-4.2-59.3 0-74.7 5.4-4.3 8.9-11.1 8.9-18.6zM128 134c0-3.3 2.7-6 6-6h212c3.3 0 6 2.7 6 6v20c0 3.3-2.7 6-6 6H134c-3.3 0-6-2.7-6-6v-20zm0 64c0-3.3 2.7-6 6-6h212c3.3 0 6 2.7 6 6v20c0 3.3-2.7 6-6 6H134c-3.3 0-6-2.7-6-6v-20zm253.4 250H96c-17.7 0-32-14.3-32-32 0-17.6 14.4-32 32-32h285.4c-1.9 17.1-1.9 46.9 0 64z"></path>
                </svg>
                Buku Besar
              </Link>
              
              <Link 
                href="/finance/invoices" 
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                  activeModule === '/finance/invoices' 
                    ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                    : 'text-gray-600 hover:bg-red-50'
                }`}
              >
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 384 512" className={`mr-2 ${activeModule !== '/finance/invoices' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M358.4 3.2L320 48 265.6 3.2a15.9 15.9 0 0 0-19.2 0L192 48 137.6 3.2a15.9 15.9 0 0 0-19.2 0L64 48 25.6 3.2C15-4.7 0 2.8 0 16v480c0 13.2 15 20.7 25.6 12.8L64 464l54.4 44.8a15.9 15.9 0 0 0 19.2 0L192 464l54.4 44.8a15.9 15.9 0 0 0 19.2 0L320 464l38.4 44.8c10.5 7.9 25.6.4 25.6-12.8V16c0-13.2-15-20.7-25.6-12.8zM320 360c0 4.4-3.6 8-8 8H72c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h240c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H72c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h240c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H72c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h240c4.4 0 8 3.6 8 8v16z"></path>
                </svg>
                Faktur
              </Link>
              
              <Link 
                href="/finance/reports" 
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${
                  activeModule === '/finance/reports' 
                    ? 'text-white bg-gradient-to-r from-red-500 to-orange-500' 
                    : 'text-gray-600 hover:bg-red-50'
                }`}
              >
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className={`mr-2 ${activeModule !== '/finance/reports' ? 'text-red-500' : ''}`} height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M332.8 320h38.4c6.4 0 12.8-6.4 12.8-12.8V172.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v134.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V76.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v230.4c0 6.4 6.4 12.8 12.8 12.8zm-288 0h38.4c6.4 0 12.8-6.4 12.8-12.8v-70.4c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v70.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V108.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v198.4c0 6.4 6.4 12.8 12.8 12.8zM496 384H64V80c0-8.84-7.16-16-16-16H16C7.16 64 0 71.16 0 80v336c0 17.67 14.33 32 32 32h464c8.84 0 16-7.16 16-16v-32c0-8.84-7.16-16-16-16z"></path>
                </svg>
                Laporan
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - adjusted with left margin for sidebar */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 ml-16">
        {children}
      </main>
    </div>
  );
};

export default FinanceLayout;
