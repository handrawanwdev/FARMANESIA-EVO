import React from 'react';
import { FaUserPlus, FaUsers, FaPercentage, FaShoppingCart } from 'react-icons/fa';
import { CustomerSummary } from '@/types/customer';
import { formatCurrency } from '@/utils/format';

interface CustomerStatisticsCardProps {
  statistics: CustomerSummary;
  isLoading?: boolean;
}

const CustomerStatisticsCard: React.FC<CustomerStatisticsCardProps> = ({ 
  statistics, 
  isLoading = false 
}) => {
  // Statistics items
  const items = [
    {
      title: 'Total Pelanggan',
      value: statistics?.totalCustomers || 0,
      icon: FaUsers,
      color: 'from-red-600 to-red-400',
    },
    {
      title: 'Pelanggan Baru',
      value: statistics?.newCustomersThisMonth || 0,
      icon: FaUserPlus,
      color: 'from-orange-500 to-amber-400',
    },
    {
      title: 'Rata-rata Belanja',
      value: formatCurrency(statistics?.averagePurchaseValue || 0),
      icon: FaShoppingCart,
      color: 'from-red-600 to-orange-500',
    },
    {
      title: 'Tingkat Retensi',
      value: `${(statistics?.customerRetentionRate || 0).toFixed(1)}%`,
      icon: FaPercentage,
      color: 'from-red-500 to-red-300',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {isLoading ? (
        // Loading state
        Array(4).fill(0).map((_, index) => (
          <div 
            key={`skeleton-${index}`}
            className="bg-white border border-red-100 rounded-lg shadow-sm p-4 animate-pulse"
          >
            <div className="h-8 w-8 rounded-full bg-gray-200 mb-3"></div>
            <div className="h-4 w-24 bg-gray-200 mb-2"></div>
            <div className="h-6 w-16 bg-gray-300"></div>
          </div>
        ))
      ) : (
        // Actual data
        items.map((item, index) => (
          <div 
            key={item.title}
            className="bg-white border border-red-100 rounded-lg shadow-sm p-4"
          >
            <div className={`inline-flex items-center justify-center p-2 rounded-lg bg-gradient-to-r ${item.color} text-white mb-3`}>
              <item.icon className="h-5 w-5" />
            </div>
            <h3 className="text-sm text-gray-500">{item.title}</h3>
            <p className="text-xl font-semibold text-gray-800">{item.value}</p>
            
            {statistics?.isFromMock && (
              <div className="mt-2 text-xs text-orange-500 bg-orange-50 px-2 py-1 rounded inline-block">
                Data Simulasi
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default CustomerStatisticsCard;
