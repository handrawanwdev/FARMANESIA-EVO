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
        const paymentMethods = await prisma.paymentMethod.findMany({
          where: {
            tenantId: tenantId
          },
          include: {
            currency: true
          },
          orderBy: {
            name: 'asc'
          }
        });
        
        return res.status(200).json({ success: true, data: paymentMethods });
      } catch (error) {
        console.error('Error fetching payment methods:', error);
        return res.status(500).json({ error: 'Failed to fetch payment methods' });
      }
      
    case 'POST':
      try {
        const { 
          name, 
          type, 
          description, 
          fee, 
          requiresVerification, 
          isActive, 
          integrationKey,
          currencyId 
        } = req.body;

        // Validation
        if (!name || !type) {
          return res.status(400).json({ error: 'Name and type are required' });
        }

        // Create new payment method
        const newPaymentMethod = await prisma.paymentMethod.create({
          data: {
            name,
            type,
            description,
            fee: fee !== undefined ? parseFloat(fee) : 0,
            requiresVerification: requiresVerification || false,
            isActive: isActive !== undefined ? isActive : true,
            integrationKey,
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

        return res.status(201).json({ success: true, data: newPaymentMethod });
      } catch (error: any) {
        console.error('Error creating payment method:', error);
        
        // Handle duplicate payment method name error
        if (error.code === 'P2002') {
          return res.status(409).json({ error: 'Payment method with this name already exists' });
        }
        
        return res.status(500).json({ error: 'Failed to create payment method' });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
