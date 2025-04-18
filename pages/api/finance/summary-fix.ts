import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import DummyDataGenerator from '@/utils/dummy-data-generator';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate user
    const user = await authenticateUser(req);
    
    // Ensure user has access to financial data (ADMIN, MANAGER can access)
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
      return error(res, 'Anda tidak memiliki akses untuk data keuangan', 403);
    }

    // Only allow GET method for this endpoint
    if (req.method !== 'GET') {
      return error(res, 'Metode tidak diperbolehkan', 405);
    }
    
    // Get tenant ID from user or query
    const tenantId = req.query.tenantId as string || user.tenantId || 'default-tenant';
    
    // Use DummyDataGenerator to generate consistent data with red-orange theme
    const generator = new DummyDataGenerator(tenantId);
    const generatedData = generator.generateFinancialData();
    
    console.log('Successfully generated dummy financial data');
    return success(res, generatedData);
  } catch (err) {
    console.error('Error in finance summary API:', err);
    
    // Fallback to static mock data if generator fails
    const mockData = {
      financialData: {
        inventoryValue: 95750000,
        accountsReceivable: 45200000,
        accountsPayable: 32800000,
        totalIncome: 168750000,
        assetValue: 120500000, 
        cashOnHand: 83450000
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
        {
          id: 'INV-20250312',
          supplier: 'PT Pharma Indonesia',
          total: 24500000,
          paid: 12500000,
          percentage: 51,
          dueDate: '25 April 2025'
        },
        {
          id: 'INV-20250320',
          supplier: 'PT Kimia Farma',
          total: 18750000,
          paid: 5500000,
          percentage: 29,
          dueDate: '30 April 2025'
        },
        {
          id: 'INV-20250404',
          supplier: 'PT Kalbe Farma',
          total: 32800000,
          paid: 20000000,
          percentage: 61,
          dueDate: '4 Mei 2025'
        }
      ],
      branches: [
        { id: 'BR1', name: 'Cabang Pusat' },
        { id: 'BR2', name: 'Cabang Timur' },
        { id: 'BR3', name: 'Cabang Barat' }
      ],
      recentTransactions: [
        {
          id: 'TRX-001',
          date: '18 April 2025',
          description: 'Penjualan Obat',
          amount: 1750000,
          type: 'income',
          category: 'Penjualan'
        },
        {
          id: 'TRX-002',
          date: '17 April 2025',
          description: 'Pembayaran Supplier',
          amount: 5200000,
          type: 'expense',
          category: 'Supplier'
        },
        {
          id: 'TRX-003',
          date: '16 April 2025',
          description: 'Penjualan Obat',
          amount: 2340000,
          type: 'income',
          category: 'Penjualan'
        }
      ],
      tenantId,
      lastUpdated: new Date().toISOString()
    };
    
    return success(res, mockData);
  }
}

export default withApiHandler(handler);
