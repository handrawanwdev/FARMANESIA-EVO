// Tipos de datos y fallbacks para el módulo de facturación

export type TabType = 'paid' | 'trial';

// Default export to satisfy Next.js page requirements
const BillingDataPage = () => {
  return null;
};

export default BillingDataPage;

export interface BillingStats {
  totalPaid: number;
  countPaid: number;
  totalPending: number;
  countPending: number;
  totalOverdue: number;
  countOverdue: number;
  activeTrials: number;
}

export interface Invoice {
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

export interface FreeTrialPharmacy {
  id: string;
  partnerId: string;
  partnerName: string;
  planType: string;
  startDate: Date;
  endDate: Date;
  daysLeft: number;
  status: 'active' | 'expiring' | 'expired' | 'converted';
}

// Data Fallback para garantizar que la UI siempre tenga datos
export const fallbackStats: BillingStats = {
  totalPaid: 25000000,
  countPaid: 15,
  totalPending: 5000000,
  countPending: 3,
  totalOverdue: 2000000,
  countOverdue: 1,
  activeTrials: 5
};

export const fallbackInvoices: Invoice[] = [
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

export const fallbackTrials: FreeTrialPharmacy[] = [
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
