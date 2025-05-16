import { Op, QueryTypes } from 'sequelize';
import { getSequelizeConnection } from '../connection';
import logger from '../../../lib/logger';
import NodeCache from 'node-cache';
import { Transfer } from '../models/transfer';

// Cache untuk menyimpan hasil query yang sering digunakan
const transferCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// Tipe data untuk transfer
export interface ITransfer {
  id: string;
  date: string;
  sourceAccountId: string;
  sourceAccount: string;
  destinationAccountId: string;
  destinationAccount: string;
  amount: number;
  type: 'Deposit' | 'Withdrawal' | 'Transfer';
  description: string | null;
  status: 'Completed' | 'Pending' | 'Failed';
  createdBy: string;
  branchId?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

// Tipe data untuk saldo akun
export interface IAccountBalance {
  id: string;
  name: string;
  balance: number;
  type: 'Bank' | 'Cash';
  branchId?: string;
  lastUpdated: string;
}

/**
 * Mendapatkan daftar transfer berdasarkan filter
 */
export const getTransfers = async (
  tenantId: string,
  filters: {
    startDate?: string;
    endDate?: string;
    status?: string;
    type?: string;
    accountId?: string;
    limit?: number;
    offset?: number;
  } = {}
): Promise<{ data: ITransfer[]; total: number; isFromMock: boolean }> => {
  const cacheKey = `transfers_${tenantId}_${JSON.stringify(filters)}`;
  
  // Cek cache terlebih dahulu
  const cachedData = transferCache.get<{ data: ITransfer[]; total: number; isFromMock: boolean }>(cacheKey);
  if (cachedData) {
    logger.info(`[Finance Transfer] Returning cached data for ${cacheKey}`);
    return cachedData;
  }

  try {
    const sequelize = await getSequelizeConnection(tenantId);
    if (!sequelize) {
      throw new Error('Tidak dapat terhubung ke database');
    }

    const { startDate, endDate, status, type, accountId, limit = 20, offset = 0 } = filters;
    
    // Buat kondisi where
    const where: any = { tenantId };
    
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }
    
    if (status) {
      where.status = status;
    }
    
    if (type) {
      where.type = type;
    }
    
    if (accountId) {
      where[Op.or] = [
        { sourceAccountId: accountId },
        { destinationAccountId: accountId },
      ];
    }
    
    // Hitung total data
    const total = await Transfer.count({ where });
    
    // Ambil data dengan pagination
    const transfers = await Transfer.findAll({
      where,
      limit,
      offset,
      order: [['date', 'DESC']],
      raw: true,
    });
    
    // Format data untuk response
    const formattedTransfers = transfers.map(transfer => ({
      ...transfer,
      date: new Date(transfer.date).toISOString().split('T')[0],
      createdAt: transfer.createdAt.toISOString(),
      updatedAt: transfer.updatedAt.toISOString(),
    }));
    
    const result = {
      data: formattedTransfers,
      total,
      isFromMock: false,
    };
    
    // Simpan ke cache
    transferCache.set(cacheKey, result);
    
    return result;
    
  } catch (error) {
    logger.error(`[Finance Transfer] Error getting transfers: ${error.message}`, { error });
    
    // Fallback ke data mock jika terjadi error
    return {
      data: [],
      total: 0,
      isFromMock: true,
    };
  }
};

/**
 * Membuat transfer baru
 */
export const createTransfer = async (
  tenantId: string,
  transferData: Omit<ITransfer, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'createdBy'>,
  userId: string
): Promise<{ success: boolean; data?: ITransfer; error?: string; isFromMock: boolean }> => {
  try {
    const sequelize = await getSequelizeConnection(tenantId);
    if (!sequelize) {
      throw new Error('Tidak dapat terhubung ke database');
    }
    
    // Mulai transaksi
    const transaction = await sequelize.transaction();
    
    try {
      // Buat transfer
      const newTransfer = await Transfer.create(
        {
          ...transferData,
          status: 'Completed' as const,
          createdBy: userId,
          tenantId,
        },
        { transaction }
      );
      
      // TODO: Update saldo akun sumber dan tujuan
      
      // Commit transaksi
      await transaction.commit();
      
      // Hapus cache yang terkait
      transferCache.keys().forEach(key => {
        if (key.startsWith(`transfers_${tenantId}`)) {
          transferCache.del(key);
        }
      });
      
      return {
        success: true,
        data: {
          ...newTransfer.get({ plain: true }),
          date: newTransfer.date.toISOString().split('T')[0],
          createdAt: newTransfer.createdAt.toISOString(),
          updatedAt: newTransfer.updatedAt.toISOString(),
        },
        isFromMock: false,
      };
      
    } catch (error) {
      // Rollback transaksi jika terjadi error
      await transaction.rollback();
      throw error;
    }
    
  } catch (error) {
    logger.error(`[Finance Transfer] Error creating transfer: ${error.message}`, { error });
    
    return {
      success: false,
      error: 'Gagal membuat transfer',
      isFromMock: false,
    };
  }
};

