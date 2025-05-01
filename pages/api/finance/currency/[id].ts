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
    return res.status(400).json({ error: 'Invalid currency ID' });
  }

  try {
    // Check if currency exists and belongs to this tenant
    const currency = await prisma.currency.findFirst({
      where: {
        id: id,
        tenantId: tenantId
      }
    });

    if (!currency) {
      return res.status(404).json({ error: 'Currency not found' });
    }

    switch (req.method) {
      case 'GET':
        // Return the currency details
        return res.status(200).json({ success: true, data: currency });

      case 'PUT':
        try {
          const { code, name, symbol, exchangeRate, isDefault } = req.body;

          // Validation
          if (!code || !name || !symbol || exchangeRate === undefined) {
            return res.status(400).json({ error: 'Required fields missing' });
          }

          // If this currency is being set as default, unset any existing default
          if (isDefault && !currency.isDefault) {
            await prisma.currency.updateMany({
              where: {
                tenantId: tenantId,
                isDefault: true
              },
              data: {
                isDefault: false
              }
            });
          }

          // Update the currency
          const updatedCurrency = await prisma.currency.update({
            where: {
              id: id
            },
            data: {
              code,
              name,
              symbol,
              exchangeRate,
              isDefault: isDefault || false,
              lastUpdated: new Date()
            }
          });

          return res.status(200).json({ success: true, data: updatedCurrency });
        } catch (error: any) {
          console.error('Error updating currency:', error);
          
          // Handle duplicate currency code error
          if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Currency with this code already exists' });
          }
          
          return res.status(500).json({ error: 'Failed to update currency' });
        }

      case 'DELETE':
        // Don't allow deleting the default currency
        if (currency.isDefault) {
          return res.status(400).json({ error: 'Cannot delete the default currency' });
        }

        // Check if this currency is referenced by payment methods
        const paymentMethodsCount = await prisma.paymentMethod.count({
          where: {
            currencyId: id
          }
        });

        if (paymentMethodsCount > 0) {
          return res.status(400).json({ 
            error: 'Cannot delete: this currency is being used by payment methods',
            count: paymentMethodsCount
          });
        }

        // Check if this currency is referenced by tax transactions
        const taxTransactionsCount = await prisma.taxTransaction.count({
          where: {
            currencyId: id
          }
        });

        if (taxTransactionsCount > 0) {
          return res.status(400).json({ 
            error: 'Cannot delete: this currency is being used by tax transactions',
            count: taxTransactionsCount
          });
        }

        // Delete the currency
        await prisma.currency.delete({
          where: {
            id: id
          }
        });

        return res.status(200).json({ success: true, message: 'Currency deleted successfully' });

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error handling currency request:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
