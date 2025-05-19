import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { transactionAdapter } from '@/adapters/finance/transaction.adapter';
import { logger } from '@/utils/logger';

// GET /api/finance/transactions/[id] - Get transaction by ID
// PUT /api/finance/transactions/[id] - Update transaction
// DELETE /api/finance/transactions/[id] - Delete transaction
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { tenantId, id: userId } = session.user as { tenantId: string; id: string };
  const { id } = req.query;

  try {
    // GET - Get transaction by ID
    if (req.method === 'GET') {
      const transaction = await transactionAdapter.getTransactionById(id as string, tenantId);
      
      if (!transaction) {
        return res.status(404).json({
          success: false,
          error: 'Transaction not found',
        });
      }

      return res.status(200).json({
        success: true,
        data: transaction,
      });
    }

    // PUT - Update transaction
    if (req.method === 'PUT') {
      const updatedTransaction = await transactionAdapter.updateTransaction(
        id as string,
        req.body,
        tenantId,
        userId
      );

      if (!updatedTransaction) {
        return res.status(404).json({
          success: false,
          error: 'Transaction not found',
        });
      }

      return res.status(200).json({
        success: true,
        data: updatedTransaction,
      });
    }

    // DELETE - Delete transaction
    if (req.method === 'DELETE') {
      const result = await transactionAdapter.deleteTransaction(
        id as string,
        tenantId,
        userId
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Transaction not found',
        });
      }

      return res.status(200).json({
        success: true,
        data: { id },
      });
    }

    // Method not allowed
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  } catch (error) {
    logger.error(`Error in /api/finance/transactions/[${id}]:`, error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process request',
    });
  }
};

export default handler;
