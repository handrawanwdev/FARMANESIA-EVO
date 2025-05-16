import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { 
  getTransfers, 
  createTransfer, 
  getAccountBalances,
  ITransfer
} from '@/server/sequelize/adapters/finance-transfer-adapter';
import logger from '@/lib/logger';

// Tipe data untuk response API
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  isFromMock?: boolean;
  total?: number;
  message?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<any>>
) {
  try {
    const session = await getServerSession(req, res, authOptions);
    
    // Periksa autentikasi
    if (!session?.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Anda harus login untuk mengakses sumber daya ini',
        isFromMock: false
      });
    }
    
    const tenantId = session.user.tenantId || 'default-tenant';
    const userId = session.user.id || 'system';
    
    // Handler untuk GET /api/finance/transfers
    if (req.method === 'GET') {
      const { 
        startDate, 
        endDate, 
        status, 
        type, 
        accountId, 
        page = '1', 
        limit = '20',
        search = '',
        sort = 'date',
        order = 'desc'
      } = req.query;

      try {
        const pageNum = parseInt(page as string, 10) || 1;
        const limitNum = parseInt(limit as string, 10) || 20;
        const offset = (pageNum - 1) * limitNum;

        // Dapatkan data transfer dari database
        const { transfers, total } = await getTransfers({
          startDate: startDate as string,
          endDate: endDate as string,
          status: status as string,
          type: type as string,
          accountId: accountId as string,
          search: search as string,
          limit: limitNum,
          offset,
          sort: sort as string,
          order: order as 'asc' | 'desc',
          tenantId
        });

        // Dapatkan saldo akun untuk ditampilkan di UI
        const accounts = await getAccountBalances(tenantId);

        return res.status(200).json({
          success: true,
          data: {
            transfers,
            accounts
          },
          total,
          isFromMock: false
        });
      } catch (error: any) {
        logger.error(`[API/Finance/Transfers] Error getting transfers: ${error.message}`, { error });
        return res.status(500).json({
          success: false,
          error: 'Gagal mengambil data transfer',
          isFromMock: false,
          message: error.message
        });
      }
    }
    
    // Handler untuk POST /api/finance/transfers
    if (req.method === 'POST') {
      const { 
        sourceAccountId, 
        destinationAccountId, 
        amount, 
        description, 
        branchId = 'BR-001' 
      } = req.body;

      // Validasi input
      if (!sourceAccountId || !destinationAccountId || !amount) {
        return res.status(400).json({
          success: false,
          error: 'Source account, destination account, dan amount harus diisi',
          isFromMock: false
        });
      }

      try {
        // Buat transfer baru
        const newTransfer = await createTransfer({
          sourceAccountId,
          destinationAccountId,
          amount: parseFloat(amount),
          description: description || 'Transfer dana',
          branchId,
          tenantId,
          userId
        });

        return res.status(201).json({
          success: true,
          data: newTransfer,
          message: 'Transfer berhasil dibuat',
          isFromMock: false
        });
      } catch (error: any) {
        logger.error(`[API/Finance/Transfers] Error creating transfer: ${error.message}`, { error });
        return res.status(500).json({
          success: false,
          error: 'Gagal membuat transfer',
          isFromMock: false,
          message: error.message
        });
      }
    }

    // Method tidak didukung
    return res.status(405).json({
      success: false,
      error: 'Method tidak didukung',
      isFromMock: false
    });
  } catch (error: any) {
    logger.error(`[API/Finance/Transfers] Unexpected error: ${error.message}`, { error });
    return res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan yang tidak terduga',
      isFromMock: false,
      message: error.message
    });
  }
}
