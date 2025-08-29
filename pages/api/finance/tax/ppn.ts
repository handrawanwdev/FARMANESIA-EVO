import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import logger from '@/lib/logger';

// Mock PPN data
const generateMockPPNData = () => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  return {
    summary: {
      period: `${currentMonth + 1}/${currentYear}`,
      inputVAT: 24750000,
      outputVAT: 45250000,
      netVAT: 20500000,
      status: 'Belum Dibayar',
      dueDate: '2025-04-15',
      transactionCount: 156
    },
    transactions: Array.from({ length: 20 }, (_, i) => ({
      id: `PPN-${String(i + 1).padStart(4, '0')}`,
      date: new Date(2025, 0, Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
      type: Math.random() > 0.5 ? 'Output' : 'Input',
      description: Math.random() > 0.5 ? 'Penjualan Produk Farmasi' : 'Pembelian Bahan Baku',
      baseAmount: Math.floor(Math.random() * 5000000) + 500000,
      vatRate: 11,
      vatAmount: 0,
      invoiceNumber: `INV-2025-${String(i + 1).padStart(4, '0')}`,
      customerSupplier: Math.random() > 0.5 ? 'PT. Apotek Sehat' : 'PT. Distributor Medis',
      status: 'Posted'
    })).map(transaction => ({
      ...transaction,
      vatAmount: Math.floor(transaction.baseAmount * transaction.vatRate / 100)
    })),
    monthlyReport: Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      monthName: new Date(2025, i, 1).toLocaleDateString('id-ID', { month: 'long' }),
      inputVAT: Math.floor(Math.random() * 20000000) + 5000000,
      outputVAT: Math.floor(Math.random() * 30000000) + 10000000,
      netVAT: 0,
      transactionCount: Math.floor(Math.random() * 100) + 50
    })).map(month => ({
      ...month,
      netVAT: month.outputVAT - month.inputVAT
    }))
  };
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const childLogger = logger;

  try {
    // Get session for authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session && process.env.NODE_ENV === 'production') {
      childLogger.warn('Unauthorized access attempt');
      return res.status(401).json({
        success: false,
        error: 'Unauthorized access'
      });
    }

    const { method } = req;

    switch (method) {
      case 'GET':
        return await handleGetPPN(req, res, childLogger);
      case 'POST':
        return await handleCreatePPN(req, res, childLogger);
      case 'PUT':
        return await handleUpdatePPN(req, res, childLogger);
      case 'DELETE':
        return await handleDeletePPN(req, res, childLogger);
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${method} not allowed`
        });
    }
  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}

// GET - Fetch PPN data
async function handleGetPPN(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { 
      period, 
      type, 
      page = '1', 
      limit = '10',
      search = '',
      startDate,
      endDate
    } = req.query;

    logger.info('Fetching PPN data');

    // Generate mock data
    const mockData = generateMockPPNData();
    
    // Filter transactions based on query parameters
    let filteredTransactions = mockData.transactions;
    
    if (type && type !== 'all') {
      filteredTransactions = filteredTransactions.filter(t => 
        t.type.toLowerCase() === (type as string).toLowerCase()
      );
    }
    
    if (search) {
      const searchTerm = (search as string).toLowerCase();
      filteredTransactions = filteredTransactions.filter(t =>
        t.description.toLowerCase().includes(searchTerm) ||
        t.invoiceNumber.toLowerCase().includes(searchTerm) ||
        t.customerSupplier.toLowerCase().includes(searchTerm)
      );
    }
    
    if (startDate && endDate) {
      filteredTransactions = filteredTransactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= new Date(startDate as string) && 
               transactionDate <= new Date(endDate as string);
      });
    }

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = pageNum * limitNum;
    const paginatedTransactions = filteredTransactions.slice(startIndex, endIndex);
    
    const totalPages = Math.ceil(filteredTransactions.length / limitNum);

    logger.info(`Retrieved ${paginatedTransactions.length} PPN transactions`);

    return res.status(200).json({
      success: true,
      data: {
        summary: mockData.summary,
        transactions: paginatedTransactions,
        monthlyReport: mockData.monthlyReport,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredTransactions.length,
          totalPages
        }
      },
      isFromMock: true
    });

  } catch (error) {
    logger.error('Error fetching PPN data:', { error });
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch PPN data'
    });
  }
}

// POST - Create PPN transaction
async function handleCreatePPN(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const {
      type,
      description,
      baseAmount,
      vatRate = 11,
      invoiceNumber,
      customerSupplier,
      date
    } = req.body;

    // Validation
    if (!type || !description || !baseAmount || !invoiceNumber || !customerSupplier) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    if (!['Input', 'Output'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid PPN type. Must be Input or Output'
      });
    }

    const vatAmount = Math.floor(baseAmount * vatRate / 100);
    
    const newTransaction = {
      id: `PPN-${Date.now()}`,
      date: date || new Date().toISOString().split('T')[0],
      type,
      description,
      baseAmount: parseInt(baseAmount),
      vatRate: parseInt(vatRate),
      vatAmount,
      invoiceNumber,
      customerSupplier,
      status: 'Posted',
      createdAt: new Date().toISOString()
    };

    logger.info('Created PPN transaction');

    return res.status(201).json({
      success: true,
      data: newTransaction,
      message: 'PPN transaction created successfully'
    });

  } catch (error) {
    logger.error('Error creating PPN transaction:', { error });
    return res.status(500).json({
      success: false,
      error: 'Failed to create PPN transaction'
    });
  }
}

// PUT - Update PPN transaction
async function handleUpdatePPN(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { id } = req.query;
    const updateData = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Transaction ID is required'
      });
    }

    // Recalculate VAT if base amount or rate changed
    if (updateData.baseAmount || updateData.vatRate) {
      const baseAmount = updateData.baseAmount || 0;
      const vatRate = updateData.vatRate || 11;
      updateData.vatAmount = Math.floor(baseAmount * vatRate / 100);
    }

    logger.info('Updated PPN transaction');

    return res.status(200).json({
      success: true,
      data: {
        id,
        ...updateData,
        updatedAt: new Date().toISOString()
      },
      message: 'PPN transaction updated successfully'
    });

  } catch (error) {
    logger.error('Error updating PPN transaction:', { error });
    return res.status(500).json({
      success: false,
      error: 'Failed to update PPN transaction'
    });
  }
}

// DELETE - Delete PPN transaction
async function handleDeletePPN(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Transaction ID is required'
      });
    }

    logger.info('Deleted PPN transaction');

    return res.status(200).json({
      success: true,
      message: 'PPN transaction deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting PPN transaction:', { error });
    return res.status(500).json({
      success: false,
      error: 'Failed to delete PPN transaction'
    });
  }
}
