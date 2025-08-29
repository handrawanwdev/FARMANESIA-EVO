import { Op, fn, col, literal, ModelStatic, Model, Transaction as SequelizeTransaction } from 'sequelize';
import db from '../../../models';

// Gunakan console untuk logging sederhana
const logger = {
  error: (message: string) => console.error(`[FinanceAdapter] ${message}`),
  info: (message: string) => console.log(`[FinanceAdapter] ${message}`),
  debug: (message: string) => console.debug(`[FinanceAdapter] ${message}`)
};

// Sederhanakan tipe untuk sementara
interface SimpleTransaction {
  id: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  date: Date;
  description?: string;
  categoryId?: string;
  accountId?: string;
  destinationAccountId?: string;
  tenantId: string;
  createdBy: string;
  updatedBy?: string;
  referenceNumber?: string;
  notes?: string;
  isRecurring?: boolean;
  recurringRule?: any;
  attachments?: any[];
  metadata?: Record<string, any>;
  referenceId?: string;
  referenceType?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Model instances
const FinanceTransaction = db.sequelize.models.FinanceTransaction;
const TransactionCategory = db.sequelize.models.TransactionCategory;
const BankAccount = db.sequelize.models.BankAccount;

if (!FinanceTransaction || !TransactionCategory || !BankAccount) {
  console.warn('Finance models not available, using fallback');
  // Don't throw error, just log warning and use mock data
}

// Fungsi helper untuk mendapatkan data mentah dari model
const getPlain = async (model: any) => {
  return model?.get ? model.get({ plain: true }) : model;
};

// Interfaces for function returns
interface FinanceSummary {
  currentMonthIncome: number;
  previousMonthIncome: number;
  currentMonthExpense: number;
  previousMonthExpense: number;
  accountBalances: { id: string; name: string; balance: number; type: string }[];
  recentTransactions: any[];
  incomeVsExpense: { month: string; income: number; expense: number }[];
  isMock: boolean;
}

interface FinanceTransactionsResult {
  transactions: any[];
  total: number;
  limit: number;
  offset: number;
  isMock: boolean;
}

/**
 * Mendapatkan data pendapatan vs pengeluaran bulanan
 */
export const getIncomeVsExpenseMonthly = async (tenantId: string) => {
  try {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    
    const monthlyData = await FinanceTransaction?.findAll({
      attributes: [
        [fn('date_trunc', 'month', col('date')), 'month'],
        [
          fn('SUM',
            literal("CASE WHEN type = 'INCOME' THEN amount ELSE 0 END")
          ),
          'income'
        ],
        [
          fn('SUM',
            literal("CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END")
          ),
          'expense'
        ]
      ],
      where: {
        tenantId,
        date: { [Op.gte]: startOfYear }
      },
      group: [fn('date_trunc', 'month', col('date'))],
      order: [[fn('date_trunc', 'month', col('date')), 'ASC']],
      raw: true
    }) || [];
    
    return {
      months: monthlyData.map((item: any) => {
        const date = new Date(item.month);
        return date.toLocaleString('id-ID', { month: 'short', year: 'numeric' });
      }),
      income: monthlyData.map((item: any) => Number(item.income) || 0),
      expense: monthlyData.map((item: any) => Number(item.expense) || 0),
      isMock: false
    };
  } catch (error) {
    logger.error(`Error in getIncomeVsExpenseMonthly: ${error instanceof Error ? error.message : String(error)}`);
    // Return mock data
    const months = [];
    const income = [];
    const expense = [];
    
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(date.toLocaleString('id-ID', { month: 'short', year: 'numeric' }));
      income.push(Math.floor(Math.random() * 50000000) + 15000000);
      expense.push(Math.floor(Math.random() * 40000000) + 10000000);
    }
    
    return { months, income, expense, isMock: true };
  }
};

/**
 * Mendapatkan ringkasan keuangan untuk dashboard
 */
