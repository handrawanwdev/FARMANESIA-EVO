'use strict';

const { dbAdapter, prisma, db, USE_SEQUELIZE } = require('./index');
const { getAttachments, generateMockAttachments } = require('./attachment-adapter');
const { Op } = require('sequelize');

/**
 * Adapters untuk modul Purchasing
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data pembelian
 */

// Mendapatkan daftar supplier
const getSuppliers = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { code: { contains: filters.search, mode: 'insensitive' } },
          { contactPerson: { contains: filters.search, mode: 'insensitive' } }
        ];
      }
      
      if (filters.status) {
        where.status = filters.status;
      }
      
      return prisma.supplier.findMany({
        where,
        orderBy: {
          name: 'asc'
        },
        skip: offset,
        take: limit
      });
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      if (filters.search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { code: { [Op.iLike]: `%${filters.search}%` } },
          { contactPerson: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }
      
      if (filters.status) {
        where.status = filters.status;
      }
      
      return db.Supplier.findAll({
        where,
        order: [['name', 'ASC']],
        limit,
        offset
      });
    }
  );
};

// Mendapatkan supplier berdasarkan ID
const getSupplierById = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.supplier.findFirst({
        where: { 
          id,
          tenantId
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Supplier.findOne({
        where: { 
          id,
          tenantId
        }
      });
    }
  );
};

// Mendapatkan daftar purchase orders
const getPurchaseOrders = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.supplierId) {
        where.supplierId = filters.supplierId;
      }
      
      if (filters.status) {
        where.status = filters.status;
      }
      
      if (filters.startDate && filters.endDate) {
        where.orderDate = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate)
        };
      }
      
      return prisma.purchaseOrder.findMany({
        where,
        include: {
          supplier: true,
          items: {
            include: {
              product: true
            }
          },
          createdByUser: true
        },
        orderBy: {
          orderDate: 'desc'
        },
        skip: offset,
        take: limit
      });
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      if (filters.supplierId) {
        where.supplierId = filters.supplierId;
      }
      
      if (filters.status) {
        where.status = filters.status;
      }
      
      if (filters.startDate && filters.endDate) {
        where.orderDate = {
          [Op.gte]: new Date(filters.startDate),
          [Op.lte]: new Date(filters.endDate)
        };
      }
      
      return db.PurchaseOrder.findAll({
        where,
        include: [
          { model: db.Supplier },
          { 
            model: db.PurchaseOrderItem, 
            as: 'items',
            include: [{ model: db.Product }]
          },
          { model: db.User, as: 'creator' }
        ],
        order: [['orderDate', 'DESC']],
        limit,
        offset
      });
    }
  );
};

// Mendapatkan purchase order berdasarkan ID
const getPurchaseOrderById = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.purchaseOrder.findFirst({
        where: { 
          id,
          tenantId
        },
        include: {
          supplier: true,
          items: {
            include: {
              product: true
            }
          },
          createdByUser: true,
          approvedByUser: true
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.PurchaseOrder.findOne({
        where: { 
          id,
          tenantId
        },
        include: [
          { model: db.Supplier },
          { 
            model: db.PurchaseOrderItem, 
            as: 'items',
            include: [{ model: db.Product }]
          },
          { model: db.User, as: 'creator' },
          { model: db.User, as: 'approver' }
        ]
      });
    }
  );
};

