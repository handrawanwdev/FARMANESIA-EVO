import { useState, useEffect } from 'react';
import axios from 'axios';
import useModuleIntegration from './use-module-integration';

// Interface untuk data transaksi
export interface Transaction {
  id: string;
  date: string;
  time: string;
  customerId: string;
  customerName: string;
  cashierId: string;
  cashierName: string;
  shiftId?: string;
  branchId: string;
  items: TransactionItem[];
  totalItems: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'qris' | 'ewallet';
  paymentDetails?: any;
  status: 'completed' | 'pending' | 'cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt?: Date;
}

// Interface untuk item transaksi
export interface TransactionItem {
  productId: string;
  productName: string;
  productCode?: string;
  categoryId?: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}

// Interface untuk filter transaksi
export interface TransactionFilter {
  startDate?: string;
  endDate?: string;
  customerId?: string;
  cashierId?: string;
  branchId?: string;
  status?: string;
  paymentMethod?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

/**
 * Hook untuk integrasi manajemen transaksi yang terintegrasi dengan modul lain
 * Terhubung dengan Finance, Kasir, Inventory, dan Customer
 */
const useTransactionIntegration = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Menggunakan hook integrasi dasar
  const { branchId, saveTransactionToFinance } = useModuleIntegration();
  
  // Endpoint API transaksi
  const TRANSACTION_API = 'http://localhost:7071/pos/transactions';
  
  /**
   * Mengambil daftar transaksi dengan filter
   */
  const getTransactions = async (filter: TransactionFilter = {}): Promise<{ transactions: Transaction[], total: number }> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Default filter value
      const defaultFilter: TransactionFilter = {
        page: 1,
        limit: 10,
        sortBy: 'date',
        sortDirection: 'desc',
        branchId: branchId,
        ...filter
      };
      
      // Panggil API untuk mendapatkan data transaksi
      const response = await axios.get(TRANSACTION_API, { params: defaultFilter });
      
      // Jika berhasil, kembalikan data transaksi
      if (response.data) {
        return {
          transactions: response.data.data || [],
          total: response.data.total || 0
        };
      }
      
