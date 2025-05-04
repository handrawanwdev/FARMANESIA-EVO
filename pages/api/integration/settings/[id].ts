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
  const { id } = req.query;

  // Validate ID
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid integration ID' });
  }

  // Import Sequelize adapter functions
  const { 
    getIntegrationById, 
    updateIntegration, 
    deleteIntegration 
  } = require('../../../../server/sequelize/adapters/settings-adapter');

  try {
    // Check if integration exists and belongs to this tenant
    const integration = await getIntegrationById(id, tenantId);

    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    switch (req.method) {
      case 'GET':
        // Return the integration details
        return res.status(200).json({ 
          success: true, 
          data: integration,
          adapter: 'sequelize'
        });

      case 'PUT':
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

          // Validation
          if (!name || !type) {
            return res.status(400).json({ error: 'Name and type are required' });
          }

          // Prepare update data
          const updateData: any = {
            name,
            type,
            description,
            apiEndpoint,
            webhookUrl,
            isActive,
            config
          };

          // Only update API key if provided (to avoid overwriting with masked value)
          if (apiKey && !apiKey.includes('••••')) {
            updateData.apiKey = apiKey;
          }

          // Update the integration
          const updatedIntegration = await updateIntegration(id, updateData, tenantId);
          
          if (!updatedIntegration) {
            return res.status(404).json({ error: 'Integration not found' });
          }

          return res.status(200).json({ 
            success: true, 
            data: updatedIntegration,
            message: 'Integration updated successfully',
            adapter: 'sequelize'
          });
        } catch (error) {
          console.error('Error updating integration:', error);
          return res.status(500).json({ 
            error: 'Failed to update integration',
            success: false
          });
        }

      case 'DELETE':
        try {
          // Delete the integration
          const success = await deleteIntegration(id, tenantId);
          
          if (!success) {
            return res.status(404).json({ error: 'Integration not found' });
          }

          return res.status(200).json({ 
            success: true, 
            message: 'Integration deleted successfully',
            adapter: 'sequelize'
          });
        } catch (error) {
          console.error('Error deleting integration:', error);
          return res.status(500).json({ 
            error: 'Failed to delete integration',
            success: false
          });
        }

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error processing integration request:', error);
    return res.status(500).json({ 
      error: 'Internal Server Error',
      success: false
    });
  }
}
