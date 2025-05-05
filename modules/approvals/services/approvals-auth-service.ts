import axios from 'axios';

/**
 * Service untuk mengelola otorisasi pada modul approvals
 * Menyediakan fungsi-fungsi untuk memeriksa hak akses dan peran pengguna
 */
export class ApprovalsAuthService {
  /**
   * Memeriksa apakah pengguna memiliki permission tertentu
   * @param permissions Array dari permission yang diperlukan
   * @returns Boolean yang menunjukkan apakah pengguna memiliki semua permission yang diperlukan
   */
  async checkPermissions(permissions: string[]): Promise<boolean> {
    try {
      const response = await axios.post('/api/auth/check-permissions', {
        permissions,
      });
      
      return response.data.hasPermission;
    } catch (error) {
      console.error('Error checking permissions:', error);
      return false;
    }
  }
  
  /**
   * Memeriksa apakah pengguna memiliki hak untuk melakukan approval tipe tertentu
   * @param approvalType Tipe approval (purchase_order, stock_opname, dll)
   * @param approvalValue Nilai finansial approval (jika ada)
   * @returns Boolean yang menunjukkan apakah pengguna memiliki otoritas
   */
  async checkApprovalAuthority(approvalType: string, approvalValue?: number): Promise<boolean> {
    try {
      const response = await axios.post('/api/approvals/check-authority', {
        approvalType,
        approvalValue,
      });
      
      return response.data.hasAuthority;
    } catch (error) {
      console.error('Error checking approval authority:', error);
      return false;
    }
  }
  
  /**
   * Mendapatkan daftar approval yang dapat diakses oleh pengguna berdasarkan perannya
   * @returns Array dari tipe approval yang dapat diakses
   */
  async getAccessibleApprovalTypes(): Promise<string[]> {
    try {
      const response = await axios.get('/api/approvals/accessible-types');
      
      return response.data.types || [];
    } catch (error) {
      console.error('Error getting accessible approval types:', error);
      return [];
    }
  }
}
