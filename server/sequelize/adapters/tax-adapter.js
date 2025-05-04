'use strict';

/**
 * Adapter untuk modul Finance Tax menggunakan Sequelize
 */

const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const moment = require('moment');

/**
 * Mendapatkan ringkasan pajak
 * @param {string} tenantId - ID tenant
 * @param {object} params - Parameter filter
 * @returns {Promise<object>} Data ringkasan pajak
 */
const getTaxSummary = async (tenantId, params = {}) => {
  const { year, month, quarter, type } = params;
  
  try {
    const Tax = sequelize.models.Tax;
    const TaxTransaction = sequelize.models.TaxTransaction;
    const TaxSetting = sequelize.models.TaxSetting;
    
    // Build date filters
    let startDate, endDate;
    let periodLabel = '';
    
    if (year && month) {
      // Monthly view
      const monthNum = parseInt(month);
      const yearNum = parseInt(year);
      startDate = new Date(yearNum, monthNum - 1, 1);
      endDate = new Date(yearNum, monthNum, 0); // Last day of month
      periodLabel = `${moment(startDate).format('MMMM YYYY')}`;
    } else if (year && quarter) {
      // Quarterly view
      const quarterNum = parseInt(quarter);
      const yearNum = parseInt(year);
      startDate = new Date(yearNum, (quarterNum - 1) * 3, 1);
      endDate = new Date(yearNum, quarterNum * 3, 0); // Last day of quarter
      periodLabel = `Q${quarterNum} ${yearNum}`;
    } else if (year) {
      // Yearly view
      const yearNum = parseInt(year);
      startDate = new Date(yearNum, 0, 1);
      endDate = new Date(yearNum, 11, 31);
      periodLabel = `${yearNum}`;
    } else {
      // Default: current month
      const now = new Date();
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      periodLabel = `${moment(startDate).format('MMMM YYYY')}`;
    }
    
    // Get tax settings
    const settings = await TaxSetting.findOne({
      where: { tenantId }
    });
    
    // Get tax list
    const taxes = await Tax.findAll({
      where: {
        tenantId,
        ...(type ? { type } : {})
      },
      order: [['name', 'ASC']]
    });
    
    // Get tax transactions for the period
    const transactions = await TaxTransaction.findAll({
      where: {
        tenantId,
        date: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [
        {
          model: Tax,
          as: 'tax'
        }
      ],
      order: [['date', 'DESC']]
    });
    
    // Calculate summaries
    const totalTaxDue = transactions.reduce((sum, tx) => 
      tx.status !== 'CANCELLED' ? sum + parseFloat(tx.amount) : sum, 0);
    
    const totalTaxPaid = transactions.reduce((sum, tx) => 
      ['PAID', 'PARTIALLY_PAID'].includes(tx.status) ? sum + parseFloat(tx.paidAmount) : sum, 0);
    
    const totalTaxPending = totalTaxDue - totalTaxPaid;
    
    // Group by tax type
    const taxesByType = {};
    transactions.forEach(tx => {
      const taxType = tx.tax?.type || 'OTHER';
      if (!taxesByType[taxType]) {
        taxesByType[taxType] = {
          type: taxType,
          due: 0,
          paid: 0,
          pending: 0,
          transactions: 0
        };
      }
      
      if (tx.status !== 'CANCELLED') {
        taxesByType[taxType].due += parseFloat(tx.amount);
        taxesByType[taxType].paid += parseFloat(tx.paidAmount);
        taxesByType[taxType].transactions += 1;
      }
    });
    
    // Calculate pending for each type
    Object.keys(taxesByType).forEach(type => {
      taxesByType[type].pending = taxesByType[type].due - taxesByType[type].paid;
    });
    
    return {
      period: periodLabel,
      startDate,
      endDate,
      summary: {
        totalTaxDue,
        totalTaxPaid,
        totalTaxPending,
        transactionCount: transactions.length
      },
      taxesByType: Object.values(taxesByType),
      settings,
      taxes
    };
  } catch (error) {
    console.error('Error in getTaxSummary:', error);
    throw error;
  }
};

/**
 * Mendapatkan daftar transaksi pajak
 * @param {string} tenantId - ID tenant
 * @param {number} limit - Limit jumlah data
 * @param {number} offset - Offset untuk pagination
 * @param {object} filters - Filter tambahan
 * @returns {Promise<object>} Data transaksi pajak
 */
const getTaxTransactions = async (tenantId, limit = 10, offset = 0, filters = {}) => {
  try {
    const { startDate, endDate, status, taxId, type } = filters;
    
    const TaxTransaction = sequelize.models.TaxTransaction;
    const Tax = sequelize.models.Tax;
    const User = sequelize.models.User;
    
    // Build where clause
    const where = { tenantId };
    
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      where.date = {
        [Op.gte]: new Date(startDate)
      };
    } else if (endDate) {
      where.date = {
        [Op.lte]: new Date(endDate)
      };
    }
    
    if (status) {
      where.status = status;
    }
    
    if (taxId) {
      where.taxId = taxId;
    }
    
    // Find transactions
    const { count, rows } = await TaxTransaction.findAndCountAll({
      where,
      include: [
        {
          model: Tax,
          as: 'tax',
          where: type ? { type } : {},
          required: true
        },
        {
          model: User,
          as: 'createdByUser',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['date', 'DESC']],
      limit,
      offset
    });
    
    // Get all taxes for dropdown
    const taxes = await Tax.findAll({
      where: { tenantId },
      attributes: ['id', 'name', 'code', 'rate', 'type'],
      order: [['name', 'ASC']]
    });
    
    return {
      transactions: rows,
      totalCount: count,
      taxes,
      pagination: {
        limit,
        offset,
        totalPages: Math.ceil(count / limit),
        currentPage: Math.floor(offset / limit) + 1
      }
    };
  } catch (error) {
    console.error('Error in getTaxTransactions:', error);
    throw error;
  }
};

/**
 * Mendapatkan daftar pembayaran pajak
 * @param {string} tenantId - ID tenant
 * @param {number} limit - Limit jumlah data
 * @param {number} offset - Offset untuk pagination
 * @param {object} filters - Filter tambahan
 * @returns {Promise<object>} Data pembayaran pajak
 */
const getTaxPayments = async (tenantId, limit = 10, offset = 0, filters = {}) => {
  try {
    const { startDate, endDate, status, taxId } = filters;
    
    const TaxTransaction = sequelize.models.TaxTransaction;
    const Tax = sequelize.models.Tax;
    
    // Build where clause
    const where = { 
      tenantId,
      status: ['PAID', 'PARTIALLY_PAID'], // Only paid transactions
      paidAmount: {
        [Op.gt]: 0
      }
    };
    
    if (startDate && endDate) {
      where.paidDate = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      where.paidDate = {
        [Op.gte]: new Date(startDate)
      };
    } else if (endDate) {
      where.paidDate = {
        [Op.lte]: new Date(endDate)
      };
    }
    
    if (taxId) {
      where.taxId = taxId;
    }
    
    if (status) {
      where.status = status;
    }
    
    // Find payments
    const { count, rows } = await TaxTransaction.findAndCountAll({
      where,
      include: [
        {
          model: Tax,
          as: 'tax'
        }
      ],
      order: [['paidDate', 'DESC']],
      limit,
      offset
    });
    
    return {
      payments: rows,
      totalCount: count,
      pagination: {
        limit,
        offset,
        totalPages: Math.ceil(count / limit),
        currentPage: Math.floor(offset / limit) + 1
      }
    };
  } catch (error) {
    console.error('Error in getTaxPayments:', error);
    throw error;
  }
};

/**
 * Mendapatkan daftar pajak
 * @param {string} tenantId - ID tenant
 * @param {object} filters - Filter tambahan
 * @returns {Promise<array>} Daftar pajak
 */
const getTaxes = async (tenantId, filters = {}) => {
  try {
    const { type, isActive } = filters;
    
    const Tax = sequelize.models.Tax;
    
    // Build where clause
    const where = { tenantId };
    
    if (type) {
      where.type = type;
    }
    
    if (isActive !== undefined) {
      where.isActive = isActive;
    }
    
    // Find taxes
    const taxes = await Tax.findAll({
      where,
      order: [['name', 'ASC']]
    });
    
    return taxes;
  } catch (error) {
    console.error('Error in getTaxes:', error);
    throw error;
  }
};

/**
 * Mendapatkan pengaturan pajak
 * @param {string} tenantId - ID tenant
 * @returns {Promise<object>} Pengaturan pajak
 */
const getTaxSettings = async (tenantId) => {
  try {
    const TaxSetting = sequelize.models.TaxSetting;
    const Tax = sequelize.models.Tax;
    
    let settings = await TaxSetting.findOne({
      where: { tenantId },
      include: [
        {
          model: Tax,
          as: 'defaultTax'
        }
      ]
    });
    
    // If no settings exist, create default settings
    if (!settings) {
      // Find a default tax to use
      const defaultTax = await Tax.findOne({
        where: { 
          tenantId,
          isDefault: true
        }
      });
      
      const defaultTaxId = defaultTax ? defaultTax.id : null;
      
      // Create default settings
      settings = await TaxSetting.create({
        tenantId,
        taxPeriod: 'MONTHLY',
        enableTaxCalculation: true,
        defaultTaxId,
        config: {}
      });
      
      // If we created settings but have defaultTaxId, reload to get the association
      if (defaultTaxId) {
        settings = await TaxSetting.findOne({
          where: { tenantId },
          include: [
            {
              model: Tax,
              as: 'defaultTax'
            }
          ]
        });
      }
    }
    
    return settings;
  } catch (error) {
    console.error('Error in getTaxSettings:', error);
    throw error;
  }
};

/**
 * Mengupdate pengaturan pajak
 * @param {string} tenantId - ID tenant
 * @param {object} data - Data pengaturan baru
 * @param {string} userId - ID user yang mengupdate
 * @returns {Promise<object>} Pengaturan pajak yang diupdate
 */
const updateTaxSettings = async (tenantId, data, userId) => {
  try {
    const TaxSetting = sequelize.models.TaxSetting;
    const Tax = sequelize.models.Tax;
    
    // Find existing settings
    let settings = await TaxSetting.findOne({
      where: { tenantId }
    });
    
    const updateData = {
      ...data,
      updatedBy: userId
    };
    
    if (!settings) {
      // Create new settings
      settings = await TaxSetting.create({
        ...updateData,
        tenantId,
        createdBy: userId
      });
    } else {
      // Update existing settings
      await settings.update(updateData);
    }
    
    // Reload with associations
    const updatedSettings = await TaxSetting.findOne({
      where: { tenantId },
      include: [
        {
          model: Tax,
          as: 'defaultTax'
        }
      ]
    });
    
    return updatedSettings;
  } catch (error) {
    console.error('Error in updateTaxSettings:', error);
    throw error;
  }
};

/**
 * Membuat atau memperbarui pajak
 * @param {object} data - Data pajak
 * @param {string} userId - ID user
 * @returns {Promise<object>} Data pajak
 */
const saveTax = async (data, userId) => {
  try {
    const Tax = sequelize.models.Tax;
    
    if (data.id) {
      // Update existing tax
      const tax = await Tax.findOne({
        where: { 
          id: data.id,
          tenantId: data.tenantId
        }
      });
      
      if (!tax) {
        throw new Error('Tax not found');
      }
      
      await tax.update({
        ...data,
        updatedBy: userId
      });
      
      return tax;
    } else {
      // Create new tax
      const newTax = await Tax.create({
        ...data,
        createdBy: userId,
        updatedBy: userId
      });
      
      return newTax;
    }
  } catch (error) {
    console.error('Error in saveTax:', error);
    throw error;
  }
};

/**
 * Menghapus pajak
 * @param {string} id - ID pajak
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} Status penghapusan
 */
const deleteTax = async (id, tenantId) => {
  try {
    const Tax = sequelize.models.Tax;
    const TaxTransaction = sequelize.models.TaxTransaction;
    
    // Check if tax is used in transactions
    const transactionCount = await TaxTransaction.count({
      where: { 
        taxId: id,
        tenantId
      }
    });
    
    if (transactionCount > 0) {
      throw new Error(`Cannot delete tax that is used in ${transactionCount} transactions`);
    }
    
    // Check if tax is used as default in settings
    const TaxSetting = sequelize.models.TaxSetting;
    const settingsCount = await TaxSetting.count({
      where: { 
        defaultTaxId: id,
        tenantId
      }
    });
    
    if (settingsCount > 0) {
      throw new Error('Cannot delete tax that is set as default in tax settings');
    }
    
    // Delete tax
    const result = await Tax.destroy({
      where: { 
        id,
        tenantId
      }
    });
    
    return { success: result > 0 };
  } catch (error) {
    console.error('Error in deleteTax:', error);
    throw error;
  }
};

/**
 * Membuat transaksi pajak baru
 * @param {object} data - Data transaksi
 * @param {string} userId - ID user
 * @returns {Promise<object>} Data transaksi
 */
const createTaxTransaction = async (data, userId) => {
  try {
    const TaxTransaction = sequelize.models.TaxTransaction;
    
    const newTransaction = await TaxTransaction.create({
      ...data,
      createdBy: userId,
      updatedBy: userId
    });
    
    // Reload with associations
    const transaction = await TaxTransaction.findByPk(newTransaction.id, {
      include: [
        {
          model: sequelize.models.Tax,
          as: 'tax'
        },
        {
          model: sequelize.models.User,
          as: 'createdByUser',
          attributes: ['id', 'name', 'email']
        }
      ]
    });
    
    return transaction;
  } catch (error) {
    console.error('Error in createTaxTransaction:', error);
    throw error;
  }
};

/**
 * Memperbarui transaksi pajak
 * @param {string} id - ID transaksi
 * @param {object} data - Data baru
 * @param {string} userId - ID user
 * @param {string} tenantId - ID tenant
 * @returns {Promise<object>} Data transaksi yang diperbarui
 */
const updateTaxTransaction = async (id, data, userId, tenantId) => {
  try {
    const TaxTransaction = sequelize.models.TaxTransaction;
    
    const transaction = await TaxTransaction.findOne({
      where: { 
        id,
        tenantId
      }
    });
    
    if (!transaction) {
      throw new Error('Tax transaction not found');
    }
    
    await transaction.update({
      ...data,
      updatedBy: userId
    });
    
    // Reload with associations
    const updatedTransaction = await TaxTransaction.findByPk(id, {
      include: [
        {
          model: sequelize.models.Tax,
          as: 'tax'
        },
        {
          model: sequelize.models.User,
          as: 'createdByUser',
          attributes: ['id', 'name', 'email']
        }
      ]
    });
    
    return updatedTransaction;
  } catch (error) {
    console.error('Error in updateTaxTransaction:', error);
    throw error;
  }
};

/**
 * Menghapus transaksi pajak
 * @param {string} id - ID transaksi
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} Status penghapusan
 */
const deleteTaxTransaction = async (id, tenantId) => {
  try {
    const TaxTransaction = sequelize.models.TaxTransaction;
    
    const transaction = await TaxTransaction.findOne({
      where: { 
        id,
        tenantId
      }
    });
    
    if (!transaction) {
      throw new Error('Tax transaction not found');
    }
    
    // If transaction is already paid, don't allow delete
    if (transaction.status === 'PAID' && transaction.paidAmount > 0) {
      throw new Error('Cannot delete paid tax transaction');
    }
    
    // Delete transaction
    await transaction.destroy();
    
    return { success: true };
  } catch (error) {
    console.error('Error in deleteTaxTransaction:', error);
    throw error;
  }
};

/**
 * Merekam pembayaran pajak
 * @param {string} id - ID transaksi
 * @param {object} paymentData - Data pembayaran
 * @param {string} userId - ID user
 * @param {string} tenantId - ID tenant
 * @returns {Promise<object>} Data transaksi yang diperbarui
 */
const recordTaxPayment = async (id, paymentData, userId, tenantId) => {
  try {
    const TaxTransaction = sequelize.models.TaxTransaction;
    
    const transaction = await TaxTransaction.findOne({
      where: { 
        id,
        tenantId
      }
    });
    
    if (!transaction) {
      throw new Error('Tax transaction not found');
    }
    
    // Calculate new paid amount
    const currentPaidAmount = parseFloat(transaction.paidAmount) || 0;
    const paymentAmount = parseFloat(paymentData.amount) || 0;
    const newPaidAmount = currentPaidAmount + paymentAmount;
    const totalAmount = parseFloat(transaction.amount);
    
    // Determine new status
    let newStatus = transaction.status;
    if (newPaidAmount >= totalAmount) {
      newStatus = 'PAID';
    } else if (newPaidAmount > 0) {
      newStatus = 'PARTIALLY_PAID';
    }
    
    // Update transaction
    await transaction.update({
      paidAmount: newPaidAmount,
      paidDate: paymentData.date || new Date(),
      paymentMethod: paymentData.method,
      paymentReference: paymentData.reference,
      status: newStatus,
      updatedBy: userId
    });
    
    // Reload with associations
    const updatedTransaction = await TaxTransaction.findByPk(id, {
      include: [
        {
          model: sequelize.models.Tax,
          as: 'tax'
        },
        {
          model: sequelize.models.User,
          as: 'createdByUser',
          attributes: ['id', 'name', 'email']
        }
      ]
    });
    
    return updatedTransaction;
  } catch (error) {
    console.error('Error in recordTaxPayment:', error);
    throw error;
  }
};

// Export adapter functions
module.exports = {
  getTaxSummary,
  getTaxTransactions,
  getTaxPayments,
  getTaxes,
  getTaxSettings,
  updateTaxSettings,
  saveTax,
  deleteTax,
  createTaxTransaction,
  updateTaxTransaction,
  deleteTaxTransaction,
  recordTaxPayment
};
