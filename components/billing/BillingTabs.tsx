import React from 'react';
import { FaFileInvoiceDollar, FaStore } from 'react-icons/fa';

interface BillingTabsProps {
  activeTab: 'paid' | 'trial';
  onTabChange: (tab: 'paid' | 'trial') => void;
}

const BillingTabs: React.FC<BillingTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
      <div className="grid grid-cols-2 divide-x divide-gray-200">
        <button
          onClick={() => onTabChange('paid')}
          className={`flex items-center justify-center py-4 px-6 font-medium text-sm
            ${activeTab === 'paid' 
              ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
              : 'text-gray-500 hover:bg-red-50 hover:text-red-600'}`}
        >
          <FaFileInvoiceDollar className="mr-2" />
          Langganan Berbayar
        </button>
        <button
          onClick={() => onTabChange('trial')}
          className={`flex items-center justify-center py-4 px-6 font-medium text-sm
            ${activeTab === 'trial' 
              ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
              : 'text-gray-500 hover:bg-red-50 hover:text-red-600'}`}
        >
          <FaStore className="mr-2" />
          Masa Uji Coba Gratis
        </button>
      </div>
    </div>
  );
};

export default BillingTabs;
