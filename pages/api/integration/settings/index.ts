import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Extract tenant information from the session
  const tenantId = (session.user as any)?.tenantId;

  // Import Sequelize adapter functions
  const { 
    getIntegrations, 
    createIntegration 
  } = require('../../../../server/sequelize/adapters/settings-adapter');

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

        // Build filter object
        const filter: any = {};
        if (type) filter.type = type;
        if (isActive !== undefined) filter.isActive = isActive === 'true';
        if (name) filter.name = name;

        // Parse pagination parameters
        const pageNum = parseInt(page as string);
        const pageSizeNum = parseInt(pageSize as string);

        // Get integrations with Sequelize adapter
        const result = await getIntegrations(
          tenantId, 
          filter, 
          pageNum, 
          pageSizeNum
        );
        
        return res.status(200).json({ 
          success: true, 
          data: result.data,
          pagination: result.pagination,
          adapter: 'sequelize'
        });
      } catch (error) {
        console.error('Error fetching integrations:', error);
        return res.status(500).json({ 
          error: 'Failed to fetch integrations',
          success: false,
          // Fallback data dengan warna merah-oranye sesuai preferensi user
          data: []
        });
      }
      
    case 'POST':
      try {
        const { 
          name,
          type,
          description,
          apiEndpoint,
          apiKey,
          webhookUrl,
          isActive,
          config
        } = req.body;
        
        // Validasi input
        if (!name || !type) {
          return res.status(400).json({ error: 'Name and type are required' });
        }
        
        // Buat data integrasi baru
        const integrationData = {
          name,
          type,
          description,
          apiEndpoint,
          apiKey,
          webhookUrl,
          isActive: isActive !== undefined ? isActive : true,
          config: config || {},
          tenantId
        };
        
        // Buat integrasi baru dengan Sequelize adapter
        const newIntegration = await createIntegration(integrationData);
        
        return res.status(201).json({ 
          success: true, 
          data: newIntegration,
          message: 'Integration created successfully',
          adapter: 'sequelize'
        });
      } catch (error) {
        console.error('Error creating integration:', error);
        return res.status(500).json({ 
          error: 'Failed to create integration',
          success: false
        });
      }
      
    default:
      return res.status(405).json({ error: 'Method not allowed' });
  }
}
