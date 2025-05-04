import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Bridge handler untuk API Goods Receipt
 * Mengalihkan request ke implementasi Prisma atau Sequelize berdasarkan flag USE_SEQUELIZE
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const tenantId = (session?.user as any)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Cek penggunaan Sequelize
    const useSequelize = process.env.USE_SEQUELIZE === 'true';
    
    if (useSequelize) {
      // Arahkan ke implementasi Sequelize
      console.log('[Goods Receipt API] Menggunakan Sequelize Adapter');
      
      // Handle based on method type
      if (req.method === 'GET') {
        return handleGetRequest(req, res, tenantId);
      } else if (req.method === 'POST') {
        return handlePostRequest(req, res, tenantId);
      } else if (req.method === 'PUT') {
        return handlePutRequest(req, res, tenantId);
      } else {
        return res.status(405).json({
          error: 'Method Not Allowed',
          success: false
        });
      }
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[Goods Receipt API] Menggunakan Prisma');
      const prismaHandler = require('../receipts').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling goods receipt request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      receipts: []
    });
  }
}

// Handle GET requests
async function handleGetRequest(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  const { 
    limit = 100, 
    offset = 0, 
    supplierId = '',
    purchaseOrderId = '',
    startDate = '',
    endDate = '',
    id = '' 
  } = req.query;

  // Get adapter functions
  const { getGoodsReceipts, getGoodsReceiptById } = require('../../../../server/sequelize/adapters/purchasing-adapter');
  
  // If ID is provided, get specific receipt
  if (id) {
    const receipt = await getGoodsReceiptById(id as string, tenantId);
    
    return res.status(200).json({
      receipt,
      success: true,
      adapter: 'sequelize'
    });
  }
  
  // Otherwise, get all receipts with filters
  const receipts = await getGoodsReceipts(
    tenantId, 
    Number(limit), 
    Number(offset), 
    { 
      supplierId: supplierId as string,
      purchaseOrderId: purchaseOrderId as string,
      startDate: startDate as string,
      endDate: endDate as string
    }
  );
  
  return res.status(200).json({
    receipts,
    success: true,
    adapter: 'sequelize',
    total: receipts.length,
    pagination: {
      limit: Number(limit),
      offset: Number(offset),
      hasMore: receipts.length === Number(limit)
    }
  });
}

// Handle POST requests
async function handlePostRequest(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  const receiptData = req.body;
  
  // Add tenantId to the receipt data
  receiptData.tenantId = tenantId;
  
  // Get adapter function
  const { createGoodsReceipt } = require('../../../../server/sequelize/adapters/purchasing-adapter');
  
  // Create new goods receipt
  const receipt = await createGoodsReceipt(receiptData);
  
  return res.status(201).json({
    receipt,
    success: true,
    adapter: 'sequelize',
    message: 'Goods receipt created successfully'
  });
}

// Handle PUT requests
async function handlePutRequest(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  const { id } = req.query;
  const updateData = req.body;
  
  if (!id) {
    return res.status(400).json({
      error: 'ID is required for updating a goods receipt',
      success: false
    });
  }
  
  // Get adapter function
  const { updateGoodsReceipt } = require('../../../../server/sequelize/adapters/purchasing-adapter');
  
  // Update goods receipt
  const receipt = await updateGoodsReceipt(id as string, updateData, tenantId);
  
  return res.status(200).json({
    receipt,
    success: true,
    adapter: 'sequelize',
    message: 'Goods receipt updated successfully'
  });
}
