import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

// Mock data untuk fallback
const mockNotifications = {
  notifications: [
    {
      id: 'NOTIF001',
      title: 'Stok Rendah',
      message: 'Paracetamol 500mg mencapai stok minimum',
      type: 'WARNING',
      module: 'INVENTORY',
      isRead: false,
      createdAt: '2025-05-01T10:30:00Z',
      linkTo: '/inventory/products/PRD001'
    },
    {
      id: 'NOTIF002',
      title: 'Persetujuan Pembelian',
      message: 'PO #PO123089 memerlukan persetujuan Anda',
      type: 'ACTION',
      module: 'PURCHASING',
      isRead: false,
      createdAt: '2025-05-01T09:45:22Z',
      linkTo: '/purchasing/orders/PO123089'
    },
    {
      id: 'NOTIF003',
      title: 'Produk Kadaluarsa',
      message: '3 batch Betadine Solution akan kadaluarsa dalam 10 hari',
      type: 'DANGER',
      module: 'INVENTORY',
      isRead: true,
      createdAt: '2025-04-30T14:22:15Z',
      linkTo: '/inventory/expiring'
    },
    {
      id: 'NOTIF004',
      title: 'Aplikasi Mitra Baru',
      message: 'Apotek Sehat Sentosa mengajukan aplikasi kemitraan',
      type: 'INFO',
      module: 'PARTNER',
      isRead: true,
      createdAt: '2025-04-29T11:05:45Z',
      linkTo: '/partner-admin/applications/APP001'
    },
    {
      id: 'NOTIF005',
      title: 'Laporan Keuangan',
      message: 'Laporan keuangan April 2025 tersedia untuk diunduh',
      type: 'INFO',
      module: 'FINANCE',
      isRead: false,
      createdAt: '2025-04-28T08:15:30Z',
      linkTo: '/finance/reports'
    }
  ],
  unreadCount: 3,
  isLive: false
};

/**
 * Handler untuk API notifications
 * Menggunakan Sequelize untuk interaksi dengan database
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
      getNotifications,
      getNotificationById,
      createNotification,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      getUnreadCount,
      createDefaultCategories
    } = require('../../../server/sequelize/adapters/notifications-adapter');

    // Initialize default categories for tenant if needed
    await createDefaultCategories(tenantId);

    // Handle different methods
    switch (req.method) {
      case 'GET':
        await handleGetRequest(req, res, userId, tenantId, {
          getNotifications,
          getNotificationById,
          getUnreadCount
        });
        break;

      case 'POST':
        await handlePostRequest(req, res, userId, tenantId, {
          createNotification
        });
        break;

      case 'PUT':
        await handlePutRequest(req, res, userId, tenantId, {
          markAsRead,
          markAllAsRead
        });
        break;

      case 'DELETE':
        await handleDeleteRequest(req, res, userId, tenantId, {
          deleteNotification
        });
        break;

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ 
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error) {
    console.error('Error in notifications API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      data: mockNotifications,
      isMock: true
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
  tenantId: string,
  adapters: any
) {
  try {
    const { id } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const isRead = req.query.isRead as string;
    const type = req.query.type as string;
    const categoryId = req.query.categoryId as string;

    // Build filter
    const filter: any = {};
    if (isRead !== undefined) filter.isRead = isRead === 'true';
    if (type) filter.type = type;
    if (categoryId) filter.categoryId = categoryId;

    // Get single notification by ID
    if (id) {
      const notification = await adapters.getNotificationById(id, userId, tenantId);
      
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
    }

    // Get notifications list with pagination
    const result = await adapters.getNotifications(userId, tenantId, filter, page, pageSize);
    
    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
      unreadCount: result.unreadCount,
      adapter: 'sequelize',
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  } catch (error) {
    console.error('Error getting notifications:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get notifications',
      data: mockNotifications,
      isMock: true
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
  tenantId: string,
  adapters: any
) {
  try {
    const { title, message, type, link, sourceType, sourceId, categoryId, metadata, targetUserId } = req.body;
    
    // Validate required fields
    if (!title || !message || !type) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields (title, message, type)'
      });
    }
    
    // Create notification
    const notificationData = {
      userId: targetUserId || userId, // Bisa mengirim ke user lain atau diri sendiri
      title,
      message,
      type,
      link,
      sourceType: sourceType || 'user',
      sourceId: sourceId || userId,
      categoryId,
      metadata,
      tenantId
    };
    
    const notification = await adapters.createNotification(notificationData);
    
    if (notification.skipped) {
      return res.status(200).json({
        success: true,
        skipped: true,
        reason: notification.reason,
        message: 'Notification was not created due to user preferences'
      });
    }
    
    return res.status(201).json({
      success: true,
      data: notification,
      message: 'Notification created successfully'
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create notification'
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
  adapters: any
) {
  try {
    const { id, markAll, categoryId } = req.body;
    
    // Mark all as read
    if (markAll) {
      const updatedCount = await adapters.markAllAsRead(userId, tenantId, categoryId);
      return res.status(200).json({
        success: true,
        count: updatedCount,
        message: `Marked ${updatedCount} notifications as read`
      });
    }
    
    // Mark single notification as read
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Notification ID is required'
      });
    }
    
    const updated = await adapters.markAsRead(id, userId, tenantId);
    
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found or already read'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Notification marked as read'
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
  userId: string,
  tenantId: string,
  adapters: any
) {
  try {
    const { id } = req.query;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Notification ID is required'
      });
    }
    
    const deleted = await adapters.deleteNotification(id as string, userId, tenantId);
    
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