      return { transactions: [], total: 0 };
    } catch (error) {
      console.error('Gagal mengambil data transaksi:', error);
      setError('Gagal mengambil data transaksi. Silakan coba lagi.');
      
      // Jika API gagal, coba ambil dari localStorage
      try {
        const storedTransactions = localStorage.getItem('posTransactions');
        if (storedTransactions) {
          const allTransactions: Transaction[] = JSON.parse(storedTransactions);
          
          // Menerapkan filter secara manual
          let filteredTransactions = [...allTransactions];
          
          // Filter by search term
          if (filter.search) {
            const searchLower = filter.search.toLowerCase();
            filteredTransactions = filteredTransactions.filter(
              tx => tx.id.toLowerCase().includes(searchLower) || 
                    tx.customerName.toLowerCase().includes(searchLower) ||
                    tx.cashierName.toLowerCase().includes(searchLower)
            );
          }
          
          // Filter by date range
          if (filter.startDate) {
            const startDate = new Date(filter.startDate);
            filteredTransactions = filteredTransactions.filter(
              tx => new Date(tx.createdAt) >= startDate
            );
          }
          
          if (filter.endDate) {
            const endDate = new Date(filter.endDate);
            filteredTransactions = filteredTransactions.filter(
              tx => new Date(tx.createdAt) <= endDate
            );
          }
          
          // Filter by status
          if (filter.status && filter.status !== 'all') {
            filteredTransactions = filteredTransactions.filter(
              tx => tx.status === filter.status
            );
          }
          
          // Filter by payment method
          if (filter.paymentMethod && filter.paymentMethod !== 'all') {
            filteredTransactions = filteredTransactions.filter(
              tx => tx.paymentMethod === filter.paymentMethod
            );
          }
          
          // Sort transactions
          if (filter.sortBy) {
            filteredTransactions.sort((a: any, b: any) => {
              const aValue = a[filter.sortBy!];
              const bValue = b[filter.sortBy!];
              
              const direction = filter.sortDirection === 'asc' ? 1 : -1;
              
              if (typeof aValue === 'string') {
                return direction * aValue.localeCompare(bValue);
              } else {
                return direction * (aValue - bValue);
              }
            });
          }
          
          // Calculate pagination
          const page = filter.page || 1;
          const limit = filter.limit || 10;
          const startIndex = (page - 1) * limit;
          const endIndex = page * limit;
          
          return { 
            transactions: filteredTransactions.slice(startIndex, endIndex),
            total: filteredTransactions.length
          };
        }
      } catch (localError) {
        console.error('Gagal mengambil data dari localStorage:', localError);
      }
      
      // Jika semua cara gagal, kembalikan array kosong
      return { transactions: [], total: 0 };
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Mendapatkan detail transaksi berdasarkan ID
   */
  const getTransactionById = async (id: string): Promise<Transaction | null> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Panggil API untuk mendapatkan detail transaksi
      const response = await axios.get(`${TRANSACTION_API}/${id}`);
      
      // Jika berhasil, kembalikan detail transaksi
      if (response.data) {
        return response.data;
      }
      
      return null;
    } catch (error) {
      console.error(`Gagal mengambil detail transaksi ID ${id}:`, error);
      setError(`Gagal mengambil detail transaksi ID ${id}. Silakan coba lagi.`);
      
      // Jika API gagal, coba ambil dari localStorage
      try {
        const storedTransactions = localStorage.getItem('posTransactions');
        if (storedTransactions) {
          const allTransactions: Transaction[] = JSON.parse(storedTransactions);
          return allTransactions.find(tx => tx.id === id) || null;
        }
      } catch (localError) {
        console.error('Gagal mengambil data dari localStorage:', localError);
      }
      
      return null;
    } finally {
      setIsLoading(false);
    }
  };
  
  /**
   * Memproses cetak struk transaksi
   */
  const printReceipt = async (transaction: Transaction): Promise<boolean> => {
    try {
      // Implementasi cetak struk (dalam kasus nyata, ini bisa mengirim ke API printer)
      console.log('Cetak struk untuk transaksi:', transaction.id);
      
      // Simulasi proses cetak
      const receiptContent = generateReceiptContent(transaction);
      
      // Dalam implementasi nyata, kirim ke printer atau buka jendela cetak
      // Untuk demo, kita hanya log ke console dan return true
      return true;
    } catch (error) {
      console.error('Gagal mencetak struk:', error);
      return false;
    }
  };
  
  /**
   * Generate konten struk untuk dicetak
   */
  const generateReceiptContent = (transaction: Transaction): string => {
    // Format header struk
    let receipt = `
      FARMANESIA
      ======================
      No: ${transaction.id}
      Tanggal: ${transaction.date}
      Waktu: ${transaction.time}
      Kasir: ${transaction.cashierName}
      ======================
      ITEM:
    `;
    
    // Format item transaksi
    transaction.items.forEach(item => {
      receipt += `
      ${item.productName} x${item.quantity}
      ${formatRupiah(item.unitPrice)} x ${item.quantity} = ${formatRupiah(item.subtotal)}
      `;
    });
    
    // Format footer struk
    receipt += `
      ======================
      Subtotal: ${formatRupiah(transaction.subtotal)}
      Diskon: ${formatRupiah(transaction.discount)}
      PPN (11%): ${formatRupiah(transaction.tax)}
      TOTAL: ${formatRupiah(transaction.total)}
      ======================
      Metode Pembayaran: ${formatPaymentMethod(transaction.paymentMethod)}
      
      Terima kasih telah berbelanja
      di FARMANESIA!
    `;
    
    return receipt;
  };
  
  /**
   * Format metode pembayaran dalam bahasa Indonesia
   */
  const formatPaymentMethod = (method: string): string => {
    switch (method) {
      case 'cash': return 'Tunai';
      case 'card': return 'Kartu';
      case 'qris': return 'QRIS';
      case 'ewallet': return 'E-Wallet';
      default: return method;
    }
  };
  
  /**
   * Format angka menjadi format rupiah
   */
  const formatRupiah = (number: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(number);
  };
  
  /**
   * Mendapatkan laporan transaksi berdasarkan periode
   */
  const getTransactionReport = async (
    period: 'daily' | 'weekly' | 'monthly' | 'yearly',
    startDate?: string,
    endDate?: string
  ): Promise<any> => {
    try {
      // Panggil API untuk mendapatkan laporan transaksi
      const response = await axios.get(`${TRANSACTION_API}/reports`, {
        params: {
          period,
          startDate,
          endDate,
          branchId
        }
      });
      
      if (response.data) {
        return response.data;
      }
      
      return null;
    } catch (error) {
      console.error('Gagal mengambil laporan transaksi:', error);
      
      // Jika API gagal, coba hitung dari localStorage
      try {
        const storedTransactions = localStorage.getItem('posTransactions');
        if (storedTransactions) {
          const allTransactions: Transaction[] = JSON.parse(storedTransactions);
          
          // Filter transaksi berdasarkan periode
          const filteredTransactions = filterTransactionsByPeriod(
            allTransactions,
            period,
            startDate,
            endDate
          );
          
          // Hitung total pendapatan, rata-rata transaksi, dll.
          const totalRevenue = filteredTransactions.reduce((sum, tx) => sum + tx.total, 0);
          const avgTransactionValue = totalRevenue / (filteredTransactions.length || 1);
          
          // Kelompokkan transaksi berdasarkan metode pembayaran
          const paymentMethodStats = filteredTransactions.reduce((stats: any, tx) => {
            stats[tx.paymentMethod] = (stats[tx.paymentMethod] || 0) + 1;
            return stats;
          }, {});
          
          // Kelompokkan transaksi berdasarkan status
          const statusStats = filteredTransactions.reduce((stats: any, tx) => {
            stats[tx.status] = (stats[tx.status] || 0) + 1;
            return stats;
          }, {});
          
          return {
            totalTransactions: filteredTransactions.length,
            totalRevenue,
            avgTransactionValue,
            paymentMethodStats,
            statusStats,
            transactions: filteredTransactions
          };
        }
      } catch (localError) {
        console.error('Gagal memproses data dari localStorage:', localError);
      }
      
      return null;
    }
  };
  
  /**
   * Filter transaksi berdasarkan periode
   */
  const filterTransactionsByPeriod = (
    transactions: Transaction[],
    period: 'daily' | 'weekly' | 'monthly' | 'yearly',
    startDate?: string,
    endDate?: string
  ): Transaction[] => {
    // Jika ada rentang tanggal kustom, gunakan itu
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      return transactions.filter(tx => {
        const txDate = new Date(tx.createdAt);
        return txDate >= start && txDate <= end;
      });
    }
    
    // Filter berdasarkan periode
    const now = new Date();
    const start = new Date();
    
    switch (period) {
      case 'daily':
        start.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        start.setDate(now.getDate() - now.getDay()); // Go to beginning of week
        start.setHours(0, 0, 0, 0);
        break;
      case 'monthly':
        start.setDate(1); // Go to beginning of month
        start.setHours(0, 0, 0, 0);
        break;
      case 'yearly':
        start.setMonth(0, 1); // Go to beginning of year
        start.setHours(0, 0, 0, 0);
        break;
    }
    
    return transactions.filter(tx => {
      const txDate = new Date(tx.createdAt);
      return txDate >= start && txDate <= now;
    });
  };
  
  /**
   * Integrasi dengan modul customer
   */
  const getCustomerTransactions = async (customerId: string): Promise<Transaction[]> => {
    try {
      // Panggil API untuk mendapatkan transaksi pelanggan
      const response = await axios.get(`http://localhost:7071/customers/${customerId}/transactions`);
      
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      }
      
      return [];
    } catch (error) {
      console.error(`Gagal mengambil transaksi pelanggan ID ${customerId}:`, error);
      
      // Jika API gagal, coba filter dari localStorage
      try {
        const storedTransactions = localStorage.getItem('posTransactions');
        if (storedTransactions) {
          const allTransactions: Transaction[] = JSON.parse(storedTransactions);
          return allTransactions.filter(tx => tx.customerId === customerId);
        }
      } catch (localError) {
        console.error('Gagal mengambil data dari localStorage:', localError);
      }
      
      return [];
    }
  };
  
  /**
   * Integrasi dengan modul inventory
   */
  const getProductTransactionHistory = async (productId: string): Promise<TransactionItem[]> => {
    try {
      // Panggil API untuk mendapatkan riwayat transaksi produk
      const response = await axios.get(`http://localhost:7071/inventory/products/${productId}/transactions`);
      
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      }
      
      return [];
    } catch (error) {
      console.error(`Gagal mengambil riwayat transaksi produk ID ${productId}:`, error);
      
      // Jika API gagal, coba filter dari localStorage
      try {
        const storedTransactions = localStorage.getItem('posTransactions');
        if (storedTransactions) {
          const allTransactions: Transaction[] = JSON.parse(storedTransactions);
          
          // Cari semua item transaksi yang mengandung produk yang dicari
          const itemsWithProduct: TransactionItem[] = [];
          
          allTransactions.forEach(tx => {
            const items = tx.items.filter(item => item.productId === productId);
            if (items.length > 0) {
              itemsWithProduct.push(...items);
            }
          });
          
          return itemsWithProduct;
        }
      } catch (localError) {
        console.error('Gagal mengambil data dari localStorage:', localError);
      }
      
      return [];
    }
  };
  
  return {
    // Data state
    isLoading,
    error,
    
    // Methods - Transaksi
    getTransactions,
    getTransactionById,
    printReceipt,
    
    // Methods - Laporan
    getTransactionReport,
    
    // Methods - Integrasi dengan modul lain
    getCustomerTransactions,
    getProductTransactionHistory,
    
    // Helper methods
    formatRupiah,
    formatPaymentMethod
  };
};

export default useTransactionIntegration;
