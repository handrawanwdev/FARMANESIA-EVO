import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { withApiHandler, success, error, ApiContext } from '@/utils/api-utils';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';

interface ShiftData {
  id: string;
  userId: string;
  userName?: string;
  startTime: Date;
  endTime: Date | null;
  startCash: number;
  endCash: number | null;
  status: 'active' | 'closed';
  branchId?: string;
  notes?: string;
}

// Mock data for fallback
const generateMockData = (userId: string): ShiftData | null => {
  // 50% chance of returning active shift or null
  if (Math.random() > 0.5) {
    return {
      id: `shift_${Date.now()}`,
      userId,
      userName: 'Kasir Demo',
      startTime: new Date(new Date().getTime() - 3600000), // 1 hour ago
      endTime: null,
      startCash: 500000,
      endCash: null,
      status: 'active',
      branchId: 'branch_1',
      notes: 'Shift demo untuk data simulasi'
    };
  }
  return null;
};

// Konfigurasi handler API
const handler = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext) => {
  try {
    // Periksa autentikasi
    const session = await getServerSession(req, res, authOptions);
    if (!session && process.env.NODE_ENV === 'production') {
      return error(res, 401, 'Tidak terautentikasi');
    }

    // Tangani berbagai metode HTTP
    switch (req.method) {
      case 'GET':
        return getActiveShift(req, res, context);
      default:
        return error(res, 405, `Metode ${req.method} tidak diizinkan`);
    }
  } catch (err) {
    logger.error('Error di API shift aktif', {
      error: err instanceof Error ? err.message : String(err),
      path: req.url
    });
    return error(res, 500, 'Terjadi kesalahan server');
  }
};

/**
 * Mendapatkan shift aktif untuk user dan cabang tertentu
 */
const getActiveShift = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext) => {
  try {
    const { userId, branchId } = req.query;

    if (!userId) {
      return error(res, 400, 'User ID diperlukan');
    }

    // Coba ambil dari database
    try {
      const db = sequelize;
      
      // Cek apakah ada shift aktif di database 
      const activeShift = await db.models.Shift.findOne({
        where: {
          userId: userId as string,
          status: 'active',
          ...(branchId ? { branchId: branchId as string } : {}),
          deleted: false
        },
        include: [
          {
            model: db.models.User,
            as: 'user',
            attributes: ['name', 'role']
          }
        ]
      });

      if (activeShift) {
        // Format shift data untuk respons
        const plainShift = activeShift.get({ plain: true });
        
        const formattedShift: ShiftData = {
          id: plainShift.id,
          userId: plainShift.userId,
          userName: plainShift.user?.name || 'Unknown User',
          startTime: plainShift.startTime,
          endTime: plainShift.endTime,
          startCash: plainShift.startCash || 0,
          endCash: plainShift.endCash || null,
          status: plainShift.status as 'active' | 'closed',
          branchId: plainShift.branchId || undefined,
          notes: plainShift.notes || undefined
        };

        return success(res, { shift: formattedShift, isFromMock: false });
      }

      // Jika tidak ada di database, kembalikan null
      return success(res, { shift: null, isFromMock: false });
    } catch (dbError) {
      logger.error('Error database saat mengambil shift aktif', {
        error: dbError instanceof Error ? dbError.message : String(dbError),
        userId,
        branchId
      });

      // Fallback ke data mock jika database gagal
      const mockShift = generateMockData(userId as string);
      return success(res, { shift: mockShift, isFromMock: true });
    }
  } catch (err) {
    logger.error('Error umum saat mengambil shift aktif', {
      error: err instanceof Error ? err.message : String(err)
    });
    return error(res, 500, 'Terjadi kesalahan saat mengambil data shift aktif');
  }
};

export default withApiHandler(handler);
