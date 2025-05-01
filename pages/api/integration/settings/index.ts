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
          isActive, 
          name,
          page = '1', 
          pageSize = '10' 
        } = req.query;

        // Build where clause
        const where: any = { tenantId };
        if (type) where.type = type;
        if (isActive !== undefined) where.isActive = isActive === 'true';
        if (name) where.name = { contains: name as string, mode: 'insensitive' };

        // Parse pagination parameters
        const pageNum = parseInt(page as string);
        const pageSizeNum = parseInt(pageSize as string);

        // Get total count for pagination
        const total = await prisma.integration.count({ where });

        // Get integrations with pagination
        const integrations = await prisma.integration.findMany({
          where,
          orderBy: [
            { isActive: 'desc' },
            { name: 'asc' }
          ],
          skip: (pageNum - 1) * pageSizeNum,
          take: pageSizeNum,
          include: {
            syncLogs: {
              orderBy: {
                syncTime: 'desc'
              },
              take: 1
            }
          }
        });
        
        // Remove sensitive apiKey data from response
        const sanitizedIntegrations = integrations.map(integration => ({
          ...integration,
          apiKey: integration.apiKey ? '••••••••' + integration.apiKey.slice(-4) : null
        }));
        
        return res.status(200).json({ 
          success: true, 
          data: sanitizedIntegrations,
          pagination: {
            total,
            page: pageNum,
            pageSize: pageSizeNum,
            totalPages: Math.ceil(total / pageSizeNum)
          }
        });
      } catch (error) {
        console.error('Error fetching integrations:', error);
        return res.status(500).json({ error: 'Failed to fetch integrations' });
      }
      
    case 'POST':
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
        if (!name || !type || !apiEndpoint || !apiKey) {
          return res.status(400).json({ error: 'Required fields missing' });
        }

        // Create new integration
        const newIntegration = await prisma.integration.create({
          data: {
            name,
            type,
            description,
            apiEndpoint,
            apiKey,
            isActive: isActive !== undefined ? isActive : true,
            syncFrequency: syncFrequency || 'Daily',
            lastUpdated: new Date(),
            tenant: {
              connect: {
                id: tenantId
              }
            }
          }
        });

        // Sanitize the API key in the response
        const sanitizedIntegration = {
          ...newIntegration,
          apiKey: '••••••••' + newIntegration.apiKey.slice(-4)
        };

        return res.status(201).json({ success: true, data: sanitizedIntegration });
      } catch (error: any) {
        console.error('Error creating integration:', error);
        
        // Handle duplicate integration name error
        if (error.code === 'P2002') {
          return res.status(409).json({ error: 'Integration with this name already exists' });
        }
        
        return res.status(500).json({ error: 'Failed to create integration' });
      }
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
