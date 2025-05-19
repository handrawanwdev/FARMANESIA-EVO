import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { transactionAdapter } from '@/adapters/finance/transaction.adapter';
import { logger } from '@/utils/logger';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { tenantId } = session.user as { tenantId: string };
  const { startDate, endDate } = req.query;

  try {
    const summary = await transactionAdapter.getTransactionSummary(
      tenantId,
      startDate ? new Date(startDate as string) : undefined,
      endDate ? new Date(endDate as string) : undefined
    );

    return res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    logger.error('Error in /api/finance/summary:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch finance summary',
    });
  }
};

export default handler;
