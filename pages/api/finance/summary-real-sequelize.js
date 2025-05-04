import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
const { getFinanceSummary, getIncomeVsExpenseMonthly } = require('../../../server/sequelize/adapters/finance-adapter');

export default async function handler(req, res) {
  // Pastikan user terautentikasi
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Pastikan request memiliki tenantId (dari session)
  const tenantId = session?.user?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  try {
    // Ambil ringkasan keuangan dan data perbandingan pendapatan vs pengeluaran secara bersamaan
    const [summary, incomeVsExpense] = await Promise.all([
      getFinanceSummary(tenantId),
      getIncomeVsExpenseMonthly(tenantId)
    ]);
    
    // Gabungkan data
    const response = {
      ...summary,
      incomeVsExpenseMonthly: incomeVsExpense
    };
    
    return res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching finance summary:', error);
    
    // Berikan respon yang informatif
    return res.status(500).json({ 
      error: 'Error fetching finance summary',
      message: error.message,
      // Fallback data untuk memastikan UI tidak rusak
      fallback: {
        income: {
          current: 0,
          previous: 0,
          percentChange: 0
        },
        expense: {
          current: 0,
          previous: 0,
          percentChange: 0
        },
        profit: {
          current: 0,
          previous: 0,
          percentChange: 0
        },
        incomeVsExpenseMonthly: {
          months: [],
          income: [],
          expense: []
        }
      }
    });
  }
}
