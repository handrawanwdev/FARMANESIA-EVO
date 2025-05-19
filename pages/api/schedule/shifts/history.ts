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

// Konfigurasi handler API
const handler = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext) => {
  try {
    // Periksa autentikasi
    const session = await getServerSession(req, res, authOptions);
    if (!session && process.env.NODE_ENV === 'production') {
      return error(res, 401, 'Tidak terautentikasi');
    }

    // API ini hanya menerima metode GET
    if (req.method !== 'GET') {
      return error(res, 405, `Metode ${req.method} tidak diizinkan`);
    }

    return getShiftHistory(req, res, context);
  } catch (err) {
    logger.error('Error di API riwayat shift', {
      error: err instanceof Error ? err.message : String(err),
      path: req.url
    });
    return error(res, 500, 'Terjadi kesalahan server');
  }
};

/**
 * Mendapatkan riwayat shift berdasarkan filter
 */
const getShiftHistory = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext) => {
  try {
    const { userId, branchId, startDate, endDate, limit = '10', page = '1' } = req.query;

    // Hitung offset untuk pagination
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const offset = (pageNum - 1) * limitNum;

    // Buat filter untuk query
    const filter: any = {
      deleted: false
    };

    if (userId) {
      filter.userId = userId;
    }

    if (branchId) {
      filter.branchId = branchId;
    }

    // Filter rentang tanggal jika ada
    if (startDate || endDate) {
      filter.startTime = {};
      
      if (startDate) {
        filter.startTime.$gte = new Date(startDate as string);
      }
      
      if (endDate) {
        const endDateObj = new Date(endDate as string);
        endDateObj.setHours(23, 59, 59, 999); // Akhir hari
        filter.startTime.$lte = endDateObj;
      }
    }

    try {
      const db = sequelize;
      
      // Query untuk mendapatkan total
      const totalCount = await db.models.Shift.count({
        where: filter
      });
      
      // Dapatkan shift dari database
      const shifts = await db.models.Shift.findAll({
        where: filter,
        include: [
          {
            model: db.models.User,
            as: 'user',
            attributes: ['id', 'name', 'role']
          }
        ],
        order: [['startTime', 'DESC']],
        limit: limitNum,
        offset
      });

      // Format hasil untuk respons
      const formattedShifts = shifts.map(shift => {
        const plainShift = shift.get({ plain: true });
        return {
          ...plainShift,
          userName: plainShift.user?.name || 'Unknown User'
        };
      });

      return success(res, { 
        shifts: formattedShifts, 
        count: formattedShifts.length,
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalCount / limitNum),
        isFromMock: false 
      });
    } catch (dbError) {
      logger.error('Error database saat mengambil riwayat shift', {
        error: dbError instanceof Error ? dbError.message : String(dbError),
        filter
      });

      // Generate mock data as fallback
      const mockShifts = generateMockShiftHistory(userId as string | undefined);
      
      return success(res, { 
        shifts: mockShifts, 
        count: mockShifts.length,
        total: mockShifts.length,
        page: pageNum,
        limit: limitNum,
        totalPages: 1,
        isFromMock: true 
      });
    }
  } catch (err) {
    logger.error('Error umum saat mengambil riwayat shift', {
      error: err instanceof Error ? err.message : String(err)
    });
    return error(res, 500, 'Terjadi kesalahan saat mengambil riwayat shift');
  }
};

/**
 * Generate mock shift history for fallback
 */
const generateMockShiftHistory = (userId?: string): ShiftData[] => {
  const today = new Date();
  const shifts = [];
  
  // Generate 10 historical shifts
  for (let i = 1; i <= 10; i++) {
    const shiftDate = new Date(today);
    shiftDate.setDate(shiftDate.getDate() - i);
    
    const startTime = new Date(shiftDate);
    startTime.setHours(8, 0, 0, 0);
    
    const endTime = new Date(shiftDate);
    endTime.setHours(16, 0, 0, 0);
    
    const startCash = 500000;
    const sales = Math.floor(Math.random() * 2000000) + 500000; // Random sales between 500k and 2.5M
    const endCash = startCash + sales;
    
    shifts.push({
      id: `mock_shift_${i}`,
      userId: userId || 'user_1',
      userName: 'Kasir Demo',
      startTime,
      endTime,
      startCash,
      endCash,
      status: 'closed',
      branchId: 'branch_1',
      notes: `Shift demo #${i} - Total penjualan: ${sales}`
    });
  }
  
  return shifts;
};

export default withApiHandler(handler);
