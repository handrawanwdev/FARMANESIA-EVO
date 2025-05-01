import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prismaClient';

// Temporary auth options mock to avoid import issues
const authOptions = {
  callbacks: {
    session: ({ session, token }: any) => ({
      ...session,
      user: {
        ...session.user,
        id: token?.sub,
        tenantId: 'default-tenant'
      }
    })
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  // Extract tenant information from the session
  const tenantId = session.user?.tenantId;
  
  try {
    // Parse query parameters
    const { year, month, quarter, type } = req.query;
    
    // Build date filters based on period parameters
    let startDate, endDate;
    
    if (year && month) {
      // Monthly view
      const monthNum = parseInt(month as string);
      const yearNum = parseInt(year as string);
      startDate = new Date(yearNum, monthNum - 1, 1);
      endDate = new Date(yearNum, monthNum, 0); // Last day of month
    } else if (year && quarter) {
      // Quarterly view
      const quarterNum = parseInt(quarter as string);
      const yearNum = parseInt(year as string);
      startDate = new Date(yearNum, (quarterNum - 1) * 3, 1);
      endDate = new Date(yearNum, quarterNum * 3, 0); // Last day of quarter
    } else if (year) {
      // Yearly view
      const yearNum = parseInt(year as string);
      startDate = new Date(yearNum, 0, 1);
      endDate = new Date(yearNum, 11, 31);
    } else {
      // Default to current year
      const currentYear = new Date().getFullYear();
      startDate = new Date(currentYear, 0, 1);
      endDate = new Date(currentYear, 11, 31);
    }
    
    // Filter by tax type if specified
    const typeFilter = type ? { type: type as string } : {};
    
    // Get tax transactions summary
    const transactionsSummary = await prisma.taxTransaction.groupBy({
      by: ['type', 'status'],
      where: {
        tenantId,
        date: {
          gte: startDate,
          lte: endDate
        },
        ...typeFilter
      },
      _sum: {
        taxableAmount: true,
        taxAmount: true
      },
      _count: true
    });
    
    // Get latest tax transactions
    const latestTransactions = await prisma.taxTransaction.findMany({
      where: {
        tenantId,
        ...typeFilter
      },
      orderBy: {
        date: 'desc'
      },
      take: 5,
      include: {
        currency: true
      }
    });
    
    // Get tax payments summary
    const paymentsSummary = await prisma.taxPayment.groupBy({
      by: ['type', 'status'],
      where: {
        tenantId,
        date: {
          gte: startDate,
          lte: endDate
        },
        ...(type ? { type: type as string } : {})
      },
      _sum: {
        amount: true
      },
      _count: true
    });
    
    // Get latest tax payments
    const latestPayments = await prisma.taxPayment.findMany({
      where: {
        tenantId,
        ...(type ? { type: type as string } : {})
      },
      orderBy: {
        date: 'desc'
      },
      take: 5,
      include: {
        paymentMethod: true,
        employee: {
          select: {
            name: true,
            taxId: true
          }
        }
      }
    });
    
    // Calculate totals for the period
    const totalTaxable = transactionsSummary.reduce((sum, item) => 
      sum + (item._sum.taxableAmount || 0), 0);
      
    const totalTax = transactionsSummary.reduce((sum, item) => 
      sum + (item._sum.taxAmount || 0), 0);
      
    const totalPaid = paymentsSummary.reduce((sum, item) => 
      sum + (item._sum.amount || 0), 0);
      
    // Calculate outstanding tax (tax due minus paid)
    const outstandingTax = totalTax - totalPaid;
    
    // Prepare status distribution for visualization
    const taxStatus = transactionsSummary.reduce((acc, item) => {
      if (!acc[item.status]) acc[item.status] = 0;
      acc[item.status] += item._count;
      return acc;
    }, {} as Record<string, number>);
    
    // Prepare type distribution for visualization
    const taxTypes = transactionsSummary.reduce((acc, item) => {
      if (!acc[item.type]) acc[item.type] = 0;
      acc[item.type] += item._sum.taxAmount || 0;
      return acc;
    }, {} as Record<string, number>);
    
    return res.status(200).json({
      success: true,
      data: {
        period: {
          startDate,
          endDate,
          year: startDate.getFullYear(),
          month: startDate.getMonth() + 1,
          quarter: Math.floor(startDate.getMonth() / 3) + 1
        },
        summary: {
          totalTaxable,
          totalTax,
          totalPaid,
          outstandingTax,
          transactionCount: transactionsSummary.reduce((sum, item) => sum + item._count, 0),
          paymentCount: paymentsSummary.reduce((sum, item) => sum + item._count, 0)
        },
        distributions: {
          status: taxStatus,
          types: taxTypes
        },
        latest: {
          transactions: latestTransactions,
          payments: latestPayments
        }
      }
    });
    
  } catch (error) {
    console.error('Error generating tax summary:', error);
    return res.status(500).json({ error: 'Failed to generate tax summary' });
  }
}
