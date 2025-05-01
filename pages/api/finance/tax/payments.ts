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
          period,
          startDate, 
          endDate,
          employeeId,
          page = '1', 
          pageSize = '10' 
        } = req.query;

        // Build where clause
        const where: any = { tenantId };
        if (type) where.type = type;
        if (status) where.status = status;
        if (period) where.period = period;
        if (employeeId) where.employeeId = employeeId;
        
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
        const total = await prisma.taxPayment.count({ where });

        // Get tax payments with pagination
        const payments = await prisma.taxPayment.findMany({
          where,
          include: {
            paymentMethod: true,
            employee: {
              select: {
                id: true,
                name: true,
                taxId: true,
                position: true,
                department: true
              }
            }
          },
          orderBy: {
            date: 'desc'
          },
          skip: (pageNum - 1) * pageSizeNum,
          take: pageSizeNum
        });
        
        return res.status(200).json({ 
          success: true, 
          data: payments,
          pagination: {
            total,
            page: pageNum,
            pageSize: pageSizeNum,
            totalPages: Math.ceil(total / pageSizeNum)
          }
        });
      } catch (error) {
        console.error('Error fetching tax payments:', error);
        return res.status(500).json({ error: 'Failed to fetch tax payments' });
      }
      
    case 'POST':
      try {
        const { 
          paymentId,
          type,
          description,
          amount,
          date,
          period,
          paymentMethodId,
          referenceNumber,
          status,
          employeeId
        } = req.body;

        // Validation
        if (!paymentId || !type || !date || !period || amount === undefined) {
          return res.status(400).json({ error: 'Required fields missing' });
        }

        // Create new tax payment
        const newPayment = await prisma.taxPayment.create({
          data: {
            paymentId,
            type,
            description,
            amount: parseFloat(amount),
            date: new Date(date),
            period,
            referenceNumber,
            status: status || 'Pending',
            paymentMethod: paymentMethodId ? {
              connect: {
                id: paymentMethodId
              }
            } : undefined,
            employee: employeeId ? {
              connect: {
                id: employeeId
              }
            } : undefined,
            tenant: {
              connect: {
                id: tenantId
              }
            }
          },
          include: {
            paymentMethod: true,
            employee: {
              select: {
                id: true,
                name: true,
                taxId: true,
                position: true,
                department: true
              }
            }
          }
        });

        return res.status(201).json({ success: true, data: newPayment });
      } catch (error) {
        console.error('Error creating tax payment:', error);
        return res.status(500).json({ error: 'Failed to create tax payment' });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
