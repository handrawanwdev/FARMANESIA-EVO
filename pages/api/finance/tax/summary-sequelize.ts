import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Finance Tax Summary API - Implementasi Sequelize
 * Menyediakan data ringkasan pajak
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Pastikan request memiliki tenantId (dari session)
  const tenantId = (session?.user as any)?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }
  
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
  
  try {
    // Import adapter functions
    const { getTaxSummary } = require('../../../../server/sequelize/adapters/tax-adapter');
    
    // Extract query parameters
    const { year, month, quarter, type } = req.query;
    
    // Format params
    const params = {
      year: year as string,
      month: month as string,
      quarter: quarter as string,
      type: type as string
    };
    
    // Get tax summary data
    const summaryData = await getTaxSummary(tenantId, params);
    
    return res.status(200).json({
      success: true,
      data: summaryData,
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  } catch (error: any) {
    console.error('Error in finance tax summary API:', error);
    
    // Fallback ke mock data jika database gagal
    return res.status(200).json({
      success: true,
      data: generateMockData(),
      isLive: false,
      message: 'Using mock data due to database error',
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  }
}

/**
 * Generate mock data untuk fallback
 */
function generateMockData() {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const startDate = new Date(currentYear, currentMonth, 1);
  const endDate = new Date(currentYear, currentMonth + 1, 0);
  
  return {
    period: `${startDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`,
    startDate,
    endDate,
    summary: {
      totalTaxDue: 15750000,
      totalTaxPaid: 12500000,
      totalTaxPending: 3250000,
      transactionCount: 8
    },
    taxesByType: [
      {
        type: 'SALES',
        due: 9500000,
        paid: 8750000,
        pending: 750000,
        transactions: 4
      },
      {
        type: 'INCOME',
        due: 4500000,
        paid: 3750000,
        pending: 750000,
        transactions: 2
      },
      {
        type: 'PAYROLL',
        due: 1750000,
        paid: 0,
        pending: 1750000,
        transactions: 2
      }
    ],
    settings: {
      id: 'TAXSET-001',
      taxIdentificationNumber: '01.234.567.8-901.234',
      taxAuthorityName: 'Direktorat Jenderal Pajak',
      taxPeriod: 'MONTHLY',
      enableTaxCalculation: true,
      defaultTax: {
        id: 'TAX-001',
        name: 'PPN',
        code: 'PPN',
        rate: 11,
        type: 'SALES'
      }
    },
    taxes: [
      {
        id: 'TAX-001',
        name: 'PPN',
        code: 'PPN',
        rate: 11,
        type: 'SALES',
        isActive: true,
        isDefault: true,
        isIncludedInPrice: false,
        calculationMethod: 'PERCENTAGE'
      },
      {
        id: 'TAX-002',
        name: 'PPh 21',
        code: 'PPH21',
        rate: 5,
        type: 'PAYROLL',
        isActive: true,
        isDefault: false,
        isIncludedInPrice: false,
        calculationMethod: 'PERCENTAGE'
      },
      {
        id: 'TAX-003',
        name: 'PPh 23',
        code: 'PPH23',
        rate: 2,
        type: 'INCOME',
        isActive: true,
        isDefault: false,
        isIncludedInPrice: false,
        calculationMethod: 'PERCENTAGE'
      }
    ]
  };
}
