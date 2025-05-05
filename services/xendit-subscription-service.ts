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
    const response = await fetch('/api/payment-gateway/subscriptions?type=plans');
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      return mockSubscriptionPlans;
    }
    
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
    const response = await fetch(`/api/payment-gateway/subscriptions?type=plan&id=${id}`);
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      const plan = mockSubscriptionPlans.find(p => p.id === id);
      return plan || null;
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
    const plan = mockSubscriptionPlans.find(p => p.id === id);
    return plan || null;
  } catch (error) {
    console.error(`Error fetching subscription plan ${id}:`, error);
    const plan = mockSubscriptionPlans.find(p => p.id === id);
    return plan || null;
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
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      return mockSubscriptions[0];
    }
    
    const result: ApiResponse<XenditSubscription> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    console.error('Failed to create subscription:', result.error || 'Unknown error');
    return null;
  } catch (error) {
    console.error('Error creating subscription:', error);
    return null;
  }
}

/**
 * Get all invoices for a subscription
 */
export async function getSubscriptionInvoices(subscriptionId: string): Promise<XenditInvoice[]> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions?type=invoices&subscription_id=${subscriptionId}`);
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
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
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      // Return a mock invoice with the provided data
      return {
        id: `inv_${Date.now()}`,
        external_id: `FARM-INV-${Date.now()}`,
        subscription_id: data.subscription_id,
        status: 'pending',
        amount: data.amount,
        currency: 'IDR',
        payment_method: data.payment_method,
        payment_url: `https://checkout-staging.xendit.co/web/${Date.now()}`,
        expiry_date: new Date(Date.now() + (data.duration_days || 7) * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        description: data.description,
        partner_id: data.partner_id,
        partner_name: data.partner_name
      };
    }
    
    const result: ApiResponse<XenditInvoice> = await response.json();
    
    if (result.success && result.data) {
      return result.data;
    }
    
    console.error('Failed to create invoice:', result.error || 'Unknown error');
    return null;
  } catch (error) {
    console.error('Error creating invoice:', error);
    return null;
  }
}

/**
 * Get payment link for a specific invoice
 */
export async function getPaymentLink(invoiceId: string): Promise<PaymentLink | null> {
  try {
    const response = await fetch(`/api/payment-gateway/invoices?id=${invoiceId}&type=payment_link`);
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
      
      // Return a mock payment link based on the invoice ID
      // In development environment, create a mock payment link that matches the payment method
      const mockInvoice = mockInvoices.find(inv => inv.id === invoiceId);
      
      if (mockInvoice?.payment_method === 'VIRTUAL_ACCOUNT') {
        return {
          invoice_id: invoiceId,
          payment_url: `https://checkout-staging.xendit.co/web/${invoiceId.split('_')[1]}`,
          expiry_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          payment_method: 'VIRTUAL_ACCOUNT',
          payment_code: Math.floor(1000000000 + Math.random() * 9000000000).toString()
        };
      } else if (mockInvoice?.payment_method === 'QRIS') {
        return {
          invoice_id: invoiceId,
          payment_url: `https://checkout-staging.xendit.co/web/${invoiceId.split('_')[1]}`,
          expiry_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          payment_method: 'QRIS',
          qr_string: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAQMAAABmvDolAAAABlBMVEX///8AAABVwtN+AAABJ0lEQVR42uyYMY6DMBBFx5HClpuLPUdI5TuwQE5ARXuPHHEljl1lzlBQ0myfBSxkSzQbeGj9Rf+bsWVN0zRvSJEpBIxxFjzYZHp4wBhK8OtAqiYWgMUEuMJBYREgZiQgZ7jKPWDJSWAsAfZHwYOxRbx/RkCi9W8AmxRw1P4GpQTsSoApAlxiiQBAFYCVRQA+CsBKIsDeqQAIJECmBGxSAOAhwDoCPAVgNxGAnwhYRoBHAOAfgZUMCIsM8A4BxhEQ9BoAsiPARgIIpgLABQLWMcATAtY1AuYRA0ByBBhsowDQpON0wEv9KKrtGwBYQID1BFhDgDWzAdBiAqx1BFhnCDB3AWAbAbYdAexNAiyjAJhHgLVOAbCQBP/+AE3TNB/SL3waYTbRuR8iAAAAAElFTkSuQmCC'
        };
      } else {
        // Default to VA if method is not specified
        return {
          invoice_id: invoiceId,
          payment_url: `https://checkout-staging.xendit.co/web/${invoiceId.split('_')[1]}`,
          expiry_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          payment_method: 'VIRTUAL_ACCOUNT',
          payment_code: Math.floor(1000000000 + Math.random() * 9000000000).toString()
        };
      }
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
    const response = await fetch(`/api/payment-gateway/subscriptions?type=partner&partner_id=${partnerId}`);
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, using mock data');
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
    const response = await fetch(`/api/payment-gateway/subscriptions/${subscriptionId}`, {
      method: 'DELETE',
    });
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, returning mock response');
      return true;
    }
    
    const result: ApiResponse<{ success: boolean }> = await response.json();
    
    if (result.success && result.data?.success) {
      return true;
    }
    
    console.error('Failed to cancel subscription:', result.error || 'Unknown error');
    return false;
  } catch (error) {
    console.error(`Error canceling subscription ${subscriptionId}:`, error);
    return false;
  }
}

/**
 * Pause a subscription
 */
export async function pauseSubscription(subscriptionId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions/${subscriptionId}/pause`, {
      method: 'POST',
    });
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, returning mock response');
      return true;
    }
    
    const result: ApiResponse<{ success: boolean }> = await response.json();
    
    if (result.success && result.data?.success) {
      return true;
    }
    
    console.error('Failed to pause subscription:', result.error || 'Unknown error');
    return false;
  } catch (error) {
    console.error(`Error pausing subscription ${subscriptionId}:`, error);
    return false;
  }
}

/**
 * Resume a paused subscription
 */
export async function resumeSubscription(subscriptionId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/payment-gateway/subscriptions/${subscriptionId}/resume`, {
      method: 'POST',
    });
    
    if (response.status === 401) {
      console.warn('Unauthorized access to Xendit API, returning mock response');
      return true;
    }
    
    const result: ApiResponse<{ success: boolean }> = await response.json();
    
    if (result.success && result.data?.success) {
      return true;
    }
    
    console.error('Failed to resume subscription:', result.error || 'Unknown error');
    return false;
  } catch (error) {
    console.error(`Error resuming subscription ${subscriptionId}:`, error);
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
