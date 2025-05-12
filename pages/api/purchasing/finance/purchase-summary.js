import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import db from '../../../../server/sequelize/models';
import { Op } from 'sequelize';

const { PurchaseOrder, PurchaseOrderItem, Supplier, Product, FinanceAccount, FinanceTransaction, sequelize } = db;

// Mock data untuk fallback (mengikuti pola "Data Mock First")
const mockFinanceData = {
  summary: {
    totalPurchases: 156845000,
    currentMonth: 38750000,
    previousMonth: 36200000,
    growth: 7.0,
    pendingPayments: 18350000,
    completedPayments: 20400000,
    avgOrderValue: 3240000
  },
  monthly: [
    { month: 'Jan', value: 22500000 },
    { month: 'Feb', value: 28350000 },
    { month: 'Mar', value: 32180000 },
    { month: 'Apr', value: 36200000 },
    { month: 'Mei', value: 38750000 }
  ],
  categories: [
    { name: 'Obat Keras', value: 15340000 },
    { name: 'Obat Bebas', value: 9845000 },
    { name: 'Vitamin & Suplemen', value: 7250000 },
    { name: 'Alat Kesehatan', value: 4050000 },
    { name: 'Kosmetik Medis', value: 2265000 }
  ],
  suppliers: [
    { name: 'PT Kimia Farma', value: 12580000 },
    { name: 'PT Kalbe Farma', value: 9850000 },
    { name: 'PT Tempo Scan Pacific', value: 7180000 },
    { name: 'PT Indofarma', value: 5240000 },
    { name: 'Lainnya', value: 3900000 }
  ],
  pendingOrders: [
    { id: 'po-mock-f1', number: 'PO-20250501-001', supplier: 'PT Kimia Farma', date: new Date(new Date().setDate(new Date().getDate() - 5)), amount: 8240000, status: 'pending' },
    { id: 'po-mock-f2', number: 'PO-20250505-002', supplier: 'PT Kalbe Farma', date: new Date(new Date().setDate(new Date().getDate() - 3)), amount: 6350000, status: 'partial' },
    { id: 'po-mock-f3', number: 'PO-20250508-003', supplier: 'PT Tempo Scan Pacific', date: new Date(new Date().setDate(new Date().getDate() - 1)), amount: 3760000, status: 'pending' }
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
  
  try {
    const today = new Date();
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const previousMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const previousMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
    
    // 1. Mendapatkan data summary pembelian
    // Total pembelian (all time)
    const totalPurchases = await PurchaseOrder.sum('totalAmount', {
      where: { 
        tenantId,
        status: {
          [Op.in]: ['approved', 'completed', 'received']
        }
      }
    }) || 0;
    
    // Total pembelian bulan ini
    const currentMonth = await PurchaseOrder.sum('totalAmount', {
      where: { 
        tenantId,
        orderDate: {
          [Op.gte]: currentMonthStart
        },
        status: {
          [Op.in]: ['approved', 'completed', 'received']
        }
      }
    }) || 0;
    
    // Total pembelian bulan lalu
    const previousMonth = await PurchaseOrder.sum('totalAmount', {
      where: { 
        tenantId,
        orderDate: {
          [Op.gte]: previousMonthStart,
          [Op.lt]: currentMonthStart
        },
        status: {
          [Op.in]: ['approved', 'completed', 'received']
        }
      }
    }) || 0;
    
    // Hitung pertumbuhan
    const growth = previousMonth > 0
      ? ((currentMonth - previousMonth) / previousMonth) * 100
      : 0;
    
    // Total pembayaran pending
    const pendingPayments = await PurchaseOrder.sum('totalAmount', {
      where: { 
        tenantId,
        status: 'approved',
        paymentStatus: {
          [Op.or]: ['pending', 'partial']
        }
      }
    }) || 0;
    
    // Total pembayaran selesai
    const completedPayments = await PurchaseOrder.sum('totalAmount', {
      where: { 
        tenantId,
        paymentStatus: 'completed'
      }
    }) || 0;
    
    // Rata-rata nilai order
    const totalOrderCount = await PurchaseOrder.count({
      where: { 
        tenantId,
        status: {
          [Op.in]: ['approved', 'completed', 'received']
        }
      }
    });
    
    const avgOrderValue = totalOrderCount > 0
      ? totalPurchases / totalOrderCount
      : 0;
    
    // 2. Mendapatkan data pembelian per bulan (6 bulan terakhir)
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = monthDate.toLocaleString('id-ID', { month: 'short' });
      last6Months.push({
        date: monthDate,
        name: monthName
      });
    }
    
    const monthlyData = await Promise.all(
      last6Months.map(async (month) => {
        const monthStart = new Date(month.date);
        const monthEnd = new Date(month.date.getFullYear(), month.date.getMonth() + 1, 0);
        
        const value = await PurchaseOrder.sum('totalAmount', {
          where: { 
            tenantId,
            orderDate: {
              [Op.between]: [monthStart, monthEnd]
            },
            status: {
              [Op.in]: ['approved', 'completed', 'received']
            }
          }
        }) || 0;
        
        return {
          month: month.name,
          value
        };
      })
    );
    
    // 3. Mendapatkan data pembelian per kategori (bulan ini)
    const categoriesData = await PurchaseOrderItem.findAll({
      attributes: [
        [sequelize.col('product.category'), 'category'],
        [sequelize.fn('SUM', sequelize.literal('quantity * buy_price')), 'total']
      ],
      include: [
        {
          model: Product,
          as: 'product',
          attributes: [],
          where: { tenantId }
        },
        {
          model: PurchaseOrder,
          as: 'purchaseOrder',
          attributes: [],
          where: {
            tenantId,
            orderDate: {
              [Op.gte]: currentMonthStart
            },
            status: {
              [Op.in]: ['approved', 'completed', 'received']
            }
          }
        }
      ],
      group: [sequelize.col('product.category')],
      raw: true
    });
    
    // 4. Mendapatkan data pembelian per supplier (bulan ini)
    const suppliersData = await PurchaseOrder.findAll({
      attributes: [
        [sequelize.col('supplier.name'), 'supplier'],
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'total']
      ],
      include: [
        {
          model: Supplier,
          as: 'supplier',
          attributes: []
        }
      ],
      where: {
        tenantId,
        orderDate: {
          [Op.gte]: currentMonthStart
        },
        status: {
          [Op.in]: ['approved', 'completed', 'received']
        }
      },
      group: [sequelize.col('supplier.name')],
      raw: true
    });
    
    // 5. Mendapatkan daftar order yang pembayarannya belum selesai
    const pendingOrders = await PurchaseOrder.findAll({
      where: { 
        tenantId,
        status: {
          [Op.in]: ['approved', 'completed', 'received']
        },
        paymentStatus: {
          [Op.or]: ['pending', 'partial']
        }
      },
      include: [
        {
          model: Supplier,
          as: 'supplier',
          attributes: ['name']
        }
      ],
      order: [['orderDate', 'DESC']],
      limit: 10
    });
    
    // Return data keuangan purchasing
    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalPurchases,
          currentMonth,
          previousMonth,
          growth: parseFloat(growth.toFixed(1)),
          pendingPayments,
          completedPayments,
          avgOrderValue: parseFloat(avgOrderValue.toFixed(0))
        },
        monthly: monthlyData,
        categories: categoriesData.map(item => ({
          name: item.category || 'Tidak Dikategorikan',
          value: parseFloat(item.total)
        })),
        suppliers: suppliersData.map(item => ({
          name: item.supplier,
          value: parseFloat(item.total)
        })),
        pendingOrders: pendingOrders.map(order => ({
          id: order.id,
          number: order.orderNumber,
          supplier: order.supplier ? order.supplier.name : 'Tidak Diketahui',
          date: order.orderDate,
          amount: order.totalAmount,
          status: order.paymentStatus
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching purchasing finance data:', error);
    
    // Fallback ke mock data jika query database gagal (pola "Data Mock First")
    return res.status(200).json({
      success: true,
      data: mockFinanceData,
      isMockData: true // Marker untuk UI bahwa ini adalah data mock
    });
  }
}
