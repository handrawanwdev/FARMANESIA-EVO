import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

const prisma = new PrismaClient();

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
 * Get notifications for current user
 */
async function getNotificationsFromDatabase(userId: string, limit: number = 50) {
  try {
    // Get all notifications for the user, ordered by creation date (newest first)
    const notifications = await prisma.notification.findMany({
      where: {
        OR: [
          { userId },
          { userRole: { in: ['ALL'] } }
        ]
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit
    });
    
    // Get count of unread notifications
    const unreadCount = await prisma.notification.count({
      where: {
        OR: [
          { userId },
          { userRole: { in: ['ALL'] } }
        ],
        isRead: false
      }
    });
    
    return {
      notifications: notifications.map(notification => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        module: notification.module,
        isRead: notification.isRead,
        createdAt: notification.createdAt.toISOString(),
        linkTo: notification.linkTo
      })),
      unreadCount,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
}

/**
 * Create a new notification
 */
async function createNotification(data: any) {
  try {
    const notification = await prisma.notification.create({
      data: {
        title: data.title,
        message: data.message,
        type: data.type,
        module: data.module,
        userId: data.userId || null,
        userRole: data.userRole || null,
        linkTo: data.linkTo || null,
        isRead: false
      }
    });
    
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

/**
 * Mark notifications as read
 */
async function markNotificationsAsRead(userId: string, notificationIds: string[]) {
  try {
    await prisma.notification.updateMany({
      where: {
        id: { in: notificationIds },
        OR: [
          { userId },
          { userRole: { in: ['ALL'] } }
        ]
      },
      data: {
        isRead: true
      }
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    throw error;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // GET method - Fetch notifications
  if (req.method === 'GET') {
    try {
      const { limit } = req.query;
      const limitNum = typeof limit === 'string' ? parseInt(limit) : 50;
      
      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = getNotificationsFromDatabase(session.user.id, limitNum);
      
      // Gunakan Promise.race untuk menerapkan timeout
      const notificationsData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(notificationsData);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      
      // Fallback ke mock data
      return res.status(200).json(mockNotifications);
    }
  }
  
  // POST method - Create a new notification
  if (req.method === 'POST') {
    try {
      const { title, message, type, module, userId, userRole, linkTo } = req.body;
      
      // Validate required fields
      if (!title || !message || !type || !module) {
        return res.status(400).json({ 
          message: 'Missing required fields. Required: title, message, type, module' 
        });
      }
      
      // Only Admin and Manager roles can create global notifications
      if (userRole === 'ALL' && session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER') {
        return res.status(403).json({ 
          message: 'Only Admin and Manager roles can create global notifications' 
        });
      }
      
      const notification = await createNotification({
        title,
        message,
        type,
        module,
        userId,
        userRole,
        linkTo
      });
      
      return res.status(201).json(notification);
    } catch (error) {
      console.error('Error creating notification:', error);
      return res.status(500).json({ message: 'Failed to create notification', error: error.message });
    }
  }
  
  // PUT method - Mark notifications as read
  if (req.method === 'PUT') {
    try {
      const { notificationIds } = req.body;
      
      if (!notificationIds || !Array.isArray(notificationIds) || notificationIds.length === 0) {
        return res.status(400).json({ message: 'notificationIds array is required' });
      }
      
      const result = await markNotificationsAsRead(session.user.id, notificationIds);
      
      return res.status(200).json(result);
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      return res.status(500).json({ message: 'Failed to mark notifications as read', error: error.message });
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
