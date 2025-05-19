import axios from 'axios';
import { 
  ApiResponse, 
  PaginatedResponse,
  GoodsReceipt,
  ReceiptItem,
  IntegrationStatus 
} from '../types/receipt-types';
import { authService } from './auth-service';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.farmanesia.id/v1';
const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';

// Konfigurasi default axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor untuk menambahkan token otentikasi
api.interceptors.request.use(
  (config) => {
    // Tambahkan token dari localStorage jika tersedia
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interface untuk filter riwayat penerimaan
export interface ReceiptHistoryFilter {
  page?: number;
  limit?: number;
  status?: string;
  supplierId?: string;
  fromDate?: string;
  toDate?: string;
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  branchId?: string;
}

// Mock data untuk mode development
const MOCK_RECEIPTS: GoodsReceipt[] = [
  {
    id: 'rcpt-001',
    receiptNumber: 'RCV-2025040001',
    purchaseOrderId: 'po-001',
    supplierId: 'sup-001',
    supplierName: 'PT Kimia Farma Trading & Distribution',
    invoiceNumber: 'INV-2025040001',
    date: new Date().toISOString(),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
    notes: 'Penerimaan batch april',
    status: 'complete',
    items: [
      {
        id: 'rcpti-001',
        productId: 'prod-001',
        productName: 'Paracetamol 500mg',
        productSku: 'PCT-500',
        batchNumber: 'BATCH-001',
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 12)).toISOString(),
        quantity: 100,
        unitPrice: 5000,
        subtotal: 500000,
        taxPercentage: 11,
        taxAmount: 55000,
        total: 555000
      }
    ],
    subtotal: 500000,
    tax: 55000,
    discount: 0,
    total: 555000,
    approvedBy: 'admin',
    approvedAt: new Date().toISOString(),
    createdBy: 'admin',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    financeStatus: 'pending',
    branchId: 'branch-001'
  },
  {
    id: 'rcpt-002',
    receiptNumber: 'RCV-2025040002',
    purchaseOrderId: 'po-002',
    supplierId: 'sup-002',
    supplierName: 'PT Enseval Putera Megatrading',
    invoiceNumber: 'INV-2025040002',
    date: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 25)).toISOString(),
    notes: 'Penerimaan batch antibiotik',
    status: 'complete',
    items: [
      {
        id: 'rcpti-002',
        productId: 'prod-002',
        productName: 'Amoxicillin 500mg',
        productSku: 'AMX-500',
        batchNumber: 'BATCH-003',
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 18)).toISOString(),
        quantity: 50,
        unitPrice: 15000,
        subtotal: 750000,
        taxPercentage: 11,
        taxAmount: 82500,
        total: 832500
      }
    ],
    subtotal: 750000,
    tax: 82500,
    discount: 0,
    total: 832500,
    approvedBy: 'admin',
    approvedAt: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    createdBy: 'admin',
    createdAt: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    updatedAt: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    financeStatus: 'paid',
    branchId: 'branch-001'
  }
];

/**
 * Service untuk pengelolaan riwayat penerimaan barang
 */
export class ReceiptHistoryService {
  
  /**
   * Mendapatkan daftar riwayat penerimaan barang dengan filter dan pagination
   * @param filter Filter dan pagination
   * @returns Daftar riwayat penerimaan barang
   */
  async getReceiptHistory(filter: ReceiptHistoryFilter): Promise<PaginatedResponse<GoodsReceipt>> {
    try {
      // Gunakan API endpoint Sequelize untuk data penerimaan
      const page = filter.page || 1;
      const limit = filter.limit || 10;
      
      // Build query parameters
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      
      // Filter berdasarkan status jika ada
      if (filter.status && filter.status !== 'all') {
        params.append('status', filter.status);
      }
      
      // Filter berdasarkan supplier jika ada
      if (filter.supplierId && filter.supplierId !== 'all') {
        params.append('supplierId', filter.supplierId);
      }
      
      // Tambahkan branchId jika ada
      if (filter.branchId) {
        params.append('branchId', filter.branchId);
      }
      
      // API call ke endpoint Sequelize
      const response = await api.get<PaginatedResponse<GoodsReceipt>>(`/api/inventory/receipts?${params.toString()}`);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching receipt history:', error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        const total = MOCK_RECEIPTS.length;
        const page = filter.page || 1;
        const limit = filter.limit || 10;
        
        return {
          success: true,
          data: MOCK_RECEIPTS.slice(0, limit),
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          },
          message: 'Using mock data (API error)'
        };
      }
      
