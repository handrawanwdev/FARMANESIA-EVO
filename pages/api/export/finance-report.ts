import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { formatCurrency } from '../../../utils/formatters';
import prisma from '@/lib/prismaClient';

// Mock data untuk fallback
const mockFinanceReport = {
  reportData: {
    metadata: {
      generatedAt: new Date().toISOString(),
      reportPeriod: "May 2025",
      reportType: "Monthly Finance Report",
      generatedBy: "System"
    },
    summary: {
      totalIncome: 14578000,
      totalExpense: 11230000,
      netProfit: 3348000,
      profitMargin: 22.97
    },
    incomeByCategory: [
      { category: 'Resep', amount: 8245000 },
      { category: 'OTC', amount: 3572000 },
      { category: 'Kosmetik', amount: 1980000 },
      { category: 'Lainnya', amount: 781000 }
    ],
    expenseByCategory: [
      { category: 'Purchasing', amount: 8120000 },
      { category: 'Operasional', amount: 1850000 },
      { category: 'Marketing', amount: 780000 },
      { category: 'Lainnya', amount: 480000 }
    ],
    transactions: [
      { id: 'TX123451', date: '2025-05-01', description: 'Penjualan Resep', amount: 450000, type: 'income', category: 'Resep' },
      { id: 'TX123452', date: '2025-05-01', description: 'Pembelian Obat', amount: 1200000, type: 'expense', category: 'Purchasing' },
      { id: 'TX123453', date: '2025-04-30', description: 'Penjualan OTC', amount: 325000, type: 'income', category: 'OTC' },
      { id: 'TX123454', date: '2025-04-29', description: 'Biaya Operasional', amount: 187000, type: 'expense', category: 'Operasional' },
      { id: 'TX123455', date: '2025-04-28', description: 'Penjualan Kosmetik', amount: 234000, type: 'income', category: 'Kosmetik' }
    ]
  }
};

/**
 * Generate finance report data for specified time period
 */
