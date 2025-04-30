import axios from 'axios';
import { authService } from '@/modules/inventory/services/auth-service';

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

// Interface untuk status finance
export interface FinanceStatus {
  status: 'pending' | 'processing' | 'paid' | 'cancelled';
  amount: number;
  processedDate?: string;
  referenceId?: string;
  details?: any;
}

// Interface untuk finance response
export interface FinanceResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: any;
}

/**
 * Service untuk integrasi dengan modul keuangan
 */
export class FinanceIntegrationService {
  /**
   * Mendapatkan status keuangan dari retur
   * @param returnId ID retur
   * @returns Status keuangan
   */
  async getReturnFinanceStatus(returnId: string): Promise<FinanceResponse<FinanceStatus>> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log(`[DEV] Menggunakan mock data untuk status keuangan retur ID: ${returnId}`);
        
        // Simulasi data untuk development
        // Dalam implementasi nyata ini akan memanggil API Finance
        return {
          success: true,
          data: {
            status: 'processing',
            amount: 500000,
            processedDate: new Date().toISOString(),
            referenceId: `FIN-${returnId.substring(4)}`,
            details: {
              accountNumber: '1234567890',
              notes: 'Kredit supplier untuk retur barang'
            }
          }
        };
      }
      
      // API call
      const response = await api.get<FinanceResponse<FinanceStatus>>(`/finance/returns/${returnId}/status`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching finance status for return with ID ${returnId}:`, error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        return {
          success: true,
          data: {
            status: 'pending',
            amount: 0,
            details: {
              notes: 'Data simulasi karena API error'
            }
          },
          message: 'Using mock data (API error)'
        };
      }
      
      throw error;
    }
  }
  
  /**
   * Membuat kredit supplier berdasarkan retur
   * @param returnId ID retur
   * @returns Status kredit
   */
  async createSupplierCredit(returnId: string): Promise<FinanceResponse<{ 
    success: boolean;
    creditId?: string;
    message: string;
  }>> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log(`[DEV] Menggunakan mock data untuk membuat kredit supplier dari retur ID: ${returnId}`);
        
        // Simulasi data untuk development
        return {
          success: true,
          data: {
            success: true,
            creditId: `CR-${Date.now().toString().substring(7)}`,
            message: 'Kredit supplier berhasil dibuat (simulasi)'
          }
        };
      }
      
      // API call
      const response = await api.post<FinanceResponse<{ 
        success: boolean;
        creditId?: string;
        message: string;
      }>>(`/finance/supplier-credits`, { returnId });
      
      return response.data;
    } catch (error) {
      console.error(`Error creating supplier credit for return with ID ${returnId}:`, error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        return {
          success: true,
          data: {
            success: true,
            creditId: `CR-ERR${Date.now().toString().substring(7)}`,
            message: 'Kredit supplier berhasil dibuat (simulasi - error)'
          },
          message: 'Using mock data (API error)'
        };
      }
      
      throw error;
    }
  }
  
  /**
   * Membatalkan kredit supplier
   * @param returnId ID retur
   * @returns Status pembatalan
   */
  async cancelSupplierCredit(returnId: string): Promise<FinanceResponse<{
    success: boolean;
    message: string;
  }>> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log(`[DEV] Menggunakan mock data untuk membatalkan kredit supplier dari retur ID: ${returnId}`);
        
        // Simulasi data untuk development
        return {
          success: true,
          data: {
            success: true,
            message: 'Kredit supplier berhasil dibatalkan (simulasi)'
          }
        };
      }
      
      // API call
      const response = await api.delete<FinanceResponse<{
        success: boolean;
        message: string;
      }>>(`/finance/supplier-credits/return/${returnId}`);
      
      return response.data;
    } catch (error) {
      console.error(`Error cancelling supplier credit for return with ID ${returnId}:`, error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        return {
          success: true,
          data: {
            success: true,
            message: 'Kredit supplier berhasil dibatalkan (simulasi - error)'
          },
          message: 'Using mock data (API error)'
        };
      }
      
      throw error;
    }
  }
  
  /**
   * Membuat kredit di modul keuangan secara otomatis saat retur disetujui atau diselesaikan
   * @param returnId ID retur
   * @param status Status retur baru
   * @returns Status kredit
   */
  async handleReturnStatusChange(returnId: string, status: string): Promise<FinanceResponse<{
    success: boolean;
    financeAction?: string;
    message: string;
  }>> {
    try {
      // Handle mock data untuk development
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log(`[DEV] Menggunakan mock data untuk menangani perubahan status retur ID: ${returnId} ke ${status}`);
        
        let action = '';
        let message = '';
        
        if (status === 'approved') {
          action = 'create_pending_credit';
          message = 'Kredit supplier tertunda dibuat (simulasi)';
        } else if (status === 'complete') {
          action = 'process_credit';
          message = 'Kredit supplier diproses (simulasi)';
        } else if (status === 'cancelled') {
          action = 'cancel_credit';
          message = 'Kredit supplier dibatalkan (simulasi)';
        } else {
          action = 'no_action';
          message = 'Tidak ada aksi keuangan yang diambil (simulasi)';
        }
        
        // Simulasi data untuk development
        return {
          success: true,
          data: {
            success: true,
            financeAction: action,
            message
          }
        };
      }
      
      // API call
      const response = await api.post<FinanceResponse<{
        success: boolean;
        financeAction?: string;
        message: string;
      }>>(`/finance/returns/${returnId}/status-change`, { status });
      
      return response.data;
    } catch (error) {
      console.error(`Error handling return status change for return with ID ${returnId}:`, error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        return {
          success: true,
          data: {
            success: true,
            financeAction: 'error_fallback',
            message: 'Gagal menangani perubahan status retur (simulasi - error)'
          },
          message: 'Using mock data (API error)'
        };
      }
      
      throw error;
    }
  }
}

// Singleton instance
export const financeIntegrationService = new FinanceIntegrationService();