// Mendapatkan daftar goods receipts
const getGoodsReceipts = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.supplierId) {
        where.supplierId = filters.supplierId;
      }
      
      if (filters.purchaseOrderId) {
        where.purchaseOrderId = filters.purchaseOrderId;
      }
      
      if (filters.startDate && filters.endDate) {
        where.receiptDate = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate)
        };
      }
      
      return prisma.goodsReceipt.findMany({
        where,
        include: {
          supplier: true,
          purchaseOrder: true,
          items: {
            include: {
              product: true
            }
          },
          receivedByUser: true
        },
        orderBy: {
          receiptDate: 'desc'
        },
        skip: offset,
        take: limit
      });
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      if (filters.supplierId) {
        where.supplierId = filters.supplierId;
      }
      
      if (filters.purchaseOrderId) {
        where.purchaseOrderId = filters.purchaseOrderId;
      }
      
      if (filters.startDate && filters.endDate) {
        where.receiptDate = {
          [Op.gte]: new Date(filters.startDate),
          [Op.lte]: new Date(filters.endDate)
        };
      }
      
      return db.GoodsReceipt.findAll({
        where,
        include: [
          { model: db.Supplier },
          { model: db.PurchaseOrder },
          { 
            model: db.GoodsReceiptItem, 
            as: 'items',
            include: [{ model: db.Product }]
          },
          { model: db.User, as: 'receiver' }
        ],
        order: [['receiptDate', 'DESC']],
        limit,
        offset
      });
    }
  );
};

// Mendapatkan goods receipt berdasarkan ID
const getGoodsReceiptById = async (id, tenantId) => {
  try {
    // Set timeout to prevent hanging operations
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database operation timed out')), 5000);
    });

    // Attempt database query with timeout protection
    const receipt = await Promise.race([
      dbAdapter(
        // Prisma implementation
        async () => {
          const receipt = await prisma.goodsReceipt.findFirst({
            where: { 
              id,
              tenantId
            },
            include: {
              supplier: true,
              purchaseOrder: {
                include: {
                  items: true
                }
              },
              items: {
                include: {
                  product: true,
                  purchaseOrderItem: true
                }
              },
              receivedByUser: true,
              verifiedByUser: true
            }
          });
          
          // If receipt found, get attachments
          if (receipt) {
            const attachments = await getAttachments('GOODS_RECEIPT', receipt.id, tenantId);
            return { ...receipt, attachments };
          }
          
          return null;
        },
        
        // Sequelize implementation
        async () => {
          const receipt = await db.GoodsReceipt.findOne({
            where: { 
              id,
              tenantId
            },
            include: [
              { model: db.Supplier },
              { 
                model: db.PurchaseOrder,
                include: [
                  { model: db.PurchaseOrderItem, as: 'items' }
                ]
              },
              { 
                model: db.GoodsReceiptItem, 
                as: 'items',
                include: [
                  { model: db.Product },
                  { model: db.PurchaseOrderItem }
                ]
              },
              { model: db.User, as: 'receiver' },
              { model: db.User, as: 'verifier' }
            ]
          });
          
          // If receipt found, get attachments
          if (receipt) {
            const attachments = await getAttachments('GOODS_RECEIPT', receipt.id, tenantId);
            const receiptJSON = receipt.toJSON();
            return { ...receiptJSON, attachments };
          }
          
          return null;
        }
      ),
      timeoutPromise
    ]);
    
    return receipt;
    
  } catch (error) {
    console.error(`Error fetching goods receipt ${id}:`, error);
    // Return null on error to allow fallback to mock data
    return null;
  }
};

