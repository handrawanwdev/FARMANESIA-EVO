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
    const { id } = req.body;

    // Validation
    if (!id) {
      return res.status(400).json({ error: 'Integration ID is required' });
    }

    // Check if integration exists, is active, and belongs to this tenant
    const integration = await prisma.integration.findFirst({
      where: {
        id: id,
        tenantId: tenantId
      }
    });

    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    if (!integration.isActive) {
      return res.status(400).json({ error: 'Cannot sync inactive integration. Please activate it first.' });
    }

    // In a real implementation, we would call the actual integration API here
    // For demonstration purposes, we'll simulate a sync process with random success rate

    const syncSuccess = Math.random() > 0.2; // 80% success rate
    const recordsProcessed = syncSuccess ? Math.floor(Math.random() * 100) + 1 : 0;
    const syncStatus = syncSuccess ? 'Success' : 'Failed';
    const syncMessage = syncSuccess 
      ? `Successfully synced ${recordsProcessed} records` 
      : 'Failed to connect to external service';

    // Create a sync log entry
    const syncLog = await prisma.integrationSyncLog.create({
      data: {
        integration: {
          connect: {
            id: id
          }
        },
        syncTime: new Date(),
        status: syncStatus,
        message: syncMessage,
        recordsProcessed: recordsProcessed,
        detailedLog: syncSuccess 
          ? `Started sync at ${new Date().toISOString()}\nProcessed ${recordsProcessed} records\nSync completed successfully` 
          : `Started sync at ${new Date().toISOString()}\nConnection error: Could not establish connection to ${integration.apiEndpoint}\nSync failed`,
        tenant: {
          connect: {
            id: tenantId
          }
        }
      }
    });

    // Update the integration's lastSync timestamp
    const updatedIntegration = await prisma.integration.update({
      where: {
        id: id
      },
      data: {
        lastSync: new Date(),
        lastUpdated: new Date()
      },
      include: {
        syncLogs: {
          orderBy: {
            syncTime: 'desc'
          },
          take: 5
        }
      }
    });

    // Sanitize the API key
    const sanitizedIntegration = {
      ...updatedIntegration,
      apiKey: '••••••••' + updatedIntegration.apiKey.slice(-4)
    };

    return res.status(200).json({ 
      success: syncSuccess, 
      data: {
        integration: sanitizedIntegration,
        syncResult: {
          status: syncStatus,
          message: syncMessage,
          recordsProcessed: recordsProcessed,
          syncTime: syncLog.syncTime,
          id: syncLog.id
        }
      }
    });
  } catch (error) {
    console.error('Error syncing integration:', error);
    return res.status(500).json({ error: 'Failed to sync integration' });
  }
}
