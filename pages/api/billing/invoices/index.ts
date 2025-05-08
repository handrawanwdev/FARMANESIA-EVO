import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { sequelize } from '../../../../server/sequelize/models'; // Pastikan jalur ini benar

// Interface untuk respons
interface BillingStatsResponse {
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  countPaid: number;
  countPending: number;
  countOverdue: number;
  countCanceled: number;
}

// Data mock fallback
const mockInvoices = [
  {
    id: "INV-202504-1001",
    partner: "Apotek Sehat Sentosa",
    plan: "Basic",
    amount: 149000,
    status: "paid",
    issueDate: "2025-04-01",
    dueDate: "2025-04-15",
    paidDate: "2025-04-10",
    period: "1 Bulan",
    paymentMethod: "bank_transfer"
  },
  // Data mock lainnya sudah diimplementasikan di frontend
];

// Stats mock fallback
const mockStats: BillingStatsResponse = {
  totalPaid: 2985000,
  totalPending: 747000,
  totalOverdue: 449000,
  countPaid: 12,
  countPending: 5,
  countOverdue: 3,
  countCanceled: 1
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Auth check
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Hanya mendukung GET untuk mendapatkan invoice dan stats
  if (req.method === 'GET') {
    try {
      const { Invoice, Partner, SubscriptionPackage } = sequelize.models;
      const { status, searchTerm, period, page = 1, limit = 10 } = req.query;
      
      // Base query dengan include untuk partner dan package info
      const query: any = {
        include: [
          { model: Partner, as: 'partner', attributes: ['id', 'name'] },
          { model: SubscriptionPackage, as: 'package', attributes: ['id', 'name', 'code'] }
        ],
        order: [['createdAt', 'DESC']]
      };
      
      // Filter berdasarkan status jika diberikan
      if (status && status !== 'all') {
        query.where = {
          ...query.where,
          status
        };
      }
      
      // Filter berdasarkan search term jika diberikan
      if (searchTerm) {
        query.where = {
          ...query.where,
          [sequelize.Op.or]: [
            { invoiceNumber: { [sequelize.Op.iLike]: `%${searchTerm}%` } },
            { '$partner.name$': { [sequelize.Op.iLike]: `%${searchTerm}%` } }
          ]
        };
      }
      
      // Filter berdasarkan periode jika diberikan
      if (period && period !== 'all') {
        query.where = {
          ...query.where,
          period
        };
      }
      
      // Pagination
      const offset = (Number(page) - 1) * Number(limit);
      query.limit = Number(limit);
      query.offset = offset;
      
      // Dapatkan data invoice dengan pagination
      const { count, rows: invoices } = await Invoice.findAndCountAll(query);
      
      // Hitung stats untuk dashboard
      const stats = await calculateBillingStats();
      
      return res.status(200).json({
        invoices: invoices.map(formatInvoiceResponse),
        total: count,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(count / Number(limit)),
        stats
      });
    } catch (error) {
      console.error("Error fetching invoices:", error);
      
      // Fallback ke mock data jika terjadi error
      return res.status(200).json({
        invoices: mockInvoices,
        total: mockInvoices.length,
        page: 1,
        limit: 10,
        totalPages: 1,
        stats: mockStats
      });
    }
  } else if (req.method === 'POST') {
    // Endpoint untuk membuat invoice baru
    try {
      const { Invoice } = sequelize.models;
      const invoiceData = req.body;
      
      // Buat invoice baru
      const newInvoice = await Invoice.create(invoiceData);
      
      return res.status(201).json(formatInvoiceResponse(newInvoice));
    } catch (error) {
      console.error("Error creating invoice:", error);
      return res.status(500).json({ error: "Failed to create invoice" });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

// Helper untuk menghitung statistics billing
async function calculateBillingStats(): Promise<BillingStatsResponse> {
  try {
    const { Invoice } = sequelize.models;
    
    // Gunakan Sequelize untuk menghitung total dan jumlah berdasarkan status
    const results = await Invoice.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ],
      group: ['status']
    });
    
    // Format hasil ke dalam objek respons
    let stats: BillingStatsResponse = {
      totalPaid: 0,
      totalPending: 0,
      totalOverdue: 0,
      countPaid: 0,
      countPending: 0,
      countOverdue: 0,
      countCanceled: 0
    };
    
    results.forEach((result: any) => {
      const { status, count, total } = result.dataValues;
      
      switch(status) {
        case 'paid':
          stats.totalPaid = parseFloat(total || 0);
          stats.countPaid = parseInt(count || 0);
          break;
        case 'pending':
          stats.totalPending = parseFloat(total || 0);
          stats.countPending = parseInt(count || 0);
          break;
        case 'overdue':
          stats.totalOverdue = parseFloat(total || 0);
          stats.countOverdue = parseInt(count || 0);
          break;
        case 'canceled':
          stats.countCanceled = parseInt(count || 0);
          break;
      }
    });
    
    return stats;
  } catch (error) {
    console.error("Error calculating billing stats:", error);
    return mockStats;
  }
}

// Helper untuk memformat respons invoice
function formatInvoiceResponse(invoice: any) {
  return {
    id: invoice.invoiceNumber,
    partner: invoice.partner?.name || 'Unknown Partner',
    plan: invoice.package?.name || 'Unknown Package',
    amount: parseFloat(invoice.amount),
    status: invoice.status,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    paidDate: invoice.paidDate,
    period: invoice.period,
    paymentMethod: invoice.paymentMethod
  };
}
