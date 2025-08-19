import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { getLogger } from '@/lib/logging';

// Configure logger
const logger = getLogger('payment-gateway-service');

// Payment Gateway Configurations
const PAYMENT_GATEWAYS = {
  MIDTRANS: {
    BASE_URL: process.env.MIDTRANS_API_URL || 'https://api.sandbox.midtrans.com/v2',
    CLIENT_KEY: process.env.MIDTRANS_CLIENT_KEY || 'SB-Mid-client-xxxxxxxxxxxxxxxx',
    SERVER_KEY: process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-xxxxxxxxxxxxxxxx',
    MERCHANT_ID: process.env.MIDTRANS_MERCHANT_ID || 'G123456789',
  },
  XENDIT: {
    BASE_URL: process.env.XENDIT_API_URL || 'https://api.xendit.co',
    API_KEY: process.env.XENDIT_API_KEY || 'xnd_development_xxxxxxxxxxxxxxxxxxxxxxxxxx',
  }
};

// Supported payment methods
export type PaymentMethod = 'CASH' | 'CARD' | 'QRIS' | 'EWALLET' | 'BANK_TRANSFER';
export type PaymentGateway = 'MIDTRANS' | 'XENDIT';

// Types for payment requests
export interface PaymentRequest {
  transactionId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  items?: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  callbackUrl?: string;
}

// Types for payment responses
export interface PaymentResponse {
  success: boolean;
  paymentId: string;
  status: 'pending' | 'success' | 'failed' | 'expired';
  message: string;
  redirectUrl?: string;
  qrCodeUrl?: string;
  deepLinkUrl?: string;
  expiryTime?: Date;
  gatewayReference?: string;
}

/**
 * Payment Gateway Service
 * Provides an abstraction layer to interact with different payment gateways
 * Currently supports Midtrans and Xendit
 */
export class PaymentGatewayService {
  private defaultGateway: PaymentGateway;
  private isTestMode: boolean;
  private timeout: number;
  
  constructor(defaultGateway: PaymentGateway = 'MIDTRANS', isTestMode: boolean = true, timeoutMs: number = 10000) {
    this.defaultGateway = defaultGateway;
    this.isTestMode = isTestMode;
    this.timeout = timeoutMs;
    
    logger.info(`Payment Gateway Service initialized with: ${defaultGateway}, Test Mode: ${isTestMode}`);
  }
  
  /**
   * Create a payment request using the configured gateway
   */
  async createPayment(paymentRequest: PaymentRequest, gateway?: PaymentGateway): Promise<PaymentResponse> {
    const selectedGateway = gateway || this.defaultGateway;
    
    try {
      logger.info(`Creating payment with ${selectedGateway}`, { 
        transactionId: paymentRequest.transactionId, 
        amount: paymentRequest.amount,
        method: paymentRequest.paymentMethod
      });
      
      switch (selectedGateway) {
        case 'MIDTRANS':
          return await this.createMidtransPayment(paymentRequest);
        case 'XENDIT':
          return await this.createXenditPayment(paymentRequest);
        default:
          throw new Error(`Unsupported payment gateway: ${selectedGateway}`);
      }
    } catch (error: any) {
      logger.error(`Payment creation failed: ${error.message}`, { error });
      
      // Return a failed payment response
      return {
        success: false,
        paymentId: uuidv4(), // Generate a local reference ID
        status: 'failed',
        message: error.message || 'Payment processing failed'
      };
    }
  }
  
  /**
   * Check the status of a payment
   */
  async checkPaymentStatus(paymentId: string, gateway?: PaymentGateway): Promise<PaymentResponse> {
    const selectedGateway = gateway || this.defaultGateway;
    
    try {
      logger.info(`Checking payment status with ${selectedGateway}`, { paymentId });
      
      switch (selectedGateway) {
        case 'MIDTRANS':
          return await this.checkMidtransPaymentStatus(paymentId);
        case 'XENDIT':
          return await this.checkXenditPaymentStatus(paymentId);
        default:
          throw new Error(`Unsupported payment gateway: ${selectedGateway}`);
      }
    } catch (error: any) {
      logger.error(`Payment status check failed: ${error.message}`, { error, paymentId });
      
      return {
        success: false,
        paymentId,
        status: 'failed',
        message: error.message || 'Payment status check failed'
      };
    }
  }
  
