/**
 * Types untuk integrasi penerimaan barang dengan semua modul terkait
 */

// Status penerimaan barang
export type ReceiptStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'complete';

// Status keuangan
export type FinanceStatus = 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled';

// Item penerimaan barang
export interface ReceiptItem {
  id: string;
  productId: string;
  productName: string;
  productSku?: string;
  batchNumber?: string;
  expiryDate: string;
  quantity: number;
  receivedQuantity?: number;
  unit?: string;
  unitPrice: number;
  subtotal: number;
  taxPercentage?: number;
  taxAmount?: number;
  discountPercentage?: number;
  discountAmount?: number;
  total: number;
  notes?: string;
  poItemId?: string;
}

// Penerimaan barang
export interface GoodsReceipt {
  id: string;
  receiptNumber: string;
  purchaseOrderId?: string;
  supplierId: string;
  supplierName: string;
  invoiceNumber?: string;
  date: Date | string;
  dueDate: Date | string;
  notes?: string;
  status: ReceiptStatus;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  approvedBy?: string;
  approvedAt?: Date | string;
  createdBy: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  financeStatus: FinanceStatus;
  paymentMethod?: string;
  paymentReference?: string;
  paymentDate?: Date | string;
  branch?: string;
  branchId?: string;
}

// Purchase Order
export interface PurchaseOrderItem {
  id: string;
  productId: string;
  productName: string;
  productSku?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  tax?: number;
  discount?: number;
  total: number;
  unit?: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: Date | string;
  expectedDeliveryDate: Date | string;
  status: 'draft' | 'pending' | 'approved' | 'ordered' | 'received' | 'cancelled';
  items: PurchaseOrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes?: string;
  approvedBy?: string;
  approvedAt?: Date | string;
  createdBy: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  term?: string;
  branch?: string;
  branchId?: string;
}

// Inventory
export interface InventoryAdjustment {
  id: string;
  productId: string;
  adjustmentType: 'in' | 'out';
  previousStock: number;
  newStock: number;
  adjustmentQuantity: number;
  reason: string;
  referenceId: string;
  referenceType: string;
  createdBy: string;
  createdAt: Date | string;
  batch?: string;
}

// Finance
export interface PurchaseInvoice {
  id: string;
  invoiceNumber: string;
  referenceId: string;
  referenceType: string;
  invoiceDate: Date | string;
  dueDate: Date | string;
  supplierId: string;
  supplierName: string;
  amount: number;
  tax: number;
  discount: number;
  total: number;
  status: FinanceStatus;
  paymentMethod?: string;
  paymentReference?: string;
  paymentDate?: Date | string;
  notes?: string;
  createdBy: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// Product Price Update
export interface ProductPriceUpdate {
  productId: string;
  purchasePrice: number;
  sellingPrice?: number;
  suggestedSellingPrice?: number;
  margin?: number;
  marginPercentage?: number;
  effectiveDate?: Date | string;
  updatedBy: string;
  updatedAt: Date | string;
}

// Stock Movement
export interface StockMovement {
  id: string;
  productId: string;
  movementType: 'in' | 'out' | 'adjustment';
  quantity: number;
  balance: number;
  sourceId: string;
  sourceType: string;
  referenceNumber: string;
  notes?: string;
  batch?: string;
  expiryDate?: Date | string;
  createdBy: string;
  createdAt: Date | string;
  branchId?: string;
}

// Response Interface
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: any;
}

// Integration Status Interface
export interface IntegrationStatus {
  inventory: boolean;
  stockMovement: boolean;
  finance: boolean;
  purchaseOrder: boolean;
  pos: boolean;
  invoiceId?: string;
  invoiceNumber?: string;
  errors?: {
    inventory?: string;
    stockMovement?: string;
    finance?: string;
    purchaseOrder?: string;
    pos?: string;
  };
}

// API Pagination Response
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  message?: string;
}

// Process Receipt Response
export interface ProcessReceiptResponse {
  success: boolean;
  receiptId?: string;
  invoiceId?: string;
  messages: string[];
  integration?: IntegrationStatus;
}

// Batch Stock Information
export interface BatchStock {
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  unitPrice: number;
  location?: string;
  lastUpdated: string;
}

// Product Stock Information
export interface ProductStock {
  productId: string;
  productName: string;
  productSku: string;
  totalStock: number;
  avgUnitPrice: number;
  batches: BatchStock[];
}
