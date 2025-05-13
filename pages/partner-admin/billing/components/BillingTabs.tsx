import React from 'react';
import { FaFileInvoiceDollar, FaUsers } from 'react-icons/fa';

type TabType = 'paid' | 'trial';

interface BillingTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const BillingTabs: React.FC<BillingTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-2 flex border border-red-100">
      <button
        onClick={() => onTabChange('paid')}
        className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
          activeTab === 'paid'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
        }`}
      >
        <span className="flex items-center justify-center">
          <FaFileInvoiceDollar className="mr-2" />
          Invoice & Langganan
        </span>
      </button>
      
      <button
        onClick={() => onTabChange('trial')}
        className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
          activeTab === 'trial'
            ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
            : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
        }`}
      >
        <span className="flex items-center justify-center">
          <FaUsers className="mr-2" />
          Free Trial
        </span>
      </button>
    </div>
  );
};

export default BillingTabs;
