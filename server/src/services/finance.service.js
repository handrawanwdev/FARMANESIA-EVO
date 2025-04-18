/**
 * Service untuk mengelola modul keuangan (finance)
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Finance Accounts
 */
const createAccount = async (accountData) => {
  try {
    const account = await prisma.financeAccount.create({
      data: accountData
    });
    return account;
  } catch (error) {
    console.error('Error creating finance account:', error);
    throw error;
  }
};

const getAllAccounts = async (tenantId, includeInactive = false) => {
  try {
    const where = { tenantId };
    
    if (!includeInactive) {
      where.isActive = true;
    }
    
    const accounts = await prisma.financeAccount.findMany({
      where,
      orderBy: { name: 'asc' }
    });
    return accounts;
  } catch (error) {
    console.error('Error fetching finance accounts:', error);
    throw error;
  }
};

const getAccountById = async (id) => {
  try {
    const account = await prisma.financeAccount.findUnique({
      where: { id }
    });
    return account;
  } catch (error) {
    console.error('Error fetching finance account by ID:', error);
    throw error;
  }
};

const updateAccount = async (id, accountData) => {
  try {
    const account = await prisma.financeAccount.update({
      where: { id },
      data: accountData
    });
    return account;
  } catch (error) {
    console.error('Error updating finance account:', error);
    throw error;
  }
};

const updateAccountBalance = async (id, amount, isIncrement = true) => {
  try {
    const account = await prisma.financeAccount.findUnique({
      where: { id }
    });
    
    if (!account) {
      throw new Error('Account not found');
    }
    
    const newBalance = isIncrement 
      ? account.currentBalance + amount 
      : account.currentBalance - amount;
    
    const updatedAccount = await prisma.financeAccount.update({
      where: { id },
      data: { currentBalance: newBalance }
    });
    
    return updatedAccount;
  } catch (error) {
    console.error('Error updating account balance:', error);
    throw error;
  }
};

/**
 * Finance Categories
 */
const createCategory = async (categoryData) => {
  try {
    const category = await prisma.financeCategory.create({
      data: categoryData
    });
    return category;
  } catch (error) {
    console.error('Error creating finance category:', error);
    throw error;
  }
};

const getAllCategories = async (tenantId, type = null) => {
  try {
    const where = { tenantId };
    
    if (type) {
      where.type = type;
    }
    
    const categories = await prisma.financeCategory.findMany({
      where,
      include: {
        subCategories: true
      },
      orderBy: { name: 'asc' }
    });
    return categories;
  } catch (error) {
    console.error('Error fetching finance categories:', error);
    throw error;
  }
};

const getCategoryById = async (id) => {
  try {
    const category = await prisma.financeCategory.findUnique({
      where: { id },
      include: {
        subCategories: true,
        parent: true
      }
    });
    return category;
  } catch (error) {
    console.error('Error fetching finance category by ID:', error);
    throw error;
  }
};

const updateCategory = async (id, categoryData) => {
  try {
    const category = await prisma.financeCategory.update({
      where: { id },
      data: categoryData
    });
    return category;
  } catch (error) {
    console.error('Error updating finance category:', error);
    throw error;
  }
};

/**
 * Finance Transactions
 */
const createTransaction = async (transactionData) => {
  try {
    // Start transaction to ensure consistency
    return await prisma.$transaction(async (prisma) => {
      const transaction = await prisma.financeTransaction.create({
        data: transactionData,
        include: {
          category: true,
          account: true,
          customer: true,
          relatedInvoice: true
        }
      });
      
      // Update account balance
      const account = await prisma.financeAccount.findUnique({
        where: { id: transactionData.accountId }
      });
      
      let newBalance;
      if (transactionData.type === 'income') {
        newBalance = account.currentBalance + transactionData.amount;
      } else if (transactionData.type === 'expense') {
        newBalance = account.currentBalance - transactionData.amount;
      }
      
      await prisma.financeAccount.update({
        where: { id: transactionData.accountId },
        data: { currentBalance: newBalance }
      });
      
      // If related to invoice, update invoice status
      if (transaction.invoiceId) {
        const invoice = await prisma.financeInvoice.findUnique({
          where: { id: transaction.invoiceId }
        });
        
        const newPaidAmount = invoice.paidAmount + transaction.amount;
        const newRemainingAmount = invoice.totalAmount - newPaidAmount;
        let newStatus = invoice.status;
        
        if (newPaidAmount >= invoice.totalAmount) {
          newStatus = 'paid';
        } else if (newPaidAmount > 0) {
          newStatus = 'partial';
        }
        
        await prisma.financeInvoice.update({
          where: { id: transaction.invoiceId },
          data: { 
            paidAmount: newPaidAmount,
            remainingAmount: newRemainingAmount,
            status: newStatus
          }
        });
      }
      
      return transaction;
    });
  } catch (error) {
    console.error('Error creating finance transaction:', error);
    throw error;
  }
};

