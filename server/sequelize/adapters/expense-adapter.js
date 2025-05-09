'use strict';

/**
 * Adapter untuk modul Finance Expenses menggunakan Sequelize
 */

const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');

/**
 * Mendapatkan daftar pengeluaran
 * @param {string} tenantId - ID tenant
 * @param {number} limit - Limit jumlah data
 * @param {number} offset - Offset untuk pagination
 * @param {object} filters - Filter tambahan
 * @returns {Promise<object>} Data pengeluaran dan total count
 */
const getExpenses = async (tenantId, limit = 10, offset = 0, filters = {}) => {
  try {
    const Expense = sequelize.models.Expense;
    const ExpenseCategory = sequelize.models.ExpenseCategory;
    
    // Build where clause
    const whereClause = {
      tenantId
    };
    
    // Add date filters if provided
    if (filters.startDate && filters.endDate) {
      whereClause.date = {
        [Op.between]: [filters.startDate, filters.endDate]
      };
    } else if (filters.startDate) {
      whereClause.date = {
        [Op.gte]: filters.startDate
      };
    } else if (filters.endDate) {
      whereClause.date = {
        [Op.lte]: filters.endDate
      };
    }
    
    // Add category filter if provided
    if (filters.categoryId) {
      whereClause.categoryId = filters.categoryId;
    }
    
    // Add status filter if provided
    if (filters.status) {
      whereClause.status = filters.status;
    }
    
    // Add search query if provided
    if (filters.searchQuery) {
      whereClause[Op.or] = [
        { description: { [Op.iLike]: `%${filters.searchQuery}%` } },
        { note: { [Op.iLike]: `%${filters.searchQuery}%` } }
      ];
    }
    
    // Query expenses with count
    const { rows, count } = await Expense.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: ExpenseCategory,
          as: 'category',
          attributes: ['id', 'name', 'description']
        }
      ],
      order: [['date', 'DESC']],
      limit,
      offset
    });
    
    // Format expense data
    const formattedExpenses = rows.map(expense => {
      const expenseData = expense.get({ plain: true });
      return {
        ...expenseData,
        displayDate: moment(expenseData.date).format('DD MMMM YYYY'),
        formattedAmount: new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0
        }).format(expenseData.amount),
        categoryName: expenseData.category?.name || 'Lainnya'
      };
    });
    
    return {
      expenses: formattedExpenses,
      total: count
    };
  } catch (err) {
    console.error('Error fetching expenses:', err);
    throw err;
  }
};

/**
 * Mendapatkan detail pengeluaran berdasarkan ID
 * @param {string} id - ID pengeluaran
 * @param {string} tenantId - ID tenant
 * @returns {Promise<object>} Data detail pengeluaran
 */
const getExpenseById = async (id, tenantId) => {
  try {
    const Expense = sequelize.models.Expense;
    const ExpenseCategory = sequelize.models.ExpenseCategory;
    
    const expense = await Expense.findOne({
      where: {
        id,
        tenantId
      },
      include: [
        {
          model: ExpenseCategory,
          as: 'category',
          attributes: ['id', 'name', 'description']
        }
      ]
    });
    
    if (!expense) {
      throw new Error('Expense not found');
    }
    
    const expenseData = expense.get({ plain: true });
    
    // Format data
    return {
      ...expenseData,
      displayDate: moment(expenseData.date).format('DD MMMM YYYY'),
      formattedAmount: new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(expenseData.amount),
      categoryName: expenseData.category?.name || 'Lainnya'
    };
  } catch (err) {
    console.error(`Error fetching expense with ID ${id}:`, err);
    throw err;
  }
};

/**
 * Membuat pengeluaran baru
 * @param {object} data - Data pengeluaran
 * @param {string} userId - ID user
 * @returns {Promise<object>} Data pengeluaran yang dibuat
 */
