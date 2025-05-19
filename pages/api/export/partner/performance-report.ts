import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/models';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { parse, format } from 'date-fns';
import { id } from 'date-fns/locale';
import { logger } from '@/server/monitoring';
import { Op, Sequelize } from 'sequelize';

const apiLogger = logger.child({ service: 'api-partner-performance-report' });

// Interface untuk models Sequelize
interface PartnerInstance {
  id: string;
  name: string;
  type: string;
  region: string;
  status: string;
  createdAt: Date;
  contact?: ContactInstance;
  orders?: TransactionInstance[];
}

interface ContactInstance {
  name: string;
  email: string;
  phone: string;
}

interface TransactionInstance {
  id: string;
  createdAt: Date;
  status: string;
  total: number;
  subtotal: number;
  isPaid: boolean;
  paymentDelay: number;
  items?: TransactionItemInstance[];
}

interface TransactionItemInstance {
  productId: string;
  quantity: number;
  price: number;
  product?: ProductInstance;
}

interface ProductInstance {
  id: string;
  name: string;
  category?: {
    name: string;
  };
}

// Interface untuk response data
interface PartnerReportData {
  metadata: {
    exportDate: string;
    reportType: string;
    dateRange: {
      from: string;
      to: string;
    };
    totalPartners: number;
    activePartners: number;
    totalOrders: number;
    totalRevenue: number;
    exportFormat: string;
    generatedBy: string;
    filters: {
      partnerTypes: string[];
      regions: string[];
      status: string[];
    };
    isLive: boolean;
    isFromMock: boolean;
  };
  partners: FormattedPartner[];
  summary: {
    partnersByType: CategorySummary[];
    partnersByRegion: RegionSummary[];
    revenueMonthlyTrend: MonthlyRevenue[];
    topPerformingPartners: TopPartner[];
    mostOrderedProducts: TopProduct[];
  };
}

interface FormattedPartner {
  id: string;
  name: string;
  type: string;
  region: string;
  joinDate: string;
  status: string;
  contactPerson: string;
  email: string;
  phone: string;
  orders: {
    total: number;
    completed: number;
    canceled: number;
    pending: number;
  };
  revenue: {
    total: number;
    thisMonth: number;
    lastMonth: number;
    growth: number;
  };
  topProducts: {
    id: string;
    name: string;
    quantity: number;
    revenue: number;
  }[];
  paymentStatus: {
    onTime: number;
    delayed: number;
    averagePaymentDays: number;
  };
  lastOrderDate: string | null;
}

interface CategorySummary {
  type: string;
  count: number;
  percentage: number;
  revenue: number;
}

interface RegionSummary {
  region: string;
  count: number;
  percentage: number;
  revenue: number;
}

interface MonthlyRevenue {
  month: string;
  revenue: number;
}

interface TopPartner {
  id: string;
  name: string;
  type: string;
  revenue: number;
}

interface TopProduct {
  id: string;
  name: string;
  quantity: number;
  revenue: number;
}

interface ReportParams {
  startDate?: string;
  endDate?: string;
  partnerTypes?: string[];
  regions?: string[];
  status?: string[];
  limit?: number;
}

