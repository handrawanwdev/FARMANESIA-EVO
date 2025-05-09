import React from 'react';
import Link from 'next/link';
import { FaUser, FaPhone, FaEnvelope, FaMapMarkerAlt, FaCalendarAlt, FaCoins } from 'react-icons/fa';
import { formatCurrency } from '@/utils/format';
import { Customer } from '@/types/customer';

interface CustomerCardProps {
  customer: Customer;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer }) => {
  // Helper function to get membership color
  const getMembershipColor = (level: string) => {
    switch (level) {
      case 'PLATINUM':
        return 'bg-gradient-to-r from-gray-600 to-gray-400';
      case 'GOLD':
        return 'bg-gradient-to-r from-yellow-600 to-yellow-400';
      case 'SILVER':
        return 'bg-gradient-to-r from-gray-400 to-gray-300';
      default:
        return 'bg-gradient-to-r from-amber-700 to-amber-500';
    }
  };

  return (
    <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden">
      <div className={`${getMembershipColor(customer.membershipLevel)} h-2`} />
      <div className="p-4">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-800">{customer.name}</h3>
          <span className="px-2 py-1 text-xs rounded-full bg-red-50 text-red-600 font-medium">
            {customer.membershipLevel}
          </span>
        </div>

        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center">
            <FaPhone className="mr-2 text-red-500" />
            <p>{customer.phoneNumber}</p>
          </div>
          
          {customer.email && (
            <div className="flex items-center">
              <FaEnvelope className="mr-2 text-red-500" />
              <p className="truncate">{customer.email}</p>
            </div>
          )}
          
          {customer.address && (
            <div className="flex items-center">
              <FaMapMarkerAlt className="mr-2 text-red-500" />
              <p className="truncate">{customer.address}</p>
            </div>
          )}
          
          <div className="flex items-center">
            <FaCalendarAlt className="mr-2 text-red-500" />
            <p>Terdaftar: {new Date(customer.registrationDate).toLocaleDateString('id-ID')}</p>
          </div>
          
          <div className="flex items-center">
            <FaCoins className="mr-2 text-red-500" />
            <p>Poin: {customer.loyaltyPoints}</p>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Total Belanja</span>
            <span className="font-semibold text-red-600">{formatCurrency(customer.totalSpent)}</span>
          </div>
        </div>

        <div className="mt-4 flex space-x-2">
          <Link 
            href={`/customers/${customer.id}`}
            className="flex-1 bg-gradient-to-r from-red-600 to-orange-500 text-white py-2 px-4 rounded text-sm text-center"
          >
            Detail
          </Link>
          <Link 
            href={`/customers/history?id=${customer.id}`}
            className="flex-1 bg-white border border-red-200 text-red-600 py-2 px-4 rounded text-sm text-center hover:bg-red-50"
          >
            Riwayat
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CustomerCard;
