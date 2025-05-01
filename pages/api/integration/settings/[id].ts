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
    return res.status(400).json({ error: 'Invalid integration ID' });
  }

  try {
    // Check if integration exists and belongs to this tenant
    const integration = await prisma.integration.findFirst({
      where: {
        id: id,
        tenantId: tenantId
      },
      include: {
        syncLogs: {
          orderBy: {
            syncTime: 'desc'
          },
          take: 3
        }
      }
    });

    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    // Sanitize the API key
    const sanitizedIntegration = {
      ...integration,
      apiKey: '••••••••' + integration.apiKey.slice(-4)
    };

    switch (req.method) {
      case 'GET':
        // Return the integration details
        return res.status(200).json({ success: true, data: sanitizedIntegration });

      case 'PUT':
        try {
          const { 
            name,
            type,
            description,
            apiEndpoint,
            apiKey,
            isActive,
            syncFrequency
          } = req.body;

          // Validation
          if (!name || !type || !apiEndpoint) {
            return res.status(400).json({ error: 'Required fields missing' });
          }

          // Update the integration
          const updatedIntegration = await prisma.integration.update({
            where: {
              id: id
            },
            data: {
              name,
              type,
              description,
              apiEndpoint,
              // Only update API key if provided (to avoid overwriting with masked value)
              ...(apiKey && !apiKey.includes('••••') ? { apiKey } : {}),
              isActive,
              syncFrequency,
              lastUpdated: new Date()
            },
            include: {
              syncLogs: {
                orderBy: {
                  syncTime: 'desc'
                },
                take: 3
              }
            }
          });

          // Sanitize the API key in the response
          const sanitizedUpdatedIntegration = {
            ...updatedIntegration,
            apiKey: '••••••••' + updatedIntegration.apiKey.slice(-4)
          };

          return res.status(200).json({ success: true, data: sanitizedUpdatedIntegration });
        } catch (error: any) {
          console.error('Error updating integration:', error);
          
          // Handle duplicate integration name error
          if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Integration with this name already exists' });
          }
          
          return res.status(500).json({ error: 'Failed to update integration' });
        }

      case 'DELETE':
        // Check if integration has sync logs
        const syncLogsCount = await prisma.integrationSyncLog.count({
          where: {
            integrationId: id
          }
        });

        // Delete the sync logs if they exist
        if (syncLogsCount > 0) {
          await prisma.integrationSyncLog.deleteMany({
            where: {
              integrationId: id
            }
          });
        }

        // Delete the integration
        await prisma.integration.delete({
          where: {
            id: id
          }
        });

        return res.status(200).json({ success: true, message: 'Integration deleted successfully' });

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error handling integration request:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
