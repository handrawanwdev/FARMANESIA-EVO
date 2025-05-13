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
  FaStore
} from 'react-icons/fa';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import BillingTabs from '@/components/billing/BillingTabs';
import StatusBadge from '@/components/billing/StatusBadge';

// Tipe halaman dengan layout
type NextPageWithLayout = NextPage & {
  getLayout?: (page: ReactElement) => ReactElement;
};

// Tipe data
interface Invoice {
  id: string;
  partnerId: string;
  partnerName: string;
  subscriptionPackage: string;
  amount: number;
  status: string;
  createdAt: Date;
  paidAt?: Date;
  dueDate: Date;
}

interface FreeTrialPharmacy {
  id: string;
  partnerId: string;
  partnerName: string;
  startDate: Date;
  endDate: Date;
  status: string;
  name?: string; // Property tambahan untuk memenuhi persyaratan tipe
  daysLeft?: number;
  planType?: string;
  modules?: string[];
  features?: string[];
  maxUsers?: number;
  maxPharmacies?: number;
}

interface BillingStats {
  totalPaid: number;
  countPaid: number;
  totalPending: number;
  countPending: number;
  totalOverdue: number;
  countOverdue: number;
  activeTrials: number;
}

type TabType = 'paid' | 'trial';

// Data fallback
const fallbackStats: BillingStats = {
  totalPaid: 5250000,
  countPaid: 12,
  totalPending: 3750000,
  countPending: 8,
  totalOverdue: 1250000,
  countOverdue: 3,
  activeTrials: 8
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-001',
    partnerId: 'P001',
    partnerName: 'Apotek Sehat',
    subscriptionPackage: 'Premium',
    amount: 500000,
    status: 'paid',
    createdAt: new Date('2025-04-01'),
    paidAt: new Date('2025-04-03'),
    dueDate: new Date('2025-04-10')
  },
  {
    id: 'INV-002',
    partnerId: 'P002',
    partnerName: 'Apotek Bahagia',
    subscriptionPackage: 'Basic',
    amount: 250000,
    status: 'pending',
    createdAt: new Date('2025-04-05'),
    dueDate: new Date('2025-04-15')
  },
  {
    id: 'INV-003',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    subscriptionPackage: 'Premium',
    amount: 500000,
    status: 'overdue',
    createdAt: new Date('2025-03-15'),
    dueDate: new Date('2025-03-25')
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT001',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    startDate: new Date('2025-03-15'),
    endDate: new Date('2025-04-15'),
    status: 'active',
    daysLeft: 15,
    planType: 'Premium',
    modules: ['Inventory', 'POS', 'Finance'],
    features: ['Unlimited Products', 'Cloud Backup', 'Analytics'],
    maxUsers: 5,
    maxPharmacies: 3
  },
  {
    id: 'FT002',
    partnerId: 'P004',
    partnerName: 'Apotek Makmur',
    startDate: new Date('2025-03-20'),
    endDate: new Date('2025-04-20'),
    status: 'expiring',
    daysLeft: 5,
    planType: 'Basic',
    modules: ['Inventory', 'POS'],
    features: ['Limited Products', 'Basic Reports'],
    maxUsers: 3,
    maxPharmacies: 1
  }
];

// Format mata uang Rupiah
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};
