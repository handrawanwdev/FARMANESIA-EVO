import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import logger from '@/lib/logger';

// Mock integration data
const generateMockIntegrationData = () => {
  return {
    integrationStatus: {
      posIntegration: {
        status: 'active',
        lastSync: new Date().toISOString(),
        transactionsProcessed: 1247,
        taxCalculated: 137170000,
        errors: 0,
        autoCalculatePPN: true,
        ppnRate: 11,
        autoJournalEntry: true,
        syncFrequency: 'real-time'
      },
      inventoryIntegration: {
        status: 'active',
        lastSync: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        purchaseOrdersProcessed: 89,
        inputVATCalculated: 24750000,
        errors: 0,
        autoCalculateInputVAT: true,
        purchaseOrderIntegration: true,
        stockMovementTax: true,
        syncFrequency: 'hourly'
      },
      financeIntegration: {
        status: 'active',
        lastSync: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
        journalEntriesCreated: 156,
        taxAccountsUpdated: 8,
        errors: 0,
        autoJournalCreation: true,
        taxAccountMapping: true,
        monthlyClosing: true,
        reportGeneration: true
      }
    },
    recentTransactions: Array.from({ length: 15 }, (_, i) => ({
      id: `TRX-${String(10001 + i).padStart(5, '0')}`,
      type: ['POS Sale', 'Purchase Order', 'Salary Payment', 'Expense Payment'][Math.floor(Math.random() * 4)],
      amount: Math.floor(Math.random() * 5000000) + 100000,
      taxAmount: 0,
      taxType: ['PPN', 'PPN Input', 'PPh 21', 'PPh 23'][Math.floor(Math.random() * 4)],
      status: 'processed',
      timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
      module: ['POS', 'Inventory', 'Finance', 'HR'][Math.floor(Math.random() * 4)]
    })).map(transaction => ({
      ...transaction,
      taxAmount: transaction.taxType.includes('PPN') ? 
        Math.floor(transaction.amount * 0.11) : 
        Math.floor(transaction.amount * 0.05)
    })),
    integrationMetrics: {
      totalTransactionsProcessed: 2456,
      totalTaxCalculated: 245670000,
      averageProcessingTime: 1.2,
      successRate: 99.8,
      lastMonthGrowth: 15.5
    },
    taxAccountMapping: {
      ppnOutput: '2111001', // PPN Keluaran
      ppnInput: '1151001',  // PPN Masukan
      pph21: '2112001',     // PPh 21 Terutang
      pph23: '2112002',     // PPh 23 Terutang
      pphBadan: '2112003'   // PPh Badan Terutang
    },
    automationRules: [
      {
        id: 'rule-001',
        name: 'Auto PPN Calculation',
        description: 'Automatically calculate 11% PPN for all sales transactions',
        module: 'POS',
        status: 'active',
        conditions: 'transaction_type = "sale"',
        actions: 'calculate_ppn(11%)'
      },
      {
        id: 'rule-002',
        name: 'Auto Input VAT',
        description: 'Calculate input VAT for purchase orders',
        module: 'Inventory',
        status: 'active',
        conditions: 'document_type = "purchase_order"',
        actions: 'calculate_input_vat(11%)'
      },
      {
        id: 'rule-003',
        name: 'Auto PPh21 Payroll',
        description: 'Calculate PPh21 for monthly payroll',
        module: 'HR',
        status: 'active',
        conditions: 'payroll_period = "monthly"',
        actions: 'calculate_pph21(progressive_rate)'
      }
    ]
  };
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const childLogger = logger.child({ 
    endpoint: '/api/finance/tax/integration',
    method: req.method,
    timestamp: new Date().toISOString()
  });

  try {
    // Get session for authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session && process.env.NODE_ENV === 'production') {
      childLogger.warn('Unauthorized access attempt');
      return res.status(401).json({
        success: false,
        error: 'Unauthorized access'
      });
    }

    const { method } = req;

    switch (method) {
      case 'GET':
        return await handleGetIntegration(req, res, childLogger);
      case 'POST':
        return await handleSyncIntegration(req, res, childLogger);
      case 'PUT':
        return await handleUpdateIntegrationSettings(req, res, childLogger);
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT']);
        return res.status(405).json({
          success: false,
          error: `Method ${method} not allowed`
        });
    }
  } catch (error) {
    childLogger.error('API error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}

// GET - Fetch integration data
async function handleGetIntegration(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { module, period } = req.query;

    logger.info('Fetching tax integration data', { module, period });

    // Generate mock data
    const mockData = generateMockIntegrationData();
    
    // Filter by module if specified
    let filteredData = mockData;
    if (module && module !== 'all') {
      filteredData.recentTransactions = mockData.recentTransactions.filter(t => 
        t.module.toLowerCase() === (module as string).toLowerCase()
      );
    }

    logger.info('Retrieved tax integration data successfully');

    return res.status(200).json({
      success: true,
      data: filteredData,
      isFromMock: true
    });

  } catch (error) {
    logger.error('Error fetching integration data:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch integration data'
    });
  }
}

// POST - Sync integration
async function handleSyncIntegration(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { modules = ['pos', 'inventory', 'finance'] } = req.body;

    logger.info('Starting integration sync', { modules });

    // Simulate sync process
    const syncResults = {
      pos: {
        status: 'success',
        transactionsProcessed: Math.floor(Math.random() * 50) + 10,
        taxCalculated: Math.floor(Math.random() * 10000000) + 1000000,
        duration: Math.random() * 2 + 0.5
      },
      inventory: {
        status: 'success',
        purchaseOrdersProcessed: Math.floor(Math.random() * 20) + 5,
        inputVATCalculated: Math.floor(Math.random() * 5000000) + 500000,
        duration: Math.random() * 1.5 + 0.3
      },
      finance: {
        status: 'success',
        journalEntriesCreated: Math.floor(Math.random() * 30) + 10,
        taxAccountsUpdated: Math.floor(Math.random() * 10) + 3,
        duration: Math.random() * 1 + 0.2
      }
    };

    // Update last sync timestamps
    const updatedIntegration = {
      posIntegration: {
        lastSync: new Date().toISOString(),
        status: 'active'
      },
      inventoryIntegration: {
        lastSync: new Date().toISOString(),
        status: 'active'
      },
      financeIntegration: {
        lastSync: new Date().toISOString(),
        status: 'active'
      }
    };

    logger.info('Integration sync completed', { syncResults });

    return res.status(200).json({
      success: true,
      data: {
        syncResults,
        updatedIntegration
      },
      message: 'Integration sync completed successfully'
    });

  } catch (error) {
    logger.error('Error syncing integration:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to sync integration'
    });
  }
}

// PUT - Update integration settings
async function handleUpdateIntegrationSettings(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { module, settings } = req.body;

    if (!module || !settings) {
      return res.status(400).json({
        success: false,
        error: 'Module and settings are required'
      });
    }

    logger.info('Updating integration settings', { module, settings });

    // Validate settings based on module
    const validModules = ['pos', 'inventory', 'finance'];
    if (!validModules.includes(module)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid module specified'
      });
    }

    // Mock update - in real implementation, this would update database
    const updatedSettings = {
      module,
      settings,
      updatedAt: new Date().toISOString(),
      updatedBy: 'system' // In real app, use session user
    };

    logger.info('Integration settings updated', { module });

    return res.status(200).json({
      success: true,
      data: updatedSettings,
      message: 'Integration settings updated successfully'
    });

  } catch (error) {
    logger.error('Error updating integration settings:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update integration settings'
    });
  }
}