export const getFinanceSummary = async (tenantId: string): Promise<FinanceSummary> => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Gunakan Promise.all untuk menjalankan query secara paralel
    const [currentMonthIncome, previousMonthIncome, currentMonthExpense, previousMonthExpense, accounts] = 
      await Promise.all([
        // Pendapatan bulan ini
        FinanceTransaction?.sum('amount', {
          where: { 
            tenantId, 
            type: 'INCOME', 
            date: { [Op.gte]: startOfMonth, [Op.lte]: now } 
          }
        }).then((val: any) => Number(val) || 0) || Promise.resolve(0),
        
        // Pendapatan bulan lalu
        FinanceTransaction?.sum('amount', {
          where: { 
            tenantId, 
            type: 'INCOME', 
            date: { [Op.gte]: startOfPreviousMonth, [Op.lte]: endOfPreviousMonth } 
          }
        }).then((val: any) => Number(val) || 0) || Promise.resolve(0),
        
        // Pengeluaran bulan ini
        FinanceTransaction?.sum('amount', {
          where: { 
            tenantId, 
            type: 'EXPENSE', 
            date: { [Op.gte]: startOfMonth, [Op.lte]: now } 
          }
        }).then((val: any) => Number(val) || 0) || Promise.resolve(0),
        
        // Pengeluaran bulan lalu
        FinanceTransaction?.sum('amount', {
          where: { 
            tenantId, 
            type: 'EXPENSE', 
            date: { [Op.gte]: startOfPreviousMonth, [Op.lte]: endOfPreviousMonth } 
          }
        }).then((val: any) => Number(val) || 0) || Promise.resolve(0),
        
        // Daftar akun bank
        BankAccount?.findAll({
          where: { tenantId },
          attributes: ['id', 'name', 'balance', 'type'],
          raw: true
        }).then((accounts: any) => 
          accounts.map((acc: any) => ({
            id: acc.id,
            name: acc.name,
            balance: Number(acc.balance) || 0,
            type: acc.type
          }))
        ) || Promise.resolve([])
      ]);

      // Hitung ringkasan keuangan per bulan
      const incomeVsExpense = await FinanceTransaction?.findAll({
        attributes: [
          [fn('date_trunc', 'month', col('date')), 'month'],
          [
            fn('SUM',
              literal("CASE WHEN type = 'INCOME' THEN amount ELSE 0 END")
            ),
            'income'
          ],
          [
            fn('SUM',
              literal("CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END")
            ),
            'expense'
          ]
        ],
        where: {
          tenantId,
          date: { [Op.gte]: new Date(now.getFullYear(), 0, 1) } // Tahun berjalan
        },
        group: [fn('date_trunc', 'month', col('date'))],
        order: [[fn('date_trunc', 'month', col('date')), 'ASC']],
        raw: true
      }) || [];

      // Ambil 5 transaksi terbaru
      const recentTransactions = await FinanceTransaction?.findAll({
        where: { tenantId },
        order: [['date', 'DESC']],
        limit: 5,
        include: [
          { model: TransactionCategory, as: 'category', attributes: ['name'] },
          { model: BankAccount, as: 'account', attributes: ['name'] }
        ],
        raw: true,
        nest: true
      }) || [];

      return {
        currentMonthIncome,
        previousMonthIncome,
        currentMonthExpense,
        previousMonthExpense,
        accountBalances: accounts,
        recentTransactions: recentTransactions.map((tx: any) => ({
          id: tx.id,
          date: tx.date,
          description: tx.description,
          amount: Number(tx.amount) || 0,
          type: tx.type,
          category: tx.category?.name,
          account: tx.account?.name
        })),
        incomeVsExpense: incomeVsExpense.map((item: any) => ({
          month: item.month,
          income: Number(item.income) || 0,
          expense: Math.abs(Number(item.expense) || 0)
        })),
        isMock: false
      };
  } catch (error) {
    logger.error(`Error in getFinanceSummary: ${error instanceof Error ? error.message : String(error)}`);
    // Return mock data in case of error
    return {
      currentMonthIncome: 0,
      previousMonthIncome: 0,
      currentMonthExpense: 0,
      previousMonthExpense: 0,
      accountBalances: [],
      recentTransactions: [],
      incomeVsExpense: [],
      isMock: true
    };
  }
};

/**
 * Mendapatkan daftar transaksi keuangan dengan filtering
 */
export const getFinanceTransactions = async (
  tenantId: string,
  limit: number = 100,
  offset: number = 0,
  filters: Record<string, any> = {}
): Promise<FinanceTransactionsResult> => {
  try {
    const whereClause: any = { tenantId };
    
    // Apply filters
    if (filters.type) whereClause.type = filters.type;
    if (filters.categoryId) whereClause.categoryId = filters.categoryId;
    if (filters.accountId) whereClause.accountId = filters.accountId;
    
    // Date range filter
    if (filters.startDate || filters.endDate) {
      whereClause.date = {};
      if (filters.startDate) whereClause.date[Op.gte] = new Date(filters.startDate);
      if (filters.endDate) whereClause.date[Op.lte] = new Date(filters.endDate);
    }
    
    const { count, rows } = await FinanceTransaction?.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['date', 'DESC']],
      include: [
        { model: TransactionCategory, as: 'category' },
        { model: BankAccount, as: 'account' }
      ]
    }) || { count: 0, rows: [] };
    
    return {
      transactions: rows.map((r: any) => r.toJSON()),
      total: count,
      limit,
      offset,
      isMock: false
    };
  } catch (error) {
    logger.error(`Error in getFinanceTransactions: ${error instanceof Error ? error.message : String(error)}`);
    return {
      transactions: [],
      total: 0,
      limit,
      offset,
      isMock: true
    };
  }
};

/**
 * Membuat transaksi keuangan baru
 */
