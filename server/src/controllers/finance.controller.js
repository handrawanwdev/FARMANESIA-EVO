/**
 * Controller untuk mengelola modul keuangan (finance)
 */

const financeService = require('../services/finance.service');

/**
 * FINANCE ACCOUNTS
 */

// Create new account
const createAccount = async (req, res) => {
  try {
    const accountData = req.body;
    
    // Validate required fields
    if (!accountData.name || !accountData.accountType) {
      return res.status(400).json({
        status: 'error',
        message: 'Name and account type are required'
      });
    }
    
    const account = await financeService.createAccount(accountData);
    
    return res.status(201).json({
      status: 'success',
      data: account
    });
  } catch (error) {
    console.error('Error in createAccount controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get all accounts
const getAllAccounts = async (req, res) => {
  try {
    const { tenantId, includeInactive } = req.query;
    
    if (!tenantId) {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant ID is required'
      });
    }
    
    const accounts = await financeService.getAllAccounts(
      tenantId, 
      includeInactive === 'true'
    );
    
    return res.status(200).json({
      status: 'success',
      data: accounts
    });
  } catch (error) {
    console.error('Error in getAllAccounts controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get account by ID
const getAccountById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const account = await financeService.getAccountById(id);
    
    if (!account) {
      return res.status(404).json({
        status: 'error',
        message: 'Account not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      data: account
    });
  } catch (error) {
    console.error('Error in getAccountById controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update account
const updateAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const accountData = req.body;
    
    // Check if account exists
    const existingAccount = await financeService.getAccountById(id);
    if (!existingAccount) {
      return res.status(404).json({
        status: 'error',
        message: 'Account not found'
      });
    }
    
    const updatedAccount = await financeService.updateAccount(id, accountData);
    
    return res.status(200).json({
      status: 'success',
      data: updatedAccount
    });
  } catch (error) {
    console.error('Error in updateAccount controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * FINANCE CATEGORIES
 */

// Create new category
const createCategory = async (req, res) => {
  try {
    const categoryData = req.body;
    
    // Validate required fields
    if (!categoryData.name || !categoryData.type) {
      return res.status(400).json({
        status: 'error',
        message: 'Name and type are required'
      });
    }
    
    const category = await financeService.createCategory(categoryData);
    
    return res.status(201).json({
      status: 'success',
      data: category
    });
  } catch (error) {
    console.error('Error in createCategory controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get all categories
const getAllCategories = async (req, res) => {
  try {
    const { tenantId, type } = req.query;
    
    if (!tenantId) {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant ID is required'
      });
    }
    
    const categories = await financeService.getAllCategories(tenantId, type);
    
    return res.status(200).json({
      status: 'success',
      data: categories
    });
  } catch (error) {
    console.error('Error in getAllCategories controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get category by ID
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = await financeService.getCategoryById(id);
    
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      data: category
    });
  } catch (error) {
    console.error('Error in getCategoryById controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update category
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const categoryData = req.body;
    
    // Check if category exists
    const existingCategory = await financeService.getCategoryById(id);
    if (!existingCategory) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }
    
    const updatedCategory = await financeService.updateCategory(id, categoryData);
    
    return res.status(200).json({
      status: 'success',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error in updateCategory controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * FINANCE TRANSACTIONS
 */

// Create new transaction
const createTransaction = async (req, res) => {
  try {
    const transactionData = req.body;
    
    // Validate required fields
    if (!transactionData.amount || !transactionData.type || !transactionData.accountId) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount, type, and account ID are required'
      });
    }
    
    // Validate transaction date
    if (!transactionData.transactionDate) {
      transactionData.transactionDate = new Date();
    } else {
      transactionData.transactionDate = new Date(transactionData.transactionDate);
    }
    
    const transaction = await financeService.createTransaction(transactionData);
    
    return res.status(201).json({
      status: 'success',
      data: transaction
    });
  } catch (error) {
    console.error('Error in createTransaction controller:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal server error'
    });
  }
};

// Get transaction by ID
const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const transaction = await financeService.getTransactionById(id);
    
    if (!transaction) {
      return res.status(404).json({
        status: 'error',
        message: 'Transaction not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      data: transaction
    });
  } catch (error) {
    console.error('Error in getTransactionById controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Get all transactions
const getAllTransactions = async (req, res) => {
  try {
    const { tenantId } = req.query;
    
    if (!tenantId) {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant ID is required'
      });
    }
    
    // Extract filter parameters from query
    const filters = {
      type: req.query.type,
      categoryId: req.query.categoryId,
      accountId: req.query.accountId,
      customerId: req.query.customerId,
      branch: req.query.branch,
      status: req.query.status,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      search: req.query.search
    };
    
    const transactions = await financeService.getAllTransactions(tenantId, filters);
    
    return res.status(200).json({
      status: 'success',
      data: transactions
    });
  } catch (error) {
    console.error('Error in getAllTransactions controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Update transaction
const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const transactionData = req.body;
    
    // Check if transaction exists
    const existingTransaction = await financeService.getTransactionById(id);
    if (!existingTransaction) {
      return res.status(404).json({
        status: 'error',
        message: 'Transaction not found'
      });
    }
    
    // Convert transaction date if provided
    if (transactionData.transactionDate) {
      transactionData.transactionDate = new Date(transactionData.transactionDate);
    }
    
    const updatedTransaction = await financeService.updateTransaction(id, transactionData);
    
    return res.status(200).json({
      status: 'success',
      data: updatedTransaction
    });
  } catch (error) {
    console.error('Error in updateTransaction controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// Delete transaction
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if transaction exists
    const existingTransaction = await financeService.getTransactionById(id);
    if (!existingTransaction) {
      return res.status(404).json({
        status: 'error',
        message: 'Transaction not found'
      });
    }
    
    await financeService.deleteTransaction(id);
    
    return res.status(200).json({
      status: 'success',
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteTransaction controller:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal server error'
    });
  }
};

// Get finance summary
const getFinanceSummary = async (req, res) => {
  try {
    const { tenantId, period } = req.query;
    
    if (!tenantId) {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant ID is required'
      });
    }
    
    // Calculate date range based on period
    const endDate = new Date();
    let startDate = new Date();
    
    switch(period) {
      case 'week':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(endDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(endDate.getMonth() - 1); // Default to 1 month
    }
    
    // Get income transactions
    const incomeTransactions = await financeService.getAllTransactions(tenantId, {
      type: 'income',
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    });
    
    // Get expense transactions
    const expenseTransactions = await financeService.getAllTransactions(tenantId, {
      type: 'expense',
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    });
    
    // Calculate totals
    const totalIncome = incomeTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    const totalExpense = expenseTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    const netIncome = totalIncome - totalExpense;
    
    // Group by category
    const incomeByCategory = {};
    incomeTransactions.forEach(tx => {
      const categoryName = tx.category ? tx.category.name : 'Uncategorized';
      if (!incomeByCategory[categoryName]) {
        incomeByCategory[categoryName] = 0;
      }
      incomeByCategory[categoryName] += tx.amount;
    });
    
    const expenseByCategory = {};
    expenseTransactions.forEach(tx => {
      const categoryName = tx.category ? tx.category.name : 'Uncategorized';
      if (!expenseByCategory[categoryName]) {
        expenseByCategory[categoryName] = 0;
      }
      expenseByCategory[categoryName] += tx.amount;
    });
    
    // Get accounts balance
    const accounts = await financeService.getAllAccounts(tenantId);
    const totalBalance = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);
    
    return res.status(200).json({
      status: 'success',
      data: {
        period,
        startDate,
        endDate,
        totalIncome,
        totalExpense,
        netIncome,
        totalBalance,
        incomeByCategory,
        expenseByCategory,
        accountBalances: accounts.map(acc => ({
          id: acc.id,
          name: acc.name,
          balance: acc.currentBalance
        })),
        recentTransactions: [
          ...incomeTransactions,
          ...expenseTransactions
        ].sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate)).slice(0, 10)
      }
    });
  } catch (error) {
    console.error('Error in getFinanceSummary controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  // Accounts
  createAccount,
  getAllAccounts,
  getAccountById,
  updateAccount,
  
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
  deleteTransaction,
  
  // Summary
  getFinanceSummary
};
