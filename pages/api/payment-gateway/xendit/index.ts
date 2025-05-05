import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';

// Type definitions untuk data
interface XenditAccount {
  id: string;
  business_name: string;
  business_type: string;
  status: string;
  created_at: string;
  updated_at: string;
  country: string;
  email: string;
}

interface XenditTransaction {
  id: string;
  external_id: string;
  amount: number;
  status: string;
  payment_method: string;
  payment_channel: string;
  created_at: string;
  paid_at?: string;
  expired_at?: string;
  currency: string;
  partner_id: string;
  partner_name: string;
}

interface PaymentMethodStats {
  [key: string]: number;
}

// Mock data in case the database connection fails
const mockXenditAccounts: XenditAccount[] = [
  {
    id: "xendit-acc-123456",
    business_name: "Apotek Sehat Sejahtera",
    business_type: "PHARMACY",
    status: "ACTIVE",
    created_at: "2025-01-15T08:30:00Z",
    updated_at: "2025-05-01T14:22:10Z",
    country: "ID",
    email: "apotek.sehat@example.com",
  },
  {
    id: "xendit-acc-789012",
    business_name: "Apotek Keluarga Utama",
    business_type: "PHARMACY",
    status: "PENDING",
    created_at: "2025-02-20T10:15:00Z",
    updated_at: "2025-05-02T09:45:30Z",
    country: "ID",
    email: "apotek.keluarga@example.com",
  },
  {
    id: "xendit-acc-345678",
    business_name: "Apotek Sejahtera Bersama",
    business_type: "PHARMACY",
    status: "ACTIVE",
    created_at: "2025-03-10T13:20:00Z",
    updated_at: "2025-05-03T16:30:45Z",
    country: "ID",
    email: "apotek.sejahtera@example.com",
  }
];

// Mock transaction data
const mockXenditTransactions: XenditTransaction[] = [
  {
    id: "trx-12345-abcde",
    external_id: "inv-001-farmanesia",
    amount: 250000,
    status: "PAID",
    payment_method: "VIRTUAL_ACCOUNT",
    payment_channel: "BCA",
    created_at: "2025-05-01T08:15:30Z",
    paid_at: "2025-05-01T08:30:45Z",
    currency: "IDR",
    partner_id: "partner-123",
    partner_name: "Apotek Sehat Sejahtera"
  },
  {
    id: "trx-67890-fghij",
    external_id: "inv-002-farmanesia",
    amount: 125000,
    status: "EXPIRED",
    payment_method: "VIRTUAL_ACCOUNT",
    payment_channel: "BNI",
    created_at: "2025-05-02T14:20:00Z",
    expired_at: "2025-05-03T14:20:00Z",
    currency: "IDR",
    partner_id: "partner-456",
    partner_name: "Apotek Keluarga Utama"
  },
  {
    id: "trx-24680-klmno",
    external_id: "inv-003-farmanesia",
    amount: 175000,
    status: "PAID",
    payment_method: "EWALLET",
    payment_channel: "OVO",
    created_at: "2025-05-03T10:45:15Z",
    paid_at: "2025-05-03T10:50:30Z",
    currency: "IDR",
    partner_id: "partner-789",
    partner_name: "Apotek Sejahtera Bersama"
  },
  {
    id: "trx-13579-pqrst",
    external_id: "inv-004-farmanesia",
    amount: 300000,
    status: "PENDING",
    payment_method: "CREDIT_CARD",
    payment_channel: "VISA",
    created_at: "2025-05-04T16:30:00Z",
    currency: "IDR",
    partner_id: "partner-123",
    partner_name: "Apotek Sehat Sejahtera"
  },
  {
    id: "trx-97531-uvwxy",
    external_id: "inv-005-farmanesia",
    amount: 210000,
    status: "PAID",
    payment_method: "RETAIL_OUTLET",
    payment_channel: "ALFAMART",
    created_at: "2025-05-05T09:15:45Z",
    paid_at: "2025-05-05T11:20:10Z",
    currency: "IDR",
    partner_id: "partner-456",
    partner_name: "Apotek Keluarga Utama"
  }
];

