import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

// Tipe untuk Integration
interface Integration {
  id: string;
  name: string;
  type: string;
  apiEndpoint?: string;
  apiKey?: string;
  isActive: boolean;
  config?: any;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Extract tenant information from the session
  const tenantId = (session.user as any)?.tenantId;

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  // Import Sequelize adapter functions
  const { 
    getIntegrationById, 
    logSync 
  } = require('../../../../server/sequelize/adapters/settings-adapter');

  try {
    const { id } = req.body;

    // Validation
    if (!id) {
      return res.status(400).json({ error: 'Integration ID is required' });
    }

    // Check if integration exists, is active, and belongs to this tenant
    const integration = await getIntegrationById(id, tenantId);

    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    if (!integration.isActive) {
      return res.status(400).json({ error: 'Integration is not active' });
    }

    // Perform synchronization based on integration type
    let syncResult;
    let syncStatus = 'success';
    let syncDetails = {};

    switch (integration.type) {
      case 'erp':
        // Simulate ERP synchronization
        syncResult = await simulateERPSync(integration);
        syncStatus = syncResult.status;
        syncDetails = syncResult.details;
        break;
        
      case 'accounting':
        // Simulate accounting synchronization
        syncResult = await simulateAccountingSync(integration);
        syncStatus = syncResult.status;
        syncDetails = syncResult.details;
        break;
        
      case 'crm':
        // Simulate CRM synchronization
        syncResult = await simulateCRMSync(integration);
        syncStatus = syncResult.status;
        syncDetails = syncResult.details;
        break;
        
      default:
        // Generic synchronization for other types
        syncResult = await simulateGenericSync(integration);
        syncStatus = syncResult.status;
        syncDetails = syncResult.details;
    }

    // Log the synchronization with Sequelize adapter
    const syncLog = await logSync(id, syncStatus, syncDetails, tenantId);

    // Get the updated integration with the latest sync information
    const updatedIntegration = await getIntegrationById(id, tenantId);

    return res.status(200).json({
      success: true,
      data: {
        integration: updatedIntegration,
        syncLog
      },
      message: `Synchronization ${syncStatus === 'success' ? 'completed' : 'completed with issues'}`,
      adapter: 'sequelize'
    });
  } catch (error) {
    console.error('Error syncing integration:', error);
    return res.status(500).json({
      error: 'Failed to synchronize integration',
      success: false,
      // Fallback data with red-orange color scheme consistent with user preferences
      fallback: {
        theme: {
          primary: '#ef4444', // Red-500
          secondary: '#f97316' // Orange-500
        },
        status: 'error',
        message: 'Synchronization failed due to server error'
      }
    });
  }
}

// Simulated synchronization functions
async function simulateERPSync(integration: Integration) {
  // Simulate ERP sync with delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // 80% chance of success
  const success = Math.random() < 0.8;
  
  return {
    status: success ? 'success' : 'error',
    details: {
      timestamp: new Date().toISOString(),
      items: {
        products: success ? 246 : 0,
        categories: success ? 18 : 0,
        suppliers: success ? 37 : 0
      },
      errors: success ? [] : ['Network timeout', 'Authentication failed']
    }
  };
}

async function simulateAccountingSync(integration: Integration) {
  // Simulate accounting sync with delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // 85% chance of success
  const success = Math.random() < 0.85;
  
  return {
    status: success ? 'success' : 'error',
    details: {
      timestamp: new Date().toISOString(),
      items: {
        invoices: success ? 128 : 0,
        transactions: success ? 394 : 0,
        accounts: success ? 26 : 0
      },
      errors: success ? [] : ['API rate limit exceeded']
    }
  };
}

async function simulateCRMSync(integration: Integration) {
  // Simulate CRM sync with delay
  await new Promise(resolve => setTimeout(resolve, 1800));
  
  // 75% chance of success, 15% chance of partial success
  const rand = Math.random();
  const success = rand < 0.75;
  const partial = rand >= 0.75 && rand < 0.9;
  
  return {
    status: success ? 'success' : (partial ? 'partial' : 'error'),
    details: {
      timestamp: new Date().toISOString(),
      items: {
        customers: success ? 532 : (partial ? 348 : 0),
        orders: success ? 967 : (partial ? 621 : 0),
        campaigns: success ? 12 : (partial ? 8 : 0)
      },
      errors: success ? [] : (partial ? ['Some customer data unavailable'] : ['Service unavailable'])
    }
  };
}

async function simulateGenericSync(integration: Integration) {
  // Simulate generic sync with delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 90% chance of success
  const success = Math.random() < 0.9;
  
  return {
    status: success ? 'success' : 'error',
    details: {
      timestamp: new Date().toISOString(),
      items: {
        records: success ? 156 : 0
      },
      errors: success ? [] : ['Unknown error occurred']
    }
  };
}
