import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { 
  ApiResponse, 
  PaginatedResponse,
  IntegrationStatus
} from '../types/receipt-types';
import { GoodsReturn, ReturnItem, ReturnFilter } from '../types/return-types';
import { financeIntegrationService } from '@/modules/finance/services/finance-integration-service';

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

// Mock data untuk mode development
const MOCK_RETURNS: GoodsReturn[] = [
  {
    id: 'rtn-001',
    returnNumber: 'RTN-2025040001',
    supplierId: 'sup-001',
    supplierName: 'PT Kimia Farma Trading & Distribution',
    returnDate: new Date().toISOString(),
    status: 'complete',
    subtotal: 250000,
    tax: 27500,
    total: 277500,
    reason: 'Kedaluwarsa segera',
    notes: 'Pengembalian barang batch april',
    items: [
      {
        id: 'rtni-001',
        productId: 'prod-001',
        productName: 'Paracetamol 500mg',
        productSku: 'PCT-500',
        batch: 'BATCH-001',
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(),
        quantity: 50,
        unitPrice: 5000,
        subtotal: 250000,
        taxPercentage: 11,
        taxAmount: 27500,
        total: 277500,
        reason: 'Kedaluwarsa segera'
      }
    ],
    createdBy: 'admin',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    branchId: 'branch-001',
    branchName: 'Kantor Pusat'
  },
  {
    id: 'rtn-002',
    returnNumber: 'RTN-2025040002',
    supplierId: 'sup-002',
    supplierName: 'PT Enseval Putera Megatrading',
    returnDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    status: 'pending',
    subtotal: 300000,
    tax: 33000,
    total: 333000,
    reason: 'Produk rusak',
    notes: 'Kemasan rusak saat pengiriman',
    items: [
      {
        id: 'rtni-002',
        productId: 'prod-002',
        productName: 'Amoxicillin 500mg',
        productSku: 'AMX-500',
        batch: 'BATCH-003',
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 12)).toISOString(),
        quantity: 20,
        unitPrice: 15000,
        subtotal: 300000,
        taxPercentage: 11,
        taxAmount: 33000,
        total: 333000,
        reason: 'Kemasan rusak'
      }
    ],
    createdBy: 'admin',
    createdAt: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    updatedAt: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    branchId: 'branch-001',
    branchName: 'Kantor Pusat'
  }
];

/**
 * Service untuk pengelolaan riwayat pengembalian barang
 */
export class ReturnHistoryService {
  
  /**
   * Mendapatkan daftar riwayat pengembalian barang dengan filter dan pagination
   * @param filter Filter dan pagination
   * @returns Daftar riwayat pengembalian barang
   */
  async getReturnHistory(filter: ReturnFilter): Promise<PaginatedResponse<GoodsReturn>> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log('[DEV] Menggunakan mock data untuk riwayat pengembalian');
        
        // Terapkan filter sederhana pada mock data
        let filteredData = [...MOCK_RETURNS];
        
        if (filter.status) {
          filteredData = filteredData.filter(item => item.status === filter.status);
        }
        
        if (filter.supplierId) {
          filteredData = filteredData.filter(item => item.supplierId === filter.supplierId);
        }
        
        if (filter.searchQuery) {
          const searchLower = filter.searchQuery.toLowerCase();
          filteredData = filteredData.filter(item => 
            item.returnNumber.toLowerCase().includes(searchLower) || 
            item.supplierName.toLowerCase().includes(searchLower)
          );
        }
        
        // Hitung total dan pagination
        const total = filteredData.length;
        const page = filter.page || 1;
        const limit = filter.limit || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        
        // Potong data sesuai pagination
        const paginatedData = filteredData.slice(startIndex, endIndex);
        
