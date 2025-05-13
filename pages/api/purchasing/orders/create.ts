import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { format } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

// Import Sequelize models
let db;
try {
  db = require('../../../../server/sequelize/models');
} catch (error) {
  console.warn('Failed to import Sequelize models:', error);
  db = null;
}

// Define local auth options if import fails
const authOptions = {
  providers: [],
  callbacks: {
    async session({ session }) {
      return session;
    }
  }
};

// Helper untuk generate ID
const generateId = (prefix: string = '') => {
  return `${prefix}${uuidv4().substring(0, 8)}`;
};

type ResponseData = {
  success: boolean;
  message?: string;
  order?: any;
  isFromMock?: boolean;
};

// Mock data untuk fallback (mengikuti pola "Data Mock First")
const createMockPurchaseOrder = (requestData: any, userId: string = 'dev-user') => {
  const today = new Date();
  const dateStr = format(today, 'yyyyMMdd');
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const poNumber = `PO/${dateStr}/${randomNum}`;

  // Extract supplier info, supporting multiple formats
  const { 
    supplier, 
    supplierName, 
    supplierId, 
    items = [], 
    notes,
    expectedDelivery 
  } = requestData;

  const actualSupplierName = supplierName || supplier || 'Unknown Supplier';
  const actualSupplierId = supplierId || ('sup-' + generateId('').substring(0, 6));
  
  // Calculate total amount
  const totalAmount = items.reduce((sum: number, item: any) => {
    const price = item.price || item.unitPrice || 0;
    const quantity = item.quantity || 0;
    return sum + (price * quantity);
  }, 0);

  return {
    id: generateId('po'),
    poNumber,
    supplierId: actualSupplierId,
    supplierName: actualSupplierName,
    orderDate: today.toISOString(),
    expectedDelivery: expectedDelivery || format(new Date(new Date().setDate(today.getDate() + 10)), 'yyyy-MM-dd'),
    status: 'pending',
    totalAmount,
    notes: notes || '',
    items: items.map((item: any) => ({
      id: generateId('item'),
      productId: item.id || item.productId || generateId('prod'),
      productName: item.name || item.productName || 'Unknown Product',
      quantity: item.quantity || 0,
      unitPrice: item.price || item.unitPrice || 0,
      totalPrice: (item.price || item.unitPrice || 0) * (item.quantity || 0),
      uom: item.uom || 'pcs'
    })),
    createdBy: userId,
    createdAt: today.toISOString()
  };
};

// Handler untuk membuat purchase order baru
export default async function handler(req: NextApiRequest, res: NextApiResponse<ResponseData>) {
  // Hanya menerima POST request
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  // Set timer untuk timeout
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('API request timeout')), 5000);
  });

  try {
    // Verifikasi user session menggunakan next-auth
    let session;
    try {
      session = await getServerSession(req, res, authOptions);
    } catch (authError) {
      console.warn('Auth verification error:', authError);
      // Continue with fallback in development mode
    }
    
    // Jika tidak ada session dan bukan development mode, return unauthorized
    if (!session && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized access, please login',
        isFromMock: true
      });
    }
    
    // Untuk development, tetap lanjutkan meskipun tanpa session
    const user = session?.user || { name: 'Development User', id: 'dev-user' };
    const userId = typeof user === 'object' ? (user.id || user.name || 'dev-user') : 'unknown';

    // Validate required fields
    if (!req.body.items || !Array.isArray(req.body.items) || req.body.items.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid request: items array is required and cannot be empty',
        isFromMock: true
      });
    }

    // Try database operation with timeout protection
    let dbResult;
    try {
      if (db && db.PurchaseOrder && db.PurchaseOrderItem) {
        const result = await Promise.race([
          (async () => {
            const { PurchaseOrder, PurchaseOrderItem, sequelize } = db;
            
            // Use transaction for data consistency
            const transaction = await sequelize.transaction();
            
            try {
              // Create the PO in database
              const createdOrder = await PurchaseOrder.create({
                orderNumber: `PO/${format(new Date(), 'yyyyMMdd')}/${Math.floor(1000 + Math.random() * 9000)}`,
                orderDate: new Date(),
                expectedDelivery: req.body.expectedDelivery || new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
                status: 'pending',
                totalAmount: req.body.items.reduce((sum, item) => sum + ((item.price || item.unitPrice || 0) * (item.quantity || 0)), 0),
                notes: req.body.notes || '',
                supplierId: req.body.supplierId,
                supplierName: req.body.supplierName || req.body.supplier,
                createdBy: userId,
                tenantId: session?.user?.tenantId || 'default'
              }, { transaction });
              
              // Create items
              const items = req.body.items.map(item => ({
                purchaseOrderId: createdOrder.id,
                productId: item.id || item.productId,
                productName: item.name || item.productName,
                quantity: item.quantity,
                unitPrice: item.price || item.unitPrice,
                totalPrice: (item.price || item.unitPrice) * item.quantity,
                uom: item.uom || 'pcs',
                tenantId: session?.user?.tenantId || 'default'
              }));
              
              await PurchaseOrderItem.bulkCreate(items, { transaction });
              
              // Commit transaction
              await transaction.commit();
              
              // Return created order with its items
              const fetchedOrder = await PurchaseOrder.findByPk(createdOrder.id, {
                include: [{ model: PurchaseOrderItem }]
              });
              
              return {
                id: fetchedOrder.id,
                poNumber: fetchedOrder.orderNumber,
                supplierId: fetchedOrder.supplierId,
                supplierName: fetchedOrder.supplierName,
                orderDate: fetchedOrder.orderDate.toISOString(),
                expectedDelivery: fetchedOrder.expectedDelivery.toISOString(),
                status: fetchedOrder.status,
                totalAmount: fetchedOrder.totalAmount,
                notes: fetchedOrder.notes,
                items: fetchedOrder.PurchaseOrderItems.map(item => ({
                  id: item.id,
                  productId: item.productId,
                  productName: item.productName,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  totalPrice: item.totalPrice,
                  uom: item.uom
                })),
                createdBy: fetchedOrder.createdBy,
                createdAt: fetchedOrder.createdAt.toISOString()
              };
            } catch (txError) {
              // Rollback if error
              await transaction.rollback();
              throw txError;
            }
          })(),
          timeoutPromise
        ]);
        
        dbResult = result;
      } else {
        throw new Error('Database models not available');
      }
    } catch (dbError) {
      console.error('Database operation failed:', dbError);
      // Fall back to mock data
      dbResult = null;
    }

    if (dbResult) {
      return res.status(201).json({
        success: true,
        message: 'Purchase order created successfully',
        order: dbResult,
        isFromMock: false
      });
    } else {
      // Use mock data as fallback
      const mockOrder = createMockPurchaseOrder(req.body, userId);
      
      console.log('Using mock data for PO creation due to DB error');
      return res.status(201).json({
        success: true,
        message: 'Purchase order created with mock data (database unavailable)',
        order: mockOrder,
        isFromMock: true
      });
    }
  } catch (error) {
    console.error('Error creating purchase order:', error);
    
    // Return mock data as fallback with an error flag
    const mockOrder = createMockPurchaseOrder(req.body);
    
    return res.status(201).json({
      success: true,
      message: 'Created with mock data due to server error',
      order: mockOrder,
      isFromMock: true
    });
  }
}