const mockPartnerReport = {
  metadata: {
    exportDate: new Date().toISOString(),
    reportType: 'Partner Performance Report',
    dateRange: {
      from: '2025-04-01',
      to: '2025-04-30'
    },
    totalPartners: 78,
    activePartners: 65,
    totalOrders: 1245,
    totalRevenue: 3750450000,
    exportFormat: 'JSON',
    generatedBy: 'System',
    filters: {
      partnerTypes: ['ALL'],
      regions: ['ALL'],
      status: ['ACTIVE']
    },
    isLive: false
  },
  partners: [
    {
      id: 'PTR001',
      name: 'Apotek Sehat Sentosa',
      type: 'PHARMACY',
      region: 'JAKARTA_SELATAN',
      joinDate: '2024-03-15',
      status: 'ACTIVE',
      contactPerson: 'Budi Santoso',
      email: 'info@apoteksehat.com',
      phone: '0812345678',
      orders: {
        total: 58,
        completed: 52,
        canceled: 3,
        pending: 3
      },
      revenue: {
        total: 185750000,
        thisMonth: 45325000,
        lastMonth: 39875000,
        growth: 13.67
      },
      topProducts: [
        { id: 'PRD045', name: 'Vitamin C 1000mg', quantity: 125, revenue: 9375000 },
        { id: 'PRD112', name: 'Amoxicillin 500mg', quantity: 94, revenue: 4230000 },
        { id: 'PRD234', name: 'Masker N95', quantity: 150, revenue: 3750000 }
      ],
      paymentStatus: {
        onTime: 48,
        delayed: 4,
        averagePaymentDays: 7.2
      },
      lastOrderDate: '2025-04-28'
    },
    {
      id: 'PTR002',
      name: 'Klinik Medika Jaya',
      type: 'CLINIC',
      region: 'BANDUNG',
      joinDate: '2024-05-20',
      status: 'ACTIVE',
      contactPerson: 'Dr. Anita Permata',
      email: 'admin@klinikmedika.com',
      phone: '0223456789',
      orders: {
        total: 42,
        completed: 40,
        canceled: 1,
        pending: 1
      },
      revenue: {
        total: 224500000,
        thisMonth: 38750000,
        lastMonth: 42500000,
        growth: -8.82
      },
      topProducts: [
        { id: 'PRD334', name: 'Tensimeter Digital', quantity: 15, revenue: 5250000 },
        { id: 'PRD256', name: 'Stetoskop', quantity: 10, revenue: 4500000 },
        { id: 'PRD187', name: 'Alkohol Swab', quantity: 500, revenue: 3000000 }
      ],
      paymentStatus: {
        onTime: 38,
        delayed: 2,
        averagePaymentDays: 4.5
      },
      lastOrderDate: '2025-04-25'
    },
    {
      id: 'PTR003',
      name: 'Rumah Sakit Harapan',
      type: 'HOSPITAL',
      region: 'SURABAYA',
      joinDate: '2023-11-10',
      status: 'ACTIVE',
      contactPerson: 'Departemen Pengadaan',
      email: 'procurement@rsharapan.co.id',
      phone: '0315678901',
      orders: {
        total: 124,
        completed: 120,
        canceled: 1,
        pending: 3
      },
      revenue: {
        total: 875250000,
        thisMonth: 125750000,
        lastMonth: 112350000,
        growth: 11.93
      },
      topProducts: [
        { id: 'PRD112', name: 'Amoxicillin 500mg', quantity: 850, revenue: 38250000 },
        { id: 'PRD234', name: 'Masker N95', quantity: 5000, revenue: 125000000 },
        { id: 'PRD345', name: 'Sarung Tangan Medis', quantity: 10000, revenue: 75000000 }
      ],
      paymentStatus: {
        onTime: 110,
        delayed: 10,
        averagePaymentDays: 12.8
      },
      lastOrderDate: '2025-04-30'
    }
  ],
  summary: {
    partnersByType: [
      { type: 'PHARMACY', count: 45, percentage: 57.69, revenue: 1750250000 },
      { type: 'CLINIC', count: 20, percentage: 25.64, revenue: 950350000 },
      { type: 'HOSPITAL', count: 8, percentage: 10.26, revenue: 875250000 },
      { type: 'DISTRIBUTOR', count: 5, percentage: 6.41, revenue: 174600000 }
    ],
    partnersByRegion: [
      { region: 'JAKARTA_SELATAN', count: 12, percentage: 15.38, revenue: 750250000 },
      { region: 'JAKARTA_TIMUR', count: 10, percentage: 12.82, revenue: 525300000 },
      { region: 'JAKARTA_BARAT', count: 8, percentage: 10.26, revenue: 450200000 },
      { region: 'JAKARTA_UTARA', count: 7, percentage: 8.97, revenue: 325150000 },
      { region: 'JAKARTA_PUSAT', count: 6, percentage: 7.69, revenue: 310250000 },
      { region: 'BANDUNG', count: 8, percentage: 10.26, revenue: 420300000 },
      { region: 'SURABAYA', count: 10, percentage: 12.82, revenue: 525800000 },
      { region: 'OTHER_REGIONS', count: 17, percentage: 21.79, revenue: 443200000 }
    ],
    revenueMonthlyTrend: [
      { month: '2024-11', revenue: 245750000 },
      { month: '2024-12', revenue: 275300000 },
      { month: '2025-01', revenue: 285150000 },
      { month: '2025-02', revenue: 294250000 },
      { month: '2025-03', revenue: 325150000 },
      { month: '2025-04', revenue: 337500000 }
    ],
    topPerformingPartners: [
      { id: 'PTR003', name: 'Rumah Sakit Harapan', type: 'HOSPITAL', revenue: 875250000 },
      { id: 'PTR008', name: 'Rumah Sakit Sejahtera', type: 'HOSPITAL', revenue: 745300000 },
      { id: 'PTR015', name: 'Apotek Medika Farma', type: 'PHARMACY', revenue: 425150000 },
      { id: 'PTR022', name: 'Klinik Kesehatan Utama', type: 'CLINIC', revenue: 387250000 },
      { id: 'PTR001', name: 'Apotek Sehat Sentosa', type: 'PHARMACY', revenue: 185750000 }
    ],
    mostOrderedProducts: [
      { id: 'PRD234', name: 'Masker N95', quantity: 25780, revenue: 644500000 },
      { id: 'PRD112', name: 'Amoxicillin 500mg', quantity: 10520, revenue: 473400000 },
      { id: 'PRD345', name: 'Sarung Tangan Medis', quantity: 50250, revenue: 376875000 },
      { id: 'PRD045', name: 'Vitamin C 1000mg', quantity: 4250, revenue: 318750000 },
      { id: 'PRD334', name: 'Tensimeter Digital', quantity: 875, revenue: 306250000 }
    ]
  }
};

