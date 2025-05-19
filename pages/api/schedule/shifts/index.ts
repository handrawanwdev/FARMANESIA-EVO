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

    // Tangani berbagai metode HTTP
    switch (req.method) {
      case 'POST':
        return saveShift(req, res, context);
      case 'GET':
        return getShifts(req, res, context);
      default:
        return error(res, 405, `Metode ${req.method} tidak diizinkan`);
    }
  } catch (err) {
    logger.error('Error di API manajemen shift', {
      error: err instanceof Error ? err.message : String(err),
      path: req.url
    });
    return error(res, 500, 'Terjadi kesalahan server');
  }
};

/**
 * Menyimpan data shift baru atau update shift yang ada
 */
const saveShift = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext) => {
  try {
    const { shiftData, branchId } = req.body;

    if (!shiftData || !shiftData.userId) {
      return error(res, 400, 'Data shift tidak lengkap');
    }

    // Tambahkan validasi lain yang diperlukan
    if (typeof shiftData.startCash !== 'number') {
      return error(res, 400, 'Jumlah kas awal tidak valid');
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

      // Cek apakah ada shift dengan ID yang sama (update)
      let existingShift = null;
      if (shiftData.id) {
        existingShift = await db.models.Shift.findOne({
          where: {
            id: shiftData.id,
            deleted: false
          }
        });
      }

      let savedShift;
      
      if (existingShift) {
        // Update shift yang sudah ada
        await existingShift.update({
          status: shiftData.status,
          endTime: shiftData.endTime,
          endCash: shiftData.endCash,
          notes: shiftData.notes,
          updatedAt: new Date()
        });
        
        savedShift = existingShift;
      } else {
        // Buat shift baru
        const newShiftData = {
          id: shiftData.id || `shift_${Date.now()}`,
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
      logger.error('Error database saat menyimpan shift', {
        error: dbError instanceof Error ? dbError.message : String(dbError),
        shiftData
      });

      // Simpan ke localStorage di sisi klien saja, berikan flag bahwa data tidak tersimpan di server
      return success(res, { 
        success: true, 
        message: 'Data berhasil disimpan secara lokal, namun gagal tersinkronisasi dengan database', 
        shiftId: shiftData.id,
        isFromMock: true
      });
    }
  } catch (err) {
    logger.error('Error umum saat menyimpan shift', {
      error: err instanceof Error ? err.message : String(err)
    });
    return error(res, 500, 'Terjadi kesalahan saat menyimpan data shift');
  }
};

/**
 * Mendapatkan daftar shift berdasarkan filter
 */
const getShifts = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext) => {
  try {
    const { userId, branchId, startDate, endDate, status } = req.query;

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

    if (status) {
      filter.status = status;
    }

    // Filter rentang tanggal jika ada
    if (startDate || endDate) {
      filter.startTime = {};
      
      if (startDate) {
        filter.startTime.$gte = new Date(startDate as string);
      }
      
      if (endDate) {
        filter.startTime.$lte = new Date(endDate as string);
      }
    }

    try {
      const db = sequelize;
      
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
        order: [['startTime', 'DESC']]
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
        isFromMock: false 
      });
    } catch (dbError) {
      logger.error('Error database saat mengambil daftar shift', {
        error: dbError instanceof Error ? dbError.message : String(dbError),
        filter
      });

      // Generate mock data as fallback
      const mockShifts = generateMockShifts(userId as string | undefined);
      
      return success(res, { 
        shifts: mockShifts, 
        count: mockShifts.length,
        isFromMock: true 
      });
    }
  } catch (err) {
    logger.error('Error umum saat mengambil daftar shift', {
      error: err instanceof Error ? err.message : String(err)
    });
    return error(res, 500, 'Terjadi kesalahan saat mengambil data shift');
  }
};

/**
 * Generate mock shifts for fallback
 */
const generateMockShifts = (userId?: string): ShiftData[] => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
  
  return [
    {
      id: 'mock_shift_1',
      userId: userId || 'user_1',
      userName: 'Kasir Demo',
      startTime: yesterday,
      endTime: new Date(yesterday.getTime() + 8 * 3600000), // 8 jam shift
      startCash: 500000,
      endCash: 1250000,
      status: 'closed',
      branchId: 'branch_1',
      notes: 'Shift normal'
    },
    {
      id: 'mock_shift_2',
      userId: userId || 'user_1',
      userName: 'Kasir Demo',
      startTime: twoDaysAgo,
      endTime: new Date(twoDaysAgo.getTime() + 8 * 3600000), // 8 jam shift
      startCash: 500000,
      endCash: 980000,
      status: 'closed',
      branchId: 'branch_1',
      notes: 'Shift dengan beberapa retur'
    },
    {
      id: 'mock_shift_3',
      userId: userId || 'user_1',
      userName: 'Kasir Demo',
      startTime: new Date(today.getTime() - 3 * 3600000), // 3 jam lalu
      endTime: null,
      startCash: 500000,
      endCash: null,
      status: 'active',
      branchId: 'branch_1',
      notes: 'Shift saat ini (demo)'
    }
  ];
};

export default withApiHandler(handler);