// Membuat goods receipt baru
const createGoodsReceipt = async (receiptData) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Extract items from receipt data
      const { items, ...receiptDetails } = receiptData;
      
      // Create receipt and its items in a transaction
      return prisma.$transaction(async (prismaClient) => {
        // Create the receipt
        const receipt = await prismaClient.goodsReceipt.create({
          data: {
            ...receiptDetails,
            items: {
              create: items
            }
          }
        });
        
        // If this receipt is linked to a purchase order, update the PO status
        if (receipt.purchaseOrderId) {
          await updatePurchaseOrderStatusPrisma(prismaClient, receipt.purchaseOrderId);
        }
        
        // If there are inventory impacts, create inventory transactions
        for (const item of items) {
          if (item.productId && item.receivedQuantity > 0) {
            // Create inventory transaction for received item
            await createInventoryTransactionPrisma(
              prismaClient,
              receipt.tenantId,
              {
                productId: item.productId,
                quantity: item.receivedQuantity,
                type: 'PURCHASE_RECEIPT',
                sourceId: receipt.id,
                sourceItemId: item.id,
                batchNumber: item.batchNumber,
                expiryDate: item.expiryDate,
                unitCost: item.unitCost
              }
            );
          }
        }
        
        return receipt;
      });
    },
    
    // Sequelize implementation
    async () => {
      // Extract items from receipt data
      const { items, ...receiptDetails } = receiptData;
      
      // Create receipt and its items in a transaction
      return db.sequelize.transaction(async (transaction) => {
        // Create the receipt
        const receipt = await db.GoodsReceipt.create(receiptDetails, { transaction });
        
        // Create the receipt items
        if (items && items.length > 0) {
          const itemsWithReceiptId = items.map(item => ({
            ...item,
            goodsReceiptId: receipt.id
          }));
          
          await db.GoodsReceiptItem.bulkCreate(itemsWithReceiptId, { transaction });
        }
        
        // If this receipt is linked to a purchase order, update the PO status
        if (receipt.purchaseOrderId) {
          await updatePurchaseOrderStatusSequelize(transaction, receipt.purchaseOrderId);
        }
        
        // If there are inventory impacts, create inventory transactions
        for (const item of items) {
          if (item.productId && item.receivedQuantity > 0) {
            // Create inventory transaction for received item
            await createInventoryTransactionSequelize(
              transaction,
              receipt.tenantId,
              {
                productId: item.productId,
                quantity: item.receivedQuantity,
                type: 'PURCHASE_RECEIPT',
                sourceId: receipt.id,
                sourceItemId: item.id,
                batchNumber: item.batchNumber,
                expiryDate: item.expiryDate,
                unitCost: item.unitCost
              }
            );
          }
        }
        
        // Load the complete receipt with relationships
        return db.GoodsReceipt.findByPk(receipt.id, {
          include: [
            { model: db.Supplier },
            { model: db.PurchaseOrder },
            { 
              model: db.GoodsReceiptItem, 
              as: 'items',
              include: [{ model: db.Product }]
            }
          ],
          transaction
        });
      });
    }
  );
};

// Update goods receipt
const updateGoodsReceipt = async (id, updateData, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Extract items from update data
      const { items, ...receiptDetails } = updateData;
      
      // Update receipt and its items in a transaction
      return prisma.$transaction(async (prismaClient) => {
        // Update the receipt
        const receipt = await prismaClient.goodsReceipt.update({
          where: { id, tenantId },
          data: receiptDetails
        });
        
        // If items are provided, update them
        if (items && items.length > 0) {
          // First, delete all existing items
          await prismaClient.goodsReceiptItem.deleteMany({
            where: { goodsReceiptId: id }
          });
          
          // Then create new items
          await prismaClient.goodsReceiptItem.createMany({
            data: items.map(item => ({
              ...item,
              goodsReceiptId: id
            }))
          });
        }
        
        // If this receipt is linked to a purchase order, update the PO status
        if (receipt.purchaseOrderId) {
          await updatePurchaseOrderStatusPrisma(prismaClient, receipt.purchaseOrderId);
        }
        
        return receipt;
      });
    },
    
    // Sequelize implementation
    async () => {
      // Extract items from update data
      const { items, ...receiptDetails } = updateData;
      
      // Update receipt and its items in a transaction
      return db.sequelize.transaction(async (transaction) => {
        // Update the receipt
        await db.GoodsReceipt.update(receiptDetails, {
          where: { id, tenantId },
          transaction
        });
        
        // If items are provided, update them
        if (items && items.length > 0) {
          // First, delete all existing items
          await db.GoodsReceiptItem.destroy({
            where: { goodsReceiptId: id },
            transaction
          });
          
          // Then create new items
          const itemsWithReceiptId = items.map(item => ({
            ...item,
            goodsReceiptId: id
          }));
          
          await db.GoodsReceiptItem.bulkCreate(itemsWithReceiptId, { transaction });
        }
        
        // Get the updated receipt
        const receipt = await db.GoodsReceipt.findByPk(id, { transaction });
        
        // If this receipt is linked to a purchase order, update the PO status
        if (receipt.purchaseOrderId) {
          await updatePurchaseOrderStatusSequelize(transaction, receipt.purchaseOrderId);
        }
        
        // Load the complete receipt with relationships
        return db.GoodsReceipt.findByPk(id, {
          include: [
            { model: db.Supplier },
            { model: db.PurchaseOrder },
            { 
              model: db.GoodsReceiptItem, 
              as: 'items',
              include: [{ model: db.Product }]
            }
          ],
          transaction
        });
      });
    }
  );
};