async function getPartnerReportFromDatabase(params: ReportParams): Promise<any> {
  try {
    const start = params.startDate ? new Date(params.startDate) : new Date(new Date().setDate(1));
    const end = params.endDate ? new Date(params.endDate) : new Date();

    // Menggunakan Sequelize untuk mendapatkan data partner dengan filter
    const partners = await db.Partner.findAll({
      where: {
        ...(params.partnerTypes && params.partnerTypes.length > 0 && !params.partnerTypes.includes('ALL') 
          ? { type: { [Op.in]: params.partnerTypes } } : {}),
        ...(params.regions && params.regions.length > 0 && !params.regions.includes('ALL') 
          ? { region: { [Op.in]: params.regions } } : {}),
        ...(params.status && params.status.length > 0 && !params.status.includes('ALL') 
          ? { status: { [Op.in]: params.status } } : {})
      },
      include: [{
        model: db.Contact,
        as: 'contact',
      }, {
        model: db.Transaction,
        as: 'orders',
        where: {
          createdAt: {
            [Op.between]: [start, end]
          }
        },
        required: false,
        include: [{
          model: db.TransactionItem,
          as: 'items',
          include: [{
            model: db.Product,
            include: [{
              model: db.ProductCategory,
              as: 'category'
            }]
          }]
        }]
      }],
      limit: params.limit || 100
    });

    // Mendapatkan total untuk seluruh database
    const allTransactions = await db.Transaction.findAll({
      where: {
        createdAt: {
          [Op.between]: [start, end]
        }
      },
      attributes: [
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'totalCount'],
        [Sequelize.fn('SUM', Sequelize.col('total')), 'totalRevenue']
      ],
      raw: true
    });

    // Mendapatkan statistik berdasarkan tipe partner
    const partnersByType = await db.Partner.findAll({
      attributes: [
        'type',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        [Sequelize.literal(`100.0 * COUNT(id) / (SELECT COUNT(*) FROM "Partners")`), 'percentage']
      ],
      include: [{
        model: db.Transaction,
        as: 'orders',
        where: {
          createdAt: {
            [Op.between]: [start, end]
          }
        },
        attributes: []
      }],
      group: ['Partner.type'],
      raw: true
    });

    // Mendapatkan statistik berdasarkan wilayah
    const partnersByRegion = await db.Partner.findAll({
      attributes: [
        'region',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        [Sequelize.literal(`100.0 * COUNT(id) / (SELECT COUNT(*) FROM "Partners")`), 'percentage']
      ],
      include: [{
        model: db.Transaction,
        as: 'orders',
        where: {
          createdAt: {
            [Op.between]: [start, end]
          }
        },
        attributes: []
      }],
      group: ['Partner.region'],
      raw: true
    });

    // Ambil detail produk terlaris
    const topProducts = await db.TransactionItem.findAll({
      attributes: [
        'productId',
        [Sequelize.fn('SUM', Sequelize.col('quantity')), 'totalQuantity'],
        [Sequelize.fn('SUM', Sequelize.literal('quantity * price')), 'totalRevenue']
      ],
      include: [{
        model: db.Product,
        attributes: ['id', 'name']
      }, {
        model: db.Transaction,
        as: 'transaction',
        where: {
          createdAt: {
            [Op.between]: [start, end]
          }
        },
        attributes: []
      }],
      group: ['TransactionItem.productId', 'Product.id', 'Product.name'],
      order: [[Sequelize.literal('totalRevenue'), 'DESC']],
      limit: 5,
      raw: true
    }) as unknown as { 
      productId: string;
      'Product.id': string;
      'Product.name': string;
      totalQuantity: string; 
      totalRevenue: string; 
    }[];

    // Mendapatkan partner dengan performa terbaik
    const topPartners = await db.Partner.findAll({
      attributes: [
        'id',
        'name',
        'type',
        [Sequelize.fn('SUM', Sequelize.col('orders.total')), 'revenue']
      ],
      include: [{
        model: db.Transaction,
        as: 'orders',
        where: {
          createdAt: {
            [Op.between]: [start, end]
          }
        },
        attributes: []
      }],
      group: ['Partner.id', 'Partner.name', 'Partner.type'],
      order: [[Sequelize.literal('revenue'), 'DESC']],
      limit: 5,
      raw: true
    });

    // Mendapatkan trend pendapatan bulanan
    const startMonthsAgo = new Date(start);
    startMonthsAgo.setMonth(startMonthsAgo.getMonth() - 5); // 6 bulan terakhir termasuk bulan ini

    const monthlyRevenue = await db.Transaction.findAll({
      attributes: [
        [Sequelize.fn('date_trunc', 'month', Sequelize.col('createdAt')), 'month'],
        [Sequelize.fn('SUM', Sequelize.col('total')), 'revenue']
      ],
      where: {
        createdAt: {
          [Op.between]: [startMonthsAgo, end]
        }
      },
      group: [Sequelize.fn('date_trunc', 'month', Sequelize.col('createdAt'))],
      order: [[Sequelize.literal('month'), 'ASC']],
      raw: true
    });

    // Transformasi data partner untuk report
    const formattedPartners = await Promise.all(partners.map(async (partner: PartnerInstance) => {
      // Menghitung statistik pesanan
      const partnerOrders = partner.orders || [];
      const totalOrders = partnerOrders.length;
      const completedOrders = partnerOrders.filter((order: TransactionInstance) => order.status === 'COMPLETED').length;
      const canceledOrders = partnerOrders.filter((order: TransactionInstance) => order.status === 'CANCELED').length;
      const pendingOrders = partnerOrders.filter((order: TransactionInstance) => order.status === 'PENDING').length;
      
      // Menghitung pendapatan
      const totalRevenue = partnerOrders.reduce((sum: number, order: TransactionInstance) => sum + Number(order.total || 0), 0);
      
      // Menghitung pendapatan bulan ini dan bulan lalu
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDayOfPrevMonth = new Date(firstDayOfMonth.getTime() - 1);
      const firstDayOfPrevMonth = new Date(lastDayOfPrevMonth.getFullYear(), lastDayOfPrevMonth.getMonth(), 1);
      
      const thisMonthRevenue = partnerOrders
        .filter((order: TransactionInstance) => new Date(order.createdAt) >= firstDayOfMonth)
        .reduce((sum: number, order: TransactionInstance) => sum + Number(order.total || 0), 0);
      
      const lastMonthRevenue = partnerOrders
        .filter((order: TransactionInstance) => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= firstDayOfPrevMonth && orderDate <= lastDayOfPrevMonth;
        })
        .reduce((sum: number, order: TransactionInstance) => sum + Number(order.total || 0), 0);
      
      // Menghitung pertumbuhan
      const growth = lastMonthRevenue > 0 
        ? parseFloat(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(2)) 
        : 0;
      
      // Mengetahui produk terlaris untuk partner ini
      const productMap = new Map<string, {id: string; name: string; quantity: number; revenue: number}>();
      partnerOrders.forEach((order: TransactionInstance) => {
        (order.items || []).forEach((item: TransactionItemInstance) => {
          const productId = item.productId;
          const productName = item.product?.name || 'Unknown Product';
          const quantity = Number(item.quantity || 0);
          const revenue = quantity * Number(item.price || 0);
          
          if (productMap.has(productId)) {
            const product = productMap.get(productId)!;
            product.quantity += quantity;
            product.revenue += revenue;
          } else {
            productMap.set(productId, {
              id: productId,
              name: productName,
              quantity,
              revenue
            });
          }
        });
      });
      
      // Convert Map to Array and sort by revenue
      const topProducts = Array.from(productMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 3);
      
      // Menghitung status pembayaran
      const onTimePayments = partnerOrders.filter((order: TransactionInstance) => {
        return order.isPaid && (!order.paymentDelay || order.paymentDelay <= 0);
      }).length;
      
      const delayedPayments = partnerOrders.filter((order: TransactionInstance) => {
        return order.isPaid && order.paymentDelay > 0;
      }).length;
      
      const totalPaymentDays = partnerOrders
        .filter((order: TransactionInstance) => order.isPaid && order.paymentDelay !== undefined)
        .reduce((sum: number, order: TransactionInstance) => sum + Number(order.paymentDelay || 0), 0);
      
      const paidOrders = onTimePayments + delayedPayments;
      const averagePaymentDays = paidOrders > 0 
        ? parseFloat((totalPaymentDays / paidOrders).toFixed(1))
        : 0;
      
      // Mengambil tanggal pesanan terakhir
      let lastOrderDate = null;
      if (partnerOrders.length > 0) {
        const orderDates = partnerOrders.map((order: TransactionInstance) => new Date(order.createdAt).getTime());
        lastOrderDate = new Date(Math.max(...orderDates));
      }
      
      return {
        id: partner.id,
        name: partner.name,
        type: partner.type,
        region: partner.region,
        joinDate: format(new Date(partner.createdAt), 'yyyy-MM-dd'),
        status: partner.status,
        contactPerson: partner.contact?.name || 'N/A',
        email: partner.contact?.email || 'N/A',
        phone: partner.contact?.phone || 'N/A',
        orders: {
          total: totalOrders,
          completed: completedOrders,
          canceled: canceledOrders,
          pending: pendingOrders
        },
        revenue: {
          total: totalRevenue,
          thisMonth: thisMonthRevenue,
          lastMonth: lastMonthRevenue,
          growth
        },
        topProducts,
        paymentStatus: {
          onTime: onTimePayments,
          delayed: delayedPayments,
          averagePaymentDays
        },
        lastOrderDate: lastOrderDate ? format(lastOrderDate, 'yyyy-MM-dd') : null
      };
    }));

    // Format data statistik menjadi format yang diharapkan
    const formattedPartnersByType = partnersByType.map(item => ({
      type: item.type,
      count: Number(item.count),
      percentage: parseFloat(parseFloat(String(item.percentage)).toFixed(2)),
      revenue: 0 // Akan diupdate nanti
    }));

    const formattedPartnersByRegion = partnersByRegion.map(item => ({
      region: item.region,
      count: Number(item.count),
      percentage: parseFloat(parseFloat(String(item.percentage)).toFixed(2)),
      revenue: 0 // Akan diupdate nanti
    }));

    // Menghitung revenue berdasarkan tipe dan region
    partners.forEach(partner => {
      const partnerRevenue = (partner.orders || []).reduce(
        (sum, order) => sum + Number(order.total || 0), 0
      );

      // Update revenue by type
      const typeItem = formattedPartnersByType.find(item => item.type === partner.type);
      if (typeItem) typeItem.revenue += partnerRevenue;

      // Update revenue by region
      const regionItem = formattedPartnersByRegion.find(item => item.region === partner.region);
      if (regionItem) regionItem.revenue += partnerRevenue;
    });

    // Format produk terlaris
    const formattedTopProducts = topProducts.map(product => ({
      id: product['Product.id'],
      name: product['Product.name'],
      quantity: Number(product.totalQuantity),
      revenue: Number(product.totalRevenue)
    }));

    // Format partner terbaik
    const formattedTopPartners = topPartners.map(partner => ({
      id: partner.id,
      name: partner.name,
      type: partner.type,
      revenue: Number(partner.revenue)
    }));

    // Format tren bulanan
    const formattedMonthlyTrend = monthlyRevenue.map(item => ({
      month: format(new Date(item.month), 'yyyy-MM'),
      revenue: Number(item.revenue)
    }));

    // Menyusun laporan lengkap
    return {
      metadata: {
        exportDate: new Date().toISOString(),
        reportType: 'Partner Performance Report',
        dateRange: {
          from: format(start, 'yyyy-MM-dd'),
          to: format(end, 'yyyy-MM-dd')
        },
        totalPartners: partners.length,
        activePartners: partners.filter(p => p.status === 'ACTIVE').length,
        totalOrders: Number(allTransactions[0]?.totalCount || 0),
        totalRevenue: Number(allTransactions[0]?.totalRevenue || 0),
        exportFormat: 'JSON',
        generatedBy: 'System',
        filters: {
          partnerTypes: params.partnerTypes || ['ALL'],
          regions: params.regions || ['ALL'],
          status: params.status || ['ALL']
        },
        isLive: true,
        isFromMock: false
      },
      partners: formattedPartners,
      summary: {
        partnersByType: formattedPartnersByType,
        partnersByRegion: formattedPartnersByRegion,
        revenueMonthlyTrend: formattedMonthlyTrend,
        topPerformingPartners: formattedTopPartners,
        mostOrderedProducts: formattedTopProducts
      }
    };
  } catch (error) {
    apiLogger.error('Error fetching partner report from database:', error instanceof Error ? error.message : 'Unknown error');
    throw error;
  }
}