const createExpense = async (data, userId) => {
  const transaction = await sequelize.transaction();
  
  try {
    const Expense = sequelize.models.Expense;
    const ExpenseCategory = sequelize.models.ExpenseCategory;
    const FinanceLedgerEntry = sequelize.models.FinanceLedgerEntry;
    
    // Validate data
    if (!data.description || !data.amount || !data.date) {
      throw new Error('Description, amount, and date are required');
    }
    
    // Check if category exists
    if (data.categoryId) {
      const category = await ExpenseCategory.findByPk(data.categoryId);
      if (!category) {
        throw new Error('Invalid expense category');
      }
    }
    
    // Generate ID if not provided
    const expenseId = data.id || `exp_${uuidv4()}`;
    
    // Create expense
    const expense = await Expense.create({
      id: expenseId,
      description: data.description,
      amount: data.amount,
      date: data.date,
      categoryId: data.categoryId || 'cat_others',
      paymentMethod: data.paymentMethod || 'CASH',
      status: data.status || 'PAID',
      note: data.note || '',
      attachments: data.attachments || [],
      createdBy: userId,
      updatedBy: userId,
      tenantId: data.tenantId
    }, { transaction });
    
    // Create ledger entry if status is PAID
    if (data.status === 'PAID') {
      await FinanceLedgerEntry.create({
        id: `ledger_${uuidv4()}`,
        date: data.date,
        amount: -data.amount, // Negative for expense
        type: 'EXPENSE',
        categoryId: data.categoryId || 'cat_others',
        description: data.description,
        referenceId: expenseId,
        referenceType: 'EXPENSE',
        createdBy: userId,
        updatedBy: userId,
        tenantId: data.tenantId
      }, { transaction });
    }
    
    // Commit transaction
    await transaction.commit();
    
    // Get expense with category
    const createdExpense = await getExpenseById(expenseId, data.tenantId);
    
    return createdExpense;
  } catch (err) {
    // Rollback transaction
    await transaction.rollback();
    console.error('Error creating expense:', err);
    throw err;
  }
};

/**
 * Memperbarui pengeluaran
 * @param {string} id - ID pengeluaran
 * @param {object} data - Data baru
 * @param {string} userId - ID user
 * @param {string} tenantId - ID tenant
 * @returns {Promise<object>} Data pengeluaran yang diperbarui
 */
const updateExpense = async (id, data, userId, tenantId) => {
  const transaction = await sequelize.transaction();
  
  try {
    const Expense = sequelize.models.Expense;
    const ExpenseCategory = sequelize.models.ExpenseCategory;
    const FinanceLedgerEntry = sequelize.models.FinanceLedgerEntry;
    
    // Check if expense exists
    const existingExpense = await Expense.findOne({
      where: {
        id,
        tenantId
      }
    });
    
    if (!existingExpense) {
      throw new Error('Expense not found');
    }
    
    // Check if category exists
    if (data.categoryId) {
      const category = await ExpenseCategory.findByPk(data.categoryId);
      if (!category) {
        throw new Error('Invalid expense category');
      }
    }
    
    // Update expense
    await existingExpense.update({
      description: data.description || existingExpense.description,
      amount: data.amount || existingExpense.amount,
      date: data.date || existingExpense.date,
      categoryId: data.categoryId || existingExpense.categoryId,
      paymentMethod: data.paymentMethod || existingExpense.paymentMethod,
      status: data.status || existingExpense.status,
      note: data.note !== undefined ? data.note : existingExpense.note,
      attachments: data.attachments || existingExpense.attachments,
      updatedBy: userId
    }, { transaction });
    
    // Update or create ledger entry based on status
    if (data.status === 'PAID') {
      // Find existing ledger entry
      const existingEntry = await FinanceLedgerEntry.findOne({
        where: {
          referenceId: id,
          referenceType: 'EXPENSE',
          tenantId
        }
      });
      
      if (existingEntry) {
        // Update existing entry
        await existingEntry.update({
          date: data.date || existingExpense.date,
          amount: -(data.amount || existingExpense.amount),
          categoryId: data.categoryId || existingExpense.categoryId,
          description: data.description || existingExpense.description,
          updatedBy: userId
        }, { transaction });
      } else {
        // Create new entry
        await FinanceLedgerEntry.create({
          id: `ledger_${uuidv4()}`,
          date: data.date || existingExpense.date,
          amount: -(data.amount || existingExpense.amount),
          type: 'EXPENSE',
          categoryId: data.categoryId || existingExpense.categoryId,
          description: data.description || existingExpense.description,
          referenceId: id,
          referenceType: 'EXPENSE',
          createdBy: userId,
          updatedBy: userId,
          tenantId
        }, { transaction });
      }
    } else if (data.status === 'CANCELLED') {
      // If cancelled, delete ledger entry
      await FinanceLedgerEntry.destroy({
        where: {
          referenceId: id,
          referenceType: 'EXPENSE',
          tenantId
        },
        transaction
      });
    }
    
    // Commit transaction
    await transaction.commit();
    
    // Get updated expense
    const updatedExpense = await getExpenseById(id, tenantId);
    
    return updatedExpense;
  } catch (err) {
    // Rollback transaction
    await transaction.rollback();
    console.error(`Error updating expense with ID ${id}:`, err);
    throw err;
  }
};

/**
 * Menghapus pengeluaran
 * @param {string} id - ID pengeluaran
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} Status penghapusan
 */
