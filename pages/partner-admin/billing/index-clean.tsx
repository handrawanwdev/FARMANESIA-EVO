import React, { useState, useEffect, useCallback } from 'react';
import type { ReactElement } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import { useToast } from '@chakra-ui/react';
import {
  FaPlus,
  FaFileInvoiceDollar,
  FaUsers,
  FaCheckCircle,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaEye,
  FaDownload,
  FaCreditCard,
  FaStore,
} from 'react-icons/fa';

import AdminLayout from '../../../components/layouts/AdminLayout';
import { formatRupiah } from '../../../utils/format';

// Tipe Data
type TabType = 'paid' | 'trial';

interface BillingStats {
  totalPaid: number;
  countPaid: number;
  totalPending: number;
  countPending: number;
  totalOverdue: number;
  countOverdue: number;
  activeTrials: number;
}

interface Invoice {
  id: string;
  partnerId: string;
  partnerName: string;
  subscriptionPackage: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  createdAt: Date;
  paidAt?: Date;
  dueDate: Date;
}

interface FreeTrialPharmacy {
  id: string;
  partnerId: string;
  partnerName: string;
  planType: string;
  startDate: Date;
  endDate: Date;
  daysLeft: number;
  status: 'active' | 'expiring' | 'expired' | 'converted';
}

// Data Fallback
const fallbackStats: BillingStats = {
  totalPaid: 25000000,
  countPaid: 15,
  totalPending: 5000000,
  countPending: 3,
  totalOverdue: 2000000,
  countOverdue: 1,
  activeTrials: 5
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-2025-001',
    partnerId: 'P001',
    partnerName: 'Apotek Sehat Sentosa',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'paid',
    createdAt: new Date('2025-04-01'),
    paidAt: new Date('2025-04-03'),
    dueDate: new Date('2025-04-15')
  },
  {
    id: 'INV-2025-002',
    partnerId: 'P002',
    partnerName: 'Apotek Bahagia',
    subscriptionPackage: 'Standard',
    amount: 800000,
    status: 'pending',
    createdAt: new Date('2025-04-05'),
    dueDate: new Date('2025-04-20')
  },
  {
    id: 'INV-2025-003',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'overdue',
    createdAt: new Date('2025-03-15'),
    dueDate: new Date('2025-03-30')
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT001',
    partnerId: 'P004',
    partnerName: 'Apotek Baru Jaya',
    planType: 'Standard',
    startDate: new Date('2025-04-01'),
    endDate: new Date('2025-05-01'),
    daysLeft: 23,
    status: 'active'
  },
  {
    id: 'FT002',
    partnerId: 'P005',
    partnerName: 'Apotek Cemerlang',
    planType: 'Premium',
    startDate: new Date('2025-04-10'),
    endDate: new Date('2025-05-10'),
    daysLeft: 33,
    status: 'active'
  },
  {
    id: 'FT003',
    partnerId: 'P006',
    partnerName: 'Apotek Maju Bersama',
    planType: 'Standard',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2025-04-01'),
    daysLeft: 0,
    status: 'expired'
  },
  {
    id: 'FT004',
    partnerId: 'P007',
    partnerName: 'Apotek Simpang Lima',
    planType: 'Premium',
    startDate: new Date('2025-04-15'),
    endDate: new Date('2025-04-22'),
    daysLeft: 7,
    status: 'expiring'
  },
  {
    id: 'FT005',
    partnerId: 'P008',
    partnerName: 'Apotek Keluarga Sehat',
    planType: 'Standard',
    startDate: new Date('2025-03-10'),
    endDate: new Date('2025-04-10'),
    daysLeft: 0,
    status: 'converted'
  }
];

// Komponen Status Badge
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  let bgColor = 'bg-gray-100';
  let textColor = 'text-gray-800';
  let label = status;

  switch (status.toLowerCase()) {
    case 'paid':
      bgColor = 'bg-green-100';
      textColor = 'text-green-800';
      label = 'Lunas';
      break;
    case 'pending':
      bgColor = 'bg-yellow-100';
      textColor = 'text-yellow-800';
      label = 'Menunggu';
      break;
    case 'overdue':
      bgColor = 'bg-red-100';
      textColor = 'text-red-800';
      label = 'Terlambat';
      break;
    case 'active':
      bgColor = 'bg-blue-100';
      textColor = 'text-blue-800';
      label = 'Aktif';
      break;
    case 'expiring':
      bgColor = 'bg-orange-100';
      textColor = 'text-orange-800';
      label = 'Hampir Habis';
      break;
    case 'expired':
      bgColor = 'bg-gray-100';
      textColor = 'text-gray-800';
      label = 'Kadaluarsa';
      break;
    case 'converted':
      bgColor = 'bg-purple-100';
      textColor = 'text-purple-800';
      label = 'Sudah Upgrade';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
      {label}
    </span>
  );
};

// Komponen Billing Tabs
const BillingTabs: React.FC<{
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}> = ({ activeTab, onTabChange }) => {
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