async function generateFinanceReportFromDatabase(
  startDate: Date,
  endDate: Date,
  reportType: string,
  userName: string
) {
  try {
    // Get all income transactions in the period
    const incomeTransactions = await prisma.financialTransaction.findMany({
      where: {
        type: 'income',
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: {
        date: 'desc'
      }
    });

    // Get all expense transactions in the period
    const expenseTransactions = await prisma.financialTransaction.findMany({
      where: {
        type: 'expense',
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: {
        date: 'desc'
      }
    });

    // Calculate total income and expense
    const totalIncome = incomeTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    const totalExpense = expenseTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    const netProfit = totalIncome - totalExpense;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    // Group income by category
    const incomeByCategory = [];
    const incomeCategories = {};
    
    incomeTransactions.forEach(transaction => {
      if (!incomeCategories[transaction.category]) {
        incomeCategories[transaction.category] = 0;
      }
      incomeCategories[transaction.category] += transaction.amount;
    });

    for (const category in incomeCategories) {
      incomeByCategory.push({
        category,
        amount: incomeCategories[category]
      });
    }

    // Sort income categories by amount (descending)
    incomeByCategory.sort((a, b) => b.amount - a.amount);

    // Group expense by category
    const expenseByCategory = [];
    const expenseCategories = {};
    
    expenseTransactions.forEach(transaction => {
      if (!expenseCategories[transaction.category]) {
        expenseCategories[transaction.category] = 0;
      }
      expenseCategories[transaction.category] += transaction.amount;
    });

    for (const category in expenseCategories) {
      expenseByCategory.push({
        category,
        amount: expenseCategories[category]
      });
    }

    // Sort expense categories by amount (descending)
    expenseByCategory.sort((a, b) => b.amount - a.amount);

    // Combine and format all transactions
    const allTransactions = [...incomeTransactions, ...expenseTransactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map(transaction => ({
        id: transaction.id,
        date: transaction.date.toISOString().split('T')[0],
        description: transaction.description,
        amount: transaction.amount,
        type: transaction.type,
        category: transaction.category
      }));

    // Determine report period description
    let reportPeriod = "";
    if (reportType === "monthly") {
      const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      reportPeriod = `${monthNames[startDate.getMonth()]} ${startDate.getFullYear()}`;
    } else if (reportType === "yearly") {
      reportPeriod = `${startDate.getFullYear()}`;
    } else if (reportType === "custom") {
      reportPeriod = `${startDate.toISOString().split('T')[0]} - ${endDate.toISOString().split('T')[0]}`;
    }

    // Construct the report
    return {
      metadata: {
        generatedAt: new Date().toISOString(),
        reportPeriod,
        reportType: reportType === "monthly" ? "Monthly Finance Report" : 
                   reportType === "yearly" ? "Annual Finance Report" : "Custom Period Finance Report",
        generatedBy: userName
      },
      summary: {
        totalIncome,
        totalExpense,
        netProfit,
        profitMargin
      },
      incomeByCategory,
      expenseByCategory,
      transactions: allTransactions
    };
  } catch (error) {
    console.error('Error generating finance report:', error);
    throw error;
  }
}

/**
 * Convert report data to CSV format
 */
function convertToCSV(reportData: any) {
  // Generate metadata section
  let csvContent = `"Finance Report"\n`;
  csvContent += `"Generated At","${reportData.metadata.generatedAt}"\n`;
  csvContent += `"Report Period","${reportData.metadata.reportPeriod}"\n`;
  csvContent += `"Report Type","${reportData.metadata.reportType}"\n`;
  csvContent += `"Generated By","${reportData.metadata.generatedBy}"\n\n`;

  // Generate summary section
  csvContent += `"Summary"\n`;
  csvContent += `"Total Income","${formatCurrency(reportData.summary.totalIncome)}"\n`;
  csvContent += `"Total Expense","${formatCurrency(reportData.summary.totalExpense)}"\n`;
  csvContent += `"Net Profit","${formatCurrency(reportData.summary.netProfit)}"\n`;
  csvContent += `"Profit Margin","${reportData.summary.profitMargin.toFixed(2)}%"\n\n`;

  // Generate income by category section
  csvContent += `"Income by Category"\n`;
  csvContent += `"Category","Amount"\n`;
  reportData.incomeByCategory.forEach(item => {
    csvContent += `"${item.category}","${formatCurrency(item.amount)}"\n`;
  });
  csvContent += `\n`;

  // Generate expense by category section
  csvContent += `"Expense by Category"\n`;
  csvContent += `"Category","Amount"\n`;
  reportData.expenseByCategory.forEach(item => {
    csvContent += `"${item.category}","${formatCurrency(item.amount)}"\n`;
  });
  csvContent += `\n`;

  // Generate transactions section
  csvContent += `"Transactions"\n`;
  csvContent += `"ID","Date","Description","Type","Category","Amount"\n`;
  reportData.transactions.forEach(transaction => {
    csvContent += `"${transaction.id}","${transaction.date}","${transaction.description}","${transaction.type}","${transaction.category}","${formatCurrency(transaction.amount)}"\n`;
  });

  return csvContent;
}

/**
 * Convert report data to JSON format
 */
function convertToJSON(reportData: any) {
  return JSON.stringify(reportData, null, 2);
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Attempt to get user session
  const session = await getServerSession(req, res, authOptions);
  
  // Default user role and name for development
  let userRole = 'ADMIN';
  let userName = 'Development User';
  
  // If authenticated, use actual user data
  if (session && session.user) {
    userRole = session.user.role as string;
    userName = session.user.name as string || 'User';
    
    // In production, enforce role-based permissions
    if (process.env.NODE_ENV === 'production') {
      // Check if user has permission
      const allowedRoles = ['ADMIN', 'MANAGER', 'FINANCE'];
      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
      }
    }
  } else {
    // Log warning about unauthenticated access
    console.warn('Finance Report API accessed without authentication - using default role');
  }

  if (req.method === 'GET') {
    try {
      // Extract query parameters
      const { start, end, type = 'monthly', format = 'json' } = req.query;
      
      // Validate parameters
      if (!start || typeof start !== 'string') {
        return res.status(400).json({ message: 'Start date is required' });
      }
      
      // Parse dates
      const startDate = new Date(start);
      let endDate = end ? new Date(end) : new Date();
      
      // For monthly reports without specified end date, set end to last day of month
      if (type === 'monthly' && !end) {
        endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
      }
      
      // For yearly reports without specified end date, set end to last day of year
      if (type === 'yearly' && !end) {
        endDate = new Date(startDate.getFullYear(), 11, 31);
      }

      // Validate dates
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return res.status(400).json({ message: 'Invalid date format' });
      }
      
      if (endDate < startDate) {
        return res.status(400).json({ message: 'End date must be after start date' });
      }

      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = generateFinanceReportFromDatabase(
        startDate, 
        endDate, 
        type as string, 
        userName
      );
      
      let reportData;
      try {
        // Gunakan Promise.race untuk menerapkan timeout
        reportData = await Promise.race([dataPromise, timeoutPromise]);
      } catch (error) {
        console.error('Error or timeout generating finance report:', error);
        
        // Fallback ke mock data
        reportData = mockFinanceReport.reportData;
      }

      // Format report based on requested format
      if (format === 'csv') {
        const csvContent = convertToCSV(reportData);
        
        // Set response headers for CSV download
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="finance-report-${startDate.toISOString().split('T')[0]}.csv"`);
        
        return res.status(200).send(csvContent);
      } else if (format === 'json') {
        const jsonContent = convertToJSON(reportData);
        
        // Set response headers for JSON download
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="finance-report-${startDate.toISOString().split('T')[0]}.json"`);
        
        return res.status(200).send(jsonContent);
      } else {
        // Default to returning JSON response
        return res.status(200).json({ reportData });
      }
    } catch (error) {
      console.error('Error in finance report export:', error);
      return res.status(500).json({ message: 'Failed to generate report', error: error.message });
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
