import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Bridge handler untuk API Goods Receipt
 * Implementasi dengan Sequelize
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

    // Handle based on method type
    if (req.method === 'GET') {
      return handleGetRequest(req, res, tenantId);
    } else if (req.method === 'POST') {
      return handlePostRequest(req, res, tenantId);
    } else if (req.method === 'PUT') {
      return handlePutRequest(req, res, tenantId);
    } else if (req.method === 'DELETE') {
      return handleDeleteRequest(req, res, tenantId);
    } else {
      return res.status(405).json({
        error: 'Method Not Allowed',
        success: false
      });
    }
  } catch (err: any) {
    console.error('Error handling goods receipt request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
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
    try {
      // Intentar obtener el recibo desde la base de datos
      const receipt = await getGoodsReceiptById(id as string, tenantId);
      
      if (receipt) {
        return res.status(200).json({
          receipt,
          success: true,
          adapter: 'sequelize'
        });
      }
      
      // Si el recibo no se encuentra, generamos datos mock
      console.log(`Receipt with ID ${id} not found, generating mock data`);
      
      // Import data generator
      const { DummyDataGenerator } = require('../../../../utils/dummy-data-generator');
      const generator = new DummyDataGenerator(tenantId);
      
      // Generate mock receipt with the provided ID
      const mockReceipt = generator.generateGoodsReceipt(id as string);
      
      return res.status(200).json({
        receipt: mockReceipt,
        success: true,
        adapter: 'mock',
        message: 'Using mock data because receipt was not found in database'
      });
    } catch (error) {
      console.error('Error fetching goods receipt by ID:', error);
      
      // In case of error, generate mock data
      const { DummyDataGenerator } = require('../../../../utils/dummy-data-generator');
      const generator = new DummyDataGenerator(tenantId);
      const mockReceipt = generator.generateGoodsReceipt(id as string);
      
      return res.status(200).json({
        receipt: mockReceipt,
        success: true,
        adapter: 'mock',
        message: 'Using mock data due to database error'
      });
    }
  }
  
  // Otherwise, get all receipts with filters
  const receipts = await getGoodsReceipts(
    tenantId, 
    Number(limit), 
    Number(offset), 
    { 
      supplierId: supplierId as string || undefined,
      purchaseOrderId: purchaseOrderId as string || undefined,
      startDate: startDate as string || undefined,
      endDate: endDate as string || undefined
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
  
  if (!receipt) {
    return res.status(404).json({ 
      error: 'Goods receipt not found',
      success: false
    });
  }
  
  return res.status(200).json({
    receipt,
    success: true,
    adapter: 'sequelize',
    message: 'Goods receipt updated successfully'
  });
}

// Handle DELETE requests
async function handleDeleteRequest(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({
      error: 'ID is required for deleting a goods receipt',
      success: false
    });
  }
  
  // Get adapter function
  const { deleteGoodsReceipt } = require('../../../../server/sequelize/adapters/purchasing-adapter');
  
  // Delete goods receipt
  await deleteGoodsReceipt(id as string, tenantId);
  
  return res.status(200).json({
    success: true,
    adapter: 'sequelize',
    message: 'Goods receipt deleted successfully'
  });
}
