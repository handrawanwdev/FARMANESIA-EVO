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
          name, 
          department, 
          page = '1', 
          pageSize = '10' 
        } = req.query;

        // Build where clause
        const where: any = { tenantId };
        if (name) where.name = { contains: name as string, mode: 'insensitive' };
        if (department) where.department = department;

        // Parse pagination parameters
        const pageNum = parseInt(page as string);
        const pageSizeNum = parseInt(pageSize as string);

        // Get total count for pagination
        const total = await prisma.taxEmployee.count({ where });

        // Get tax employees with pagination
        const employees = await prisma.taxEmployee.findMany({
          where,
          orderBy: {
            name: 'asc'
          },
          skip: (pageNum - 1) * pageSizeNum,
          take: pageSizeNum,
          include: {
            payments: {
              orderBy: {
                date: 'desc'
              },
              take: 5
            }
          }
        });
        
        return res.status(200).json({ 
          success: true, 
          data: employees,
          pagination: {
            total,
            page: pageNum,
            pageSize: pageSizeNum,
            totalPages: Math.ceil(total / pageSizeNum)
          }
        });
      } catch (error) {
        console.error('Error fetching tax employees:', error);
        return res.status(500).json({ error: 'Failed to fetch tax employees' });
      }
      
    case 'POST':
      try {
        const { 
          employeeId,
          name,
          taxId,
          position,
          department,
          salary,
          allowances,
          deductions,
          taxableIncome,
          annualTax,
          monthlyTax
        } = req.body;

        // Validation
        if (!employeeId || !name || !taxId || salary === undefined) {
          return res.status(400).json({ error: 'Required fields missing' });
        }

        // Create new tax employee
        const newEmployee = await prisma.taxEmployee.create({
          data: {
            employeeId,
            name,
            taxId,
            position,
            department,
            salary: parseFloat(salary),
            allowances: allowances ? parseFloat(allowances) : 0,
            deductions: deductions ? parseFloat(deductions) : 0,
            taxableIncome: parseFloat(taxableIncome),
            annualTax: parseFloat(annualTax),
            monthlyTax: parseFloat(monthlyTax),
            tenant: {
              connect: {
                id: tenantId
              }
            }
          }
        });

        return res.status(201).json({ success: true, data: newEmployee });
      } catch (error: any) {
        console.error('Error creating tax employee:', error);
        return res.status(500).json({ error: 'Failed to create tax employee' });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