      throw error;
    }
  }
  
  /**
   * Mendapatkan detail penerimaan barang berdasarkan ID
   * @param receiptId ID penerimaan barang
   * @returns Detail penerimaan barang
   */
  async getReceiptById(receiptId: string): Promise<ApiResponse<GoodsReceipt>> {
    try {
      // API call ke endpoint Sequelize
      const response = await api.get<ApiResponse<GoodsReceipt>>(`/api/inventory/receipts?id=${receiptId}`);
      
      // Jika data adalah array (karena endpoint mengembalikan array), ambil elemen pertama
      if (response.data.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return {
          success: true,
          data: response.data.data[0]
        };
      }
      
      return response.data;
    } catch (error) {
      console.error(`Error fetching receipt with ID ${receiptId}:`, error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        const receiptData = MOCK_RECEIPTS.find(item => item.id === receiptId);
        
        if (!receiptData) {
          throw new Error('Penerimaan barang tidak ditemukan');
        }
        
        return {
          success: true,
          data: receiptData,
          message: 'Using mock data (API error)'
        };
      }
      
      throw error;
    }
  }
  
  /**
   * Mendapatkan statistik penerimaan barang
   * @param filter Filter untuk statistik
   * @returns Statistik penerimaan barang
   */
  async getReceiptStatistics(filter?: Partial<ReceiptHistoryFilter>): Promise<ApiResponse<{
    totalReceipts: number;
    totalValue: number;
    completedReceipts: number;
    pendingReceipts: number;
    recentReceipts: GoodsReceipt[];
  }>> {
    try {
      // Build query params untuk API Sequelize
      const params = new URLSearchParams();
      
      // Tambahkan parameter filter jika tersedia
      if (filter?.branchId) {
        params.append('branchId', filter.branchId);
      }
      
      if (filter?.fromDate) {
        params.append('fromDate', filter.fromDate);
      }
      
      if (filter?.toDate) {
        params.append('toDate', filter.toDate);
      }
      
      // API call ke endpoint Sequelize
      const response = await api.get<ApiResponse<{
        totalReceipts: number;
        totalValue: number;
        completedReceipts: number;
        pendingReceipts: number;
        recentReceipts: GoodsReceipt[];
      }>>(`/api/inventory/receipts/statistics?${params.toString()}`);
      
      return response.data;
    } catch (error) {
      console.error('Error fetching receipt statistics:', error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        const totalReceipts = MOCK_RECEIPTS.length;
        const totalValue = MOCK_RECEIPTS.reduce((sum, item) => sum + item.total, 0);
        const completedReceipts = MOCK_RECEIPTS.filter(item => item.status === 'complete').length;
        const pendingReceipts = MOCK_RECEIPTS.filter(item => item.status === 'pending').length;
        
        // Sort by date descending untuk recent receipts
        const recentReceipts = [...MOCK_RECEIPTS]
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 5);
        
        return {
          success: true,
          data: {
            totalReceipts,
            totalValue,
            completedReceipts,
            pendingReceipts,
            recentReceipts
          },
          message: 'Using mock data (API error)'
        };
      }
      
      throw error;
    }
  }
}

// Singleton instance
export const receiptHistoryService = new ReceiptHistoryService();