// Mock payment method statistics
const mockPaymentMethodStats: PaymentMethodStats = {
  "VIRTUAL_ACCOUNT": 45,
  "CREDIT_CARD": 25,
  "EWALLET": 20,
  "RETAIL_OUTLET": 8,
  "QRIS": 2
};

/**
 * Handle Xendit API requests
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getSession({ req });
    if (!session) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        return handleGetRequest(req, res);
      case 'POST':
        return handlePostRequest(req, res);
      case 'PUT':
        return handlePutRequest(req, res);
      default:
        return res.status(405).json({ message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error in Xendit API handler:', error);
    return res.status(500).json({ 
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Handle GET requests for Xendit data
 */
async function handleGetRequest(req: NextApiRequest, res: NextApiResponse) {
  const { type } = req.query;

  try {
    switch (type) {
      case 'accounts':
        return getXenditAccounts(req, res);
      case 'transactions':
        return getXenditTransactions(req, res);
      case 'payment-methods':
        return getPaymentMethodStats(req, res);
      case 'account':
        return getXenditAccount(req, res);
      default:
        return res.status(400).json({ message: 'Invalid request type' });
    }
  } catch (error) {
    console.error('Error in GET handler:', error);
    return res.status(500).json({ 
      message: 'Failed to fetch Xendit data',
      error: error instanceof Error ? error.message : 'Unknown error',
      fallback: type === 'accounts' ? mockXenditAccounts : 
                type === 'transactions' ? mockXenditTransactions : 
                type === 'payment-methods' ? mockPaymentMethodStats : null
    });
  }
}

/**
 * Handle POST requests for Xendit operations
 */
