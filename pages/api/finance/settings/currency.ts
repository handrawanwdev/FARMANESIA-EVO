import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Currency Settings API - Mock Implementation
 * Provides currency configuration data
 */
export default async function currencyHandler(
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
      data: {
        baseCurrency: 'IDR',
        supportedCurrencies: ['IDR', 'USD', 'EUR'],
        exchangeRates: {
          'USD': 15000,
          'EUR': 16500
        }
      },
      message: 'Currency settings retrieved successfully (mock)',
      isFromMock: true
    });
  }

  return res.status(405).json({
    success: false,
    error: `Method ${req.method} Not Allowed`
  });
}
