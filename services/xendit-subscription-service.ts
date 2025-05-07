/**
 * Xendit Subscription Service
 * Provides methods to interact with the Xendit Subscription API
 * Docs: https://developers.xendit.co/api-reference/#subscriptions-formerly-called-recurring-
 */

import { XenditTransaction } from './xendit-service';

// Types for Xendit Subscription
export interface XenditSubscriptionPlan {
  id: string;
  name: string;
  amount: number;
  interval: 'day' | 'week' | 'month' | 'year';
  interval_count: number;
  currency: string;
  created_at: string;
  updated_at: string;
  description?: string;
}

export interface XenditCustomer {
  id: string;
  reference_id: string;
  email: string;
  given_names: string;
  mobile_number?: string;
  created_at: string;
  updated_at: string;
}

export interface XenditSubscription {
  id: string;
  plan_id: string;
  customer_id: string;
  status: 'active' | 'pending' | 'paused' | 'canceled' | 'expired';
  created_at: string;
  updated_at: string;
  next_payment_date?: string;
  last_payment_date?: string;
  last_payment_status?: string;
  last_payment_amount?: number;
  last_payment_id?: string;
  failure_count?: number;
}

export interface XenditInvoice {
  id: string;
  external_id: string;
  subscription_id?: string;
  customer_id?: string;
  status: 'pending' | 'paid' | 'expired' | 'failed';
  amount: number;
  currency: string;
  payment_method: string;
  payment_channel?: string;
  payment_id?: string;
  paid_amount?: number;
  paid_at?: string;
  payment_url: string;
  expiry_date: string;
  created_at: string;
  updated_at: string;
  description?: string;
  partner_id: string;
  partner_name: string;
}

export interface PaymentLink {
  invoice_id: string;
  payment_url: string;
  expiry_date: string;
  payment_method: string;
  payment_code?: string;
  qr_string?: string;
}

// Error handling and response types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  fallback?: T;
}

// Mock data for when API calls fail
export const mockSubscriptionPlans: XenditSubscriptionPlan[] = [
  {
    id: 'plan_basic_monthly',
    name: 'Basic Monthly',
    amount: 750000,
    interval: 'month',
    interval_count: 1,
    currency: 'IDR',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    description: 'Basic plan for pharmacies with essential features'
  },
  {
    id: 'plan_pro_monthly',
    name: 'Pro Monthly',
    amount: 1250000,
    interval: 'month',
    interval_count: 1,
    currency: 'IDR',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    description: 'Professional plan with advanced features'
  },
  {
    id: 'plan_premium_monthly',
    name: 'Premium Monthly',
    amount: 1500000,
    interval: 'month',
    interval_count: 1,
    currency: 'IDR',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    description: 'Premium plan with all features included'
  },
  {
    id: 'plan_enterprise_monthly',
    name: 'Enterprise Monthly',
    amount: 2250000,
    interval: 'month',
    interval_count: 1,
    currency: 'IDR',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    description: 'Enterprise plan for large pharmacy networks'
  }
];

export const mockSubscriptions: XenditSubscription[] = [
  {
    id: 'sub_123456',
    plan_id: 'plan_premium_monthly',
    customer_id: 'cust_12345',
    status: 'active',
    created_at: '2025-04-01T00:00:00Z',
    updated_at: '2025-04-01T00:00:00Z',
    next_payment_date: '2025-05-01T00:00:00Z',
    last_payment_date: '2025-04-01T00:00:00Z',
    last_payment_status: 'paid',
    last_payment_amount: 1500000,
    last_payment_id: 'inv_12345'
  },
  {
    id: 'sub_234567',
    plan_id: 'plan_basic_monthly',
    customer_id: 'cust_23456',
    status: 'pending',
    created_at: '2025-04-15T00:00:00Z',
    updated_at: '2025-04-15T00:00:00Z'
  }
];

export const mockInvoices: XenditInvoice[] = [
  {
    id: 'inv_12345',
    external_id: 'FARM-INV-12345',
    subscription_id: 'sub_123456',
    customer_id: 'cust_12345',
    status: 'paid',
    amount: 1500000,
    currency: 'IDR',
    payment_method: 'VIRTUAL_ACCOUNT',
    payment_channel: 'BCA',
    payment_id: 'pay_12345',
    paid_amount: 1500000,
    paid_at: '2025-04-01T12:34:56Z',
    payment_url: 'https://checkout-staging.xendit.co/web/12345',
    expiry_date: '2025-04-08T12:34:56Z',
    created_at: '2025-04-01T00:00:00Z',
    updated_at: '2025-04-01T12:34:56Z',
    description: 'Premium Monthly Subscription - April 2025',
    partner_id: 'partner-123',
    partner_name: 'Apotek Sehat Sejahtera'
  },
  {
    id: 'inv_23456',
    external_id: 'FARM-INV-23456',
    subscription_id: 'sub_234567',
    customer_id: 'cust_23456',
    status: 'pending',
    amount: 750000,
    currency: 'IDR',
    payment_method: 'QRIS',
    payment_url: 'https://checkout-staging.xendit.co/web/23456',
    expiry_date: '2025-04-22T00:00:00Z',
    created_at: '2025-04-15T00:00:00Z',
    updated_at: '2025-04-15T00:00:00Z',
    description: 'Basic Monthly Subscription - April 2025',
    partner_id: 'partner-456',
    partner_name: 'Apotek Keluarga Utama'
  }
];

