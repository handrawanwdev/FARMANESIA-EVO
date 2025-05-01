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

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { id, isActive } = req.body;

    // Validation
    if (!id || isActive === undefined) {
      return res.status(400).json({ error: 'Payment method ID and active status are required' });
    }

    // Check if payment method exists and belongs to this tenant
    const paymentMethod = await prisma.paymentMethod.findFirst({
      where: {
        id: id,
        tenantId: tenantId
      }
    });

    if (!paymentMethod) {
      return res.status(404).json({ error: 'Payment method not found' });
    }

    // Update active status
    const updatedPaymentMethod = await prisma.paymentMethod.update({
      where: {
        id: id
      },
      data: {
        isActive: isActive
      },
      include: {
        currency: true
      }
    });

    return res.status(200).json({ 
      success: true, 
      data: updatedPaymentMethod,
      message: `Payment method ${isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    console.error('Error toggling payment method:', error);
    return res.status(500).json({ error: 'Failed to update payment method status' });
  }
}
