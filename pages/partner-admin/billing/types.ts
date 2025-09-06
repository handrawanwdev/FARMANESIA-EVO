// Tipe untuk halaman billing

export type TabType = 'paid' | 'trial';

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

// Default export to satisfy Next.js page requirements
const BillingTypesPage = () => {
  return null;
};

export default BillingTypesPage;