  /**
   * Create a payment with Midtrans
   */
  private async createMidtransPayment(paymentRequest: PaymentRequest): Promise<PaymentResponse> {
    // Get configuration
    const config = PAYMENT_GATEWAYS.MIDTRANS;
    
    // Map payment methods to Midtrans payment types
    const paymentMethodMap: Record<PaymentMethod, string> = {
      'CASH': 'cash', // Not applicable for online payment
      'CARD': 'credit_card',
      'QRIS': 'qris',
      'EWALLET': 'gopay',  // Default to GoPay for e-wallet
      'BANK_TRANSFER': 'bank_transfer'
    };
    
    try {
      // Format items for Midtrans
      const items = paymentRequest.items?.map(item => ({
        id: item.id,
        price: item.price,
        quantity: item.quantity,
        name: item.name
      })) || [{
        id: 'default-item',
        price: paymentRequest.amount,
        quantity: 1,
        name: 'POS Transaction'
      }];
      
      // Create payment request payload
      const payload = {
        transaction_details: {
          order_id: paymentRequest.transactionId,
          gross_amount: paymentRequest.amount
        },
        customer_details: {
          first_name: paymentRequest.customerName || 'Guest',
          email: paymentRequest.customerEmail || '',
          phone: paymentRequest.customerPhone || ''
        },
        item_details: items,
        callbacks: {
          finish: paymentRequest.callbackUrl || `${window.location.origin}/payment/success`,
        }
      };
      
      // Add payment-specific details based on payment method
      const paymentType = paymentMethodMap[paymentRequest.paymentMethod];
      
      // Different endpoints/payload based on payment method
      let endpoint = `${config.BASE_URL}/charge`;
      if (paymentRequest.paymentMethod === 'CARD') {
        endpoint = `${config.BASE_URL}/charge`;
        // Add card payment specific details here if needed
      } else if (paymentRequest.paymentMethod === 'QRIS') {
        // Add QRIS specific settings
        Object.assign(payload, {
          payment_type: 'qris',
          qris: {
            acquirer: 'gopay'
          }
        });
      } else if (paymentRequest.paymentMethod === 'EWALLET') {
        // Add e-wallet specific settings
        Object.assign(payload, {
          payment_type: 'gopay',
          gopay: {
            enable_callback: true,
            callback_url: paymentRequest.callbackUrl || `${window.location.origin}/payment/callback`,
          }
        });
      }
      
      // Make API request
      const response = await axios({
        url: endpoint,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Basic ${Buffer.from(`${config.SERVER_KEY}:`).toString('base64')}`
        },
        data: payload,
        timeout: this.timeout
      });
      
      // Process response
      if (response.data.status_code === '201' || response.data.status_code === '200') {
        return {
          success: true,
          paymentId: response.data.transaction_id || paymentRequest.transactionId,
          status: response.data.transaction_status === 'pending' ? 'pending' : 'success',
          message: 'Payment created successfully',
          redirectUrl: response.data.redirect_url,
          qrCodeUrl: response.data.actions?.find((action: any) => action.name === 'generate-qr-code')?.url,
          deepLinkUrl: response.data.actions?.find((action: any) => action.name === 'deeplink-redirect')?.url,
          expiryTime: response.data.expiry_time ? new Date(response.data.expiry_time) : undefined,
          gatewayReference: response.data.transaction_id
        };
      } else {
        throw new Error(response.data.status_message || 'Payment creation failed');
      }
    } catch (error: any) {
      logger.error('Midtrans payment creation failed', { error });
      
      if (error.response) {
        throw new Error(`Midtrans error: ${error.response.data.status_message || error.message}`);
      }
      throw error;
    }
  }
  
  /**
   * Check status of a Midtrans payment
   */
  private async checkMidtransPaymentStatus(paymentId: string): Promise<PaymentResponse> {
    // Get configuration
    const config = PAYMENT_GATEWAYS.MIDTRANS;
    
    try {
      // Get transaction status
      const response = await axios({
        url: `${config.BASE_URL}/${paymentId}/status`,
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Basic ${Buffer.from(`${config.SERVER_KEY}:`).toString('base64')}`
        },
        timeout: this.timeout
      });
      
      // Map Midtrans status to our status format
      let status: 'pending' | 'success' | 'failed' | 'expired';
      switch (response.data.transaction_status) {
        case 'capture':
        case 'settlement':
          status = 'success';
          break;
        case 'pending':
          status = 'pending';
          break;
        case 'deny':
        case 'cancel':
          status = 'failed';
          break;
        case 'expire':
          status = 'expired';
          break;
        default:
          status = 'pending';
      }
      
      return {
        success: status === 'success',
        paymentId,
        status,
        message: response.data.status_message || 'Payment status retrieved',
        gatewayReference: response.data.transaction_id
      };
    } catch (error: any) {
      logger.error('Midtrans payment status check failed', { error, paymentId });
      
      if (error.response) {
        throw new Error(`Midtrans status check error: ${error.response.data.status_message || error.message}`);
      }
      throw error;
    }
  }
  
  /**
   * Create a payment with Xendit
   */
  private async createXenditPayment(paymentRequest: PaymentRequest): Promise<PaymentResponse> {
    // Get configuration
    const config = PAYMENT_GATEWAYS.XENDIT;
    
    // Map payment methods to Xendit payment types
    const paymentMethodMap: Record<PaymentMethod, string> = {
      'CASH': 'CASH', // Not applicable for online payment
      'CARD': 'CREDIT_CARD',
      'QRIS': 'QR_CODE',
      'EWALLET': 'EWALLET',
      'BANK_TRANSFER': 'VIRTUAL_ACCOUNT'
    };
    
    try {
      const xenditMethod = paymentMethodMap[paymentRequest.paymentMethod];
      
      // Create invoice request payload
      const payload = {
        external_id: paymentRequest.transactionId,
        amount: paymentRequest.amount,
        description: `POS Transaction - ${paymentRequest.transactionId}`,
        invoice_duration: 86400, // 24 hours
        success_redirect_url: paymentRequest.callbackUrl || `${window.location.origin}/payment/success`,
        failure_redirect_url: paymentRequest.callbackUrl || `${window.location.origin}/payment/failed`,
        currency: 'IDR',
        customer: {
          given_names: paymentRequest.customerName || 'Guest',
          email: paymentRequest.customerEmail || 'guest@example.com',
          mobile_number: paymentRequest.customerPhone || '+628123456789'
        },
        items: paymentRequest.items?.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })) || [{
          name: 'POS Transaction',
          quantity: 1,
          price: paymentRequest.amount
        }],
        payment_methods: [xenditMethod]
      };
      
      // Make API request
      const response = await axios({
        url: `${config.BASE_URL}/v2/invoices`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${Buffer.from(`${config.API_KEY}:`).toString('base64')}`
        },
        data: payload,
        timeout: this.timeout
      });
      
      // Process response
      if (response.status === 200) {
        return {
          success: true,
          paymentId: response.data.id,
          status: 'pending',
          message: 'Payment created successfully',
          redirectUrl: response.data.invoice_url,
          expiryTime: response.data.expiry_date ? new Date(response.data.expiry_date) : undefined,
          gatewayReference: response.data.id
        };
      } else {
        throw new Error('Failed to create Xendit payment');
      }
    } catch (error: any) {
      logger.error('Xendit payment creation failed', { error });
      
      if (error.response) {
        throw new Error(`Xendit error: ${error.response.data.message || error.message}`);
      }
      throw error;
    }
  }
  
  /**
   * Check status of a Xendit payment
   */
  private async checkXenditPaymentStatus(paymentId: string): Promise<PaymentResponse> {
    // Get configuration
    const config = PAYMENT_GATEWAYS.XENDIT;
    
    try {
      // Get invoice status
      const response = await axios({
        url: `${config.BASE_URL}/v2/invoices/${paymentId}`,
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Basic ${Buffer.from(`${config.API_KEY}:`).toString('base64')}`
        },
        timeout: this.timeout
      });
      
      // Map Xendit status to our status format
      let status: 'pending' | 'success' | 'failed' | 'expired';
      switch (response.data.status) {
        case 'PAID':
          status = 'success';
          break;
        case 'PENDING':
          status = 'pending';
          break;
        case 'SETTLED':
          status = 'success';
          break;
        case 'EXPIRED':
          status = 'expired';
          break;
        default:
          status = 'pending';
      }
      
      return {
        success: status === 'success',
        paymentId,
        status,
        message: `Payment is ${status}`,
        gatewayReference: response.data.id
      };
    } catch (error: any) {
      logger.error('Xendit payment status check failed', { error, paymentId });
      
      if (error.response) {
        throw new Error(`Xendit status check error: ${error.response.data.message || error.message}`);
      }
      throw error;
    }
  }
  
  /**
   * Handle mock payment for testing and offline mode
   * This simulates payment process without actual gateway calls
   */
  async handleMockPayment(paymentRequest: PaymentRequest): Promise<PaymentResponse> {
    logger.info('Processing mock payment', { request: paymentRequest });
    
    // Generate a unique payment ID
    const paymentId = uuidv4();
    
    // Simulate payment processing
    return new Promise((resolve) => {
      setTimeout(() => {
        // Cash payments are always successful
        if (paymentRequest.paymentMethod === 'CASH') {
          resolve({
            success: true,
            paymentId,
            status: 'success',
            message: 'Cash payment processed successfully',
            gatewayReference: `MOCK-${paymentId}`
          });
        } else {
          // Other methods have success rate of 90%
          const isSuccessful = Math.random() < 0.9;
          
          if (isSuccessful) {
            resolve({
              success: true,
              paymentId,
              status: 'success',
              message: `Mock ${paymentRequest.paymentMethod} payment processed successfully`,
              gatewayReference: `MOCK-${paymentId}`
            });
          } else {
            resolve({
              success: false,
              paymentId,
              status: 'failed',
              message: `Mock ${paymentRequest.paymentMethod} payment failed`,
              gatewayReference: `MOCK-${paymentId}`
            });
          }
        }
      }, 1000); // Simulate network delay
    });
  }
}

// Create and export a singleton instance with default configuration
export const paymentGatewayService = new PaymentGatewayService(
  process.env.PAYMENT_GATEWAY || 'MIDTRANS',
  process.env.NODE_ENV !== 'production',
  15000
);

export default paymentGatewayService;