export const createTransaction = async (
  transactionData: Omit<SimpleTransaction, 'id' | 'createdAt' | 'updatedAt'>,
  tenantId: string,
  userId: string
): Promise<{ success: boolean; data?: SimpleTransaction; error?: string; isMock: boolean }> => {
  const t = await db.sequelize.transaction();
  
  try {
    // Validasi data
    if (!transactionData.amount || isNaN(Number(transactionData.amount)) || Number(transactionData.amount) <= 0) {
      throw new Error('Jumlah transaksi tidak valid');
    }
    
    if (!['INCOME', 'EXPENSE', 'TRANSFER'].includes(transactionData.type)) {
      throw new Error('Tipe transaksi tidak valid');
    }
    
    // Validasi rekening sumber untuk EXPENSE dan TRANSFER
    if (transactionData.type !== 'INCOME' && !transactionData.accountId) {
      throw new Error('Rekening sumber harus diisi');
    }
    
    // Validasi rekening tujuan untuk TRANSFER
    if (transactionData.type === 'TRANSFER' && !transactionData.destinationAccountId) {
      throw new Error('Rekening tujuan harus diisi untuk transfer');
    }
    
    // Buat transaksi
    const transaction = await FinanceTransaction?.create({
      ...transactionData,
      tenantId,
      createdBy: userId,
      updatedBy: userId,
      date: transactionData.date || new Date()
    }, { transaction: t });
    
    // Dapatkan data transaksi yang baru dibuat
    const createdTransaction = await FinanceTransaction?.findByPk((transaction as any)?.id, {
      transaction: t,
      include: [
        { model: TransactionCategory, as: 'category', attributes: ['name'] },
        { model: BankAccount, as: 'account', attributes: ['name'] }
      ]
    });
    
    // Update saldo rekening
    if (transactionData.type === 'INCOME' && transactionData.accountId) {
      // Tambah saldo untuk pendapatan
      await BankAccount.increment('balance', {
        by: Number(transactionData.amount),
        where: { id: transactionData.accountId, tenantId },
        transaction: t
      });
    } else if (transactionData.type === 'EXPENSE' && transactionData.accountId) {
      // Kurangi saldo untuk pengeluaran
      await BankAccount.decrement('balance', {
        by: Number(transactionData.amount),
        where: { id: transactionData.accountId, tenantId },
        transaction: t
      });
    } else if (transactionData.type === 'TRANSFER' && transactionData.accountId && transactionData.destinationAccountId) {
      // Transfer antar rekening
      await Promise.all([
        // Kurangi saldo rekening sumber
        BankAccount.decrement('balance', {
          by: Number(transactionData.amount),
          where: { id: transactionData.accountId, tenantId },
          transaction: t
        }),
        // Tambah saldo rekening tujuan
        BankAccount.increment('balance', {
          by: Number(transactionData.amount),
          where: { id: transactionData.destinationAccountId, tenantId },
          transaction: t
        })
      ]);
    }
    
    await t.commit();
    
    return { 
      success: true, 
      data: await getPlain(createdTransaction),
      isMock: false 
    };
  } catch (error) {
    await t.rollback();
    const errorMessage = error instanceof Error ? error.message : 'Gagal membuat transaksi';
    logger.error(`Error creating transaction: ${errorMessage}`);
    
    return { 
      success: false, 
      error: errorMessage,
      isMock: false 
    };
  }
};

/**
 * Memperbarui transaksi keuangan
 */
export const updateTransaction = async (
  id: string,
  updateData: Partial<Omit<SimpleTransaction, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>>,
  tenantId: string
): Promise<{ success: boolean; data?: SimpleTransaction; error?: string; isMock: boolean }> => {
  try {
    const [updated] = await FinanceTransaction?.update(updateData, {
      where: { id, tenantId },
      returning: true
    }) || [0];
    
    if (!updated) {
      return { 
        success: false, 
        error: 'Transaction not found or not updated',
        isMock: false 
      };
    }
    
    const transaction = await FinanceTransaction?.findByPk(id);
    
    return { 
      success: true, 
      data: (transaction as any)?.toJSON(),
      isMock: false 
    };
  } catch (error) {
    logger.error(`Error updating transaction: ${error instanceof Error ? error.message : String(error)}`);
    return { 
      success: false, 
      error: 'Failed to update transaction',
      isMock: true 
    };
  }
};

/**
 * Menghapus transaksi keuangan
 */
export const deleteTransaction = async (
  id: string,
  tenantId: string,
  userId: string
): Promise<{ success: boolean; error?: string; isMock: boolean }> => {
  try {
    // Soft delete dengan menandai updatedBy
    const [updated] = await FinanceTransaction?.update(
      { deletedAt: new Date(), updatedBy: userId },
      { where: { id, tenantId } }
    ) || [0];
    
    if (!updated) {
      return { 
        success: false, 
        error: 'Transaction not found',
        isMock: false 
      };
    }
    
    return { success: true, isMock: false };
  } catch (error) {
    logger.error(`Error deleting transaction: ${error instanceof Error ? error.message : String(error)}`);
    return { 
      success: false, 
      error: 'Failed to delete transaction',
      isMock: true 
    };
  }
};

// Ekspor tipe untuk digunakan di tempat lain
export type { SimpleTransaction as FinanceTransaction };

// Ekspor semua fungsi
export default {
  getFinanceSummary,
  getIncomeVsExpenseMonthly,
  getFinanceTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
};
