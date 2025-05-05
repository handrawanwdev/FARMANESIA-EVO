/**
 * Xendit Payment Gateway Service
 * Provides methods to interact with the Xendit API through our backend endpoints
 */

// Types for Xendit entities
export interface XenditAccount {
  id: string;
  business_name: string;
  business_type: string;
  status: string;
  created_at: string;
  updated_at: string;
  country: string;
  email: string;
}

export interface XenditTransaction {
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

export interface PaymentMethodStats {
  [key: string]: number;
}

// Error handling and response types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  fallback?: T;
}

// Mock data for when API calls fail or authentication is not available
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

const mockPaymentMethodStats: PaymentMethodStats = {
  "VIRTUAL_ACCOUNT": 45,
  "CREDIT_CARD": 25,
  "EWALLET": 20,
  "RETAIL_OUTLET": 10
};

/**
 * Fetch Xendit accounts
 */
export async function getXenditAccounts(): Promise<XenditAccount[]> {
  try {
    const response = await fetch('/api/payment-gateway/xendit?type=accounts');
    
    // Check if unauthorized
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      return mockXenditAccounts;
    }
    
    const result: ApiResponse<XenditAccount[]> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    // Return fallback data if available
    if (result.fallback) {
      console.warn('Using fallback data for Xendit accounts');
      return result.fallback;
    }
    
    // If no fallback in response, use local mock data
    console.warn('No fallback data in response, using local mock data');
    return mockXenditAccounts;
  } catch (error) {
    console.error('Error fetching Xendit accounts:', error);
    // Return mock data in case of failure
    return mockXenditAccounts;
  }
}

/**
 * Fetch a specific Xendit account
 */
export async function getXenditAccount(id: string): Promise<XenditAccount | null> {
  try {
    const response = await fetch(`/api/payment-gateway/xendit?type=account&id=${id}`);
    
    // Check if unauthorized
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      const account = mockXenditAccounts.find(acc => acc.id === id);
      return account || null;
    }
    
    const result: ApiResponse<XenditAccount> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    // If no account found, try to find in mock data
    const account = mockXenditAccounts.find(acc => acc.id === id);
    return account || null;
  } catch (error) {
    console.error(`Error fetching Xendit account ${id}:`, error);
    // Try to find account in mock data
    const account = mockXenditAccounts.find(acc => acc.id === id);
    return account || null;
  }
}

/**
 * Fetch Xendit transactions
 */
export async function getXenditTransactions(): Promise<XenditTransaction[]> {
  try {
    const response = await fetch('/api/payment-gateway/xendit?type=transactions');
    
    // Check if unauthorized
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      return mockXenditTransactions;
    }
    
    const result: ApiResponse<XenditTransaction[]> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    // Return fallback data if available
    if (result.fallback) {
      console.warn('Using fallback data for Xendit transactions');
      return result.fallback;
    }
    
    // If no fallback in response, use local mock data
    console.warn('No fallback data in response, using local mock data');
    return mockXenditTransactions;
  } catch (error) {
    console.error('Error fetching Xendit transactions:', error);
    // Return mock data in case of failure
    return mockXenditTransactions;
  }
}

/**
 * Fetch payment method statistics
 */
export async function getPaymentMethodStats(): Promise<PaymentMethodStats> {
  try {
    const response = await fetch('/api/payment-gateway/xendit?type=payment-methods');
    
    // Check if unauthorized
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      return mockPaymentMethodStats;
    }
    
    const result: ApiResponse<PaymentMethodStats> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    // Return fallback data if available
    if (result.fallback) {
      console.warn('Using fallback data for payment method stats');
      return result.fallback;
    }
    
    // If no fallback in response, use local mock data
    console.warn('No fallback data in response, using local mock data');
    return mockPaymentMethodStats;
  } catch (error) {
    console.error('Error fetching payment method stats:', error);
    // Return mock data in case of failure
    return mockPaymentMethodStats;
  }
}

/**
 * Create a new Xendit account
 */
export async function createXenditAccount(accountData: {
  business_name: string;
  business_type: string;
  email: string;
  country: string;
}): Promise<XenditAccount | null> {
  try {
    const response = await fetch('/api/payment-gateway/xendit?operation=create-account', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(accountData),
    });
    
    // Check if unauthorized
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, operation failed');
      return null;
    }
    
    const result: ApiResponse<XenditAccount> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    throw new Error(result.message || 'Failed to create Xendit account');
  } catch (error) {
    console.error('Error creating Xendit account:', error);
    return null;
  }
}

/**
 * Update an existing Xendit account
 */
export async function updateXenditAccount(
  id: string,
  updates: Partial<XenditAccount>
): Promise<XenditAccount | null> {
  try {
    const response = await fetch(`/api/payment-gateway/xendit?operation=update-account&id=${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    
    // Check if unauthorized
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, operation failed');
      return null;
    }
    
    const result: ApiResponse<XenditAccount> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    throw new Error(result.message || 'Failed to update Xendit account');
  } catch (error) {
    console.error(`Error updating Xendit account ${id}:`, error);
    return null;
  }
}

/**
 * Create a new Xendit transaction
 */
export async function createXenditTransaction(transactionData: {
  external_id: string;
  amount: number;
  payment_method: string;
  payment_channel?: string;
  partner_id: string;
  partner_name: string;
}): Promise<XenditTransaction | null> {
  try {
    const response = await fetch('/api/payment-gateway/xendit?operation=create-transaction', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transactionData),
    });
    
    // Check if unauthorized
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, operation failed');
      return null;
    }
    
    const result: ApiResponse<XenditTransaction> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    throw new Error(result.message || 'Failed to create Xendit transaction');
  } catch (error) {
    console.error('Error creating Xendit transaction:', error);
    return null;
  }
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
}

/**
 * Get human-readable payment method name
 */
export function getPaymentMethodLabel(method: string): string {
  const methodLabels: { [key: string]: string } = {
    'VIRTUAL_ACCOUNT': 'Virtual Account',
    'CREDIT_CARD': 'Kartu Kredit',
    'EWALLET': 'E-Wallet',
    'RETAIL_OUTLET': 'Outlet Retail',
    'QR_CODE': 'QR Payment'
  };
  
  return methodLabels[method] || method;
}

/**
 * Get human-readable transaction status label
 */
export function getTransactionStatusLabel(status: string): string {
  const statusLabels: { [key: string]: string } = {
    'PAID': 'Berhasil',
    'PENDING': 'Menunggu',
    'EXPIRED': 'Kadaluarsa',
    'FAILED': 'Gagal',
    'REFUNDED': 'Dikembalikan'
  };
  
  return statusLabels[status] || status;
}

/**
 * Get status badge color class based on transaction status
 */
export function getStatusBadgeColor(status: string): string {
  const statusColors: { [key: string]: string } = {
    'PAID': 'bg-green-100 text-green-800',
    'PENDING': 'bg-yellow-100 text-yellow-800',
    'EXPIRED': 'bg-gray-100 text-gray-800',
    'FAILED': 'bg-red-100 text-red-800',
    'REFUNDED': 'bg-blue-100 text-blue-800'
  };
  
  return statusColors[status] || 'bg-gray-100 text-gray-800';
}

/**
 * Format date for display
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: 'long',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}
