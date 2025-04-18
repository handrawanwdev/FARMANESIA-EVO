import type { NextApiRequest, NextApiResponse } from 'next';

type FinanceSummaryData = {
  financialData: {
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    cashOnHand: number;
    accountsReceivable: number;
    accountsPayable: number;
    assetValue: number;
    inventoryValue: number;
  };
  invoiceDebtData: {
    totalUnpaid: number;
    overdueInvoices: number;
    upcomingDue: number;
    totalInvoices: number;
    overdueCount: number;
    criticalOverdue: number;
  };
  partialPaymentData: Array<{
    id: string;
    supplier: string;
    total: number;
    paid: number;
    percentage: number;
    dueDate: string;
  }>;
  branches: Array<{
    id: string;
    name: string;
  }>;
  recentTransactions: Array<{
    id: string;
    date: string;
    description: string;
    amount: number;
    type: string;
    category: string;
  }>;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<FinanceSummaryData | { error: string }>
) {
  // Menghilangkan pengecekan autentikasi untuk sementara agar dapat diakses tanpa login

  // Get query parameters
  const { period = 'month', branch = 'all', tenantId } = req.query;

  try {
    // Normally this would fetch from your backend API
    // This is just a mock response for now
    
    // This will be replaced with an actual API call to your backend
    // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/finance/summary?period=${period}&branch=${branch}&tenantId=${tenantId}`);
    // const data = await response.json();
    
    // Using mock data for now
    const data: FinanceSummaryData = {
      financialData: {
        totalIncome: 168750000,
        totalExpenses: 72500000,
        netProfit: 96250000,
        cashOnHand: 83450000,
        accountsReceivable: 45200000,
        accountsPayable: 32800000,
        assetValue: 120500000,
        inventoryValue: 95750000
      },
      invoiceDebtData: {
        totalUnpaid: 87250000,
        overdueInvoices: 42380000,
        upcomingDue: 44870000,
        totalInvoices: 23,
        overdueCount: 8,
        criticalOverdue: 3
      },
      partialPaymentData: [
        { id: 'inv1', supplier: 'PT Farmasi Utama', total: 35000000, paid: 21000000, percentage: 60, dueDate: '25 Apr 2025' },
        { id: 'inv2', supplier: 'PT Medika Sejahtera', total: 24500000, paid: 12250000, percentage: 50, dueDate: '30 Apr 2025' },
        { id: 'inv3', supplier: 'PT Alkes Indonesia', total: 18750000, paid: 9375000, percentage: 50, dueDate: '05 May 2025' },
        { id: 'inv4', supplier: 'PT Kimia Farma', total: 31250000, paid: 7812500, percentage: 25, dueDate: '12 May 2025' }
      ],
      branches: [
        { id: 'branch1', name: 'Cabang Pusat' },
        { id: 'branch2', name: 'Cabang Timur' },
        { id: 'branch3', name: 'Cabang Barat' }
      ],
      recentTransactions: [
        { id: 'tr1', date: '16 Apr 2025', description: 'Penjualan Obat', amount: 5270000, type: 'income', category: 'Penjualan' },
        { id: 'tr2', date: '15 Apr 2025', description: 'Pembayaran Supplier', amount: 12350000, type: 'expense', category: 'Supplier' },
        { id: 'tr3', date: '15 Apr 2025', description: 'Konsultasi Pasien', amount: 1750000, type: 'income', category: 'Jasa' },
      ]
    };

    res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching finance summary:', error);
    res.status(500).json({ error: 'Failed to fetch finance summary' });
  }
}