export const mockPaymentLinks: Record<string, PaymentLink> = {
  'inv_12345': {
    invoice_id: 'inv_12345',
    payment_url: 'https://checkout-staging.xendit.co/web/12345',
    expiry_date: '2025-04-08T12:34:56Z',
    payment_method: 'VIRTUAL_ACCOUNT',
    payment_code: '1234567890'
  },
  'inv_23456': {
    invoice_id: 'inv_23456',
    payment_url: 'https://checkout-staging.xendit.co/web/23456',
    expiry_date: '2025-04-22T00:00:00Z',
    payment_method: 'QRIS',
    qr_string: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAQMAAABmvDolAAAABlBMVEX///8AAABVwtN+AAABJ0lEQVR42uyYMY6DMBBFx5HClpuLPUdI5TuwQE5ARXuPHHEljl1lzlBQ0myfBSxkSzQbeGj9Rf+bsWVN0zRvSJEpBIxxFjzYZHp4wBhK8OtAqiYWgMUEuMJBYREgZiQgZ7jKPWDJSWAsAfZHwYOxRbx/RkCi9W8AmxRw1P4GpQTsSoApAlxiiQBAFYCVRQA+CsBKIsDeqQAIJECmBGxSAOAhwDoCPAVgNxGAnwhYRoBHAOAfgZUMCIsM8A4BxhEQ9BoAsiPARgIIpgLABQLWMcATAtY1AuYRA0ByBBhsowDQpON0wEv9KKrtGwBYQID1BFhDgDWzAdBiAqx1BFhnCDB3AWAbAbYdAexNAiyjAJhHgLVOAbCQBP/+AE3TNB/SL3waYTbRuR8iAAAAAElFTkSuQmCC'
  }
};

/**
 * Get all subscription plans
 */
export async function getSubscriptionPlans(): Promise<XenditSubscriptionPlan[]> {
  try {
    const response = await fetch('/api/payment-gateway/subscriptions?type=plans', {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      credentials: 'include' // Include cookies for authentication
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return mockSubscriptionPlans;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return mockSubscriptionPlans;
    }
    
    // Parse the response as JSON
    const result: ApiResponse<XenditSubscriptionPlan[]> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    if (result.fallback) {
      console.warn('Using fallback data for subscription plans');
      return result.fallback;
    }
    
    console.warn('No fallback data in response, using local mock data');
    return mockSubscriptionPlans;
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    return mockSubscriptionPlans;
  }
}

/**
 * Get a specific subscription plan
 */
export async function getSubscriptionPlan(id: string): Promise<XenditSubscriptionPlan | null> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions?type=plan&id=${id}`, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      credentials: 'include' // Include cookies for authentication
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return mockSubscriptionPlans.find(p => p.id === id) || null;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return mockSubscriptionPlans.find(p => p.id === id) || null;
    }
    
    const result: ApiResponse<XenditSubscriptionPlan> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    if (result.fallback) {
      console.warn('Using fallback data for subscription plan');
      return result.fallback;
    }
    
    console.warn('No fallback data in response, using local mock data');
    return mockSubscriptionPlans.find(p => p.id === id) || null;
  } catch (error) {
    console.error(`Error fetching subscription plan ${id}:`, error);
    return mockSubscriptionPlans.find(p => p.id === id) || null;
  }
}

/**
 * Create a subscription for a partner
 */
export async function createSubscription(data: {
  plan_id: string;
  partner_id: string;
  partner_name: string;
  email: string;
  payment_method?: 'VIRTUAL_ACCOUNT' | 'QRIS';
}): Promise<XenditSubscription | null> {
  try {
    const response = await fetch('/api/payment-gateway/subscriptions', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies for authentication
      body: JSON.stringify(data),
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return null;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return null;
    }
    
    const result: ApiResponse<XenditSubscription> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    if (result.error) {
      throw new Error(result.error);
    }
    
    return null;
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw error;
  }
}

/**
 * Get all invoices for a subscription
 */
export async function getSubscriptionInvoices(subscriptionId: string): Promise<XenditInvoice[]> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions?type=invoices&subscription_id=${subscriptionId}`, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      credentials: 'include' // Include cookies for authentication
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return mockInvoices.filter(inv => inv.subscription_id === subscriptionId);
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return mockInvoices.filter(inv => inv.subscription_id === subscriptionId);
    }
    
    const result: ApiResponse<XenditInvoice[]> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    if (result.fallback) {
      console.warn('Using fallback data for subscription invoices');
      return result.fallback;
    }
    
    console.warn('No fallback data in response, using local mock data');
    return mockInvoices.filter(inv => inv.subscription_id === subscriptionId);
  } catch (error) {
    console.error(`Error fetching invoices for subscription ${subscriptionId}:`, error);
    return mockInvoices.filter(inv => inv.subscription_id === subscriptionId);
  }
}

