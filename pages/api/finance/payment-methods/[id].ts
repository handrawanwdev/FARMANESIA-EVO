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
  const { id } = req.query;

  // Validate ID
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid payment method ID' });
  }

  try {
    // Check if payment method exists and belongs to this tenant
    const paymentMethod = await prisma.paymentMethod.findFirst({
      where: {
        id: id,
        tenantId: tenantId
      },
      include: {
        currency: true
      }
    });

    if (!paymentMethod) {
      return res.status(404).json({ error: 'Payment method not found' });
    }

    switch (req.method) {
      case 'GET':
        // Return the payment method details
        return res.status(200).json({ success: true, data: paymentMethod });

      case 'PUT':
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

          // Update the payment method
          const updatedPaymentMethod = await prisma.paymentMethod.update({
            where: {
              id: id
            },
            data: {
              name,
              type,
              description,
              fee: fee !== undefined ? parseFloat(fee) : 0,
              requiresVerification,
              isActive,
              integrationKey,
              currency: currencyId ? {
                connect: {
                  id: currencyId
                }
              } : {
                disconnect: true
              }
            },
            include: {
              currency: true
            }
          });

          return res.status(200).json({ success: true, data: updatedPaymentMethod });
        } catch (error: any) {
          console.error('Error updating payment method:', error);
          
          // Handle duplicate payment method name error
          if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Payment method with this name already exists' });
          }
          
          return res.status(500).json({ error: 'Failed to update payment method' });
        }

      case 'DELETE':
        // Check if this payment method is being used by tax payments
        const taxPaymentsCount = await prisma.taxPayment.count({
          where: {
            paymentMethodId: id
          }
        });

        if (taxPaymentsCount > 0) {
          return res.status(400).json({ 
            error: 'Cannot delete: this payment method is being used by tax payments',
            count: taxPaymentsCount
          });
        }

        // Delete the payment method
        await prisma.paymentMethod.delete({
          where: {
            id: id
          }
        });

        return res.status(200).json({ success: true, message: 'Payment method deleted successfully' });

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error handling payment method request:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