async function handlePostRequest(req: NextApiRequest, res: NextApiResponse) {
  const { operation } = req.query;

  try {
    switch (operation) {
      case 'create-account':
        return createXenditAccount(req, res);
      case 'create-transaction':
        return createXenditTransaction(req, res);
      default:
        return res.status(400).json({ message: 'Invalid operation' });
    }
  } catch (error) {
    console.error('Error in POST handler:', error);
    return res.status(500).json({ 
      message: 'Failed to perform Xendit operation',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Handle PUT requests for updating Xendit data
 */
async function handlePutRequest(req: NextApiRequest, res: NextApiResponse) {
  const { operation } = req.query;

  try {
    switch (operation) {
      case 'update-account':
        return updateXenditAccount(req, res);
      default:
        return res.status(400).json({ message: 'Invalid operation' });
    }
  } catch (error) {
    console.error('Error in PUT handler:', error);
    return res.status(500).json({ 
      message: 'Failed to update Xendit data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Get all Xendit accounts
 */
async function getXenditAccounts(req: NextApiRequest, res: NextApiResponse) {
  try {
    // In a real implementation, you would call the Xendit API here
    // const xenditApiKey = process.env.XENDIT_API_KEY;
    // Call actual Xendit API to fetch accounts

    // For now, return mock data
    return res.status(200).json({ 
      success: true,
      data: mockXenditAccounts
    });
  } catch (error) {
    console.error('Error fetching Xendit accounts:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch Xendit accounts',
      error: error instanceof Error ? error.message : 'Unknown error',
      fallback: mockXenditAccounts
    });
  }
}

/**
 * Get a specific Xendit account
 */
async function getXenditAccount(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ message: 'Account ID is required' });
  }

  try {
    // In a real implementation, you would call the Xendit API here
    // const xenditApiKey = process.env.XENDIT_API_KEY;
    // Call actual Xendit API to fetch a specific account

    // For now, return mock data
    const account = mockXenditAccounts.find(acc => acc.id === id);
    
    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    return res.status(200).json({ 
      success: true,
      data: account
    });
  } catch (error) {
    console.error('Error fetching Xendit account:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch Xendit account',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Get Xendit transactions
 */
async function getXenditTransactions(req: NextApiRequest, res: NextApiResponse) {
  try {
    // In a real implementation, you would call the Xendit API here
    // const xenditApiKey = process.env.XENDIT_API_KEY;
    // Call actual Xendit API to fetch transactions

    // For now, return mock data
    return res.status(200).json({ 
      success: true,
      data: mockXenditTransactions
    });
  } catch (error) {
    console.error('Error fetching Xendit transactions:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch Xendit transactions',
      error: error instanceof Error ? error.message : 'Unknown error',
      fallback: mockXenditTransactions
    });
  }
}

/**
 * Get payment method statistics
 */
async function getPaymentMethodStats(req: NextApiRequest, res: NextApiResponse) {
  try {
    // In a real implementation, you would calculate this from actual transaction data
    // For now, return mock data
    return res.status(200).json({ 
      success: true,
      data: mockPaymentMethodStats
    });
  } catch (error) {
    console.error('Error fetching payment method stats:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to fetch payment method statistics',
      error: error instanceof Error ? error.message : 'Unknown error',
      fallback: mockPaymentMethodStats
    });
  }
}

/**
 * Create a new Xendit account
 */
async function createXenditAccount(req: NextApiRequest, res: NextApiResponse) {
  const { business_name, business_type, email, country } = req.body;
  
  // Validate required fields
  if (!business_name || !business_type || !email || !country) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // In a real implementation, you would call the Xendit API here
    // const xenditApiKey = process.env.XENDIT_API_KEY;
    // Create the account in Xendit and then store the record in your database

    // Generate a mock response
    const newAccountId = `xendit-acc-${Math.floor(Math.random() * 1000000)}`;
    const now = new Date().toISOString();
    
    const newAccount: XenditAccount = {
      id: newAccountId,
      business_name,
      business_type,
      email,
      country,
      status: 'PENDING',
      created_at: now,
      updated_at: now
    };

    return res.status(201).json({ 
      success: true,
      data: newAccount,
      message: 'Xendit account created successfully'
    });
  } catch (error) {
    console.error('Error creating Xendit account:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to create Xendit account',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Update an existing Xendit account
 */
async function updateXenditAccount(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const updates = req.body;
  
  if (!id) {
    return res.status(400).json({ message: 'Account ID is required' });
  }

  // Validate that we have something to update
  if (!updates || Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No updates provided' });
  }

  try {
    // Find the account in our mock data
    const accountIndex = mockXenditAccounts.findIndex(acc => acc.id === id);
    
    if (accountIndex === -1) {
      return res.status(404).json({ message: 'Account not found' });
    }

    // In a real implementation, you would call the Xendit API here
    // const xenditApiKey = process.env.XENDIT_API_KEY;
    // Update the account in Xendit and then update the record in your database

    // Update mock data for this example
    const updatedAccount = {
      ...mockXenditAccounts[accountIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };

    return res.status(200).json({ 
      success: true,
      data: updatedAccount,
      message: 'Xendit account updated successfully'
    });
  } catch (error) {
    console.error('Error updating Xendit account:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to update Xendit account',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Create a new Xendit transaction
 */
async function createXenditTransaction(req: NextApiRequest, res: NextApiResponse) {
  const { 
    external_id, 
    amount, 
    payment_method, 
    payment_channel,
    partner_id,
    partner_name
  } = req.body;
  
  // Validate required fields
  if (!external_id || !amount || !payment_method || !partner_id || !partner_name) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // In a real implementation, you would call the Xendit API here
    // const xenditApiKey = process.env.XENDIT_API_KEY;
    // Create the transaction in Xendit and then store the record in your database

    // Generate a mock response
    const transactionId = `trx-${Math.floor(Math.random() * 100000)}-${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const expiryDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours from now
    
    const newTransaction: XenditTransaction = {
      id: transactionId,
      external_id,
      amount,
      status: 'PENDING',
      payment_method,
      payment_channel: payment_channel || 'UNSPECIFIED',
      created_at: now,
      expired_at: expiryDate,
      currency: 'IDR',
      partner_id,
      partner_name
    };

    return res.status(201).json({ 
      success: true,
      data: newTransaction,
      message: 'Transaction created successfully'
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Failed to create transaction',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
