import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Handler untuk API preferensi notifikasi
 * Menggunakan Sequelize adapter untuk interaksi dengan database
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Auth check
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // User info
    const userId = (session.user as any).id;
    const tenantId = (session.user as any).tenantId;

    if (!userId || !tenantId) {
      return res.status(400).json({ error: 'Missing user ID or tenant ID' });
    }

    // Import adapter functions
    const {
      getUserPreferences,
      updateUserPreferences,
      createDefaultCategories
    } = require('../../../../server/sequelize/adapters/notifications-adapter');

    // Initialize default categories for tenant if needed
    await createDefaultCategories(tenantId);

    // Handle different methods
    switch (req.method) {
      case 'GET':
        await handleGetRequest(req, res, userId, tenantId);
        break;

      case 'PUT':
        await handlePutRequest(req, res, userId, tenantId);
        break;

      default:
        res.setHeader('Allow', ['GET', 'PUT']);
        return res.status(405).json({ 
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error) {
    console.error('Error in notification preferences API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error'
    });
  }
}

/**
 * Handle GET requests
 */
async function handleGetRequest(
  req: NextApiRequest,
  res: NextApiResponse,
  userId: string,
  tenantId: string
) {
  try {
    const { getUserPreferences } = require('../../../../server/sequelize/adapters/notifications-adapter');
    
    const preferences = await getUserPreferences(userId, tenantId);
    
    return res.status(200).json({
      success: true,
      data: preferences,
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  } catch (error) {
    console.error('Error getting notification preferences:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get notification preferences'
    });
  }
}

/**
 * Handle PUT requests
 */
async function handlePutRequest(
  req: NextApiRequest,
  res: NextApiResponse,
  userId: string,
  tenantId: string
) {
  try {
    const { updateUserPreferences } = require('../../../../server/sequelize/adapters/notifications-adapter');
    const { preferences } = req.body;
    
    // Validate input
    if (!preferences || !Array.isArray(preferences)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid preferences format. Expected array of preferences'
      });
    }
    
    // Update preferences
    const updated = await updateUserPreferences(userId, tenantId, preferences);
    
    return res.status(200).json({
      success: true,
      data: updated,
      message: 'Notification preferences updated successfully'
    });
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update notification preferences'
    });
  }
}
