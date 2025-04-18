import React from 'react';

export default function FinanceTest() {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Finance Dashboard Test Page</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow border border-red-100">
              <h3 className="text-gray-500 text-sm font-medium">Total Pendapatan</h3>
              <p className="text-2xl font-bold text-gray-800">Rp 168.750.000</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow border border-red-100">
              <h3 className="text-gray-500 text-sm font-medium">Total Pengeluaran</h3>
              <p className="text-2xl font-bold text-gray-800">Rp 72.500.000</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow border border-red-100">
              <h3 className="text-gray-500 text-sm font-medium">Laba Bersih</h3>
              <p className="text-2xl font-bold text-gray-800">Rp 96.250.000</p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-red-100">
            <h3 className="text-gray-700 font-semibold mb-4">Test Page</h3>
            <p>
              This is a standalone test page that doesn't rely on any external components. 
              If this page displays correctly, we can use it as a base to build the full finance dashboard.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