const getTransactionById = async (id) => {
  try {
    const transaction = await prisma.financeTransaction.findUnique({
      where: { id },
      include: {
        category: true,
        account: true,
        customer: true,
        relatedInvoice: true
      }
    });
    return transaction;
  } catch (error) {
    console.error('Error fetching finance transaction by ID:', error);
    throw error;
  }
};

const getAllTransactions = async (tenantId, filters = {}) => {
  try {
    const where = { tenantId };
    
    // Apply filters
    if (filters.type) where.type = filters.type;
    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.accountId) where.accountId = filters.accountId;
    if (filters.customerId) where.customerId = filters.customerId;
    if (filters.branch) where.branch = filters.branch;
    if (filters.status) where.status = filters.status;
    
    // Date range filter
    if (filters.startDate && filters.endDate) {
      where.transactionDate = {
        gte: new Date(filters.startDate),
        lte: new Date(filters.endDate)
      };
    } else if (filters.startDate) {
      where.transactionDate = {
        gte: new Date(filters.startDate)
      };
    } else if (filters.endDate) {
      where.transactionDate = {
        lte: new Date(filters.endDate)
      };
    }
    
    // Search by description
    if (filters.search) {
      where.description = {
        contains: filters.search,
        mode: 'insensitive'
      };
    }
    
    const transactions = await prisma.financeTransaction.findMany({
      where,
      include: {
        category: true,
        account: true,
        customer: true,
        relatedInvoice: true
      },
      orderBy: { transactionDate: 'desc' }
    });
    
    return transactions;
  } catch (error) {
    console.error('Error fetching finance transactions:', error);
    throw error;
  }
};

const updateTransaction = async (id, transactionData) => {
  try {
    const transaction = await prisma.financeTransaction.update({
      where: { id },
      data: transactionData,
      include: {
        category: true,
        account: true,
        customer: true,
        relatedInvoice: true
      }
    });
    return transaction;
  } catch (error) {
    console.error('Error updating finance transaction:', error);
    throw error;
  }
};

const deleteTransaction = async (id) => {
  try {
    // Start transaction to ensure consistency
    return await prisma.$transaction(async (prisma) => {
      const transaction = await prisma.financeTransaction.findUnique({
        where: { id },
        include: {
          account: true,
          relatedInvoice: true
        }
      });
      
      if (!transaction) {
        throw new Error('Transaction not found');
      }
      
      // Update account balance
      let newBalance;
      if (transaction.type === 'income') {
        newBalance = transaction.account.currentBalance - transaction.amount;
      } else if (transaction.type === 'expense') {
        newBalance = transaction.account.currentBalance + transaction.amount;
      }
      
      await prisma.financeAccount.update({
        where: { id: transaction.accountId },
        data: { currentBalance: newBalance }
      });
      
      // If related to invoice, update invoice status
      if (transaction.invoiceId) {
        const invoice = await prisma.financeInvoice.findUnique({
          where: { id: transaction.invoiceId }
        });
        
        const newPaidAmount = invoice.paidAmount - transaction.amount;
        const newRemainingAmount = invoice.totalAmount - newPaidAmount;
        let newStatus = invoice.status;
        
        if (newPaidAmount <= 0) {
          newStatus = 'unpaid';
        } else if (newPaidAmount < invoice.totalAmount) {
          newStatus = 'partial';
        }
        
        await prisma.financeInvoice.update({
          where: { id: transaction.invoiceId },
          data: { 
            paidAmount: newPaidAmount,
            remainingAmount: newRemainingAmount,
            status: newStatus
          }
        });
      }
      
      // Delete the transaction
      await prisma.financeTransaction.delete({
        where: { id }
      });
      
      return transaction;
    });
  } catch (error) {
    console.error('Error deleting finance transaction:', error);
    throw error;
  }
};

module.exports = {
  // Accounts
  createAccount,
  getAllAccounts,
  getAccountById,
  updateAccount,
  updateAccountBalance,
  
  // Categories
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  
  // Transactions
  createTransaction,
  getTransactionById,
  getAllTransactions,
  updateTransaction,
  deleteTransaction
};
