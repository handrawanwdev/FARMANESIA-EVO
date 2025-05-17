import { Op, Transaction as SequelizeTransaction, WhereOptions } from 'sequelize';
import { 
  FinanceTransaction, 
  TransactionCategory, 
  BankAccount, 
  PaymentMethod 
} from '../../models';
import { logger } from '../../utils/logger';

interface GetTransactionsOptions {
  tenantId: string;
  startDate?: Date;
  endDate?: Date;
  type?: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  categoryId?: string;
  accountId?: string;
  paymentMethodId?: string;
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
  orderBy?: string;
  orderDir?: 'ASC' | 'DESC';
}

export class TransactionAdapter {
  private logger = logger.child({ module: 'TransactionAdapter' });

  /**
   * Mendapatkan daftar transaksi dengan filter
   */
  async getTransactions(options: GetTransactionsOptions) {
    const {
      tenantId,
      startDate,
      endDate,
      type,
      categoryId,
      accountId,
      paymentMethodId,
      status,
      search,
      limit = 10,
      offset = 0,
      orderBy = 'date',
      orderDir = 'DESC',
    } = options;

    try {
      const where: WhereOptions = { tenantId };

      // Filter by date range
      if (startDate || endDate) {
        where.date = {};
        if (startDate) where.date[Op.gte] = startDate;
        if (endDate) where.date[Op.lte] = endDate;
      }

      // Filter by type
      if (type) where.type = type;
      
      // Filter by category
      if (categoryId) where.categoryId = categoryId;
      
      // Filter by account
      if (accountId) where.accountId = accountId;
      
      // Filter by payment method
      if (paymentMethodId) where.paymentMethodId = paymentMethodId;
      
      // Filter by status
      if (status) where.status = status;

      // Search
      if (search) {
        where[Op.or] = [
          { description: { [Op.iLike]: `%${search}%` } },
          { referenceNumber: { [Op.iLike]: `%${search}%` } },
          { notes: { [Op.iLike]: `%${search}%` } },
        ];
      }

      // Query with pagination and sorting
      const { count, rows } = await FinanceTransaction.findAndCountAll({
        where,
        include: [
          { model: TransactionCategory, as: 'category' },
          { model: BankAccount, as: 'account' },
          { model: PaymentMethod, as: 'paymentMethod' },
        ],
        limit,
        offset,
        order: [[orderBy, orderDir]],
      });

      return {
        data: rows,
        pagination: {
          total: count,
          limit,
          offset,
          hasMore: offset + rows.length < count,
        },
      };
    } catch (error) {
      this.logger.error('Error in getTransactions:', error);
      throw new Error('Failed to fetch transactions');
    }
  }

  /**
   * Mendapatkan ringkasan transaksi (total pemasukan, pengeluaran, dll)
   */
  async getTransactionSummary(tenantId: string, startDate?: Date, endDate?: Date) {
    try {
      const where: WhereOptions = { tenantId, isDeleted: false };
      
      // Filter by date range if provided
      if (startDate || endDate) {
        where.date = {};
        if (startDate) where.date[Op.gte] = startDate;
        if (endDate) where.date[Op.lte] = endDate;
      }

      // Get income total
      const incomeResult = await FinanceTransaction.sum('amount', {
        where: { ...where, type: 'INCOME', status: 'COMPLETED' },
      });

      // Get expense total
      const expenseResult = await FinanceTransaction.sum('amount', {
        where: { ...where, type: 'EXPENSE', status: 'COMPLETED' },
      });

      // Get pending transactions count
      const pendingCount = await FinanceTransaction.count({
        where: { ...where, status: 'PENDING' },
      });

      // Get recent transactions
      const recentTransactions = await FinanceTransaction.findAll({
        where,
        order: [['date', 'DESC']],
        limit: 5,
        include: [
          { model: TransactionCategory, as: 'category' },
          { model: BankAccount, as: 'account' },
        ],
      });

      return {
        totalIncome: parseFloat(incomeResult?.toString() || '0'),
        totalExpense: parseFloat(expenseResult?.toString() || '0'),
        balance: parseFloat((incomeResult || 0) - (expenseResult || 0)).toFixed(2),
        pendingTransactions: pendingCount,
        recentTransactions,
      };
    } catch (error) {
      this.logger.error('Error in getTransactionSummary:', error);
      throw new Error('Failed to fetch transaction summary');
    }
  }

