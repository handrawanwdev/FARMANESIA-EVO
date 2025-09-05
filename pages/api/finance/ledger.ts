import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Finance Ledger API - Mock Implementation
 * Provides ledger data for the finance module
 */
export default async function ledgerHandler(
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
        entries: [],
        summary: {
          totalDebits: 0,
          totalCredits: 0,
          balance: 0
        }
      },
      message: 'Ledger data retrieved successfully (mock)',
      isFromMock: true
    });
  }

  return res.status(405).json({
    success: false,
    error: `Method ${req.method} Not Allowed`
  });
}
