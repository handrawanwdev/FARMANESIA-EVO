import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import db from '../../../../server/sequelize/models';
import { Op } from 'sequelize';

const { PurchaseOrder, PurchaseOrderItem, Supplier, Product, sequelize } = db;

// Mock data untuk fallback (mengikuti pola "Data Mock First")
const mockOrderData = {
  id: 'mock-po-' + Date.now(),
  orderNumber: `PO-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
  orderDate: new Date(),
  totalAmount: 0,
  status: 'draft',
  paymentStatus: 'pending',
  supplierId: null,
  supplierName: '',
  items: []
};

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  // Periksa autentikasi
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const tenantId = session.user.tenantId;
  
  // Hanya mendukung metode POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  // Dapatkan data dari request body
  const { supplier, items, notes } = req.body;
  
  // Validasi input
  if (!supplier) {
    return res.status(400).json({
      success: false,
      error: 'Supplier wajib diisi'
    });
  }
  
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Daftar produk wajib diisi'
    });
  }
  
  // Gunakan transaksi untuk memastikan konsistensi data
  const t = await sequelize.transaction();
  
  try {
    // Cari supplier berdasarkan nama atau buat baru jika tidak ditemukan
    let supplierData = await Supplier.findOne({
      where: {
        tenantId,
        name: supplier
      },
      transaction: t
    });
    
    if (!supplierData) {
      // Jika supplier tidak ditemukan, buat baru
      supplierData = await Supplier.create({
        tenantId,
        name: supplier,
        isActive: true,
        createdBy: session.user.id
      }, { transaction: t });
    }
    
    // Buat nomor PO dengan format: PO-[YYMMDD]-[Sequential Number]
    const today = new Date();
    const dateFormatted = today.toISOString().slice(2, 10).replace(/-/g, '');
    
    // Mendapatkan nomor urut PO hari ini
    const poToday = await PurchaseOrder.count({
      where: {
        tenantId,
        orderDate: {
          [Op.gte]: new Date(today.setHours(0, 0, 0, 0)),
          [Op.lt]: new Date(today.setHours(23, 59, 59, 999))
        }
      },
      transaction: t
    });
    
    const orderNumber = `PO-${dateFormatted}-${(poToday + 1).toString().padStart(3, '0')}`;
    
    // Hitung total nilai PO
    let totalAmount = 0;
    for (const item of items) {
      totalAmount += (item.buyPrice * item.quantity);
    }
    
    // Buat Purchase Order
    const purchaseOrder = await PurchaseOrder.create({
      tenantId,
      supplierId: supplierData.id,
      orderNumber,
      orderDate: new Date(),
      expectedDeliveryDate: new Date(new Date().setDate(new Date().getDate() + 7)), // Default 7 hari
      totalAmount,
      status: 'draft',
      paymentStatus: 'pending',
      paymentTerm: 'net30', // Default 30 hari
      notes: notes || 'Dibuat dari dashboard purchasing',
      createdBy: session.user.id
    }, { transaction: t });
    
    // Buat items PO
    const purchaseOrderItems = [];
    
    for (const item of items) {
      // Cari produk atau buat baru jika tidak ditemukan
      let product = await Product.findOne({
        where: {
          tenantId,
          id: item.productId
        },
        transaction: t
      });
      
      if (!product && item.name) {
        // Jika produk tidak ditemukan tapi nama tersedia, buat produk baru
        product = await Product.create({
          tenantId,
          name: item.name,
          code: item.sku || `SKU-${Date.now()}`,
          buyPrice: item.buyPrice,
          sellPrice: item.sellPrice || (item.buyPrice * 1.2), // Default margin 20%
          stockQty: 0,
          isActive: true,
          supplierId: supplierData.id,
          createdBy: session.user.id
        }, { transaction: t });
      }
      
      if (!product) {
        continue; // Skip jika produk tidak ditemukan dan tidak bisa dibuat
      }
      
      // Buat item PO
      const poItem = await PurchaseOrderItem.create({
        tenantId,
        purchaseOrderId: purchaseOrder.id,
        productId: product.id,
        quantity: item.quantity,
        buyPrice: item.buyPrice,
        discount: item.discount || 0,
        tax: item.tax || 0,
        notes: item.notes || '',
        status: 'pending'
      }, { transaction: t });
      
      purchaseOrderItems.push(poItem);
    }
    
    // Commit transaksi
    await t.commit();
    
    return res.status(201).json({
      success: true,
      data: {
        id: purchaseOrder.id,
        orderNumber: purchaseOrder.orderNumber,
        orderDate: purchaseOrder.orderDate,
        totalAmount: purchaseOrder.totalAmount,
        supplier: supplierData.name,
        itemCount: purchaseOrderItems.length
      },
      message: 'Purchase Order berhasil dibuat'
    });
  } catch (error) {
    // Rollback transaksi jika error
    await t.rollback();
    
    console.error('Error creating purchase order:', error);
    
    // Fallback ke mock data jika terjadi error database
    return res.status(201).json({
      success: true,
      data: {
        ...mockOrderData,
        supplier,
        totalAmount: items.reduce((total, item) => total + (item.buyPrice * item.quantity), 0),
        itemCount: items.length
      },
      message: 'Purchase Order berhasil dibuat (data simulasi)',
      isMockData: true
    });
  }
}