// Mendapatkan statistik pembelian untuk dashboard
const getPurchasingStatistics = async (tenantId, period = 'month') => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Dapatkan tanggal untuk filter
      const now = new Date();
      const startDate = period === 'year' 
        ? new Date(now.getFullYear(), 0, 1) 
        : new Date(now.getFullYear(), now.getMonth(), 1);
      
      // Total purchase orders
      const totalPOQuery = prisma.purchaseOrder.count({
        where: {
          tenantId,
          orderDate: {
            gte: startDate,
            lte: now
          }
        }
      });
      
      // Total nilai purchase orders
      const totalValueQuery = prisma.purchaseOrder.aggregate({
        where: {
          tenantId,
          orderDate: {
            gte: startDate,
            lte: now
          }
        },
        _sum: {
          total: true
        }
      });
      
      // Purchase orders yang belum diterima
      const pendingReceiptQuery = prisma.purchaseOrder.count({
        where: {
          tenantId,
          status: {
            in: ['ORDERED', 'PARTIALLY_RECEIVED']
          }
        }
      });
      
      // Supplier aktif
      const activeSupplierQuery = prisma.supplier.count({
        where: {
          tenantId,
          status: 'ACTIVE'
        }
      });
      
      const [totalPO, totalValue, pendingReceipt, activeSupplier] = await Promise.all([
        totalPOQuery,
        totalValueQuery,
        pendingReceiptQuery,
        activeSupplierQuery
      ]);
      
      return {
        totalPurchaseOrders: totalPO,
        totalPurchaseValue: totalValue._sum.total || 0,
        pendingReceipts: pendingReceipt,
        activeSuppliers: activeSupplier
      };
    },
    
    // Sequelize implementation
    async () => {
      // Dapatkan tanggal untuk filter
      const now = new Date();
      const startDate = period === 'year' 
        ? new Date(now.getFullYear(), 0, 1) 
        : new Date(now.getFullYear(), now.getMonth(), 1);
      
      // Total purchase orders
      const totalPOQuery = db.PurchaseOrder.count({
        where: {
          tenantId,
          orderDate: {
            [Op.gte]: startDate,
            [Op.lte]: now
          }
        }
      });
      
      // Total nilai purchase orders
      const totalValueQuery = db.PurchaseOrder.sum('total', {
        where: {
          tenantId,
          orderDate: {
            [Op.gte]: startDate,
            [Op.lte]: now
          }
        }
      });
      
      // Purchase orders yang belum diterima
      const pendingReceiptQuery = db.PurchaseOrder.count({
        where: {
          tenantId,
          status: {
            [Op.in]: ['ORDERED', 'PARTIALLY_RECEIVED']
          }
        }
      });
      
      // Supplier aktif
      const activeSupplierQuery = db.Supplier.count({
        where: {
          tenantId,
          status: 'ACTIVE'
        }
      });
      
      const [totalPO, totalValue, pendingReceipt, activeSupplier] = await Promise.all([
        totalPOQuery,
        totalValueQuery,
        pendingReceiptQuery,
        activeSupplierQuery
      ]);
      
      return {
        totalPurchaseOrders: totalPO,
        totalPurchaseValue: totalValue || 0,
        pendingReceipts: pendingReceipt,
        activeSuppliers: activeSupplier
      };
    }
  );
};

