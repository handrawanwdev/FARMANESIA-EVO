/**
 * Xendit Subscriptions API Endpoint
 * Handles subscription-related operations with Xendit
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/next';
import { logger } from '@/server/monitoring';
import crypto from 'crypto';

// Mock data (would be replaced with actual Xendit API calls)
import {
  mockSubscriptionPlans,
  mockSubscriptions,
  mockInvoices,
  XenditSubscriptionPlan,
  XenditSubscription,
  XenditInvoice,
  XenditCustomer,
  PaymentLink
} from '@/services/xendit-subscription-service';

// Response structure
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Constants
const XENDIT_API_KEY = process.env.XENDIT_API_KEY || 'xnd_development_your_key_here';
const XENDIT_WEBHOOK_TOKEN = process.env.XENDIT_WEBHOOK_TOKEN || 'your_webhook_token_here';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSession({ req });
  
  // Check authentication
  if (!session) {
    logger.warn('Unauthorized access attempt to Xendit subscriptions API');
    return res.status(401).json({ 
      success: false, 
      error: 'Unauthorized' 
    });
  }
  
  // Only admin users can access this endpoint
  if (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN') {
    logger.warn(`User ${session.user.id} attempted to access Xendit subscriptions API without sufficient permissions`);
    return res.status(403).json({ 
      success: false, 
      error: 'Insufficient permissions' 
    });
  }
  
  try {
    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        await handleGetRequest(req, res);
        break;
      case 'POST':
        await handlePostRequest(req, res);
        break;
      case 'DELETE':
        await handleDeleteRequest(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
        res.status(405).json({ 
          success: false, 
          error: `Method ${req.method} Not Allowed` 
        });
    }
  } catch (error) {
    logger.error('Error in Xendit subscriptions API:', error);
    
    // If this is a known error with a message
    if (error instanceof Error) {
      return res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
    
    // Generic error
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
}

/**
 * Handle GET requests for subscription data
 */
