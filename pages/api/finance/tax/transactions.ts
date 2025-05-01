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

  // Extract tenant information from the session
  const tenantId = session.user?.tenantId;

  switch (req.method) {
    case 'GET':
      try {
        // Handle query parameters for filtering
        const { 
          type, 
          status, 
          startDate, 
          endDate, 
          page = '1', 
          pageSize = '10' 
        } = req.query;

        // Build where clause
        const where: any = { tenantId };
        if (type) where.type = type;
        if (status) where.status = status;
        
        // Date filters
        if (startDate && endDate) {
          where.date = {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string)
          };
        } else if (startDate) {
          where.date = { gte: new Date(startDate as string) };
        } else if (endDate) {
          where.date = { lte: new Date(endDate as string) };
        }

        // Parse pagination parameters
        const pageNum = parseInt(page as string);
        const pageSizeNum = parseInt(pageSize as string);

        // Get total count for pagination
        const total = await prisma.taxTransaction.count({ where });

        // Get tax transactions with pagination
        const transactions = await prisma.taxTransaction.findMany({
          where,
          include: {
            currency: true
          },
          orderBy: {
            date: 'desc'
          },
          skip: (pageNum - 1) * pageSizeNum,
          take: pageSizeNum
        });
        
        return res.status(200).json({ 
          success: true, 
          data: transactions,
          pagination: {
            total,
            page: pageNum,
            pageSize: pageSizeNum,
            totalPages: Math.ceil(total / pageSizeNum)
          }
        });
      } catch (error) {
        console.error('Error fetching tax transactions:', error);
        return res.status(500).json({ error: 'Failed to fetch tax transactions' });
      }
      
    case 'POST':
      try {
        const { 
          transactionId, 
          date, 
          type, 
          description, 
          taxableAmount, 
          taxAmount, 
          taxRate, 
          status, 
          reportedIn,
          currencyId
        } = req.body;

        // Validation
        if (!transactionId || !date || !type || taxableAmount === undefined || taxAmount === undefined || taxRate === undefined) {
          return res.status(400).json({ error: 'Required fields missing' });
        }

        // Create new tax transaction
        const newTransaction = await prisma.taxTransaction.create({
          data: {
            transactionId,
            date: new Date(date),
            type,
            description,
            taxableAmount: parseFloat(taxableAmount),
            taxAmount: parseFloat(taxAmount),
            taxRate: parseFloat(taxRate),
            status: status || 'Pending',
            reportedIn,
            currency: currencyId ? {
              connect: {
                id: currencyId
              }
            } : undefined,
            tenant: {
              connect: {
                id: tenantId
              }
            }
          },
          include: {
            currency: true
          }
        });

        return res.status(201).json({ success: true, data: newTransaction });
      } catch (error) {
        console.error('Error creating tax transaction:', error);
        return res.status(500).json({ error: 'Failed to create tax transaction' });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