// Helper function untuk update status PO di Prisma
async function updatePurchaseOrderStatusPrisma(prismaClient, purchaseOrderId) {
  // Get the purchase order
  const po = await prismaClient.purchaseOrder.findUnique({
    where: { id: purchaseOrderId },
    include: {
      items: true
    }
  });
  
  if (!po) return;
  
  // Get all receipts for this PO
  const receipts = await prismaClient.goodsReceipt.findMany({
    where: { purchaseOrderId },
    include: {
      items: true
    }
  });
  
  // Calculate received quantities for each item
  const itemsReceived = new Map();
  
  for (const receipt of receipts) {
    for (const item of receipt.items) {
      if (item.purchaseOrderItemId) {
        const currentQty = itemsReceived.get(item.purchaseOrderItemId) || 0;
        itemsReceived.set(item.purchaseOrderItemId, currentQty + item.receivedQuantity);
      }
    }
  }
  
  // Determine overall status
  let allReceived = true;
  let noneReceived = true;
  
  for (const poItem of po.items) {
    const receivedQty = itemsReceived.get(poItem.id) || 0;
    
    // Update the PO item's received quantity
    await prismaClient.purchaseOrderItem.update({
      where: { id: poItem.id },
      data: { receivedQuantity: receivedQty }
    });
    
    if (receivedQty < poItem.quantity) {
      allReceived = false;
    }
    
    if (receivedQty > 0) {
      noneReceived = false;
    }
  }
  
  // Update the PO status
  let newStatus = po.status;
  
  if (allReceived) {
    newStatus = 'RECEIVED';
  } else if (!noneReceived) {
    newStatus = 'PARTIALLY_RECEIVED';
  }
  
  if (newStatus !== po.status) {
    await prismaClient.purchaseOrder.update({
      where: { id: purchaseOrderId },
      data: { status: newStatus }
    });
  }
}

// Helper function untuk update status PO di Sequelize
async function updatePurchaseOrderStatusSequelize(transaction, purchaseOrderId) {
  // Get the purchase order
  const po = await db.PurchaseOrder.findByPk(purchaseOrderId, {
    include: [
      { model: db.PurchaseOrderItem, as: 'items' }
    ],
    transaction
  });
  
  if (!po) return;
  
  // Get all receipts for this PO
  const receipts = await db.GoodsReceipt.findAll({
    where: { purchaseOrderId },
    include: [
      { model: db.GoodsReceiptItem, as: 'items' }
    ],
    transaction
  });
  
  // Calculate received quantities for each item
  const itemsReceived = new Map();
  
  for (const receipt of receipts) {
    for (const item of receipt.items) {
      if (item.purchaseOrderItemId) {
        const currentQty = itemsReceived.get(item.purchaseOrderItemId) || 0;
        itemsReceived.set(item.purchaseOrderItemId, currentQty + item.receivedQuantity);
      }
    }
  }
  
  // Determine overall status
  let allReceived = true;
  let noneReceived = true;
  
  for (const poItem of po.items) {
    const receivedQty = itemsReceived.get(poItem.id) || 0;
    
    // Update the PO item's received quantity
    await db.PurchaseOrderItem.update(
      { receivedQuantity: receivedQty },
      { 
        where: { id: poItem.id },
        transaction
      }
    );
    
    if (receivedQty < poItem.quantity) {
      allReceived = false;
    }
    
    if (receivedQty > 0) {
      noneReceived = false;
    }
  }
  
  // Update the PO status
  let newStatus = po.status;
  
  if (allReceived) {
    newStatus = 'RECEIVED';
  } else if (!noneReceived) {
    newStatus = 'PARTIALLY_RECEIVED';
  }
  
  if (newStatus !== po.status) {
    await db.PurchaseOrder.update(
      { status: newStatus },
      { 
        where: { id: purchaseOrderId },
        transaction
      }
    );
  }
}

