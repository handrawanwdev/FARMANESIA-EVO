import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Dummy data untuk subscription
const MOCK_SUBSCRIPTION_DATA = {
  subscription: {
    id: 'sub_12345',
    status: 'active',
    currentPeriodStart: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 hari yang lalu
    currentPeriodEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 hari lagi
    canceledAt: null,
  },
  plan: {
    id: 'plan_standard',
    name: 'Paket Standard',
    price: 299000,
    features: ['Modul POS', 'Modul Inventory', 'Modul Keuangan Dasar']
  },
  customer: {
    id: 'cust_12345',
    name: 'PT Farmanesia',
    email: 'admin@farmanesia.id',
  }
};

// Handler API untuk subscription
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Log request info
  console.log(`API Request: ${req.method} /api/billing/subscription`);

  try {
    // Coba ambil session tapi jangan block jika tidak ada
    let session;
    try {
      session = await getServerSession(req, res, authOptions);
    } catch (sessionError) {
      console.error('Error getting session:', sessionError);
      // Lanjutkan meskipun tidak ada session
    }

    switch (req.method) {
      case 'GET':
        // Coba koneksi ke database (di sini kita langsung fallback ke mock data)
        const subscriptionData = MOCK_SUBSCRIPTION_DATA;
        
        console.log('Subscription data retrieved (mock data)');

        return res.status(200).json({
          success: true,
          message: 'Subscription data retrieved successfully',
          data: subscriptionData,
          isFromMock: true
        });

      default:
        return res.status(405).json({
          success: false,
          message: `Method ${req.method} Not Allowed`,
          data: null,
          isFromMock: false
        });
    }
  } catch (error) {
    console.error('Error retrieving subscription data:', 
      error instanceof Error ? error.message : 'Unknown error');

    // Fallback ke data mock jika ada error
    return res.status(200).json({
      success: true,
      message: 'Fallback: Subscription data retrieved from mock',
      data: MOCK_SUBSCRIPTION_DATA,
      isFromMock: true
    });
  }
}
