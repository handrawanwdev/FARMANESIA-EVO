import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Notification } from '@/models/notifications';
import { Op } from 'sequelize';

// Extended session user type
interface ExtendedUser {
  id?: string;
  name?: string;
  email?: string;
  image?: string;
  tenantId?: string;
  role?: string;
}

// Extended session type
interface ExtendedSession {
  user?: ExtendedUser;
  expires: string;
}

// Mock data untuk fallback jika database tidak tersedia
const mockNotifications = [
  {
    id: 'notif-1',
    type: 'billing',
    subType: 'invoice_due',
    title: 'Faktur Jatuh Tempo',
    message: 'Faktur #INV-2025-001 akan jatuh tempo dalam 3 hari',
    status: 'unread',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    url: '/billing/invoices/INV-2025-001',
    priority: 'high'
  },
  {
    id: 'notif-2',
    type: 'inventory',
    subType: 'low_stock',
    title: 'Stok Menipis',
    message: 'Paracetamol 500mg telah mencapai batas stok minimum (10 items)',
    status: 'unread',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    url: '/inventory/products/PRD-001',
    priority: 'medium'
  },
  {
    id: 'notif-3',
    type: 'approvals',
    subType: 'pending_approval',
    title: 'Permintaan Persetujuan',
    message: 'PO #PO-2025-042 memerlukan persetujuan Anda',
    status: 'unread',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    url: '/approvals/purchase_order/PO-2025-042',
    priority: 'high'
  },
  {
    id: 'notif-4',
    type: 'finance',
    subType: 'expense_report',
    title: 'Laporan Pengeluaran Tersedia',
    message: 'Laporan pengeluaran bulanan April 2025 telah dihasilkan',
    status: 'read',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    url: '/finance/reports/expenses/2025-04',
    priority: 'low'
  },
  {
    id: 'notif-5',
    type: 'system',
    subType: 'update',
    title: 'Sistem Diperbarui',
    message: 'FARMANESIA-EVO telah diperbarui ke versi 2.5.0. Lihat fitur baru.',
    status: 'read',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    url: '/settings/updates',
    priority: 'medium'
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Auth check
    const session = await getServerSession(req, res, authOptions) as ExtendedSession;
    if (!session?.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    // Extract user info
    const userId = session.user.id;
    const tenantId = session.user.tenantId;

    if (!userId || !tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Missing user ID or tenant ID'
      });
    }

    // Route based on HTTP method
    switch (req.method) {
      case 'GET':
        return await handleGetNotifications(req, res, userId, tenantId);
      case 'POST':
        return await handleCreateNotification(req, res, userId, tenantId);
      case 'PUT':
        return await handleUpdateNotification(req, res, userId, tenantId);
      default:
        return res.status(405).json({
          success: false, 
          error: `Method ${req.method} not allowed`
        });
    }
  } catch (error) {
    console.error('Error in notifications API:', error);
    
    // Fallback to mock data for GET requests on error
    if (req.method === 'GET') {
      return res.status(200).json({
        success: true,
        notifications: mockNotifications,
        unreadCount: mockNotifications.filter(n => n.status === 'unread').length,
        fromMockData: true
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}

/**
 * Handler untuk mendapatkan notifikasi
 */
async function handleGetNotifications(
  req: NextApiRequest, 
  res: NextApiResponse,
  userId: string,
  tenantId: string
) {
  try {
    // Parse query parameters
    const { status, type, limit = '20', offset = '0' } = req.query;
    
    // Build where clause
    const whereClause: any = {
      userId,
      tenantId
    };
    
    // Add filters if provided
    if (status) {
      whereClause.status = status;
    }
    
    if (type) {
      whereClause.type = type;
    }
    
    // Get notifications
    const notifications = await Notification.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    });
    
    // Count unread notifications
    const unreadCount = await Notification.count({
      where: {
        userId,
        tenantId,
        status: 'unread'
      }
    });
    
    // Format for frontend
    const formattedNotifications = notifications.map(notification => 
      notification.toFrontendFormat()
    );
    
    return res.status(200).json({
      success: true,
      notifications: formattedNotifications,
      unreadCount,
      total: notifications.length,
      fromRealData: true
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    
    // Fallback to mock data
    return res.status(200).json({
      success: true,
      notifications: mockNotifications,
      unreadCount: mockNotifications.filter(n => n.status === 'unread').length,
      fromMockData: true
    });
  }
}

/**
 * Handler untuk membuat notifikasi baru
 */
async function handleCreateNotification(
  req: NextApiRequest, 
  res: NextApiResponse,
  userId: string,
  tenantId: string
) {
  try {
    const {
      type,
      subType,
      title,
      message,
      url,
      priority = 'medium',
      actionRequired = false,
      expiresAt,
      relatedEntityId,
      relatedEntityType,
      icon,
      recipientId
    } = req.body;
    
    // Validasi input
    if (!type || !title || !message) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: type, title, message'
      });
    }
    
    // Buat notifikasi untuk user tertentu jika disediakan, atau untuk current user
    const targetUserId = recipientId || userId;
    
    // Buat notifikasi baru
    const notification = await Notification.create({
      userId: targetUserId,
      tenantId,
      type,
      subType,
      title,
      message,
      url,
      priority,
      actionRequired,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      relatedEntityId,
      relatedEntityType,
      icon,
      status: 'unread',
      createdAt: new Date()
    });
    
    return res.status(201).json({
      success: true,
      notification: notification.toFrontendFormat()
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
 * Handler untuk mengupdate status notifikasi
 */
async function handleUpdateNotification(
  req: NextApiRequest, 
  res: NextApiResponse,
  userId: string,
  tenantId: string
) {
  try {
    const { id } = req.query;
    const { status, readAll } = req.body;
    
    // Mark all as read
    if (readAll) {
      await Notification.update(
        {
          status: 'read',
          readAt: new Date()
        },
        {
          where: {
            userId,
            tenantId,
            status: 'unread'
          }
        }
      );
      
      return res.status(200).json({
        success: true,
        message: 'All notifications marked as read'
      });
    }
    
    // Mark specific notification as read/unread
    if (id && status) {
      const notification = await Notification.findOne({
        where: {
          id: id as string,
          userId,
          tenantId
        }
      });
      
      if (!notification) {
        return res.status(404).json({
          success: false,
          error: 'Notification not found'
        });
      }
      
      // Update status
      await notification.update({
        status: status as 'read' | 'unread' | 'archived',
        readAt: status === 'read' ? new Date() : null
      });
      
      return res.status(200).json({
        success: true,
        notification: notification.toFrontendFormat()
      });
    }
    
    return res.status(400).json({
      success: false,
      error: 'Invalid request'
    });
  } catch (error) {
    console.error('Error updating notification:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update notification'
    });
  }
}