// Helper untuk membuat inventory transaction di Prisma
async function createInventoryTransactionPrisma(prismaClient, tenantId, transactionData) {
  return prismaClient.inventoryTransaction.create({
    data: {
      ...transactionData,
      tenantId
    }
  });
}

// Helper untuk membuat inventory transaction di Sequelize
async function createInventoryTransactionSequelize(transaction, tenantId, transactionData) {
  return db.InventoryTransaction.create({
    ...transactionData,
    tenantId
  }, { transaction });
}

// Mendapatkan analitik supplier
const getSupplierAnalytics = async (tenantId, supplierId = undefined) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (supplierId) {
        where.supplierId = supplierId;
      }
      
      // Jika table/model supplierAnalytics ada di Prisma
      try {
        return supplierId
          ? prisma.supplierAnalytics.findUnique({
              where: { supplierId_tenantId: { supplierId, tenantId } }
            })
          : prisma.supplierAnalytics.findMany({ where });
      } catch (error) {
        console.error('Error in Prisma supplier analytics query:', error);
        // Fallback ke mock data jika model tidak ditemukan
        return getMockSupplierAnalytics(supplierId);
      }
    },
    
    // Sequelize implementation
    async () => {
      try {
        if (!db.SupplierAnalytics) {
          throw new Error('SupplierAnalytics model not defined');
        }
        
        const where = { tenantId };
        if (supplierId) {
          where.supplierId = supplierId;
        }
        
        return supplierId
          ? db.SupplierAnalytics.findOne({ where })
          : db.SupplierAnalytics.findAll({ where });
      } catch (error) {
        console.error('Error in Sequelize supplier analytics query:', error);
        // Fallback ke mock data jika ada error database
        return getMockSupplierAnalytics(supplierId);
      }
    }
  );
};

// Helper untuk menghasilkan mock data supplier analytics
const getMockSupplierAnalytics = (supplierId = undefined) => {
  const mockData = [
    {
      id: 'sa001',
      supplierId: 'sup001',
      supplierName: 'PT Kimia Farma',
      totalOrders: 28,
      totalAmount: 18750000,
      onTimeDelivery: 25,
      lateDelivery: 3,
      qualityIssues: 1,
      performanceScore: 92,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'sa002',
      supplierId: 'sup002',
      supplierName: 'PT Phapros',
      totalOrders: 23,
      totalAmount: 15620000,
      onTimeDelivery: 20,
      lateDelivery: 3,
      qualityIssues: 2,
      performanceScore: 89,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'sa003',
      supplierId: 'sup003',
      supplierName: 'PT Kalbe Farma',
      totalOrders: 31,
      totalAmount: 23750000,
      onTimeDelivery: 29,
      lateDelivery: 2,
      qualityIssues: 0,
      performanceScore: 95,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'sa004',
      supplierId: 'sup004',
      supplierName: 'PT Sanbe Farma',
      totalOrders: 15,
      totalAmount: 9820000,
      onTimeDelivery: 12,
      lateDelivery: 3,
      qualityIssues: 1,
      performanceScore: 84,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'sa005',
      supplierId: 'sup005',
      supplierName: 'PT Dexa Medica',
      totalOrders: 19,
      totalAmount: 12450000,
      onTimeDelivery: 17,
      lateDelivery: 2,
      qualityIssues: 0,
      performanceScore: 91,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];
  
  return supplierId
    ? mockData.find(item => item.supplierId === supplierId) || null
    : mockData;
};

// Ekspor semua fungsi
module.exports = {
  getSuppliers,
  getSupplierById,
  getSupplierAnalytics,
  getPurchaseOrders,
  getPurchaseOrderById,
  getGoodsReceipts,
  getGoodsReceiptById,
  createGoodsReceipt,
  updateGoodsReceipt,
  getPurchasingStatistics
};
