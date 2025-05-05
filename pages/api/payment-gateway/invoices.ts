/**
 * Xendit Invoices API Endpoint
 * Handles invoice-related operations with Xendit
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { unstable_getServerSession } from 'next-auth';
import { logger } from '@/server/monitoring';
import crypto from 'crypto';

// Mock data (would be replaced with actual Xendit API calls)
import {
  mockInvoices,
  mockPaymentLinks,
  XenditInvoice,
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
  const session = await unstable_getServerSession({ req });
  
  // Special case for webhook callbacks from Xendit (no auth needed)
  if (req.method === 'POST' && req.headers['x-callback-token'] === XENDIT_WEBHOOK_TOKEN) {
    return await handleWebhook(req, res);
  }
  
  // Check authentication for all other requests
  if (!session) {
    logger.warn('Unauthorized access attempt to Xendit invoices API');
    return res.status(401).json({ 
      success: false, 
      error: 'Unauthorized' 
    });
  }
  
  // Only admin users can access this endpoint
  if (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN') {
    logger.warn(`User ${session.user.id} attempted to access Xendit invoices API without sufficient permissions`);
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
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).json({ 
          success: false, 
          error: `Method ${req.method} Not Allowed` 
        });
    }
  } catch (error) {
    logger.error('Error in Xendit invoices API:', error);
    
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
 * Handle GET requests for invoice data
 */
async function handleGetRequest(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<any>>
) {
  const { id, type, subscription_id, partner_id } = req.query;
  
  // Get a specific invoice
  if (id && !type) {
    // In production, this would call the Xendit API
    // const invoice = await xenditClient.invoices.get(id);
    const invoice = mockInvoices.find(inv => inv.id === id);
    
    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: invoice
    });
  }
  
  // Get payment link for an invoice
  if (id && type === 'payment_link') {
    // In production, this would call the Xendit API
    // const paymentLink = await xenditClient.invoices.getPaymentLink(id);
    const paymentLink = mockPaymentLinks[id as string];
    
    if (!paymentLink) {
      return res.status(404).json({
        success: false,
        error: 'Payment link not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: paymentLink
    });
  }
  
  // Get invoices for a subscription
  if (subscription_id) {
    // In production, this would call the Xendit API
    // const invoices = await xenditClient.invoices.list({ subscription_id });
    const invoices = mockInvoices.filter(inv => inv.subscription_id === subscription_id);
    
    return res.status(200).json({
      success: true,
      data: invoices
    });
  }
  
  // Get invoices for a partner
  if (partner_id) {
    // In production, this would filter by metadata.partner_id
    // const invoices = await xenditClient.invoices.list({ metadata: { partner_id } });
    const invoices = mockInvoices.filter(inv => inv.partner_id === partner_id);
    
    return res.status(200).json({
      success: true,
      data: invoices
    });
  }
  
  // Invalid request
  return res.status(400).json({
    success: false,
    error: 'Invalid request parameters'
  });
}

/**
 * Handle POST requests to create invoices
 */
