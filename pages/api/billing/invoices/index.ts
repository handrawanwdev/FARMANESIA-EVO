import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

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

// Data mock yang akan selalu tersedia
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
  {
    id: "INV-202504-1002",
    partner: "Apotek Medifarma",
    plan: "Professional",
    amount: 299000,
    status: "pending",
    issueDate: "2025-04-02",
    dueDate: "2025-04-16",
    paidDate: null,
    period: "1 Bulan",
    paymentMethod: "bank_transfer"
  },
  {
    id: "INV-202504-1003",
    partner: "Apotek Keluarga",
    plan: "Basic",
    amount: 149000,
    status: "overdue",
    issueDate: "2025-03-15",
    dueDate: "2025-03-29",
    paidDate: null,
    period: "1 Bulan",
    paymentMethod: "bank_transfer"
  },
  {
    id: "INV-202504-1004",
    partner: "Apotek Prima",
    plan: "Enterprise",
    amount: 499000,
    status: "paid",
    issueDate: "2025-03-28",
    dueDate: "2025-04-11",
    paidDate: "2025-04-05",
    period: "1 Bulan",
    paymentMethod: "credit_card"
  },
  {
    id: "INV-202504-1005",
    partner: "Apotek Sejahtera",
    plan: "Professional",
    amount: 299000,
    status: "canceled",
    issueDate: "2025-03-25",
    dueDate: "2025-04-08",
    paidDate: null,
    period: "1 Bulan",
    paymentMethod: "bank_transfer"
  }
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
  // GET - Mendapatkan daftar invoice dan stats
  if (req.method === 'GET') {
    try {
      // Mencoba mendapatkan session (tapi tidak harus berhasil)
      let session;
      try {
        session = await getServerSession(req, res, authOptions);
      } catch (sessionError) {
        console.error('Session error:', sessionError);
        // Lanjutkan tanpa session
      }

      // Mendapatkan parameter query
      const { status, search, page = 1, limit = 10 } = req.query;
      let filteredInvoices = [...mockInvoices];
      
      // Simulasi filter berdasarkan status
      if (status && status !== 'all' && typeof status === 'string') {
        filteredInvoices = filteredInvoices.filter(invoice => 
          invoice.status === status
        );
      }
      
      // Simulasi pencarian
      if (search && typeof search === 'string' && search.trim() !== '') {
        const searchLower = search.toLowerCase();
        filteredInvoices = filteredInvoices.filter(invoice => 
          invoice.partner.toLowerCase().includes(searchLower) || 
          invoice.id.toLowerCase().includes(searchLower)
        );
      }
      
      // Simulasi pagination
      const pageNumber = Number(page);
      const itemsPerPage = Number(limit);
      const startIndex = (pageNumber - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const paginatedInvoices = filteredInvoices.slice(startIndex, endIndex);
      
      // Total halaman
      const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
      
      // Return data dengan format yang konsisten
      return res.status(200).json({
        invoices: paginatedInvoices,
        stats: mockStats,
        total: filteredInvoices.length,
        page: pageNumber,
        limit: itemsPerPage,
        totalPages
      });
    } catch (error) {
      console.error('Error handling invoices request:', error);
      // Fallback to minimal mock data in case of any error
      return res.status(200).json({
        invoices: mockInvoices,
        stats: mockStats,
        total: mockInvoices.length,
        page: 1,
        limit: 10,
        totalPages: 1
      });
    }
  } else if (req.method === 'POST') {
    try {
      // Simulasi pembayaran invoice
      const { id } = req.body;
      
      if (!id) {
        return res.status(400).json({ error: 'Invoice ID is required' });
      }
      
      return res.status(200).json({
        success: true,
        message: `Invoice ${id} has been paid successfully`,
        invoice: {
          ...mockInvoices[0],
          id: id,
          status: 'paid',
          paidDate: new Date().toISOString().split('T')[0]
        }
      });
    } catch (error) {
      console.error('Error processing invoice payment:', error);
      return res.status(500).json({ error: 'Failed to process payment' });
    }
  } else if (req.method === 'PUT') {
    try {
      // Simulasi update status invoice
      const { id } = req.query;
      const { status } = req.body;
      
      if (!id || !status) {
        return res.status(400).json({ error: 'Invoice ID and status are required' });
      }
      
      return res.status(200).json({
        success: true,
        message: `Invoice ${id} status updated to ${status}`,
        invoice: {
          ...mockInvoices[0],
          id: id as string,
          status: status
        }
      });
    } catch (error) {
      console.error('Error updating invoice:', error);
      return res.status(500).json({ error: 'Failed to update invoice' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}

// Helper untuk menghitung statistics billing dari data mock
function calculateBillingStats(): BillingStatsResponse {
  try {
    // Menghitung total dan jumlah berdasarkan status dari data mock
    const stats: BillingStatsResponse = {
      totalPaid: 0,
      totalPending: 0,
      totalOverdue: 0,
      countPaid: 0,
      countPending: 0,
      countOverdue: 0,
      countCanceled: 0
    };
    
    // Populate stats dari mock invoices
    mockInvoices.forEach((invoice) => {
      const { status, amount } = invoice;
      
      switch(status) {
        case 'paid':
          stats.totalPaid += amount || 0;
          stats.countPaid += 1;
          break;
        case 'pending':
          stats.totalPending += amount || 0;
          stats.countPending += 1;
          break;
        case 'overdue':
          stats.totalOverdue += amount || 0;
          stats.countOverdue += 1;
          break;
        case 'canceled':
          stats.countCanceled += 1;
          break;
      }
    });
    
    return stats;
  } catch (error) {
    console.error('Error calculating billing stats:', error);
    return mockStats; // Gunakan mock stats jika terjadi error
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
