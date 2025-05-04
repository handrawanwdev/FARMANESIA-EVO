'use strict';

/**
 * Adapter untuk Finance Settings menggunakan Sequelize
 */

const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

/**
 * Mendapatkan pengaturan keuangan
 * @param {string} tenantId - ID tenant
 * @returns {Promise<object>} Data pengaturan keuangan
 */
const getFinanceSettings = async (tenantId) => {
  try {
    const FinanceSetting = sequelize.models.FinanceSetting;
    const Currency = sequelize.models.Currency;
    
    let settings = await FinanceSetting.findOne({
      where: { tenantId },
      include: [
        {
          model: Currency,
          as: 'defaultCurrency'
        }
      ]
    });
    
    if (!settings) {
      // Cari mata uang default
      let defaultCurrency = await Currency.findOne({
        where: { 
          tenantId,
          isDefault: true
        }
      });
      
      // Jika tidak ada mata uang default, buat mata uang IDR sebagai default
      if (!defaultCurrency) {
        defaultCurrency = await Currency.create({
          tenantId,
          code: 'IDR',
          name: 'Indonesian Rupiah',
          symbol: 'Rp',
          exchangeRate: 1,
          isDefault: true,
          isActive: true
        });
      }
      
      // Buat pengaturan default
      settings = await FinanceSetting.create({
        tenantId,
        defaultCurrencyId: defaultCurrency.id,
        fiscalYearStart: '01-01',
        accountingMethod: 'ACCRUAL',
        invoicePrefix: 'INV',
        invoiceNumberFormat: '{PREFIX}-{YEAR}-{MONTH}-{NUMBER}',
        invoiceStartNumber: 1,
        invoiceDueDays: 30,
        showLogo: true,
        showSignature: true,
        colorScheme: {
          primary: '#ef4444',    // Merah
          secondary: '#f97316',  // Oranye
          gradient: 'from-red-600 to-orange-500',
          income: '#10b981',     // Hijau untuk income
          expense: '#ef4444'     // Merah untuk expense
        }
      });
      
      // Ambil ulang dengan relasi
      settings = await FinanceSetting.findOne({
        where: { tenantId },
        include: [
          {
            model: Currency,
            as: 'defaultCurrency'
          }
        ]
      });
    }
    
    // Ambil semua mata uang untuk dropdown
    const currencies = await Currency.findAll({
      where: {
        [Op.or]: [
          { tenantId },
          { tenantId: null } // Mata uang sistem
        ]
      },
      order: [
        ['isDefault', 'DESC'],
        ['name', 'ASC']
      ]
    });
    
    return {
      settings,
      currencies
    };
  } catch (error) {
    console.error('Error in getFinanceSettings:', error);
    throw error;
  }
};

/**
 * Mengupdate pengaturan keuangan
 * @param {string} tenantId - ID tenant
 * @param {object} data - Data pengaturan baru
 * @param {string} userId - ID user yang mengupdate
 * @returns {Promise<object>} Pengaturan keuangan yang diupdate
 */
const updateFinanceSettings = async (tenantId, data, userId) => {
  try {
    const FinanceSetting = sequelize.models.FinanceSetting;
    const Currency = sequelize.models.Currency;
    
    // Cari pengaturan yang ada
    let settings = await FinanceSetting.findOne({
      where: { tenantId }
    });
    
    const updateData = {
      ...data,
      updatedBy: userId
    };
    
    if (!settings) {
      // Buat pengaturan baru
      settings = await FinanceSetting.create({
        ...updateData,
        tenantId,
        createdBy: userId
      });
    } else {
      // Update pengaturan yang ada
      await settings.update(updateData);
    }
    
    // Ambil ulang dengan relasi
    settings = await FinanceSetting.findOne({
      where: { tenantId },
      include: [
        {
          model: Currency,
          as: 'defaultCurrency'
        }
      ]
    });
    
    return settings;
  } catch (error) {
    console.error('Error in updateFinanceSettings:', error);
    throw error;
  }
};

/**
 * Mendapatkan daftar mata uang
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Array>} Daftar mata uang
 */
const getCurrencies = async (tenantId) => {
  try {
    const Currency = sequelize.models.Currency;
    
    const currencies = await Currency.findAll({
      where: {
        [Op.or]: [
          { tenantId },
          { tenantId: null } // Mata uang sistem
        ]
      },
      order: [
        ['isDefault', 'DESC'],
        ['name', 'ASC']
      ]
    });
    
    return currencies;
  } catch (error) {
    console.error('Error in getCurrencies:', error);
    throw error;
  }
};

/**
 * Membuat atau mengupdate mata uang
 * @param {object} data - Data mata uang
 * @param {string} userId - ID user yang membuat/mengupdate
 * @returns {Promise<object>} Mata uang yang dibuat/diupdate
 */
const saveCurrency = async (data, userId) => {
  try {
    const Currency = sequelize.models.Currency;
    
    // Jika mata uang diset sebagai default, reset mata uang default lainnya
    if (data.isDefault) {
      await Currency.update(
        { isDefault: false },
        { 
          where: { 
            tenantId: data.tenantId,
            isDefault: true
          }
        }
      );
    }
    
    if (data.id) {
      // Update mata uang yang ada
      const currency = await Currency.findOne({
        where: { 
          id: data.id,
          tenantId: data.tenantId
        }
      });
      
      if (!currency) {
        throw new Error('Currency not found');
      }
      
      await currency.update({
        ...data,
        updatedBy: userId
      });
      
      return currency;
    } else {
      // Buat mata uang baru
      return await Currency.create({
        ...data,
        createdBy: userId,
        updatedBy: userId
      });
    }
  } catch (error) {
    console.error('Error in saveCurrency:', error);
    throw error;
  }
};

/**
 * Menghapus mata uang
 * @param {string} id - ID mata uang
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} Status penghapusan
 */
const deleteCurrency = async (id, tenantId) => {
  try {
    const Currency = sequelize.models.Currency;
    const FinanceSetting = sequelize.models.FinanceSetting;
    
    // Cek apakah mata uang digunakan sebagai default di settings
    const settingsCount = await FinanceSetting.count({
      where: { 
        defaultCurrencyId: id,
        tenantId
      }
    });
    
    if (settingsCount > 0) {
      throw new Error('Cannot delete currency that is set as default in finance settings');
    }
    
    // Cek apakah mata uang diset sebagai default
    const currency = await Currency.findOne({
      where: { 
        id,
        tenantId
      }
    });
    
    if (currency && currency.isDefault) {
      throw new Error('Cannot delete default currency. Please set another currency as default first.');
    }
    
    // Hapus mata uang
    const result = await Currency.destroy({
      where: { 
        id,
        tenantId
      }
    });
    
    return { success: result > 0 };
  } catch (error) {
    console.error('Error in deleteCurrency:', error);
    throw error;
  }
};

module.exports = {
  getFinanceSettings,
  updateFinanceSettings,
  getCurrencies,
  saveCurrency,
  deleteCurrency
};
