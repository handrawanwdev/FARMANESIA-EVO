import type { NextApiRequest, NextApiResponse } from 'next';

// Extremely simplified API endpoint with no dependencies to avoid 500 errors
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Static finance data
    const financialData = {
      totalIncome: 123500,
      totalExpenses: 67800,
      netProfit: 55700,
      accountsReceivable: 27500,
      accountsPayable: 19400,
      cashOnHand: 16500,
      bankAccounts: 48000,
      inventoryValue: 89000,
      assetValue: 181000,
      profitMargin: 45.1,
      categoryDistribution: [
        { name: 'Penjualan Resep', value: 48 },
        { name: 'Penjualan Non-Resep', value: 32 },
        { name: 'Layanan Konsultasi', value: 12 },
        { name: 'Lainnya', value: 8 }
      ],
      recentTransactions: [
        {
          id: 'tx-1001',
          date: new Date().toISOString(),
          description: 'Penjualan Obat Resep',
          category: 'Penjualan',
          amount: 5750,
          type: 'income',
          status: 'completed'
        },
        {
          id: 'tx-1002',
          date: new Date(Date.now() - 86400000).toISOString(), // yesterday
          description: 'Pembelian Stok',
          category: 'Pembelian',
          amount: 12800,
          type: 'expense',
          status: 'completed'
        },
        {
          id: 'tx-1003',
          date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          description: 'Penjualan OTC',
          category: 'Penjualan',
          amount: 3420,
          type: 'income',
          status: 'completed'
        },
        {
          id: 'tx-1004',
          date: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
          description: 'Biaya Listrik',
          category: 'Operasional',
          amount: 1950,
          type: 'expense',
          status: 'completed'
        },
        {
          id: 'tx-1005',
          date: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
          description: 'Konsultasi Kesehatan',
          category: 'Layanan',
          amount: 2700,
          type: 'income',
          status: 'completed'
        }
      ],
      unpaidInvoices: [
        {
          id: 'inv-1001',
          invoiceNumber: 'INV/2023/1001',
          dueDate: new Date(Date.now() + 604800000).toISOString(), // due in 7 days
          total: 12800,
          paid: 0,
          remaining: 12800,
          supplier: 'PT Kimia Farma',
          status: 'unpaid'
        },
        {
          id: 'inv-1002',
          invoiceNumber: 'INV/2023/1002',
          dueDate: new Date(Date.now() + 432000000).toISOString(), // due in 5 days
          total: 9200,
          paid: 3500,
          remaining: 5700,
          supplier: 'PT Kalbe Farma',
          status: 'partial'
        },
        {
          id: 'inv-1003',
          invoiceNumber: 'INV/2023/1003',
          dueDate: new Date(Date.now() - 86400000).toISOString(), // overdue by 1 day
          total: 4800,
          paid: 0,
          remaining: 4800,
          supplier: 'PT Phapros',
          status: 'overdue'
        }
      ]
    };

    // Invoice debt data
    const invoiceDebtData = {
      labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
      values: [65, 25, 10]
    };

    // Return a simple JSON response with no dependencies
    res.status(200).json({
      success: true,
      data: {
        financialData,
        invoiceDebtData,
        recentTransactions: financialData.recentTransactions,
        unpaidInvoices: financialData.unpaidInvoices
      }
    });
  } catch (err) {
    console.error('Error in static finance endpoint:', err);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}
