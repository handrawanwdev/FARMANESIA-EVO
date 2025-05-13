import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Simple test endpoint for Tax Summary API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint returns mock tax summary data for testing
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    console.log(`[DEV TEST] ${req.method} request to test-tax/summary`);
    
    // Only allow GET requests
    if (req.method !== 'GET') {
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({
        success: false,
        error: `Method ${req.method} Not Allowed`
      });
    }
    
    // Get query parameters
    const year = req.query.year as string || new Date().getFullYear().toString();
    const month = req.query.month as string;
    const quarter = req.query.quarter as string;
    
    return res.status(200).json({
      success: true,
      data: generateMockTaxSummaryData(year, month, quarter),
      message: 'Test mock tax summary data',
      isFromMock: true
    });
  } catch (error: any) {
    console.error(`[DEV TEST] Error in test endpoint: ${error.message}`, error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      details: error.message
    });
  }
}

/**
 * Generate mock tax summary data
 */
function generateMockTaxSummaryData(year: string = '2025', month?: string, quarter?: string) {
  // Determine period label
  let periodLabel = '';
  if (month) {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];
    periodLabel = `${monthNames[parseInt(month) - 1]} ${year}`;
  } else if (quarter) {
    periodLabel = `Q${quarter} ${year}`;
  } else {
    periodLabel = year;
  }
  
  return {
    period: periodLabel,
    ppn: {
      totalOutput: 1200000, // PPN Keluaran (dari penjualan)
      totalInput: 800000,   // PPN Masukan (dari pembelian)
      netPayable: 400000,   // Selisih yang harus dibayar
      status: 'UNPAID',
      dueDate: '2025-06-15',
      transactions: {
        totalCount: 28,
        summarized: [
          { type: 'SALES', count: 18, amount: 1200000 },
          { type: 'PURCHASE', count: 10, amount: 800000 }
        ]
      }
    },
    pph21: {
      totalAmount: 3750000, // Total PPh 21 (karyawan)
      status: 'PARTIALLY_PAID',
      paidAmount: 2500000,
      unpaidAmount: 1250000,
      dueDate: '2025-06-10',
      transactions: {
        totalCount: 15,
        summarized: [
          { status: 'PAID', count: 10, amount: 2500000 },
          { status: 'UNPAID', count: 5, amount: 1250000 }
        ]
      }
    },
    pph23: {
      totalAmount: 250000, // Total PPh 23 (jasa)
      status: 'UNPAID',
      paidAmount: 0,
      unpaidAmount: 250000,
      dueDate: '2025-06-10',
      transactions: {
        totalCount: 3,
        summarized: [
          { status: 'UNPAID', count: 3, amount: 250000 }
        ]
      }
    },
    pphFinal: {
      totalAmount: 100000, // Total PPh Final
      status: 'PAID',
      paidAmount: 100000,
      unpaidAmount: 0,
      dueDate: '2025-06-10',
      transactions: {
        totalCount: 1,
        summarized: [
          { status: 'PAID', count: 1, amount: 100000 }
        ]
      }
    },
    pphBadan: {
      totalAmount: 1500000, // Total PPh Badan
      status: 'UNPAID',
      paidAmount: 0,
      unpaidAmount: 1500000,
      dueDate: '2025-07-31',
      transactions: {
        totalCount: 1,
        summarized: [
          { status: 'UNPAID', count: 1, amount: 1500000 }
        ]
      }
    },
    other: {
      totalAmount: 320000, // Pajak lainnya
      status: 'PARTIALLY_PAID',
      paidAmount: 120000,
      unpaidAmount: 200000,
      transactions: {
        totalCount: 4,
        summarized: [
          { status: 'PAID', count: 1, amount: 120000 },
          { status: 'UNPAID', count: 3, amount: 200000 }
        ]
      }
    },
    totals: {
      totalPayable: 6320000,
      totalPaid: 2720000,
      totalUnpaid: 3600000
    }
  };
}