async function handlePostRequest(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<any>>
) {
  const { 
    partner_id, 
    partner_name, 
    subscription_id, 
    amount, 
    description, 
    payment_method, 
    duration_days = 7 
  } = req.body;
  
  if (!partner_id || !partner_name || !amount || !description || !payment_method) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields'
    });
  }
  
  try {
    // Generate expiry date (default: 7 days from now)
    const expiryDate = new Date(Date.now() + duration_days * 24 * 60 * 60 * 1000).toISOString();
    
    // In production, this would create a real invoice through Xendit API
    // const invoice = await xenditClient.invoices.create({
    //   external_id: `FARM-INV-${Date.now()}`,
    //   amount,
    //   description,
    //   payment_methods: [payment_method],
    //   success_redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/partner-admin/billing/success?invoice_id={id}`,
    //   failure_redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/partner-admin/billing/failure?invoice_id={id}`,
    //   metadata: {
    //     partner_id,
    //     partner_name,
    //     subscription_id
    //   }
    // });
    
    // Mock invoice creation
    const invoice: XenditInvoice = {
      id: `inv_${crypto.randomBytes(4).toString('hex')}`,
      external_id: `FARM-INV-${Date.now()}`,
      subscription_id: subscription_id,
      status: 'pending',
      amount,
      currency: 'IDR',
      payment_method,
      payment_url: `https://checkout-staging.xendit.co/web/${crypto.randomBytes(8).toString('hex')}`,
      expiry_date: expiryDate,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      description,
      partner_id,
      partner_name
    };
    
    // Mock payment link based on payment method
    let paymentLink: PaymentLink;
    
    if (payment_method === 'VIRTUAL_ACCOUNT') {
      paymentLink = {
        invoice_id: invoice.id,
        payment_url: invoice.payment_url,
        expiry_date: invoice.expiry_date,
        payment_method: 'VIRTUAL_ACCOUNT',
        payment_code: Math.floor(1000000000 + Math.random() * 9000000000).toString()
      };
    } else if (payment_method === 'QRIS') {
      // A simple mock QR code string (in a real implementation, this would be a proper QR code)
      const qrString = `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAQMAAABmvDolAAAABlBMVEX///8AAABVwtN+AAABJ0lEQVR42uyYMY6DMBBFx5HClpuLPUdI5TuwQE5ARXuPHHEljl1lzlBQ0myfBSxkSzQbeGj9Rf+bsWVN0zRvSJEpBIxxFjzYZHp4wBhK8OtAqiYWgMUEuMJBYREgZiQgZ7jKPWDJSWAsAfZHwYOxRbx/RkCi9W8AmxRw1P4GpQTsSoApAlxiiQBAFYCVRQA+CsBKIsDeqQAIJECmBGxSAOAhwDoCPAVgNxGAnwhYRoBHAOAfgZUMCIsM8A4BxhEQ9BoAsiPARgIIpgLABQLWMcATAtY1AuYRA0ByBBhsowDQpON0wEv9KKrtGwBYQID1BFhDgDWzAdBiAqx1BFhnCDB3AWAbAbYdAexNAiyjAJhHgLVOAbCQBP/+AE3TNB/SL3waYTbRuR8iAAAAAElFTkSuQmCC`;
      
      paymentLink = {
        invoice_id: invoice.id,
        payment_url: invoice.payment_url,
        expiry_date: invoice.expiry_date,
        payment_method: 'QRIS',
        qr_string: qrString
      };
    } else {
      paymentLink = {
        invoice_id: invoice.id,
        payment_url: invoice.payment_url,
        expiry_date: invoice.expiry_date,
        payment_method: payment_method
      };
    }
    
    // Return the invoice and payment link
    return res.status(201).json({
      success: true,
      data: {
        invoice,
        payment_link: paymentLink
      },
      message: 'Invoice created successfully'
    });
  } catch (error) {
    logger.error('Error creating invoice:', error);
    
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Error creating invoice'
    });
  }
}

/**
 * Handle webhook callbacks from Xendit
 */
async function handleWebhook(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const { type, data } = req.body;
    
    logger.info(`Received Xendit webhook: ${type}`);
    
    // Handle different webhook event types
    switch (type) {
      case 'invoice.paid':
        // Update subscription status if this is a subscription payment
        if (data.metadata && data.metadata.subscription_id) {
          // In production, this would update the subscription status in the database
          // await prisma.subscription.update({
          //   where: { id: data.metadata.subscription_id },
          //   data: { status: 'active', lastPaymentDate: new Date() }
          // });
          
          logger.info(`Subscription ${data.metadata.subscription_id} payment confirmed`);
        }
        
        // Record the payment in our database
        // await prisma.payment.create({
        //   data: {
        //     externalId: data.id,
        //     partnerId: data.metadata.partner_id,
        //     amount: data.amount,
        //     status: 'paid',
        //     paymentMethod: data.payment_method,
        //     paidAt: new Date()
        //   }
        // });
        
        break;
        
      case 'invoice.expired':
        // Handle expired invoice
        // In production, this would update the invoice status in the database
        // await prisma.payment.update({
        //   where: { externalId: data.id },
        //   data: { status: 'expired' }
        // });
        
        logger.info(`Invoice ${data.id} has expired`);
        break;
        
      case 'subscription.created':
        // Handle new subscription
        // In production, this would create a subscription record in the database
        // await prisma.subscription.create({
        //   data: {
        //     externalId: data.id,
        //     partnerId: data.metadata.partner_id,
        //     planId: data.plan_id,
        //     status: data.status,
        //     startDate: new Date(data.created_at)
        //   }
        // });
        
        logger.info(`New subscription created: ${data.id}`);
        break;
        
      default:
        logger.info(`Unhandled webhook type: ${type}`);
    }
    
    // Always return 200 for webhooks to acknowledge receipt
    return res.status(200).json({ success: true });
  } catch (error) {
    logger.error('Error processing Xendit webhook:', error);
    
    // Still return 200 to prevent Xendit from retrying
    return res.status(200).json({ success: true });
  }
}
