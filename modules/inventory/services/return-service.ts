import axios from 'axios';
import { 
  InventoryReturn, 
  ReturnItem, 
  ReturnStatus,
  ReturnType,
  ApiResponse
} from '../types/return-types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.farmanesia.id/v1';

/**
 * Service untuk mengelola retur barang
 */
export class InventoryReturnService {
  // Mock data untuk development
  private mockReturns: InventoryReturn[] = [
    {
      id: "ret-001",
      returnNumber: "RET/2025/04/001",
      date: new Date().toISOString(),
      returnType: 'supplier',
      supplierId: "1",
      supplierName: "PT Pharma Utama",
      referenceNumber: "GR/2025/04/123",
      notes: "Barang rusak dalam pengiriman",
      status: 'pending',
      items: [
        {
          id: "item-001",
          productId: "1",
          productName: "Paracetamol 500mg",
          productSku: "PCM500",
          batch: "PCM-001",
          expiryDate: "2026-12-31",
          quantity: 5,
          unitPrice: 5000,
          subtotal: 25000,
          reason: "Kemasan rusak",
          condition: "damaged"
        }
      ],
      subtotal: 25000,
      tax: 0,
      discount: 0,
      total: 25000,
      createdBy: "admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "ret-002",
      returnNumber: "RET/2025/04/002",
      date: new Date().toISOString(),
      returnType: 'expired',
      notes: "Barang mendekati kadaluarsa",
      status: 'approved',
      items: [
        {
          id: "item-002",
          productId: "2",
          productName: "Amoxicillin 500mg",
          productSku: "AMX500",
          batch: "AMX-002",
          expiryDate: "2025-05-15",
          quantity: 10,
          unitPrice: 15000,
          subtotal: 150000,
          reason: "Mendekati tanggal kadaluarsa",
          condition: "expired"
        }
      ],
      subtotal: 150000,
      tax: 0,
      discount: 0,
      total: 150000,
      approvedBy: "supervisor",
      approvedAt: new Date().toISOString(),
      createdBy: "admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "ret-003",
      returnNumber: "RET/2025/04/003",
      date: new Date().toISOString(),
      returnType: 'damaged',
      notes: "Barang rusak dalam penyimpanan",
      status: 'complete',
      items: [
        {
          id: "item-003",
          productId: "3",
          productName: "Vitamin C 1000mg",
          productSku: "VTC1000",
          batch: "VTC-003",
          expiryDate: "2027-01-10",
          quantity: 3,
          unitPrice: 25000,
          subtotal: 75000,
          reason: "Tablet rapuh",
          condition: "damaged"
        }
      ],
      subtotal: 75000,
      tax: 0,
      discount: 0,
      total: 75000,
      approvedBy: "supervisor",
      approvedAt: new Date().toISOString(),
      createdBy: "admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  /**
   * Mendapatkan daftar retur barang
   */
  async getReturns(
    page = 1, 
    limit = 10, 
    filters?: { 
      startDate?: string, 
      endDate?: string, 
      supplierId?: string,
      status?: ReturnStatus,
      returnType?: ReturnType
    }
  ): Promise<{ data: InventoryReturn[], total: number, page: number, limit: number }> {
    // Mock data untuk development
    let filteredData = [...this.mockReturns];
    
    // Apply filters
    if (filters) {
      if (filters.startDate) {
        filteredData = filteredData.filter(ret => new Date(ret.date) >= new Date(filters.startDate!));
      }
      
      if (filters.endDate) {
        filteredData = filteredData.filter(ret => new Date(ret.date) <= new Date(filters.endDate!));
      }
      
      if (filters.supplierId) {
        filteredData = filteredData.filter(ret => ret.supplierId === filters.supplierId);
      }
      
      if (filters.status) {
        filteredData = filteredData.filter(ret => ret.status === filters.status);
      }
      
      if (filters.returnType) {
        filteredData = filteredData.filter(ret => ret.returnType === filters.returnType);
      }
    }
    
    // Simulate pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedData = filteredData.slice(startIndex, endIndex);
    
    return {
      data: paginatedData,
      total: filteredData.length,
      page,
      limit
    };
  }
  
  /**
   * Mendapatkan detail retur barang berdasarkan ID
   */
  async getReturnById(returnId: string): Promise<InventoryReturn | null> {
    // Mock data untuk development
    const returnData = this.mockReturns.find(ret => ret.id === returnId);
    return returnData || null;
  }
  
  /**
   * Membuat retur barang baru
   */
  async createReturn(returnData: Omit<InventoryReturn, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<InventoryReturn>> {
    // Mock response untuk development
    const newReturn: InventoryReturn = {
      id: `ret-${Date.now().toString(36)}`,
      ...returnData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Add to mock data
    this.mockReturns.push(newReturn);
    
    return {
      success: true,
      data: newReturn,
      message: 'Retur barang berhasil dibuat'
    };
  }
  
  /**
   * Mengupdate retur barang yang sudah ada
   */
  async updateReturn(returnId: string, updates: Partial<InventoryReturn>): Promise<ApiResponse<InventoryReturn>> {
    // Find return by ID
    const returnIndex = this.mockReturns.findIndex(ret => ret.id === returnId);
    
    if (returnIndex === -1) {
      return {
        success: false,
        data: {} as InventoryReturn,
        message: 'Retur barang tidak ditemukan'
      };
    }
    
    // Update return
    const updatedReturn: InventoryReturn = {
      ...this.mockReturns[returnIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    this.mockReturns[returnIndex] = updatedReturn;
    
    return {
      success: true,
      data: updatedReturn,
      message: 'Retur barang berhasil diupdate'
    };
  }
  
  /**
   * Menyetujui retur barang
   */
  async approveReturn(returnId: string, approvedBy: string): Promise<ApiResponse<InventoryReturn>> {
    // Find return by ID
    const returnIndex = this.mockReturns.findIndex(ret => ret.id === returnId);
    
    if (returnIndex === -1) {
      return {
        success: false,
        data: {} as InventoryReturn,
        message: 'Retur barang tidak ditemukan'
      };
    }
    
    // Check if return is in pending status
    if (this.mockReturns[returnIndex].status !== 'pending') {
      return {
        success: false,
        data: this.mockReturns[returnIndex],
        message: 'Retur barang tidak dapat disetujui karena status tidak pending'
      };
    }
    
    // Update return status
    const updatedReturn: InventoryReturn = {
      ...this.mockReturns[returnIndex],
      status: 'approved',
      approvedBy,
      approvedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.mockReturns[returnIndex] = updatedReturn;
    
    return {
      success: true,
      data: updatedReturn,
      message: 'Retur barang berhasil disetujui'
    };
  }
  
  /**
   * Menolak retur barang
   */
  async rejectReturn(returnId: string, reason: string): Promise<ApiResponse<InventoryReturn>> {
    // Find return by ID
    const returnIndex = this.mockReturns.findIndex(ret => ret.id === returnId);
    
    if (returnIndex === -1) {
      return {
        success: false,
        data: {} as InventoryReturn,
        message: 'Retur barang tidak ditemukan'
      };
    }
    
    // Check if return is in pending status
    if (this.mockReturns[returnIndex].status !== 'pending') {
      return {
        success: false,
        data: this.mockReturns[returnIndex],
        message: 'Retur barang tidak dapat ditolak karena status tidak pending'
      };
    }
    
    // Update return status
    const updatedReturn: InventoryReturn = {
      ...this.mockReturns[returnIndex],
      status: 'rejected',
      notes: this.mockReturns[returnIndex].notes 
        ? `${this.mockReturns[returnIndex].notes}\nAlasan penolakan: ${reason}` 
        : `Alasan penolakan: ${reason}`,
      updatedAt: new Date().toISOString()
    };
    
    this.mockReturns[returnIndex] = updatedReturn;
    
    return {
      success: true,
      data: updatedReturn,
      message: 'Retur barang berhasil ditolak'
    };
  }
  
  /**
   * Memproses retur barang yang sudah disetujui
   */
  async processReturn(returnId: string): Promise<ApiResponse<InventoryReturn>> {
    // Find return by ID
    const returnIndex = this.mockReturns.findIndex(ret => ret.id === returnId);
    
    if (returnIndex === -1) {
      return {
        success: false,
        data: {} as InventoryReturn,
        message: 'Retur barang tidak ditemukan'
      };
    }
    
    // Check if return is in approved status
    if (this.mockReturns[returnIndex].status !== 'approved') {
      return {
        success: false,
        data: this.mockReturns[returnIndex],
        message: 'Retur barang tidak dapat diproses karena status tidak approved'
      };
    }
    
    // Update return status
    const updatedReturn: InventoryReturn = {
      ...this.mockReturns[returnIndex],
      status: 'complete',
      updatedAt: new Date().toISOString()
    };
    
    this.mockReturns[returnIndex] = updatedReturn;
    
    return {
      success: true,
      data: updatedReturn,
      message: 'Retur barang berhasil diproses'
    };
  }
  

  
  /**
   * Generate nomor retur otomatis
   */
  generateReturnNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 9000) + 1000;
    
    return `RET/${year}/${month}/${random}`;
  }
  

}

// Singleton instance
export const inventoryReturnService = new InventoryReturnService();
