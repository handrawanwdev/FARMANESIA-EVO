import { useState, useEffect } from 'react';
import axios from 'axios';

/**
 * Hook untuk mengakses analytics POS
 * Mendukung kedua backend: Prisma dan Sequelize
 */
const usePosAnalytics = (initialDateRange = {}) => {
  const [analytics, setAnalytics] = useState({
    stats: {
      totalSales: 0,
      totalTransactions: 0,
      averageTransactionAmount: 0,
      totalCustomers: 0
    },
    salesByCategory: [],
    salesByProduct: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState(initialDateRange);

  // Fungsi untuk mendapatkan analytics POS
  const fetchAnalytics = async (dateFilter = {}) => {
    try {
      setLoading(true);
      setError(null);

      const { startDate, endDate } = dateFilter;
      const params = new URLSearchParams();
      
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      // Gunakan endpoint bridge untuk analytics
      const response = await axios.get(`/api/pos/analytics/bridge?${params.toString()}`);
      
      // Perbarui state dan range tanggal
      setAnalytics(response.data);
      setDateRange(dateFilter);
      
      return response.data;
    } catch (err) {
      console.error('Error fetching POS analytics:', err);
      setError(err.message || 'Failed to fetch analytics');
      
      // Return fallback data dengan skema warna merah-oranye sesuai preferensi
      return {
        stats: {
          totalSales: 0,
          totalTransactions: 0,
          averageTransactionAmount: 0,
          totalCustomers: 0
        },
        salesByCategory: [
          { name: 'Obat Bebas', value: 0, percentage: 0, color: '#ef4444' },
          { name: 'Obat Keras', value: 0, percentage: 0, color: '#f97316' },
          { name: 'Suplemen', value: 0, percentage: 0, color: '#fb923c' }
        ],
        salesByProduct: []
      };
    } finally {
      setLoading(false);
    }
  };

  // Effect untuk fetch data saat mount dengan dateRange default
  useEffect(() => {
    if (Object.keys(initialDateRange).length > 0) {
      fetchAnalytics(initialDateRange);
    }
  }, []);

  return {
    analytics,
    loading,
    error,
    dateRange,
    fetchAnalytics
  };
};

export default usePosAnalytics;
