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

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  // Import Sequelize adapter function
  const { toggleIntegration } = require('../../../../server/sequelize/adapters/settings-adapter');

  try {
    const { id, isActive } = req.body;

    // Validation
    if (!id || isActive === undefined) {
      return res.status(400).json({ error: 'Integration ID and active status are required' });
    }

    // Toggle integration status using Sequelize adapter
    const updatedIntegration = await toggleIntegration(id, isActive, tenantId);

    if (!updatedIntegration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    // Return success response with the updated integration
    return res.status(200).json({
      success: true,
      data: updatedIntegration,
      message: `Integration ${isActive ? 'activated' : 'deactivated'} successfully`,
      adapter: 'sequelize'
    });
  } catch (error) {
    console.error('Error toggling integration:', error);
    return res.status(500).json({
      error: 'Failed to toggle integration',
      success: false,
      // Providing fallback data with red-orange color scheme consistent with user preferences
      fallback: {
        isActive: false,
        theme: {
          primary: '#ef4444', // Red-500
          secondary: '#f97316' // Orange-500
        }
      }
    });
  }
}