/**
 * Create a one-time invoice for a subscription payment
 */
export async function createSubscriptionInvoice(data: {
  partner_id: string;
  partner_name: string;
  subscription_id?: string;
  amount: number;
  description: string;
  payment_method: 'VIRTUAL_ACCOUNT' | 'QRIS';
  duration_days?: number; // Default: 7 days
}): Promise<XenditInvoice | null> {
  try {
    const response = await fetch('/api/payment-gateway/invoices', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies for authentication
      body: JSON.stringify(data),
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return null;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return null;
    }
    
    const result: ApiResponse<XenditInvoice> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    if (result.error) {
      throw new Error(result.error);
    }
    
    return null;
  } catch (error) {
    console.error('Error creating subscription invoice:', error);
    throw error;
  }
}

/**
 * Get payment link for a specific invoice
 */
export async function getPaymentLink(invoiceId: string): Promise<PaymentLink | null> {
  try {
    const response = await fetch(`/api/payment-gateway/invoices?type=payment-link&id=${invoiceId}`, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      credentials: 'include' // Include cookies for authentication
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return mockPaymentLinks[invoiceId] || null;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return mockPaymentLinks[invoiceId] || null;
    }
    
    const result: ApiResponse<PaymentLink> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    if (result.fallback) {
      console.warn('Using fallback data for payment link');
      return result.fallback;
    }
    
    console.warn('No fallback data in response, using local mock data');
    return mockPaymentLinks[invoiceId] || null;
  } catch (error) {
    console.error(`Error fetching payment link for invoice ${invoiceId}:`, error);
    return mockPaymentLinks[invoiceId] || null;
  }
}

/**
 * Get all active subscriptions for a partner
 */
export async function getPartnerSubscriptions(partnerId: string): Promise<XenditSubscription[]> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions?type=partner&partner_id=${partnerId}`, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      credentials: 'include' // Include cookies for authentication
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return mockSubscriptions;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return mockSubscriptions;
    }
    
    const result: ApiResponse<XenditSubscription[]> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    if (result.fallback) {
      console.warn('Using fallback data for partner subscriptions');
      return result.fallback;
    }
    
    console.warn('No fallback data in response, using local mock data');
    return mockSubscriptions;
  } catch (error) {
    console.error(`Error fetching subscriptions for partner ${partnerId}:`, error);
    return mockSubscriptions;
  }
}

/**
 * Cancel a subscription
 */
export async function cancelSubscription(subscriptionId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies for authentication
      body: JSON.stringify({ subscription_id: subscriptionId }),
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return false;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return false;
    }
    
    const result: ApiResponse<{ success: boolean }> = await response.json();
    
    if (result.success && result.data?.success) {
      return true;
    }
    
    console.error('Failed to cancel subscription:', result.error || 'Unknown error');
    return false;
  } catch (error) {
    console.error('Error canceling subscription:', error);
    return false;
  }
}

/**
 * Pause a subscription
 */
export async function pauseSubscription(subscriptionId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions/path=subscriptions/${subscriptionId}/pause`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies for authentication
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return false;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return false;
    }
    
    const result: ApiResponse<{ success: boolean }> = await response.json();
    
    if (result.success && result.data?.success) {
      return true;
    }
    
    console.error('Failed to pause subscription:', result.error || 'Unknown error');
    return false;
  } catch (error) {
    console.error('Error pausing subscription:', error);
    return false;
  }
}

/**
 * Resume a paused subscription
 */
export async function resumeSubscription(subscriptionId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions/path=subscriptions/${subscriptionId}/resume`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies for authentication
    });
    
    // Handle unauthorized or bad responses
    if (!response.ok) {
      console.warn(`Error response from API: ${response.status} ${response.statusText}`);
      return false;
    }
    
    // Check if response is actually JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('API returned non-JSON response');
      return false;
    }
    
    const result: ApiResponse<{ success: boolean }> = await response.json();
    
    if (result.success && result.data?.success) {
      return true;
    }
    
    console.error('Failed to resume subscription:', result.error || 'Unknown error');
    return false;
  } catch (error) {
    console.error('Error resuming subscription:', error);
    return false;
  }
}

/**
 * Format the subscription plan name
 */
export function formatPlanName(plan: XenditSubscriptionPlan): string {
  const formattedAmount = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(plan.amount);
  
  const interval = plan.interval_count > 1 
    ? `${plan.interval_count} ${plan.interval}s` 
    : plan.interval;
  
  return `${plan.name} (${formattedAmount} / ${interval})`;
}

/**
 * Get a label for subscription status
 */
export function getSubscriptionStatusLabel(status: string): string {
  switch (status.toLowerCase()) {
    case 'active':
      return 'Aktif';
    case 'pending':
      return 'Menunggu Pembayaran';
    case 'paused':
      return 'Dijeda';
    case 'canceled':
      return 'Dibatalkan';
    case 'expired':
      return 'Kedaluwarsa';
    default:
      return status;
  }
}

/**
 * Get a color class for subscription status badge
 */
export function getSubscriptionStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'active':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'paused':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'canceled':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'expired':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}