  /**
   * Membuat transaksi baru
   */
  async createTransaction(data: any, tenantId: string, userId?: string) {
    const transaction = await FinanceTransaction.sequelize?.transaction(
      async (t: SequelizeTransaction) => {
        try {
          // Validate required fields
          if (!data.amount || !data.type || !data.description) {
            throw new Error('Missing required fields');
          }

          // Create transaction
          const transaction = await FinanceTransaction.create(
            {
              ...data,
              tenantId,
              createdBy: userId,
              updatedBy: userId,
            },
            { transaction: t }
          );

          // Update account balance if transaction is completed
          if (data.status === 'COMPLETED' && data.accountId) {
            await this.updateAccountBalance(
              data.accountId,
              data.type === 'INCOME' ? data.amount : -data.amount,
              t
            );
          }

          return transaction;
        } catch (error) {
          this.logger.error('Error in createTransaction:', error);
          throw error;
        }
      }
    );

    return transaction;
  }

  /**
   * Memperbarui saldo rekening
   */
  private async updateAccountBalance(
    accountId: string,
    amount: number,
    transaction?: SequelizeTransaction
  ) {
    try {
      const account = await BankAccount.findByPk(accountId, { transaction });
      if (!account) {
        throw new Error('Account not found');
      }

      await account.increment('currentBalance', {
        by: amount,
        transaction,
      });
    } catch (error) {
      this.logger.error('Error in updateAccountBalance:', error);
      throw new Error('Failed to update account balance');
    }
  }

  /**
   * Memperbarui transaksi
   */
  async updateTransaction(
    id: string,
    data: any,
    tenantId: string,
    userId?: string
  ) {
    return FinanceTransaction.sequelize?.transaction(
      async (t: SequelizeTransaction) => {
        try {
          // Find existing transaction
          const transaction = await FinanceTransaction.findOne({
            where: { id, tenantId },
            transaction: t,
          });

          if (!transaction) {
            throw new Error('Transaction not found');
          }

          // Revert previous account balance if transaction was completed
          if (transaction.status === 'COMPLETED' && transaction.accountId) {
            await this.updateAccountBalance(
              transaction.accountId,
              transaction.type === 'INCOME' 
                ? -transaction.amount 
                : transaction.amount,
              t
            );
          }

          // Update transaction
          const updatedTransaction = await transaction.update(
            {
              ...data,
              updatedBy: userId,
            },
            { transaction: t }
          );

          // Update new account balance if transaction is completed
          if (data.status === 'COMPLETED' && data.accountId) {
            await this.updateAccountBalance(
              data.accountId,
              data.type === 'INCOME' ? data.amount : -data.amount,
              t
            );
          }

          return updatedTransaction;
        } catch (error) {
          this.logger.error('Error in updateTransaction:', error);
          throw error;
        }
      }
    );
  }

  /**
   * Menghapus transaksi (soft delete)
   */
  async deleteTransaction(id: string, tenantId: string, userId?: string) {
    return FinanceTransaction.sequelize?.transaction(
      async (t: SequelizeTransaction) => {
        try {
          // Find transaction
          const transaction = await FinanceTransaction.findOne({
            where: { id, tenantId },
            transaction: t,
          });

          if (!transaction) {
            throw new Error('Transaction not found');
          }

          // Revert account balance if transaction was completed
          if (transaction.status === 'COMPLETED' && transaction.accountId) {
            await this.updateAccountBalance(
              transaction.accountId,
              transaction.type === 'INCOME' 
                ? -transaction.amount 
                : transaction.amount,
              t
            );
          }

          // Soft delete transaction
          await transaction.update(
            {
              isDeleted: true,
              deletedBy: userId,
              deletedAt: new Date(),
            },
            { transaction: t }
          );

          return { success: true };
        } catch (error) {
          this.logger.error('Error in deleteTransaction:', error);
          throw error;
        }
      }
    );
  }
}

export const transactionAdapter = new TransactionAdapter();
