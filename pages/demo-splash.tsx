import React, { useState } from 'react';
import Head from 'next/head';
import SplashScreen from '../components/SplashScreen';
import { useRouter } from 'next/router';

export default function DemoSplashPage() {
  const [showSplash, setShowSplash] = useState(true);
  const router = useRouter();
  
  const handleSplashComplete = () => {
    setShowSplash(false);
  };
  
  const resetSplash = () => {
    setShowSplash(true);
  };
  
  const navigateToInventory = () => {
    router.push('/inventory/master');
  };

  return (
    <>
      <Head>
        <title>FARMANESIA EVO | Splash Demo</title>
        <meta name="description" content="Demo halaman splash FARMANESIA-EVO" />
      </Head>
      
      {/* Show splash screen */}
      {showSplash && (
        <SplashScreen
          onComplete={handleSplashComplete}
          timeout={3000}
          logo="/images/farmanesia-logo.svg"
          message="Memulai FARMANESIA EVO..."
        />
      )}
      
      {/* Content after splash screen */}
      {!showSplash && (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-xl shadow-md overflow-hidden p-6 space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent">
                FARMANESIA EVO
              </h1>
              <p className="mt-2 text-gray-600">Sistem Manajemen Apotek Terpadu</p>
            </div>
            
            <div className="space-y-3">
              <button 
                onClick={resetSplash}
                className="w-full py-2 px-4 border border-red-300 rounded-md shadow-sm text-center font-medium text-red-600 hover:bg-red-50"
              >
                Tampilkan Splash Screen Lagi
              </button>
              
              <button 
                onClick={navigateToInventory}
                className="w-full py-2 px-4 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md shadow-sm text-center font-medium hover:from-red-700 hover:to-orange-600"
              >
                Lanjutkan ke Inventory
              </button>
            </div>
            
            <div className="text-sm text-gray-500 text-center pt-4">
              <p>Splash screen dapat dimodifikasi dengan berbagai parameter</p>
              <p>Logo, pesan, dan waktu loading dapat dikustomisasi</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
