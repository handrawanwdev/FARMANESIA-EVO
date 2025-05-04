import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Handler untuk API categories notifikasi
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

    if (!userId || !tenantId) {
      return res.status(400).json({ error: 'Missing user ID or tenant ID' });
    }

    // Import adapter functions
    const {
      getCategories,
      createCategory,
      updateCategory,
      deleteCategory,
      createDefaultCategories
    } = require('../../../../server/sequelize/adapters/notifications-adapter');

    // Initialize default categories for tenant if needed
    await createDefaultCategories(tenantId);

    // Handle different methods
    switch (req.method) {
      case 'GET':
        await handleGetRequest(req, res, tenantId);
        break;

      case 'POST':
        // Only admin and manager can create categories
        if (userRole !== 'ADMIN' && userRole !== 'MANAGER') {
          return res.status(403).json({
            success: false,
            error: 'Permission denied. Only ADMIN and MANAGER can create categories'
          });
        }
        await handlePostRequest(req, res, userId, tenantId);
        break;

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ 
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error) {
    console.error('Error in notification categories API:', error);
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
  tenantId: string
) {
  try {
    const { getCategories } = require('../../../../server/sequelize/adapters/notifications-adapter');
    
    const categories = await getCategories(tenantId);
    
    return res.status(200).json({
      success: true,
      data: categories,
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  } catch (error) {
    console.error('Error getting notification categories:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get notification categories'
    });
  }
}

/**
 * Handle POST requests
 */
async function handlePostRequest(
  req: NextApiRequest,
  res: NextApiResponse,
  userId: string,
  tenantId: string
) {
  try {
    const { createCategory } = require('../../../../server/sequelize/adapters/notifications-adapter');
    const { name, description, color, icon } = req.body;
    
    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Category name is required'
      });
    }
    
    // Create category
    const category = await createCategory({
      name,
      description,
      color: color || '#f97316', // Default oranye jika tidak diisi
      icon: icon || 'bell',
      tenantId,
      createdBy: userId
    });
    
    return res.status(201).json({
      success: true,
      data: category,
      message: 'Category created successfully'
    });
  } catch (error) {
    console.error('Error creating notification category:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create notification category'
    });
  }
}
