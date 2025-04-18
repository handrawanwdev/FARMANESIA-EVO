import React from 'react';
import ClientOnly from '@/components/ClientOnly';

const FinanceDashboard = () => {
  return (
    <ClientOnly>
      <div className="container mx-auto py-6 px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Finance Dashboard</h1>
        
        {/* Simple Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow border border-red-100">
            <div className="flex flex-col">
              <h3 className="text-gray-500 text-sm font-medium">Total Pendapatan</h3>
              <p className="text-2xl font-bold text-gray-800">Rp 168.750.000</p>
              <p className="text-xs text-green-600 mt-1">+5.2% dari periode sebelumnya</p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-red-100">
            <div className="flex flex-col">
              <h3 className="text-gray-500 text-sm font-medium">Total Pengeluaran</h3>
              <p className="text-2xl font-bold text-gray-800">Rp 72.500.000</p>
              <p className="text-xs text-red-600 mt-1">+2.8% dari periode sebelumnya</p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-red-100">
            <div className="flex flex-col">
              <h3 className="text-gray-500 text-sm font-medium">Laba Bersih</h3>
              <p className="text-2xl font-bold text-gray-800">Rp 96.250.000</p>
              <p className="text-xs text-green-600 mt-1">+8.4% dari periode sebelumnya</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow border border-red-100 mb-8">
          <h3 className="text-gray-700 font-semibold mb-4">Status</h3>
          <p>Finance module ready. This simplified dashboard will be enhanced with charts and detailed data in the next update.</p>
        </div>
      </div>
    </ClientOnly>
  );
};

export default FinanceDashboard;
