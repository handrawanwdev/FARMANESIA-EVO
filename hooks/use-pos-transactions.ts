import { useState, useEffect } from 'react';
import axios from 'axios';

/**
 * Hook untuk mengakses transaksi POS
 * Mendukung kedua backend: Prisma dan Sequelize
 */
const usePosTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    limit: 10,
    offset: 0
  });

  // Menggunakan endpoint bridge yang akan mengalihkan ke Prisma/Sequelize
  const fetchTransactions = async (options = {}) => {
    try {
      setLoading(true);
      setError(null);

      const { limit = 10, offset = 0, ...filters } = options;
      const params = new URLSearchParams({
        limit: String(limit),
        offset: String(offset),
        ...filters
      });

      // Gunakan endpoint bridge yang mendukung Prisma/Sequelize
      const response = await axios.get(`/api/pos/transactions/bridge?${params.toString()}`);
      
      // Handle perbedaan struktur response antara Prisma dan Sequelize
      if (response.data.transactions) {
        setTransactions(response.data.transactions);
        if (response.data.pagination) {
          setPagination(response.data.pagination);
        }
      } else {
        // Jika array langsung, berarti dari Sequelize adapter lama
        setTransactions(response.data);
      }

      return response.data;
    } catch (err) {
      console.error('Error fetching POS transactions:', err);
      setError(err.message || 'Failed to fetch transactions');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const getTransaction = async (id) => {
    try {
      setLoading(true);
      setError(null);

      // Gunakan endpoint bridge
      const response = await axios.get(`/api/pos/transactions/bridge?id=${id}`);
      return response.data;
    } catch (err) {
      console.error(`Error fetching transaction ${id}:`, err);
      setError(err.message || 'Failed to fetch transaction');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createTransaction = async (transactionData) => {
    try {
      setLoading(true);
      setError(null);

      // Gunakan endpoint bridge
      const response = await axios.post('/api/pos/transactions/bridge', transactionData);
      
      // Refresh transactions list
      fetchTransactions({ limit: pagination.limit, offset: pagination.offset });
      
      return response.data;
    } catch (err) {
      console.error('Error creating transaction:', err);
      setError(err.message || 'Failed to create transaction');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateTransactionStatus = async (id, paymentStatus) => {
    try {
      setLoading(true);
      setError(null);

      // Gunakan endpoint bridge untuk invoice/receipt
      const response = await axios.put(`/api/pos/invoices/bridge?id=${id}`, {
        paymentStatus
      });
      
      // Refresh transactions list
      fetchTransactions({ limit: pagination.limit, offset: pagination.offset });
      
      return response.data;
    } catch (err) {
      console.error(`Error updating transaction ${id}:`, err);
      setError(err.message || 'Failed to update transaction');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Menggunakan empty dependency array karena kita tidak ingin auto-fetch
  // Jika diperlukan, ini dapat diperbarui untuk menerima dependency
  useEffect(() => {
    // fetchTransactions(); // Uncomment jika ingin auto-fetch saat mount
  }, []);

  return {
    transactions,
    loading,
    error,
    pagination,
    fetchTransactions,
    getTransaction,
    createTransaction,
    updateTransactionStatus
  };
};

export default usePosTransactions;