        return {
          success: true,
          data: paginatedData,
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          }
        };
      }
      
      // Build query params
      const params = new URLSearchParams();
      
      if (filter.page) params.append('page', filter.page.toString());
      if (filter.limit) params.append('limit', filter.limit.toString());
      if (filter.status) params.append('status', filter.status);
      if (filter.supplierId) params.append('supplierId', filter.supplierId);
      if (filter.fromDate) params.append('fromDate', filter.fromDate);
      if (filter.toDate) params.append('toDate', filter.toDate);
      if (filter.searchQuery) params.append('searchQuery', filter.searchQuery);
      if (filter.sortBy) params.append('sortBy', filter.sortBy);
      if (filter.sortOrder) params.append('sortOrder', filter.sortOrder);
      if (filter.branchId) params.append('branchId', filter.branchId);
      
      // API call
      const response = await api.get<PaginatedResponse<GoodsReturn>>(`/inventory/returns?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching return history:', error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        const total = MOCK_RETURNS.length;
        const page = filter.page || 1;
        const limit = filter.limit || 10;
        
        return {
          success: true,
          data: MOCK_RETURNS.slice(0, limit),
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
   * Mendapatkan pengembalian barang berdasarkan ID
   * @param id ID pengembalian barang
   * @returns Data pengembalian barang
   */
  async getReturnById(id: string): Promise<GoodsReturn> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log(`[DEV] Menggunakan mock data untuk ID: ${id}`);
        
        // Cari data di mock data
        const returnData = MOCK_RETURNS.find(item => item.id === id);
        
        if (!returnData) {
          throw new Error(`Pengembalian dengan ID ${id} tidak ditemukan`);
        }
        
        return returnData;
      }
      
      // API call
      const response = await api.get<ApiResponse<GoodsReturn>>(`/inventory/returns/${id}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error fetching return with ID ${id}:`, error);
      throw error;
    }
  }
  
  /**
   * Membuat pengembalian barang baru
   * @param returnData Data pengembalian barang
   * @returns ID pengembalian barang yang dibuat
   */
  async createReturn(returnData: GoodsReturn): Promise<{
    success: boolean;
    returnId?: string;
    messages: string[];
    integration?: IntegrationStatus;
  }> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log('[DEV] Menggunakan mock data untuk membuat pengembalian barang');
        
        const newReturnId = `rtn-${Date.now().toString().substring(9)}`;
        const messages = [
          '✅ Pengembalian barang berhasil dibuat (simulasi)'
        ];
        
        const integrationStatus: IntegrationStatus = {
          inventory: true,
          stockMovement: true,
          finance: false,
          purchaseOrder: false,
          pos: false
        };
        
        // Integrasi dengan modul keuangan jika status approved atau complete
        if (returnData.status === 'approved' || returnData.status === 'complete') {
          try {
            const financeResponse = await financeIntegrationService.createSupplierCredit(newReturnId);
            integrationStatus.finance = financeResponse.success;
            
            if (financeResponse.success) {
              messages.push('✅ Kredit supplier berhasil dibuat (simulasi)');
            } else {
              messages.push('⚠️ Gagal membuat kredit supplier (simulasi)');
            }
          } catch (error) {
            console.error('Error creating supplier credit:', error);
            messages.push('❌ Terjadi kesalahan saat membuat kredit supplier (simulasi)');
          }
        }
        
        return {
          success: true,
          returnId: newReturnId,
          messages,
          integration: integrationStatus
        };
      }
      
      // API call
      const response = await api.post<ApiResponse<{
        id: string;
        integration?: IntegrationStatus;
      }>>('/inventory/returns', returnData);
      
      const messages = [
        '✅ Pengembalian barang berhasil dibuat'
      ];
      
      // Check integration status
      const integrationStatus = response.data.data?.integration;
      
      if (integrationStatus) {
        if (integrationStatus.inventory) {
          messages.push('✅ Stok inventori berhasil diperbarui');
        } else {
          messages.push('⚠️ Pembaruan stok inventori tidak dilakukan');
        }
        
        if (integrationStatus.stockMovement) {
          messages.push('✅ Riwayat pergerakan stok berhasil dibuat');
        } else {
          messages.push('⚠️ Pembuatan riwayat pergerakan stok tidak dilakukan');
        }
        
        if (integrationStatus.finance) {
          messages.push('✅ Kredit supplier berhasil dibuat');
        } else if (returnData.status === 'approved' || returnData.status === 'complete') {
          messages.push('⚠️ Pembuatan kredit supplier tidak dilakukan');
        }
      }
      
      return {
        success: true,
        returnId: response.data.data?.id,
        messages,
        integration: integrationStatus
      };
    } catch (error) {
      console.error('Error creating return:', error);
      
      const messages = [`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`];
      
      return {
        success: false,
        messages
      };
    }
  }
  
  /**
   * Memperbarui pengembalian barang
   * @param returnId ID pengembalian barang
   * @param returnData Data pengembalian barang yang diperbarui
   * @returns Status keberhasilan
   */
  async updateReturn(returnId: string, returnData: Partial<GoodsReturn>): Promise<{
    success: boolean;
    messages: string[];
    integration?: IntegrationStatus;
  }> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log(`[DEV] Menggunakan mock data untuk update pengembalian ID: ${returnId}`);
        
        const messages = [
          '✅ Pengembalian barang berhasil diperbarui (simulasi)'
        ];
        
        const integrationStatus: IntegrationStatus = {
          inventory: false,
          stockMovement: false,
          finance: false,
          purchaseOrder: false,
          pos: false
        };
        
        if (returnData.status === 'approved' || returnData.status === 'complete') {
          try {
            // Integrasi dengan modul keuangan
            const financeResponse = await financeIntegrationService.handleReturnStatusChange(
              returnId, 
              returnData.status as string
            );
            
            integrationStatus.finance = financeResponse.success;
            
            if (financeResponse.success) {
              messages.push(`✅ Status keuangan berhasil diperbarui ke: ${returnData.status} (simulasi)`);
            } else {
              messages.push('⚠️ Gagal memperbarui status keuangan (simulasi)');
            }
            
            if (returnData.status === 'complete') {
              integrationStatus.inventory = true;
              integrationStatus.stockMovement = true;
              messages.push('✅ Stok produk berhasil diperbarui (simulasi)');
              messages.push('✅ Riwayat pergerakan stok berhasil dibuat (simulasi)');
            }
          } catch (error) {
            console.error('Error updating finance status:', error);
            messages.push('❌ Terjadi kesalahan saat memperbarui status keuangan (simulasi)');
          }
        }
        
        return {
          success: true,
          messages,
          integration: integrationStatus
        };
      }
      
      // API call
      const response = await api.put(`/inventory/returns/${returnId}`, returnData);
      
      const messages = [
        '✅ Pengembalian barang berhasil diperbarui'
      ];
      
      // Check integration status
      const integrationStatus = response.data.integration;
      
      if (integrationStatus) {
        if (integrationStatus.inventory) {
          messages.push('✅ Stok inventori berhasil diperbarui');
        } else if (returnData.status === 'complete') {
          messages.push('⚠️ Pembaruan stok inventori tidak dilakukan');
        }
        
        if (integrationStatus.stockMovement) {
          messages.push('✅ Riwayat pergerakan stok berhasil dibuat');
        } else if (returnData.status === 'complete') {
          messages.push('⚠️ Pembuatan riwayat pergerakan stok tidak dilakukan');
        }
        
        if (integrationStatus.finance) {
          messages.push('✅ Status keuangan berhasil diperbarui');
        } else if (returnData.status === 'approved' || returnData.status === 'complete' || returnData.status === 'cancelled') {
          messages.push('⚠️ Pembaruan status keuangan tidak dilakukan');
        }
      }
      
      return {
        success: true,
        messages,
        integration: integrationStatus
      };
    } catch (error) {
      console.error(`Error updating return with ID ${returnId}:`, error);
      
      const messages = [`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`];
      
      return {
        success: false,
        messages
      };
    }
  }
  
  /**
   * Membatalkan pengembalian barang
   * @param returnId ID pengembalian barang
   * @returns Status keberhasilan
   */
  async cancelReturn(returnId: string): Promise<{
    success: boolean;
    messages: string[];
    integration?: IntegrationStatus;
  }> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log(`[DEV] Menggunakan mock data untuk membatalkan pengembalian ID: ${returnId}`);
        
        // Pembatalan juga melibatkan modul keuangan
        const integrationStatus: IntegrationStatus = {
          inventory: false,
          stockMovement: false,
          finance: false,
          purchaseOrder: false,
          pos: false
        };
        
        try {
          // Batalkan kredit supplier di modul keuangan
          const financeResponse = await financeIntegrationService.cancelSupplierCredit(returnId);
          integrationStatus.finance = financeResponse.success;
          
          return {
            success: true,
            messages: [
              '✅ Pengembalian barang berhasil dibatalkan (simulasi)',
              financeResponse.success 
                ? '✅ Kredit supplier berhasil dibatalkan (simulasi)' 
                : '⚠️ Gagal membatalkan kredit supplier (simulasi)'
            ],
            integration: integrationStatus
          };
        } catch (error) {
          console.error('Error cancelling supplier credit:', error);
          
          return {
            success: true,
            messages: [
              '✅ Pengembalian barang berhasil dibatalkan (simulasi)',
              '❌ Terjadi kesalahan saat membatalkan kredit supplier (simulasi)'
            ],
            integration: integrationStatus
          };
        }
      }
      
      // API call untuk membatalkan retur
      const response = await api.delete(`/inventory/returns/${returnId}`);
      
      const messages = ['✅ Pengembalian barang berhasil dibatalkan'];
      let integrationStatus: IntegrationStatus = {
        inventory: false,
        stockMovement: false,
        finance: false,
        purchaseOrder: false,
        pos: false
      };
      
      // Try to cancel in finance system regardless of inventory API response
      try {
        const financeResponse = await financeIntegrationService.cancelSupplierCredit(returnId);
        
        if (financeResponse.success) {
          messages.push('✅ Kredit supplier berhasil dibatalkan');
          integrationStatus.finance = true;
        } else {
          messages.push('⚠️ Gagal membatalkan kredit supplier');
        }
      } catch (financeError) {
        console.error('Error cancelling supplier credit:', financeError);
        messages.push('❌ Terjadi kesalahan saat membatalkan kredit supplier');
      }
      
      // If API response contains integration info, use that
      if (response.data && response.data.integration) {
        integrationStatus = {
          ...integrationStatus,
          ...response.data.integration
        };
      }
      
      return {
        success: true,
        messages,
        integration: integrationStatus
      };
    } catch (error) {
      console.error(`Error cancelling return with ID ${returnId}:`, error);
      
      const messages = [`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`];
      
      return {
        success: false,
        messages
      };
    }
  }
}

// Singleton instance
export const returnHistoryService = new ReturnHistoryService();
export default returnHistoryService;
