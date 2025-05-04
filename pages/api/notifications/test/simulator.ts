import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Handler untuk API simulator notifikasi
 * Endpoint khusus untuk testing/development yang memungkinkan developer
 * untuk mensimulasikan pengiriman berbagai jenis notifikasi
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Hanya bisa digunakan dalam mode development
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      success: false,
      error: 'This endpoint is only available in development mode'
    });
  }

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

    // Hanya admin yang boleh menggunakan simulator
    if (userRole !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Permission denied. Only ADMIN can use the notification simulator'
      });
    }

    // Hanya handle metode POST
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({ 
        success: false,
        error: `Method ${req.method} Not Allowed`
      });
    }

    // Import adapter functions
    const {
      createNotification,
      broadcastNotification,
      getCategories,
      createDefaultCategories
    } = require('../../../../server/sequelize/adapters/notifications-adapter');

    // Initialize default categories for tenant if needed
    await createDefaultCategories(tenantId);

    // Get available categories
    const categories = await getCategories(tenantId);
    
    // Get simulation type
    const { simulationType, data } = req.body;

    if (!simulationType || !data) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: simulationType and data'
      });
    }

    let result;
    
    // Handle different simulation types
    switch (simulationType) {
      case 'single':
        // Simulate a single notification
        result = await simulateSingleNotification(data, userId, tenantId, createNotification);
        break;
      
      case 'broadcast':
        // Simulate a broadcast notification
        result = await simulateBroadcastNotification(data, userId, tenantId, broadcastNotification);
        break;
      
      case 'sequence':
        // Simulate a sequence of notifications
        result = await simulateNotificationSequence(data, userId, tenantId, createNotification);
        break;
      
      case 'bulk':
        // Simulate bulk notifications of different types
        result = await simulateBulkNotifications(data, userId, tenantId, createNotification);
        break;
      
      default:
        return res.status(400).json({
          success: false,
          error: `Invalid simulation type: ${simulationType}. Must be one of: single, broadcast, sequence, bulk`
        });
    }

    // Kirim respons
    return res.status(200).json({
      success: true,
      message: `Notification simulation (${simulationType}) completed successfully`,
      data: result,
      availableCategories: categories,
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  } catch (error: any) {
    console.error('Error in notification simulator API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Unknown error occurred'
    });
  }
}

/**
 * Simulate a single notification
 */
async function simulateSingleNotification(
  data: any,
  userId: string,
  tenantId: string,
  createNotification: Function
) {
  const {
    title,
    message,
    type = 'INFO',
    link,
    targetUserId,
    categoryId,
    metadata
  } = data;

  if (!title || !message) {
    throw new Error('title and message are required for single notification simulation');
  }

  const notification = await createNotification({
    userId: targetUserId || userId,
    title,
    message,
    type,
    link,
    sourceType: 'SIMULATOR',
    sourceId: userId,
    categoryId,
    metadata: metadata || { simulated: true, timestamp: new Date().toISOString() },
    tenantId
  });

  return {
    notification,
    simulatedAt: new Date().toISOString()
  };
}

/**
 * Simulate a broadcast notification
 */
async function simulateBroadcastNotification(
  data: any,
  userId: string,
  tenantId: string,
  broadcastNotification: Function
) {
  const {
    title,
    message,
    type = 'INFO',
    targetRoles = ['ALL'],
    targetUsers = [],
    link,
    categoryId,
    metadata
  } = data;

  if (!title || !message) {
    throw new Error('title and message are required for broadcast simulation');
  }

  const result = await broadcastNotification({
    title,
    message,
    type,
    targetRoles,
    targetUsers,
    link,
    categoryId,
    metadata: metadata || { simulated: true, timestamp: new Date().toISOString() },
    sourceType: 'SIMULATOR',
    sourceId: userId,
    tenantId,
    createdBy: userId
  });

  return {
    result,
    simulatedAt: new Date().toISOString()
  };
}

/**
 * Simulate a sequence of notifications (time-based series)
 */
async function simulateNotificationSequence(
  data: any,
  userId: string,
  tenantId: string,
  createNotification: Function
) {
  const {
    baseTitle,
    baseMessage,
    count = 3,
    interval = 1000, // ms
    type = 'INFO',
    targetUserId,
    categoryId
  } = data;

  if (!baseTitle || !baseMessage) {
    throw new Error('baseTitle and baseMessage are required for sequence simulation');
  }

  const results = [];
  
  // Create a sequence of notifications with slight delay between each
  for (let i = 1; i <= count; i++) {
    const notification = await createNotification({
      userId: targetUserId || userId,
      title: `${baseTitle} #${i}`,
      message: `${baseMessage} (${i} of ${count})`,
      type,
      sourceType: 'SIMULATOR_SEQUENCE',
      sourceId: userId,
      categoryId,
      metadata: { 
        simulated: true, 
        sequenceNumber: i, 
        totalInSequence: count,
        timestamp: new Date().toISOString()
      },
      tenantId
    });
    
    results.push(notification);
    
    // Add delay between notifications (except for the last one)
    if (i < count) {
      await new Promise(resolve => setTimeout(resolve, interval));
    }
  }

  return {
    sequence: results,
    count: results.length,
    simulatedAt: new Date().toISOString()
  };
}

/**
 * Simulate multiple notifications of different types
 */
async function simulateBulkNotifications(
  data: any,
  userId: string,
  tenantId: string,
  createNotification: Function
) {
  const {
    targetUserId,
    count = 5
  } = data;
  
  const types = ['INFO', 'WARNING', 'DANGER', 'SUCCESS', 'ACTION'];
  const modules = ['INVENTORY', 'FINANCE', 'POS', 'PURCHASING', 'SCHEDULE'];
  const titles = [
    'Stok Menipis', 
    'Pembayaran Tertunda', 
    'Transaksi Baru', 
    'Pesanan Diterima',
    'Jadwal Diperbarui',
    'Permintaan Persetujuan',
    'Pemberitahuan Penting',
    'Pengingat Tugas'
  ];
  
  const results = [];
  
  // Create random bulk notifications
  for (let i = 1; i <= count; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const module = modules[Math.floor(Math.random() * modules.length)];
    const title = titles[Math.floor(Math.random() * titles.length)];
    
    const notification = await createNotification({
      userId: targetUserId || userId,
      title: `${title} #${i}`,
      message: `Ini adalah notifikasi ${type} simulasi untuk modul ${module}`,
      type,
      sourceType: 'SIMULATOR_BULK',
      sourceId: userId,
      link: `/${module.toLowerCase()}`,
      metadata: { 
        simulated: true,
        bulkId: `BULK-${Date.now()}`,
        module: module,
        timestamp: new Date().toISOString()
      },
      tenantId
    });
    
    results.push(notification);
  }

  return {
    notifications: results,
    count: results.length,
    simulatedAt: new Date().toISOString()
  };
}
