import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Handler untuk API notifikasi broadcast
 * Menggunakan Sequelize adapter untuk mengirim notifikasi ke banyak pengguna sekaligus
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

    // Pengecekan izin - hanya admin dan manager yang boleh broadcast
    const allowedRoles = ['ADMIN', 'MANAGER'];
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: 'Permission denied. Only ADMIN and MANAGER can broadcast notifications'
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
      broadcastNotification,
      createDefaultCategories
    } = require('../../../../server/sequelize/adapters/notifications-adapter');

    // Initialize default categories for tenant if needed
    await createDefaultCategories(tenantId);

    // Validasi data yang diperlukan
    const {
      title,
      message,
      type,
      targetRoles,
      targetUsers,
      link,
      categoryId,
      metadata
    } = req.body;

    // Validasi field wajib
    if (!title || !message || !type) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: title, message, and type are required'
      });
    }

    // Harus ada minimal satu target (roles atau users)
    if ((!targetRoles || targetRoles.length === 0) && (!targetUsers || targetUsers.length === 0)) {
      return res.status(400).json({
        success: false,
        error: 'At least one target role or user ID must be specified'
      });
    }

    // Broadcast notifikasi
    const result = await broadcastNotification({
      title,
      message,
      type,
      targetRoles,
      targetUsers,
      link,
      categoryId,
      metadata,
      sourceType: 'BROADCAST',
      sourceId: userId,
      tenantId,
      createdBy: userId
    });

    // Kirim respons
    return res.status(200).json({
      success: true,
      message: 'Notification broadcast successful',
      data: {
        sentCount: result.sentCount,
        skippedCount: result.skippedCount,
        total: result.total
      },
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  } catch (error: any) {
    console.error('Error in notification broadcast API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Unknown error occurred'
    });
  }
}
