import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Payment Method Detail API - Mock Implementation
 * Provides specific payment method data
 */
export default async function paymentMethodDetailBridge(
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

  const { id } = req.query;

  if (req.method === 'GET') {
    return res.status(200).json({
      success: true,
      data: {
        id: id,
        name: 'Bank Transfer',
        type: 'bank_transfer',
        isActive: true
      },
      message: 'Payment method retrieved successfully (mock)',
      isFromMock: true
    });
  }

  return res.status(405).json({
    success: false,
    error: `Method ${req.method} Not Allowed`
  });
}
