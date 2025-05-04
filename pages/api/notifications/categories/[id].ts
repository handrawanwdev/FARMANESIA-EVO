import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Handler untuk API kategori notifikasi by ID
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
    const userRole = (session.user as any).role;
    const isAdmin = userRole === 'ADMIN' || userRole === 'MANAGER';

    if (!userId || !tenantId) {
      return res.status(400).json({ error: 'Missing user ID or tenant ID' });
    }

    // Get category ID from URL
    const { id } = req.query;
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ 
        success: false,
        error: 'Category ID is required' 
      });
    }

    // Import adapter functions
    const {
      getCategoryById,
      updateCategory,
      deleteCategory
    } = require('../../../../server/sequelize/adapters/notifications-adapter');

    // Handle different methods
    switch (req.method) {
      case 'GET':
        await handleGetRequest(req, res, id, tenantId);
        break;

      case 'PUT':
        // Only admin and manager can update categories
        if (!isAdmin) {
          return res.status(403).json({
            success: false,
            error: 'Permission denied. Only ADMIN and MANAGER can update categories'
          });
        }
        await handlePutRequest(req, res, id, userId, tenantId);
        break;

      case 'DELETE':
        // Only admin and manager can delete categories
        if (!isAdmin) {
          return res.status(403).json({
            success: false,
            error: 'Permission denied. Only ADMIN and MANAGER can delete categories'
          });
        }
        await handleDeleteRequest(req, res, id, tenantId);
        break;

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ 
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error) {
    console.error('Error in notification category API:', error);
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
  tenantId: string
) {
  try {
    const { getCategoryById } = require('../../../../server/sequelize/adapters/notifications-adapter');
    
    const category = await getCategoryById(id, tenantId);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Error getting notification category:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get notification category'
    });
  }
}

/**
 * Handle PUT requests
 */
async function handlePutRequest(
  req: NextApiRequest,
  res: NextApiResponse,
  id: string,
  userId: string,
  tenantId: string
) {
  try {
    const { updateCategory } = require('../../../../server/sequelize/adapters/notifications-adapter');
    const { name, description, color, icon } = req.body;
    
    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Category name is required'
      });
    }
    
    // Update category
    const updated = await updateCategory(id, {
      name,
      description,
      color,
      icon,
      updatedBy: userId
    }, tenantId);
    
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: updated,
      message: 'Category updated successfully'
    });
  } catch (error) {
    console.error('Error updating notification category:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update notification category'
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
  tenantId: string
) {
  try {
    const { deleteCategory } = require('../../../../server/sequelize/adapters/notifications-adapter');
    
    const deleted = await deleteCategory(id, tenantId);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Category not found or cannot be deleted'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification category:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete notification category'
    });
  }
}