const deleteExpense = async (id, tenantId) => {
  const transaction = await sequelize.transaction();
  
  try {
    const Expense = sequelize.models.Expense;
    const FinanceLedgerEntry = sequelize.models.FinanceLedgerEntry;
    
    // Check if expense exists
    const expense = await Expense.findOne({
      where: {
        id,
        tenantId
      }
    });
    
    if (!expense) {
      throw new Error('Expense not found');
    }
    
    // Delete ledger entry first
    await FinanceLedgerEntry.destroy({
      where: {
        referenceId: id,
        referenceType: 'EXPENSE',
        tenantId
      },
      transaction
    });
    
    // Delete expense
    await expense.destroy({ transaction });
    
    // Commit transaction
    await transaction.commit();
    
    return true;
  } catch (err) {
    // Rollback transaction
    await transaction.rollback();
    console.error(`Error deleting expense with ID ${id}:`, err);
    throw err;
  }
};

/**
 * Mendapatkan daftar kategori pengeluaran
 * @param {string} tenantId - ID tenant
 * @returns {Promise<array>} Daftar kategori
 */
const getExpenseCategories = async (tenantId) => {
  try {
    const ExpenseCategory = sequelize.models.ExpenseCategory;
    
    // Get categories
    const categories = await ExpenseCategory.findAll({
      where: {
        [Op.or]: [
          { tenantId },
          { isGlobal: true }
        ]
      },
      order: [['name', 'ASC']]
    });
    
    return categories.map(category => category.get({ plain: true }));
  } catch (err) {
    console.error('Error fetching expense categories:', err);
    throw err;
  }
};

/**
 * Membuat kategori pengeluaran baru
 * @param {object} data - Data kategori
 * @param {string} userId - ID user
 * @returns {Promise<object>} Data kategori yang dibuat
 */
const createExpenseCategory = async (data, userId) => {
  try {
    const ExpenseCategory = sequelize.models.ExpenseCategory;
    
    // Validate data
    if (!data.name) {
      throw new Error('Category name is required');
    }
    
    // Generate ID if not provided
    const categoryId = data.id || `cat_${data.name.toLowerCase().replace(/\s+/g, '_')}_${Math.floor(Math.random() * 1000)}`;
    
    // Create category
    const category = await ExpenseCategory.create({
      id: categoryId,
      name: data.name,
      description: data.description || '',
      isGlobal: data.isGlobal || false,
      createdBy: userId,
      updatedBy: userId,
      tenantId: data.tenantId
    });
    
    return category.get({ plain: true });
  } catch (err) {
    console.error('Error creating expense category:', err);
    throw err;
  }
};

/**
 * Memperbarui kategori pengeluaran
 * @param {string} id - ID kategori
 * @param {object} data - Data baru
 * @param {string} userId - ID user
 * @param {string} tenantId - ID tenant
 * @returns {Promise<object>} Data kategori yang diperbarui
 */
const updateExpenseCategory = async (id, data, userId, tenantId) => {
  try {
    const ExpenseCategory = sequelize.models.ExpenseCategory;
    
    // Check if category exists
    const category = await ExpenseCategory.findOne({
      where: {
        id,
        [Op.or]: [
          { tenantId },
          { isGlobal: true }
        ]
      }
    });
    
    if (!category) {
      throw new Error('Category not found');
    }
    
    // Check if user can edit this category
    if (category.isGlobal && category.tenantId !== tenantId) {
      throw new Error('Cannot edit global category');
    }
    
    // Update category
    await category.update({
      name: data.name || category.name,
      description: data.description !== undefined ? data.description : category.description,
      updatedBy: userId
    });
    
    return category.get({ plain: true });
  } catch (err) {
    console.error(`Error updating expense category with ID ${id}:`, err);
    throw err;
  }
};

/**
 * Menghapus kategori pengeluaran
 * @param {string} id - ID kategori
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} Status penghapusan
 */
const deleteExpenseCategory = async (id, tenantId) => {
  try {
    const ExpenseCategory = sequelize.models.ExpenseCategory;
    const Expense = sequelize.models.Expense;
    
    // Check if category exists
    const category = await ExpenseCategory.findOne({
      where: {
        id,
        tenantId
      }
    });
    
    if (!category) {
      throw new Error('Category not found');
    }
    
    // Check if category is in use
    const expenseUsingCategory = await Expense.count({
      where: {
        categoryId: id
      }
    });
    
    if (expenseUsingCategory > 0) {
      throw new Error('Cannot delete category in use by expenses');
    }
    
    // Delete category
    await category.destroy();
    
    return true;
  } catch (err) {
    console.error(`Error deleting expense category with ID ${id}:`, err);
    throw err;
  }
};

// Export adapter functions
module.exports = {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseCategories,
  createExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory
};
