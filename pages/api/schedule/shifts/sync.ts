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

    // API ini hanya menerima metode POST
    if (req.method !== 'POST') {
      return error(res, 405, `Metode ${req.method} tidak diizinkan`);
    }

    return syncShift(req, res, context);
  } catch (err) {
    logger.error('Error di API sinkronisasi shift', {
      error: err instanceof Error ? err.message : String(err),
      path: req.url
    });
    return error(res, 500, 'Terjadi kesalahan server');
  }
};

/**
 * Sinkronisasi data shift dari penyimpanan lokal ke database
 */
const syncShift = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext) => {
  try {
    const { shiftData, branchId } = req.body;

    if (!shiftData || !shiftData.userId) {
      return error(res, 400, 'Data shift tidak lengkap');
    }

    // Ubah startTime dan endTime string menjadi Date jika perlu
    if (typeof shiftData.startTime === 'string') {
      shiftData.startTime = new Date(shiftData.startTime);
    }
    
    if (shiftData.endTime && typeof shiftData.endTime === 'string') {
      shiftData.endTime = new Date(shiftData.endTime);
    }

    try {
      const db = sequelize;

      // Periksa apakah shift sudah ada di database (berdasarkan ID lokal)
      let shift = await db.models.Shift.findOne({
        where: {
          id: shiftData.id,
          deleted: false
        }
      });

      // Jika tidak ada, periksa juga berdasarkan userId + startTime yang hampir sama
      // (untuk handle kasus duplikasi karena koneksi/sinkronisasi tertunda)
      if (!shift) {
        const startTimeThreshold = new Date(shiftData.startTime);
        startTimeThreshold.setMinutes(startTimeThreshold.getMinutes() - 5); // 5 menit toleransi
        
        const endTimeThreshold = new Date(shiftData.startTime);
        endTimeThreshold.setMinutes(endTimeThreshold.getMinutes() + 5);
        
        shift = await db.models.Shift.findOne({
          where: {
            userId: shiftData.userId,
            startTime: {
              $gte: startTimeThreshold,
              $lte: endTimeThreshold
            },
            deleted: false
          }
        });
      }

      let savedShift;
      
      if (shift) {
        // Update shift yang sudah ada
        await shift.update({
          status: shiftData.status,
          endTime: shiftData.endTime,
          endCash: shiftData.endCash,
          notes: shiftData.notes,
          branchId: shiftData.branchId || branchId,
          updatedAt: new Date()
        });
        
        savedShift = shift;
      } else {
        // Buat shift baru
        const newShiftData = {
          id: shiftData.id,
          userId: shiftData.userId,
          startTime: shiftData.startTime,
          endTime: shiftData.endTime || null,
          startCash: shiftData.startCash,
          endCash: shiftData.endCash || null,
          status: shiftData.status || 'active',
          branchId: shiftData.branchId || branchId,
          notes: shiftData.notes || '',
          createdAt: new Date(),
          updatedAt: new Date(),
          deleted: false
        };
        
        savedShift = await db.models.Shift.create(newShiftData);
      }

      // Dapatkan data user untuk dimasukkan ke respons
      const user = await db.models.User.findByPk(shiftData.userId);
      
      // Format respons
      const plainShift = savedShift.get({ plain: true });
      const responseData = {
        ...plainShift,
        userName: user ? user.name : 'Unknown User'
      };

      return success(res, { 
        success: true, 
        shift: responseData, 
        shiftId: responseData.id,
        isFromMock: false 
      });
    } catch (dbError) {
      logger.error('Error database saat sinkronisasi shift', {
        error: dbError instanceof Error ? dbError.message : String(dbError),
        shiftData
      });
      
      return error(res, 500, 'Gagal menyinkronkan data shift ke database');
    }
  } catch (err) {
    logger.error('Error umum saat sinkronisasi shift', {
      error: err instanceof Error ? err.message : String(err)
    });
    return error(res, 500, 'Terjadi kesalahan saat sinkronisasi data shift');
  }
};

export default withApiHandler(handler);