async function handleGetRequest(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<any>>
) {
  const { type, id, subscription_id, partner_id } = req.query;
  
  // Get all subscription plans
  if (type === 'plans') {
    // In production, this would call the Xendit API
    // const plans = await xenditClient.subscriptionPlans.list();
    const plans = mockSubscriptionPlans;
    
    return res.status(200).json({
      success: true,
      data: plans
    });
  }
  
  // Get a specific subscription plan
  if (type === 'plan' && id) {
    // In production, this would call the Xendit API
    // const plan = await xenditClient.subscriptionPlans.get(id);
    const plan = mockSubscriptionPlans.find(p => p.id === id);
    
    if (!plan) {
      return res.status(404).json({
        success: false,
        error: 'Subscription plan not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: plan
    });
  }
  
  // Get invoices for a subscription
  if (type === 'invoices' && subscription_id) {
    // In production, this would call the Xendit API
    // const invoices = await xenditClient.invoices.list({ subscription_id });
    const invoices = mockInvoices.filter(inv => inv.subscription_id === subscription_id);
    
    return res.status(200).json({
      success: true,
      data: invoices
    });
  }
  
  // Get subscriptions for a partner
  if (type === 'partner' && partner_id) {
    // In production, this would call the Xendit API to fetch subscriptions by metadata.partner_id
    // const subscriptions = await xenditClient.subscriptions.list({ metadata: { partner_id } });
    
    // For now, just return mock data
    return res.status(200).json({
      success: true,
      data: mockSubscriptions
    });
  }
  
  // Invalid request
  return res.status(400).json({
    success: false,
    error: 'Invalid request parameters'
  });
}

/**
 * Handle POST requests to create subscriptions or related resources
 */
async function handlePostRequest(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<any>>
) {
  const { path } = req.query;
  
  // Handle subscription pause/resume
  if (typeof path === 'string' && path.includes('subscriptions/')) {
    const parts = path.split('/');
    const subscriptionId = parts[1];
    const action = parts[2];
    
    if (action === 'pause') {
      // In production, call Xendit API to pause
      // await xenditClient.subscriptions.pause(subscriptionId);
      
      return res.status(200).json({
        success: true,
        data: { success: true },
        message: 'Subscription paused successfully'
      });
    }
    
    if (action === 'resume') {
      // In production, call Xendit API to resume
      // await xenditClient.subscriptions.resume(subscriptionId);
      
      return res.status(200).json({
        success: true,
        data: { success: true },
        message: 'Subscription resumed successfully'
      });
    }
  }
  
  // Create new subscription
  const { plan_id, partner_id, partner_name, email, payment_method } = req.body;
  
  if (!plan_id || !partner_id || !partner_name || !email) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields'
    });
  }
  
  try {
    // In production, these would be real API calls
    
    // 1. First, create or get customer
    // const customer = await xenditClient.customers.create({
    //   reference_id: partner_id,
    //   email,
    //   given_names: partner_name
    // });
    
    // Mock customer creation
    const customer: XenditCustomer = {
      id: `cust_${crypto.randomBytes(4).toString('hex')}`,
      reference_id: partner_id,
      email,
      given_names: partner_name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    // 2. Create subscription
    // const subscription = await xenditClient.subscriptions.create({
    //   plan_id,
    //   customer_id: customer.id,
    //   metadata: {
    //     partner_id,
    //     partner_name
    //   }
    // });
    
    // Mock subscription creation
    const subscription: XenditSubscription = {
      id: `sub_${crypto.randomBytes(4).toString('hex')}`,
      plan_id,
      customer_id: customer.id,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    // 3. Create first invoice
    const plan = mockSubscriptionPlans.find(p => p.id === plan_id);
    
    if (!plan) {
      return res.status(404).json({
        success: false,
        error: 'Subscription plan not found'
      });
    }
    
    // Create invoice with payment method preference
    // const invoice = await xenditClient.invoices.create({
    //   external_id: `FARM-${subscription.id}-${Date.now()}`,
    //   amount: plan.amount,
    //   customer_id: customer.id,
    //   subscription_id: subscription.id,
    //   description: `${plan.name} Subscription`,
    //   payment_methods: [payment_method || 'VIRTUAL_ACCOUNT', 'QRIS'],
    //   success_redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/partner-admin/billing/success?invoice_id={id}`,
    //   failure_redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/partner-admin/billing/failure?invoice_id={id}`,
    //   metadata: {
    //     partner_id,
    //     partner_name
    //   }
    // });
    
    // Mock invoice creation
    const invoice: XenditInvoice = {
      id: `inv_${crypto.randomBytes(4).toString('hex')}`,
      external_id: `FARM-${subscription.id}-${Date.now()}`,
      subscription_id: subscription.id,
      customer_id: customer.id,
      status: 'pending',
      amount: plan.amount,
      currency: 'IDR',
      payment_method: payment_method || 'VIRTUAL_ACCOUNT',
      payment_url: `https://checkout-staging.xendit.co/web/${crypto.randomBytes(8).toString('hex')}`,
      expiry_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      description: `${plan.name} Subscription`,
      partner_id,
      partner_name
    };
    
    // Return the subscription and invoice info
    return res.status(201).json({
      success: true,
      data: {
        subscription,
        invoice,
        payment_url: invoice.payment_url
      },
      message: 'Subscription created successfully'
    });
  } catch (error) {
    logger.error('Error creating subscription:', error);
    
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Error creating subscription'
    });
  }
}

/**
 * Handle DELETE requests to cancel subscriptions
 */
async function handleDeleteRequest(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<any>>
) {
  const { path } = req.query;
  
  if (typeof path === 'string' && path.includes('subscriptions/')) {
    const parts = path.split('/');
    const subscriptionId = parts[1];
    
    if (!subscriptionId) {
      return res.status(400).json({
        success: false,
        error: 'Subscription ID is required'
      });
    }
    
    try {
      // In production, call Xendit API to cancel
      // await xenditClient.subscriptions.cancel(subscriptionId);
      
      return res.status(200).json({
        success: true,
        data: { success: true },
        message: 'Subscription cancelled successfully'
      });
    } catch (error) {
      logger.error(`Error cancelling subscription ${subscriptionId}:`, error);
      
      return res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Error cancelling subscription'
      });
    }
  }
  
  return res.status(400).json({
    success: false,
    error: 'Invalid request'
  });
}