function generateCsv(reportData: any) {
  try {
    const { partners, metadata } = reportData;
    
    let csvContent = 'ID,Nama Partner,Tipe,Wilayah,Tanggal Bergabung,Status,Kontak,Email,Telepon,';
    csvContent += 'Total Pesanan,Pesanan Selesai,Pesanan Dibatalkan,Pesanan Tertunda,';
    csvContent += 'Total Pendapatan,Pendapatan Bulan Ini,Pendapatan Bulan Lalu,Pertumbuhan (%),';
    csvContent += 'Pembayaran Tepat Waktu,Pembayaran Tertunda,Rata-rata Hari Pembayaran,Tanggal Pesanan Terakhir\n';
    
    for (const partner of partners) {
      const joinDate = parse(partner.joinDate, 'yyyy-MM-dd', new Date());
      const formattedJoinDate = format(joinDate, 'd MMMM yyyy', { locale: id });
      
      let formattedLastOrderDate = 'N/A';
      if (partner.lastOrderDate) {
        const lastOrderDate = parse(partner.lastOrderDate, 'yyyy-MM-dd', new Date());
        formattedLastOrderDate = format(lastOrderDate, 'd MMMM yyyy', { locale: id });
      }
      
      csvContent += `"${partner.id}","${partner.name}","${partner.type}","${partner.region}","${formattedJoinDate}","${partner.status}",`;
      csvContent += `"${partner.contactPerson}","${partner.email}","${partner.phone}",`;
      csvContent += `${partner.orders.total},${partner.orders.completed},${partner.orders.canceled},${partner.orders.pending},`;
      csvContent += `${partner.revenue.total},${partner.revenue.thisMonth},${partner.revenue.lastMonth},${partner.revenue.growth},`;
      csvContent += `${partner.paymentStatus.onTime},${partner.paymentStatus.delayed},${partner.paymentStatus.averagePaymentDays},"${formattedLastOrderDate}"\n`;
    }
    
    return csvContent;
  } catch (error) {
    apiLogger.error('Error generating CSV:', error);
    throw error;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  if (!session || !session.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const userRole = session.user.role as string;
  const allowedRoles = ['ADMIN', 'MANAGER', 'ADMIN_OPERASIONAL'];
  if (!allowedRoles.includes(userRole)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { 
      startDate, 
      endDate, 
      format: outputFormat = 'json',
      partnerTypes,
      regions, 
      status,
      limit
    } = req.query;
    
    // Memastikan format yang benar untuk parameter array
    const partnerTypesArray = typeof partnerTypes === 'string' ? [partnerTypes] : Array.isArray(partnerTypes) ? partnerTypes : [];
    const regionsArray = typeof regions === 'string' ? [regions] : Array.isArray(regions) ? regions : [];
    const statusArray = typeof status === 'string' ? [status] : Array.isArray(status) ? status : [];
    const formatString = typeof outputFormat === 'string' ? outputFormat : 'json';
    
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 10000)
    );
    
    const dataPromise = getPartnerReportFromDatabase({
      startDate: typeof startDate === 'string' ? startDate : undefined,
      endDate: typeof endDate === 'string' ? endDate : undefined,
      partnerTypes: partnerTypesArray,
      regions: regionsArray,
      status: statusArray,
      limit: typeof limit === 'string' ? parseInt(limit) : 100
    });
    
    let reportData: any;
    try {
      reportData = await Promise.race([dataPromise, timeoutPromise]);
      
      reportData.metadata.exportFormat = formatString.toUpperCase();
      reportData.metadata.generatedBy = session.user.name || session.user.email || 'System';
    } catch (error) {
      apiLogger.error('Error or timeout in getting partner report:', error);
      
      reportData = mockPartnerReport;
      
      reportData.metadata.exportFormat = formatString.toUpperCase();
    }
    
    if (formatString.toLowerCase() === 'csv') {
      const csvContent = generateCsv(reportData);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=partner-report-${reportData.metadata.dateRange.from}-to-${reportData.metadata.dateRange.to}.csv`);
      
      return res.status(200).send(csvContent);
    } else {
      return res.status(200).json(reportData);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    apiLogger.error('Error generating partner report:', { 
      error: errorMessage,
      stack: error instanceof Error ? error.stack : undefined
    });
    return res.status(500).json({ message: 'Failed to generate partner report', error: errorMessage });
  }
}
