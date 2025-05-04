import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Handler untuk API notifikasi by ID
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

    // Get notification ID from URL
    const { id } = req.query;
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ 
        success: false,
        error: 'Notification ID is required' 
      });
    }

    // Import adapter functions
    const {
      getNotificationById,
      markAsRead,
      deleteNotification
    } = require('../../../server/sequelize/adapters/notifications-adapter');

    // Handle different methods
    switch (req.method) {
      case 'GET':
        await handleGetRequest(req, res, id, userId, tenantId);
        break;

      case 'PUT':
        await handlePutRequest(req, res, id, userId, tenantId);
        break;

      case 'DELETE':
        await handleDeleteRequest(req, res, id, userId, tenantId);
        break;

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ 
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error) {
    console.error('Error in notification API:', error);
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
  id: string,
  userId: string,
  tenantId: string
) {
  try {
    const { getNotificationById } = require('../../../server/sequelize/adapters/notifications-adapter');
    
    const notification = await getNotificationById(id, userId, tenantId);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    console.error('Error getting notification:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get notification'
    });
  }
}

/**
 * Handle PUT requests (mark as read)
 */
async function handlePutRequest(
  req: NextApiRequest,
  res: NextApiResponse,
  id: string,
  userId: string,
  tenantId: string
) {
  try {
    const { markAsRead } = require('../../../server/sequelize/adapters/notifications-adapter');
    
    const updated = await markAsRead(id, userId, tenantId);
    
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found or already read'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Notification marked as read successfully'
    });
  } catch (error) {
    console.error('Error updating notification:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update notification'
    });
  }
}

/**
 * Handle DELETE requests
 */
async function handleDeleteRequest(
  req: NextApiRequest,
  res: NextApiResponse,
  id: string,
  userId: string,
  tenantId: string
) {
  try {
    const { deleteNotification } = require('../../../server/sequelize/adapters/notifications-adapter');
    
    const deleted = await deleteNotification(id, userId, tenantId);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete notification'
    });
  }
}
