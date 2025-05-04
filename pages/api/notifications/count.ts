import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Handler untuk API penghitung notifikasi yang belum dibaca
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

    if (!userId || !tenantId) {
      return res.status(400).json({ error: 'Missing user ID or tenant ID' });
    }

    // Hanya handle metode GET
    if (req.method !== 'GET') {
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({ 
        success: false,
        error: `Method ${req.method} Not Allowed`
      });
    }

    // Import adapter functions
    const {
      getUnreadCount,
      getUnreadCountByCategory
    } = require('../../../server/sequelize/adapters/notifications-adapter');

    // Ambil parameter filter dari query
    const categoryId = Array.isArray(req.query.categoryId) 
      ? req.query.categoryId[0] 
      : req.query.categoryId;
    
    const type = Array.isArray(req.query.type)
      ? req.query.type[0]
      : req.query.type;

    // Jika ada categoryId, ambil count untuk kategori tersebut
    if (categoryId) {
      const count = await getUnreadCountByCategory(userId, tenantId, categoryId);
      return res.status(200).json({
        success: true,
        count,
        categoryId,
        theme: {
          primary: '#ef4444',   // Merah
          secondary: '#f97316', // Oranye
          gradient: 'from-red-600 to-orange-500'
        }
      });
    }

    // Ambil count semua notifikasi yang belum dibaca (dengan filter opsional)
    const filter: any = {};
    if (type) filter.type = type;
    
    const count = await getUnreadCount(userId, tenantId, filter);
    
    return res.status(200).json({
      success: true,
      count,
      theme: {
        primary: '#ef4444',   // Merah
        secondary: '#f97316', // Oranye
        gradient: 'from-red-600 to-orange-500'
      }
    });
  } catch (error: any) {
    console.error('Error getting notification count:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Unknown error occurred',
      count: 0 // Fallback value
    });
  }
}
