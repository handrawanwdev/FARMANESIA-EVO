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
      return res.status(400).json({ error: 'Integration ID and active status are required' });
    }

    // Check if integration exists and belongs to this tenant
    const integration = await prisma.integration.findFirst({
      where: {
        id: id,
        tenantId: tenantId
      }
    });

    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    // Update active status
    const updatedIntegration = await prisma.integration.update({
      where: {
        id: id
      },
      data: {
        isActive: isActive,
        lastUpdated: new Date()
      },
      include: {
        syncLogs: {
          orderBy: {
            syncTime: 'desc'
          },
          take: 1
        }
      }
    });

    // Sanitize the API key
    const sanitizedIntegration = {
      ...updatedIntegration,
      apiKey: '••••••••' + updatedIntegration.apiKey.slice(-4)
    };

    return res.status(200).json({ 
      success: true, 
      data: sanitizedIntegration,
      message: `Integration ${isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    console.error('Error toggling integration:', error);
    return res.status(500).json({ error: 'Failed to update integration status' });
  }
}
