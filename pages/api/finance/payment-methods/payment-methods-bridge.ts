import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Payment Methods API - Mock Implementation
 * Provides payment methods data
 */
export default async function paymentMethodsBridge(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ 
      success: false,
      error: 'Unauthorized' 
    });
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      success: true,
      data: [
        { id: '1', name: 'Cash', type: 'cash', isActive: true },
        { id: '2', name: 'Bank Transfer', type: 'bank_transfer', isActive: true },
        { id: '3', name: 'Credit Card', type: 'credit_card', isActive: true }
      ],
      message: 'Payment methods retrieved successfully (mock)',
      isFromMock: true
    });
  }

  return res.status(405).json({
    success: false,
    error: `Method ${req.method} Not Allowed`
  });
}