/**
 * Mendapatkan saldo akun
 */
export const getAccountBalances = async (
  tenantId: string
): Promise<{ data: IAccountBalance[]; isFromMock: boolean }> => {
  const cacheKey = `account_balances_${tenantId}`;
  
  // Cek cache terlebih dahulu
  const cachedData = transferCache.get<{ data: IAccountBalance[]; isFromMock: boolean }>(cacheKey);
  if (cachedData) {
    logger.info(`[Finance Transfer] Returning cached account balances for ${tenantId}`);
    return cachedData;
  }
  
  try {
    const sequelize = await getSequelizeConnection(tenantId);
    if (!sequelize) {
      throw new Error('Tidak dapat terhubung ke database');
    }
    
    // TODO: Implementasi query untuk mendapatkan saldo akun dari database
    // Ini adalah contoh implementasi, sesuaikan dengan skema database Anda
    const accounts = await sequelize.query<IAccountBalance>(
      `
      SELECT 
        id,
        name,
        balance,
        type,
        branch_id as "branchId",
        updated_at as "lastUpdated"
      FROM accounts
      WHERE tenant_id = :tenantId
        AND deleted_at IS NULL
      `,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT,
      }
    );
    
    const result = {
      data: accounts,
      isFromMock: false,
    };
    
    // Simpan ke cache
    transferCache.set(cacheKey, result);
    
    return result;
    
  } catch (error) {
    logger.error(`[Finance Transfer] Error getting account balances: ${error.message}`, { error });
    
    // Fallback ke data mock
    return {
      data: [
        {
          id: 'ACC-1',
          name: 'Bank BCA',
          balance: 50000000,
          type: 'Bank' as const,
          branchId: 'BR-001',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: 'ACC-2',
          name: 'Bank Mandiri',
          balance: 35000000,
          type: 'Bank' as const,
          branchId: 'BR-001',
          lastUpdated: new Date().toISOString(),
        },
        {
          id: 'ACC-3',
          name: 'Kas Toko',
          balance: 15000000,
          type: 'Cash' as const,
          branchId: 'BR-001',
          lastUpdated: new Date().toISOString(),
        },
      ],
      isFromMock: true,
    };
  }
};

/**
 * Mendapatkan detail transfer berdasarkan ID
 */
export const getTransferById = async (
  transferId: string,
  tenantId: string
): Promise<{ data: ITransfer | null; isFromMock: boolean }> => {
  const cacheKey = `transfer_${tenantId}_${transferId}`;
  
  // Cek cache terlebih dahulu
  const cachedData = transferCache.get<{ data: ITransfer | null; isFromMock: boolean }>(cacheKey);
  if (cachedData) {
    logger.info(`[Finance Transfer] Returning cached transfer ${transferId}`);
    return cachedData;
  }
  
  try {
    const sequelize = await getSequelizeConnection(tenantId);
    if (!sequelize) {
      throw new Error('Tidak dapat terhubung ke database');
    }
    
    const transfer = await Transfer.findOne({
      where: { id: transferId, tenantId },
      raw: true,
    });
    
    if (!transfer) {
      return { data: null, isFromMock: false };
    }
    
    const result = {
      data: {
        ...transfer,
        date: transfer.date.toISOString().split('T')[0],
        createdAt: transfer.createdAt.toISOString(),
        updatedAt: transfer.updatedAt.toISOString(),
      },
      isFromMock: false,
    };
    
    // Simpan ke cache
    transferCache.set(cacheKey, result);
    
    return result;
    
  } catch (error) {
    logger.error(`[Finance Transfer] Error getting transfer ${transferId}: ${error.message}`, { error });
    
    // Fallback ke data mock
    return {
      data: null,
      isFromMock: true,
    };
  }
};
