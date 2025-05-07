/**
 * Free Trial Conversion API Endpoint
 * Handles conversion of free trial pharmacies to paid customers
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { withApiMiddleware, ApiResponse, ApiError } from '@/middleware/api-middleware';
import { logger } from '@/server/monitoring';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import prismaClient from '@/lib/prismaClient';
import { db } from '@/models';

const apiLogger = logger.child({ service: 'trial-conversion-api' });

// Mock subscription plans
const SUBSCRIPTION_PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 500000,
    features: ['Inventory Management', 'Point of Sale (POS)', 'Email Support', '2 Active Users']
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 950000,
    features: ['All Basic Features', 'Finance Management', 'Customer Relationship', '8x5 Priority Support', '5 Active Users']
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 1500000,
    features: ['All Pro Features', 'Analytics Dashboard', 'Multi-Branch Management', '24x7 Support', 'Unlimited Users']
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 2500000,
    features: ['All Premium Features', 'Human Resource Module', 'Supply Chain Module', 'Custom API Integration', 'Dedicated Account Manager', 'On-site Training']
  }
];

// Valid promo codes and their discount percentages
const PROMO_CODES = {
  'TRIAL2PAID': 25,
  'WELCOME25': 25,
  'LOYALTY15': 15,
  'FARMANESIA10': 10
};

// Handler function for trial conversion
const handler = async (req: NextApiRequest, res: NextApiResponse, session: any) => {
  // Only allow POST method
  if (req.method !== 'POST') {
    return ApiResponse.error(res, { message: 'Method not allowed' }, 405);
  }

  try {
    // Check admin role
    if (session.user.role !== 'ADMIN') {
      throw ApiError.forbidden('Akses ditolak. Hanya administrator yang dapat mengakses API ini.');
    }

    // Extract data from request body
    const {
      pharmacyId,
      planId,
      billingPeriod,
      promoCode,
      paymentMethod,
      notes
    } = req.body;

    // Validate required fields
    if (!pharmacyId || !planId || !billingPeriod || !paymentMethod) {
      throw ApiError.badRequest('Data konversi tidak lengkap. Harap lengkapi semua field yang diperlukan.');
    }

    // Validate billing period
    if (!['monthly', 'quarterly', 'biannual', 'annual'].includes(billingPeriod)) {
      throw ApiError.badRequest('Periode penagihan tidak valid.');
    }

    // Validate payment method
    if (!['bank_transfer', 'credit_card', 'virtual_account'].includes(paymentMethod)) {
      throw ApiError.badRequest('Metode pembayaran tidak valid.');
    }

    // Check if pharmacy exists and is in trial period
    // In a real implementation, this would query the database
    // For now, we'll simulate the check
    const isValidPharmacy = pharmacyId.startsWith('TRIAL-');
    if (!isValidPharmacy) {
      throw ApiError.notFound('Apotek trial tidak ditemukan atau ID tidak valid.');
    }

    // Find the selected plan
    const selectedPlan = SUBSCRIPTION_PLANS.find(plan => plan.id === planId);
    if (!selectedPlan) {
      throw ApiError.badRequest('Paket berlangganan tidak valid.');
    }

    // Calculate base price based on billing period
    let basePrice = selectedPlan.price;
    let periodMultiplier = 1;
    let periodDiscount = 0;

    switch (billingPeriod) {
      case 'quarterly':
        periodMultiplier = 3;
        periodDiscount = 0.05; // 5% discount
        break;
      case 'biannual':
        periodMultiplier = 6;
        periodDiscount = 0.1; // 10% discount
        break;
      case 'annual':
        periodMultiplier = 12;
        periodDiscount = 0.2; // 20% discount
        break;
    }

    let totalPrice = basePrice * periodMultiplier * (1 - periodDiscount);

    // Apply promo code if valid
    let promoDiscount = 0;
    if (promoCode && PROMO_CODES[promoCode]) {
      promoDiscount = PROMO_CODES[promoCode] / 100; // Convert percentage to decimal
      totalPrice = totalPrice * (1 - promoDiscount);
    }

    // In a real implementation, this would:
    // 1. Create a new subscription record in the database
    // 2. Generate an invoice
    // 3. Process payment or create payment link
    // 4. Update pharmacy status from trial to paid
    // 5. Set up recurring billing

    // For now, we'll create a simulated response
    const subscriptionDetails = {
      id: `SUB-${Date.now().toString().substring(9)}`,
      pharmacyId,
      planId,
      planName: selectedPlan.name,
      billingPeriod,
      paymentMethod,
      basePrice: selectedPlan.price,
      periodMultiplier,
      periodDiscount: periodDiscount * 100, // Convert to percentage
      promoCode: promoCode || null,
      promoDiscount: promoDiscount * 100, // Convert to percentage
      totalPrice,
      startDate: new Date().toISOString(),
      status: 'pending_payment',
      invoice: {
        id: `INV-${Date.now().toString().substring(9)}`,
        amount: totalPrice,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        status: 'pending'
      },
      paymentLink: `https://farmanesia.co.id/payment/${pharmacyId}?invoice=INV-${Date.now().toString().substring(9)}`
    };

    // Log the conversion for analytics
    apiLogger.info('Trial pharmacy converted to paid subscription', {
      pharmacyId,
      planId,
      billingPeriod,
      totalPrice
    });

    // Return success response with subscription details
    return ApiResponse.success(
      res, 
      subscriptionDetails, 
      'Konversi berhasil. Silakan selesaikan pembayaran untuk mengaktifkan langganan.'
    );
  } catch (error: any) {
    apiLogger.error('Error converting trial to paid subscription', { error: error.message });
    return ApiResponse.error(res, error, error.statusCode || 500);
  }
};

export default withApiMiddleware(handler, {
  requireAuth: true,
  requiredRoles: ['ADMIN']
});
