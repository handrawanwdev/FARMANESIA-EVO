import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Handler untuk API pengaturan email notifikasi
 * Menggunakan Sequelize adapter untuk interaksi dengan database
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Auth check
    const session = await getServerSession(req, res, authOptions);
    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // User info
    const userId = (session.user as any).id;
    const tenantId = (session.user as any).tenantId;
    const userRole = (session.user as any).role || '';

    if (!userId || !tenantId) {
      return res.status(400).json({ error: 'Missing user ID or tenant ID' });
    }

    // Import adapter functions
    const {
      getEmailSettings,
      updateEmailSettings
    } = require('../../../../server/sequelize/adapters/notifications-adapter');

    // Handle different methods
    switch (req.method) {
      case 'GET':
        await handleGetRequest(req, res, userId, tenantId);
        break;

      case 'PUT':
        await handlePutRequest(req, res, userId, tenantId, userRole);
        break;

      default:
        res.setHeader('Allow', ['GET', 'PUT']);
        return res.status(405).json({ 
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in email notification settings API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Unknown error occurred'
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
    const { getEmailSettings } = require('../../../../server/sequelize/adapters/notifications-adapter');
    
    const settings = await getEmailSettings(userId, tenantId);
    
    return res.status(200).json({
      success: true,
      data: settings,
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  } catch (error: any) {
    console.error('Error getting email settings:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get email notification settings',
      message: error.message || 'Unknown error occurred'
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
  tenantId: string,
  userRole: string
) {
  try {
    const { updateEmailSettings } = require('../../../../server/sequelize/adapters/notifications-adapter');
    const { 
      enabled, 
      dailyDigest, 
      weeklyDigest, 
      categories,
      types
    } = req.body;
    
    // Update settings
    const updated = await updateEmailSettings(userId, tenantId, {
      enabled: enabled !== undefined ? enabled : true,
      dailyDigest: dailyDigest !== undefined ? dailyDigest : false,
      weeklyDigest: weeklyDigest !== undefined ? weeklyDigest : true,
      categories: categories || [],
      types: types || [],
      updatedBy: userId
    });
    
    return res.status(200).json({
      success: true,
      data: updated,
      message: 'Email notification settings updated successfully'
    });
  } catch (error: any) {
    console.error('Error updating email settings:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update email notification settings',
      message: error.message || 'Unknown error occurred'
    });
  }
}
