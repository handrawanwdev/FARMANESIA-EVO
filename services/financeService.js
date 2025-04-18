import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

/**
 * Finance Summary
 */
export const getFinanceSummary = async (tenantId, period = 'month') => {
  try {
    const response = await axios.get(`${API_URL}/finance/summary`, {
      params: { tenantId, period }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Finance Accounts
 */
export const createAccount = async (accountData) => {
  try {
    const response = await axios.post(`${API_URL}/finance/accounts`, accountData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAllAccounts = async (tenantId, includeInactive = false) => {
  try {
    const response = await axios.get(`${API_URL}/finance/accounts`, {
      params: { tenantId, includeInactive }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAccountById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/finance/accounts/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateAccount = async (id, accountData) => {
  try {
    const response = await axios.put(`${API_URL}/finance/accounts/${id}`, accountData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Finance Categories
 */
export const createCategory = async (categoryData) => {
  try {
    const response = await axios.post(`${API_URL}/finance/categories`, categoryData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAllCategories = async (tenantId, type = null) => {
  try {
    const response = await axios.get(`${API_URL}/finance/categories`, {
      params: { tenantId, type }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getCategoryById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/finance/categories/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateCategory = async (id, categoryData) => {
  try {
    const response = await axios.put(`${API_URL}/finance/categories/${id}`, categoryData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Finance Transactions
 */
export const createTransaction = async (transactionData) => {
  try {
    const response = await axios.post(`${API_URL}/finance/transactions`, transactionData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAllTransactions = async (tenantId, filters = {}) => {
  try {
    const response = await axios.get(`${API_URL}/finance/transactions`, {
      params: {
        tenantId,
        ...filters
      }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getTransactionById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/finance/transactions/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateTransaction = async (id, transactionData) => {
  try {
    const response = await axios.put(`${API_URL}/finance/transactions/${id}`, transactionData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteTransaction = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/finance/transactions/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Define default categories for initial setup
export const defaultCategories = {
  income: [
    { name: 'Penjualan', icon: 'FaShoppingCart', color: '#e53e3e' },
    { name: 'Layanan', icon: 'FaUserFriends', color: '#dd6b20' },
    { name: 'Kemitraan', icon: 'FaHandshake', color: '#ed8936' },
    { name: 'Investasi', icon: 'FaChartLine', color: '#f6ad55' },
    { name: 'Lainnya', icon: 'FaWallet', color: '#f6993f' }
  ],
  expense: [
    { name: 'Pembelian Produk', icon: 'FaShoppingCart', color: '#e53e3e' },
    { name: 'Gaji', icon: 'FaUserFriends', color: '#dd6b20' },
    { name: 'Operasional', icon: 'FaLightbulb', color: '#ed8936' },
    { name: 'Marketing', icon: 'FaAd', color: '#f6ad55' },
    { name: 'Sewa', icon: 'FaBuilding', color: '#f6993f' },
    { name: 'Maintenance', icon: 'FaTools', color: '#f97316' },
    { name: 'Pajak', icon: 'FaFileInvoiceDollar', color: '#fb923c' }
  ]
};

// Format currency to Rupiah
export const formatRupiah = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Helpers for finance module
export const getTransactionStatusColor = (status) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500';
    case 'pending':
      return 'bg-yellow-500';
    case 'canceled':
      return 'bg-gray-500';
    default:
      return 'bg-gray-500';
  }
};

export const getAccountTypeIcon = (type) => {
  switch (type) {
    case 'cash':
      return 'FaMoneyBillWave';
    case 'bank':
      return 'FaUniversity';
    case 'credit_card':
      return 'FaCreditCard';
    case 'digital_wallet':
      return 'FaWallet';
    default:
      return 'FaWallet';
  }
};

const financeService = {
  getFinanceSummary,
  createAccount,
  getAllAccounts,
  getAccountById,
  updateAccount,
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  defaultCategories,
  formatRupiah,
  getTransactionStatusColor,
  getAccountTypeIcon
};

export default financeService;
