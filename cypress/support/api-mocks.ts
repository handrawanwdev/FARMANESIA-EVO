// API Mock Utilities for Cypress Tests

// Generic API response structure
interface ApiResponse<T> {
  data: T;
  message?: string;
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

// Mock data for Currency module
export const currencyMocks = {
  // List of currencies
  getCurrencies: (): ApiResponse<any[]> => ({
    data: [
      {
        id: '1',
        code: 'IDR',
        name: 'Indonesian Rupiah',
        symbol: 'Rp',
        exchangeRate: 1,
        isDefault: true,
        lastUpdated: '2025-04-30T10:30:00Z'
      },
      {
        id: '2',
        code: 'USD',
        name: 'US Dollar',
        symbol: '$',
        exchangeRate: 0.000063,
        isDefault: false,
        lastUpdated: '2025-04-30T10:30:00Z'
      },
      {
        id: '3',
        code: 'SGD',
        name: 'Singapore Dollar',
        symbol: 'S$',
        exchangeRate: 0.000085,
        isDefault: false,
        lastUpdated: '2025-04-30T10:30:00Z'
      }
    ]
  }),

  // Currency conversion result
  convertCurrency: (amount: number, from: string, to: string): ApiResponse<any> => {
    const rates: Record<string, number> = {
      'IDR': 1,
      'USD': 0.000063,
      'SGD': 0.000085
    };
    
    const fromRate = rates[from] || 1;
    const toRate = rates[to] || 1;
    const conversionRate = toRate / fromRate;
    const convertedAmount = amount * conversionRate;
    
    return {
      data: {
        originalAmount: amount,
        convertedAmount: convertedAmount,
        fromCurrency: from,
        toCurrency: to,
        exchangeRate: conversionRate,
        timestamp: new Date().toISOString()
      }
    };
  }
};

// Mock data for Payment Methods module
export const paymentMethodMocks = {
  // List of payment methods
  getPaymentMethods: (): ApiResponse<any[]> => ({
    data: [
      {
        id: '1',
        name: 'Cash',
        type: 'Cash',
        description: 'Cash payment at counter',
        fee: 0,
        requiresVerification: false,
        isActive: true,
        integrationKey: null,
        createdAt: '2025-04-30T10:30:00Z',
        updatedAt: '2025-04-30T10:30:00Z'
      },
      {
        id: '2',
        name: 'Credit Card',
        type: 'Card',
        description: 'Visa, Mastercard, JCB',
        fee: 2.5,
        requiresVerification: true,
        isActive: true,
        integrationKey: 'MIDTRANS-CC',
        createdAt: '2025-04-30T10:30:00Z',
        updatedAt: '2025-04-30T10:30:00Z'
      },
      {
        id: '3',
        name: 'DANA',
        type: 'E-Wallet',
        description: 'DANA e-wallet payment',
        fee: 1,
        requiresVerification: true,
        isActive: true,
        integrationKey: 'DANA-001',
        createdAt: '2025-04-30T10:30:00Z',
        updatedAt: '2025-04-30T10:30:00Z'
      }
    ]
  }),

  // Payment method types
  getPaymentMethodTypes: (): ApiResponse<string[]> => ({
    data: ['Cash', 'Card', 'Bank Transfer', 'E-Wallet', 'QRIS', 'BNPL', 'Other']
  })
};

// Mock data for Tax module
export const taxMocks = {
  // PPN transactions
  getPPNTransactions: (): ApiResponse<any[]> => ({
    data: [
      {
        id: '1',
        transactionId: 'INV-20250430-001',
        date: '2025-04-30T10:30:00Z',
        type: 'Sale',
        description: 'Medicine sale with VAT',
        taxableAmount: 1000000,
        taxAmount: 110000,
        taxRate: 11,
        status: 'Processed',
        reportedIn: 'Apr 2025',
        createdAt: '2025-04-30T10:30:00Z'
      },
      {
        id: '2',
        transactionId: 'INV-20250430-002',
        date: '2025-04-30T11:45:00Z',
        type: 'Sale',
        description: 'Medical supplies with VAT',
        taxableAmount: 500000,
        taxAmount: 55000,
        taxRate: 11,
        status: 'Processed',
        reportedIn: 'Apr 2025',
        createdAt: '2025-04-30T11:45:00Z'
      },
      {
        id: '3',
        transactionId: 'PUR-20250430-001',
        date: '2025-04-30T09:15:00Z',
        type: 'Purchase',
        description: 'Supplier invoice with VAT',
        taxableAmount: 2000000,
        taxAmount: 220000,
        taxRate: 11,
        status: 'Processed',
        reportedIn: 'Apr 2025',
        createdAt: '2025-04-30T09:15:00Z'
      }
    ],
    pagination: {
      total: 3,
      page: 1,
      pageSize: 10,
      totalPages: 1
    }
  }),

  // PPh21 employees
  getPPh21Employees: (): ApiResponse<any[]> => ({
    data: [
      {
        id: 'EMP001',
        name: 'Budi Santoso',
        taxId: '12.345.678.9-123.000',
        position: 'Pharmacist',
        department: 'Pharmacy',
        salary: 8000000,
        allowances: 1500000,
        deductions: 500000,
        taxableIncome: 9000000,
        annualTax: 7200000,
        monthlyTax: 600000
      },
      {
        id: 'EMP002',
        name: 'Siti Rahma',
        taxId: '98.765.432.1-456.000',
        position: 'Cashier',
        department: 'Finance',
        salary: 5000000,
        allowances: 1000000,
        deductions: 300000,
        taxableIncome: 5700000,
        annualTax: 3420000,
        monthlyTax: 285000
      }
    ],
    pagination: {
      total: 2,
      page: 1,
      pageSize: 10,
      totalPages: 1
    }
  }),

  // Tax summaries
  getTaxSummary: (type: string): ApiResponse<any> => ({
    data: {
      taxType: type,
      period: 'Apr 2025',
      totalTaxable: type === 'PPN' ? 50000000 : 25000000,
      totalTax: type === 'PPN' ? 5500000 : 2000000,
      taxRate: type === 'PPN' ? 11 : 8,
      taxPaid: type === 'PPN' ? 5500000 : 2000000,
      taxDue: 0,
      status: 'Paid',
      dueDate: '2025-05-20'
    }
  })
};

// Mock data for Integration Settings module
export const integrationMocks = {
  // List of integrations
  getIntegrations: (): ApiResponse<any[]> => ({
    data: [
      {
        id: '1',
        name: 'Midtrans Payment Gateway',
        type: 'Payment Gateway',
        description: 'Integration with Midtrans for payment processing',
        apiEndpoint: 'https://api.midtrans.com',
        apiKey: 'mid-******-******',
        isActive: true,
        lastUpdated: '2025-04-15T14:30:00Z',
        lastSync: '2025-04-30T08:15:00Z',
        syncFrequency: 'Hourly'
      },
      {
        id: '2',
        name: 'DJP Online Tax Integration',
        type: 'Tax Authority',
        description: 'Integration with Indonesian tax authority',
        apiEndpoint: 'https://api.pajak.go.id',
        apiKey: 'djp-******-******',
        isActive: true,
        lastUpdated: '2025-04-10T11:20:00Z',
        lastSync: '2025-04-30T00:10:00Z',
        syncFrequency: 'Daily'
      },
      {
        id: '3',
        name: 'JNE Shipping Integration',
        type: 'Shipping',
        description: 'Integration with JNE for delivery services',
        apiEndpoint: 'https://api.jne.co.id',
        apiKey: 'jne-******-******',
        isActive: true,
        lastUpdated: '2025-04-22T09:45:00Z',
        lastSync: '2025-04-30T09:30:00Z',
        syncFrequency: 'Hourly'
      }
    ]
  }),

  // Integration types
  getIntegrationTypes: (): ApiResponse<string[]> => ({
    data: ['Payment Gateway', 'Tax Authority', 'Inventory', 'Shipping', 'ERP', 'Accounting', 'Other']
  }),

  // Sync results
  getSyncResult: (id: string): ApiResponse<any> => ({
    data: {
      integrationId: id,
      status: 'Success',
      message: 'Synchronization completed successfully',
      syncTime: new Date().toISOString(),
      recordsProcessed: 142,
      detailedLog: 'Started sync at 08:15:00. Processed 142 records. Completed at 08:15:12.'
    }
  })
};

// Authentication mock for testing protected routes
export const authMocks = {
  // Current user information
  getCurrentUser: () => ({
    id: 'user-001',
    name: 'Admin Farmanesia',
    email: 'admin@farmanesia.com',
    role: 'pharmacist',
    permissions: ['finance:read', 'finance:write', 'inventory:read', 'inventory:write'],
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }),
  
  // Login response
  login: (email: string, password: string) => {
    if (email === 'admin@farmanesia.com' && password === 'password123') {
      return {
        success: true,
        data: {
          user: {
            id: 'user-001',
            name: 'Admin Farmanesia',
            email: 'admin@farmanesia.com',
            role: 'pharmacist',
            permissions: ['finance:read', 'finance:write', 'inventory:read', 'inventory:write']
          },
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
        }
      };
    }
    return {
      success: false,
      message: 'Invalid credentials'
    };
  }
};

// Helper to setup standard API mocks for a test
export const setupApiMocks = () => {
  // Intercept currency API calls
  cy.intercept('GET', '/api/currency*', (req) => {
    req.reply(currencyMocks.getCurrencies());
  });
  
  cy.intercept('POST', '/api/currency/convert', (req) => {
    const { amount, fromCurrency, toCurrency } = req.body;
    req.reply(currencyMocks.convertCurrency(amount, fromCurrency, toCurrency));
  });
  
  // Intercept payment methods API calls
  cy.intercept('GET', '/api/payment-methods*', (req) => {
    req.reply(paymentMethodMocks.getPaymentMethods());
  });
  
  // Intercept tax API calls
  cy.intercept('GET', '/api/tax/transactions*', (req) => {
    req.reply(taxMocks.getPPNTransactions());
  });
  
  cy.intercept('GET', '/api/tax/employees*', (req) => {
    req.reply(taxMocks.getPPh21Employees());
  });
  
  cy.intercept('GET', '/api/tax/summary*', (req) => {
    const type = req.query.type || 'PPN';
    req.reply(taxMocks.getTaxSummary(type.toString()));
  });
  
  // Intercept integration API calls
  cy.intercept('GET', '/api/integration/settings*', (req) => {
    req.reply(integrationMocks.getIntegrations());
  });
  
  // Intercept authentication API calls
  cy.intercept('POST', '/api/auth/login', (req) => {
    const { email, password } = req.body;
    req.reply(authMocks.login(email, password));
  });
  
  cy.intercept('GET', '/api/auth/me', (req) => {
    req.reply({
      data: authMocks.getCurrentUser()
    });
  });
};
