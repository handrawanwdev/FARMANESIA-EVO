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
        const currencies = await prisma.currency.findMany({
          where: {
            tenantId: tenantId
          },
          orderBy: {
            code: 'asc'
          }
        });
        
        return res.status(200).json({ success: true, data: currencies });
      } catch (error) {
        console.error('Error fetching currencies:', error);
        return res.status(500).json({ error: 'Failed to fetch currencies' });
      }
      
    case 'POST':
      try {
        const { code, name, symbol, exchangeRate, isDefault } = req.body;

        // Validation
        if (!code || !name || !symbol || exchangeRate === undefined) {
          return res.status(400).json({ error: 'Required fields missing' });
        }

        // If this currency is set as default, unset any existing default
        if (isDefault) {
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

        // Create new currency
        const newCurrency = await prisma.currency.create({
          data: {
            code,
            name,
            symbol,
            exchangeRate,
            isDefault: isDefault || false,
            lastUpdated: new Date(),
            tenant: {
              connect: {
                id: tenantId
              }
            }
          }
        });

        return res.status(201).json({ success: true, data: newCurrency });
      } catch (error: any) {
        console.error('Error creating currency:', error);
        
        // Handle duplicate currency code error
        if (error.code === 'P2002') {
          return res.status(409).json({ error: 'Currency with this code already exists' });
        }
        
        return res.status(500).json({ error: 'Failed to create currency' });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
