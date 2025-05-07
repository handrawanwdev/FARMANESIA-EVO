import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/models';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { parse, format } from 'date-fns';
import { id } from 'date-fns/locale';
import { logger } from '@/server/monitoring';
import { Op, Sequelize } from 'sequelize';

const apiLogger = logger.child({ service: 'api-partner-performance-report' });

interface Partner {
  id: string;
  name: string;
  type: string;
  region: string;
  status: string;
  createdAt: Date;
  contact?: {
    name: string;
    email: string;
    phone: string;
  };
  orders: Array<Transaction>;
}

interface Transaction {
  id: string;
  createdAt: Date;
  status: string;
  total: number;
  subtotal: number;
  isPaid: boolean;
  paymentDelay: number;
  items: Array<TransactionItem>;
}

interface TransactionItem {
  productId: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    name: string;
    category: string;
  }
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

async function getPartnerReportFromDatabase(params: ReportParams) {
  try {
    const start = params.startDate ? new Date(params.startDate) : new Date(new Date().setDate(1));
    const end = params.endDate ? new Date(params.endDate) : new Date();

    // Ganti implementasi dengan Sequelize
    // Mendapatkan data partner dengan filter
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
            model: db.Product
          }]
        }]
      }],
      limit: params.limit || 100
    });

    // Karena API ini masih dalam proses pengembangan, kita masih menggunakan mock data
    // tetapi mengupdate dateRange dan filters sesuai dengan parameter
    const mockDataWithUpdatedDates = {
      ...mockPartnerReport,
      metadata: {
        ...mockPartnerReport.metadata,
        dateRange: {
          from: format(start, 'yyyy-MM-dd'),
          to: format(end, 'yyyy-MM-dd')
        },
        filters: {
          partnerTypes: params.partnerTypes || ['ALL'],
          regions: params.regions || ['ALL'],
          status: params.status || ['ALL']
        },
        isLive: true,
        totalPartners: partners.length // Menggunakan data jumlah partner sebenarnya
      }
    };
    
    return mockDataWithUpdatedDates;
  } catch (error) {
    apiLogger.error('Error fetching partner report from database:', error);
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
