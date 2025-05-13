import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import CustomersLayout from '@/components/customers/CustomersLayout';
import LoyaltyProgramCard from '@/components/customers/LoyaltyProgramCard';
import { LoyaltyProgram } from '@/types/customer';
import { mockLoyaltyPrograms, mockCustomers } from '@/data/mockCustomers';
import { FaPlus, FaCrown, FaCoins, FaExchangeAlt } from 'react-icons/fa';

const CustomerLoyaltyPage: React.FC = () => {
  const router = useRouter();
  const [loyaltyPrograms, setLoyaltyPrograms] = useState<LoyaltyProgram[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);
  const [isFromMock, setIsFromMock] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch loyalty programs
        const response = await fetch('/api/customers/loyalty-programs');
        if (!response.ok) {
          throw new Error('Failed to fetch loyalty programs');
        }
        
        const data = await response.json();
        setLoyaltyPrograms(data.programs || []);
        setIsFromMock(data.isFromMock || false);
        
        // For demonstration purposes, we're setting a mock user points value
        // In a real implementation, this would come from the authenticated user's profile
        setTotalPoints(750);
      } catch (error) {
        console.error('Error fetching loyalty programs:', error);
        // Fallback to mock data
        setLoyaltyPrograms(mockLoyaltyPrograms);
        setTotalPoints(750); // Mock user points
        setIsFromMock(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleRedeem = async (programId: string) => {
    // In a real implementation, this would call an API to redeem points
    // For demonstration, we'll just show a success message
    const program = loyaltyPrograms.find(p => p.id === programId);
    
    if (!program) return;
    
    setRedeemSuccess(`Anda berhasil menukarkan ${program.pointsRequired} poin untuk ${program.name}`);
    setTotalPoints(prev => prev - program.pointsRequired);
    
    // Clear success message after 3 seconds
    setTimeout(() => {
      setRedeemSuccess(null);
    }, 3000);
  };

  return (
    <CustomersLayout title="Program Loyalitas | FARMANESIA-EVO">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Program Loyalitas</h1>
            <p className="text-gray-500">Manfaatkan poin loyalitas untuk mendapatkan berbagai keuntungan</p>
          </div>
        </div>

        {/* Points Summary Card */}
        <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center mr-4">
                <FaCoins className="text-white text-2xl" />
              </div>
              <div>
                <p className="text-gray-500">Total Poin Anda</p>
                <h2 className="text-3xl font-bold text-gray-800">{totalPoints} <span className="text-sm font-normal text-gray-500">poin</span></h2>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => router.push('/customers/history')}
                className="px-4 py-2 border border-red-200 bg-white text-red-600 rounded-md flex items-center justify-center gap-2 hover:bg-red-50"
              >
                <FaExchangeAlt />
                <span>Riwayat Transaksi Poin</span>
              </button>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {redeemSuccess && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            {redeemSuccess}
          </div>
        )}

        {/* Loyalty Programs */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">Program yang Tersedia</h2>
            {isFromMock && (
              <div className="px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-sm">
                Data Simulasi
              </div>
            )}
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={`program-skeleton-${i}`} className="bg-white border border-red-100 rounded-lg shadow-sm p-4 animate-pulse">
                  <div className="h-8 bg-gradient-to-r from-red-600/30 to-orange-500/30 rounded-t-lg mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                  <div className="mt-4 h-8 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : loyaltyPrograms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loyaltyPrograms.map((program) => (
                <LoyaltyProgramCard 
                  key={program.id} 
                  program={program} 
                  userPoints={totalPoints}
                  onRedeem={handleRedeem}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6 text-center">
              <FaCrown className="mx-auto text-red-300 text-4xl mb-3" />
              <h3 className="text-lg font-medium text-gray-700 mb-1">Tidak ada program loyalitas tersedia</h3>
              <p className="text-gray-500">Program loyalitas akan segera hadir</p>
            </div>
          )}
        </div>

        {/* Membership Levels */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Level Keanggotaan</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Bronze Level */}
            <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-amber-700 to-amber-500 text-white p-4 text-center">
                <h3 className="text-lg font-medium">BRONZE</h3>
              </div>
              <div className="p-4">
                <p className="text-gray-600 mb-3">Level dasar untuk semua pelanggan baru</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Poin untuk setiap pembelian
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Penukaran hadiah dasar
                  </li>
                </ul>
                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-500">Minimal total belanja: Rp0</p>
                </div>
              </div>
            </div>

            {/* Silver Level */}
            <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-gray-400 to-gray-300 text-white p-4 text-center">
                <h3 className="text-lg font-medium">SILVER</h3>
              </div>
              <div className="p-4">
                <p className="text-gray-600 mb-3">Untuk pelanggan dengan loyalitas tinggi</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Poin 1.2x untuk setiap pembelian
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Diskon 5% untuk produk tertentu
                  </li>
                </ul>
                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-500">Minimal total belanja: Rp2.000.000</p>
                </div>
              </div>
            </div>

            {/* Gold Level */}
            <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-yellow-600 to-yellow-400 text-white p-4 text-center">
                <h3 className="text-lg font-medium">GOLD</h3>
              </div>
              <div className="p-4">
                <p className="text-gray-600 mb-3">Untuk pelanggan prioritas</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Poin 1.5x untuk setiap pembelian
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Diskon 10% untuk produk tertentu
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Konsultasi farmasi gratis
                  </li>
                </ul>
                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-500">Minimal total belanja: Rp4.000.000</p>
                </div>
              </div>
            </div>

            {/* Platinum Level */}
            <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-gray-600 to-gray-400 text-white p-4 text-center">
                <h3 className="text-lg font-medium">PLATINUM</h3>
              </div>
              <div className="p-4">
                <p className="text-gray-600 mb-3">Level premium dengan manfaat maksimal</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Poin 2x untuk setiap pembelian
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Diskon 15% untuk produk tertentu
                  </li>
                  <li className="flex items-center">
                    <svg className="h-5 w-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Pengiriman gratis & Layanan VIP
                  </li>
                </ul>
                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-500">Minimal total belanja: Rp8.000.000</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomersLayout>
  );
};

export default CustomerLoyaltyPage;
