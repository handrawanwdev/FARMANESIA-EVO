/**
 * Types untuk fitur retur barang di modul inventory
 */

// Status retur barang
export type ReturnStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'complete' | 'cancelled';

// Tipe retur barang
export type ReturnType = 'supplier' | 'damaged' | 'expired' | 'other';

// Item retur barang
export interface ReturnItem {
  id?: string;
  productId: string;
  productName: string;
  productSku?: string;
  quantity: number;
  unitPrice: number;
  reason?: string;
  expiryDate?: string;
  batchNumber?: string;
  unit?: string;
}

// Retur barang (model lama)
export interface InventoryReturn {
  id?: string;
  returnNumber: string;
  supplierId: string;
  supplierName: string;
  status: ReturnStatus;
  returnDate: string;
  reason?: string;
  notes?: string;
  items: ReturnItem[];
  total: number;
  createdBy: string;
  createdAt?: string;
  updatedAt?: string;
  financeStatus?: string;
  financeReference?: string;
  returnType?: string;
}

// Retur barang (model baru untuk integrasi API)
export interface GoodsReturn {
  id: string;
  returnNumber: string;
  receiptId?: string;
  supplierId: string;
  supplierName: string;
  returnDate: string;
  status: ReturnStatus;
  subtotal: number;
  tax: number;
  total: number;
  reason?: string;
  notes?: string;
  approvedBy?: string;
  approvedAt?: string;
  items: ReturnItem[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  branchId?: string;
  branchName?: string;
  receipt?: any;
  auditLogs?: any[];
}

// Filter untuk pencarian retur
export interface ReturnFilter {
  status?: string;
  supplierId?: string;
  page?: number;
  limit?: number;
  searchQuery?: string;
  dateFrom?: string;
  dateTo?: string;
  fromDate?: string;
  toDate?: string;
  returnNumber?: string;
  sortBy?: string;
  sortOrder?: string;
  branchId?: string;
}

// Response Interface
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: any;
}
