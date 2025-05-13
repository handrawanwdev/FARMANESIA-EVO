import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import db from '../../../../server/sequelize/models';
import { Op } from 'sequelize';

const { PurchaseOrder, Supplier, Product, StockMovement, sequelize } = db;

// Mock data untuk fallback (mengikuti pola "Data Mock First")
const mockDashboardData = {
  totalValue: {
    current: 45250000,
    previous: 42800000,
    growth: 5.7,
    recentOrders: [
      { id: 'po-mock-1', date: new Date(), total: 8500000, supplier: 'PT Kimia Farma' },
      { id: 'po-mock-2', date: new Date(new Date().setDate(new Date().getDate() - 1)), total: 6300000, supplier: 'PT Kalbe Farma' },
      { id: 'po-mock-3', date: new Date(new Date().setDate(new Date().getDate() - 3)), total: 12450000, supplier: 'PT Tempo Scan Pacific' }
    ]
  },
  lowStock: {
    critical: 12,
    warning: 28,
    items: [
      { id: 'mock-prod-1', name: 'Paracetamol 500mg', sku: 'PARA500', stock: 15, minStock: 40, supplier: 'PT Kimia Farma' },
      { id: 'mock-prod-2', name: 'Amoxicillin 500mg', sku: 'AMOX500', stock: 8, minStock: 30, supplier: 'PT Kalbe Farma' },
      { id: 'mock-prod-3', name: 'Vitamin C 1000mg', sku: 'VITC1000', stock: 5, minStock: 25, supplier: 'PT Tempo Scan Pacific' },
      { id: 'mock-prod-4', name: 'Simvastatin 10mg', sku: 'SIMV10', stock: 12, minStock: 35, supplier: 'PT Kimia Farma' },
      { id: 'mock-prod-5', name: 'Metformin 500mg', sku: 'METF500', stock: 10, minStock: 40, supplier: 'PT Kalbe Farma' }
    ]
  },
  defekta: [
    { id: 'def-mock-1', name: 'Paracetamol 500mg', sku: 'PARA500', quantity: 50, price: 25000, supplier: 'PT Kimia Farma', priority: 'high' },
    { id: 'def-mock-2', name: 'Amoxicillin 500mg', sku: 'AMOX500', quantity: 30, price: 45000, supplier: 'PT Kalbe Farma', priority: 'high' },
    { id: 'def-mock-3', name: 'Vitamin C 1000mg', sku: 'VITC1000', quantity: 25, price: 120000, supplier: 'PT Tempo Scan Pacific', priority: 'medium' },
    { id: 'def-mock-4', name: 'Simvastatin 10mg', sku: 'SIMV10', quantity: 35, price: 15000, supplier: 'PT Kimia Farma', priority: 'medium' },
    { id: 'def-mock-5', name: 'Metformin 500mg', sku: 'METF500', quantity: 40, price: 12000, supplier: 'PT Kalbe Farma', priority: 'low' },
    { id: 'def-mock-6', name: 'Vitamin B Complex', sku: 'VITB', quantity: 20, price: 85000, supplier: 'PT Indofarma', priority: 'low' },
    { id: 'def-mock-7', name: 'Cetirizine 10mg', sku: 'CETI10', quantity: 45, price: 18000, supplier: 'PT Tempo Scan Pacific', priority: 'medium' },
    { id: 'def-mock-8', name: 'Ibuprofen 400mg', sku: 'IBU400', quantity: 40, price: 22000, supplier: 'PT Kimia Farma', priority: 'medium' }
  ],
  supplierPerformance: [
    { name: 'PT Kimia Farma', onTimeDelivery: 95, qualityScore: 92, totalOrders: 24 },
    { name: 'PT Kalbe Farma', onTimeDelivery: 92, qualityScore: 96, totalOrders: 18 },
    { name: 'PT Tempo Scan Pacific', onTimeDelivery: 88, qualityScore: 90, totalOrders: 15 },
    { name: 'PT Indofarma', onTimeDelivery: 85, qualityScore: 87, totalOrders: 10 }
  ]
};

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  // Periksa autentikasi
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const tenantId = session.user.tenantId;
  
  // Hanya mendukung metode GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  // Ekstrak parameter dari query (jika diperlukan)
  const { period = '30' } = req.query; // Default 30 hari
  const periodDays = parseInt(period);
  
  try {
    // 1. Kalkulasi Total Nilai Pembelian
    const currentPeriodStart = new Date();
    currentPeriodStart.setDate(currentPeriodStart.getDate() - periodDays);
    
    const previousPeriodStart = new Date(currentPeriodStart);
    previousPeriodStart.setDate(previousPeriodStart.getDate() - periodDays);
    
    // Query untuk periode saat ini
    const currentPeriodTotal = await PurchaseOrder.sum('totalAmount', {
      where: {
        tenantId,
        orderDate: {
          [Op.gte]: currentPeriodStart
        },
        status: {
          [Op.in]: ['approved', 'completed', 'received']
        }
      }
    }) || 0;
    
    // Query untuk periode sebelumnya
    const previousPeriodTotal = await PurchaseOrder.sum('totalAmount', {
      where: {
        tenantId,
        orderDate: {
          [Op.gte]: previousPeriodStart,
          [Op.lt]: currentPeriodStart
        },
        status: {
          [Op.in]: ['approved', 'completed', 'received']
        }
      }
    }) || 0;
    
    // Hitung pertumbuhan
    const growth = previousPeriodTotal > 0
      ? ((currentPeriodTotal - previousPeriodTotal) / previousPeriodTotal) * 100
      : 0;
    
    // Dapatkan pesanan terbaru
    const recentOrders = await PurchaseOrder.findAll({
      where: {
        tenantId,
        orderDate: {
          [Op.gte]: currentPeriodStart
        }
      },
      include: [{
        model: Supplier,
        as: 'supplier',
        attributes: ['name']
      }],
      order: [['orderDate', 'DESC']],
      limit: 5,
      attributes: ['id', 'orderNumber', 'orderDate', 'totalAmount']
    });
    
    // 2. Mendapatkan Produk dengan Stok Menipis
    const products = await Product.findAll({
      where: {
        tenantId,
        isActive: true,
        [Op.or]: [
          sequelize.literal('stock_qty <= min_stock'),
          sequelize.literal('stock_qty <= warn_stock')
        ]
      },
      include: [{
        model: Supplier,
        as: 'productSupplier',
        attributes: ['name']
      }],
      order: [['stockQty', 'ASC']],
      attributes: ['id', 'name', 'code', 'stockQty', 'minStock', 'warnStock']
    });
    
    // Filter produk berdasarkan level stok
    const criticalProducts = products.filter(p => p.stockQty <= p.minStock);
    const warningProducts = products.filter(p => p.stockQty > p.minStock && p.stockQty <= p.warnStock);
    
    // 3. Buat daftar Defekta (produk yang perlu dipesan)
    const defektaItems = products.map(product => {
      // Hitung quantity berdasarkan selisih stok minimum dan stok saat ini
      const orderQuantity = Math.max(product.minStock - product.stockQty, 0);
      const priority = product.stockQty <= product.minStock ? 'high' 
                    : product.stockQty <= product.warnStock ? 'medium' 
                    : 'low';
      
      return {
        id: product.id,
        name: product.name,
        sku: product.code,
        quantity: orderQuantity > 0 ? orderQuantity : 10, // Default ke 10 jika tidak ada selisih
        price: product.buyPrice || 0,
        supplier: product.productSupplier ? product.productSupplier.name : 'Tidak Diketahui',
        priority
      };
    });
    
    // 4. Dapatkan data kinerja supplier
    const supplierPerformance = await Supplier.findAll({
      where: { tenantId },
      include: [{
        model: PurchaseOrder,
        as: 'purchaseOrders',
        attributes: ['id', 'orderDate', 'receivedDate', 'status'],
        required: false,
        where: {
          orderDate: {
            [Op.gte]: new Date(new Date().setDate(new Date().getDate() - 90)) // 90 hari terakhir
          }
        }
      }],
      attributes: ['id', 'name']
    }).then(suppliers => {
      return suppliers.map(supplier => {
        const orders = supplier.purchaseOrders || [];
        const totalOrders = orders.length;
        
        // Hitung pengiriman tepat waktu (kurang dari 7 hari)
        let onTimeCount = 0;
        orders.forEach(order => {
          if (order.receivedDate && order.orderDate) {
            const diffTime = Math.abs(new Date(order.receivedDate) - new Date(order.orderDate));
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays <= 7) {
              onTimeCount++;
            }
          }
        });
        
        // Generate skor kualitas (misalnya berdasarkan jumlah pembelian)
        const qualityScore = Math.min(85 + (totalOrders * 0.5), 98);
        
        const onTimeDelivery = totalOrders > 0 
          ? (onTimeCount / totalOrders) * 100 
          : 0;
        
        return {
          name: supplier.name,
          onTimeDelivery: parseFloat(onTimeDelivery.toFixed(1)),
          qualityScore: parseFloat(qualityScore.toFixed(1)),
          totalOrders
        };
      }).filter(s => s.totalOrders > 0)
        .sort((a, b) => b.totalOrders - a.totalOrders);
    });
    
    // Return data dashboard
    return res.status(200).json({
      success: true,
      data: {
        totalValue: {
          current: currentPeriodTotal,
          previous: previousPeriodTotal,
          growth: parseFloat(growth.toFixed(1)),
          recentOrders: recentOrders.map(order => ({
            id: order.id,
            number: order.orderNumber,
            date: order.orderDate,
            total: order.totalAmount,
            supplier: order.supplier ? order.supplier.name : 'Tidak Diketahui'
          }))
        },
        lowStock: {
          critical: criticalProducts.length,
          warning: warningProducts.length,
          items: [...criticalProducts, ...warningProducts].slice(0, 10).map(product => ({
            id: product.id,
            name: product.name,
            sku: product.code,
            stock: product.stockQty,
            minStock: product.minStock,
            supplier: product.productSupplier ? product.productSupplier.name : 'Tidak Diketahui'
          }))
        },
        defekta: defektaItems,
        supplierPerformance
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    
    // Fallback ke mock data jika query database gagal (pola "Data Mock First")
    return res.status(200).json({
      success: true,
      data: mockDashboardData,
      isMockData: true // Marker untuk UI bahwa ini adalah data mock
    });
  }
}
