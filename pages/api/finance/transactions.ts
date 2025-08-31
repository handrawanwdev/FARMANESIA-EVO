import type { NextApiRequest, NextApiResponse } from 'next';
import FinanceAdapter from '../../../lib/adapters/finance-adapter';

const financeAdapter = new FinanceAdapter();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { method } = req;

    switch (method) {
      case 'GET':
        return handleGetTransactions(req, res);
      case 'POST':
        return handleCreateTransaction(req, res);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ 
          success: false, 
          message: `Method ${method} not allowed` 
        });
    }
  } catch (error: any) {
    console.error('Finance Transactions API Error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleGetTransactions(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { 
      type, 
      category, 
      dateFrom,
      dateTo,
      status,
      page = '1',
      limit = '25'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const filters = {
      type: type as string,
      category: category as string,
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      status: status as string,
      page: pageNum,
      limit: limitNum
    };

    const result = await financeAdapter.getTransactions(filters);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message || 'Failed to fetch transactions'
      });
    }

    return res.status(200).json({
      success: true,
      data: result.data?.items || [],
      pagination: result.data?.pagination || {
        total: 0,
        page: pageNum,
        limit: limitNum,
        totalPages: 0
      },
      message: 'Transactions retrieved successfully'
    });

  } catch (error: any) {
    console.error('Get Transactions Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleCreateTransaction(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { type, category, amount, description, date, reference, accountFrom, accountTo, createdBy } = req.body;

    // Validate required fields
    if (!type || !category || amount === undefined || !description || !date || !createdBy) {
      return res.status(400).json({
        success: false,
        message: 'Type, category, amount, description, date, and createdBy are required'
      });
    }

    const transactionData = {
      type: type.toUpperCase() as 'INCOME' | 'EXPENSE' | 'TRANSFER',
      category,
      amount: parseFloat(amount),
      description,
      date,
      reference,
      accountFrom,
      accountTo,
      status: 'PENDING' as 'PENDING' | 'APPROVED' | 'REJECTED',
      createdBy
    };

    const result = await financeAdapter.createTransaction(transactionData);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message || 'Failed to create transaction'
      });
    }

    return res.status(201).json({
      success: true,
      data: result.data,
      message: 'Transaction created successfully'
    });

  } catch (error: any) {
    console.error('Create Transaction Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create transaction',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
