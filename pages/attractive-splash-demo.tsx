import React, { useState } from 'react';
import Head from 'next/head';
import AttractiveSplashScreen from '../components/AttractiveSplashScreen';
import { useRouter } from 'next/router';

export default function AttractiveSplashDemo() {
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
        <title>FARMANESIA EVO | Splash Menarik</title>
        <meta name="description" content="Demo splash screen atraktif FARMANESIA-EVO" />
      </Head>
      
      {/* Show splash screen */}
      {showSplash && (
        <AttractiveSplashScreen
          onComplete={handleSplashComplete}
          timeout={5000}
          logo="/images/farmanesia-logo.svg"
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
              <p className="mt-2 text-gray-600">Splash Screen Atraktif dengan Animasi Bertahap</p>
            </div>
            
            <div className="space-y-3">
              <button 
                onClick={resetSplash}
                className="w-full py-2 px-4 border border-red-300 rounded-md shadow-sm text-center font-medium text-red-600 hover:bg-red-50"
              >
                Tampilkan Splash Screen Atraktif
              </button>
              
              <button 
                onClick={navigateToInventory}
                className="w-full py-2 px-4 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md shadow-sm text-center font-medium hover:from-red-700 hover:to-orange-600"
              >
                Lanjutkan ke Inventory
              </button>
            </div>
            
            <div className="text-sm text-gray-500 text-center pt-4">
              <p>Splash screen atraktif dengan tahapan animasi:</p>
              <ul className="text-left mt-2 space-y-1">
                <li className="flex items-center">
                  <span className="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                  <span>Fase 1: Logo dan lingkaran muncul</span>
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 rounded-full bg-orange-500 mr-2"></span>
                  <span>Fase 2: Tagline dan partikel muncul</span>
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 rounded-full bg-red-400 mr-2"></span>
                  <span>Fase 3: Efek latar belakang menguat</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
