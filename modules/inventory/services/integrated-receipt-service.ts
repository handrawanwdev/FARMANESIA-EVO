import axios from 'axios';
import { 
  GoodsReceipt, 
  ReceiptItem, 
  ReceiptStatus, 
  FinanceStatus, 
  InventoryAdjustment, 
  PurchaseOrder 
} from '../types/receipt-types';
import supplierService, { Supplier } from '../../../services/supplier-service';
import productService from '../../../services/api/productService';
import { ProductWithSKU } from '../../../types/inventory';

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

// Hook untuk response dengan error handling
api.interceptors.response.use(
  response => response,
  error => {
    // Tangani error 401 (Unauthorized)
    if (error.response && error.response.status === 401) {
      // Redirect ke halaman login jika di client-side
      if (typeof window !== 'undefined') {
        console.log('Session expired. Redirecting to login page...');
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Mock data for development mode
// Mock purchase order data for development mode
const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'po-001',
    poNumber: 'PO-2025-001',
    supplierId: 'sup-001',
    supplierName: 'PT Kimia Farma',
    orderDate: new Date().toISOString(),
    expectedDeliveryDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString(),
    status: 'approved',
    items: [
      {
        id: 'poi-001',
        productId: 'prod-001',
        productName: 'Paracetamol 500mg',
        productSku: 'PCT-500',
        quantity: 100,
        unitPrice: 8000,
        unit: 'tab',
        subtotal: 800000,
        tax: 0,
        discount: 0,
        total: 800000
      },
      {
        id: 'poi-002',
        productId: 'prod-002',
        productName: 'Amoxicillin 500mg',
        productSku: 'AMX-500',
        quantity: 50,
        unitPrice: 20000,
        unit: 'tab',
        subtotal: 1000000,
        tax: 0,
        discount: 0,
        total: 1000000
      }
    ],
    subtotal: 1800000,
    tax: 0,
    discount: 0,
    total: 1800000,
    notes: 'Stok bulan April',
    createdBy: 'user-001',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'po-002',
    poNumber: 'PO-2025-002',
    supplierId: 'sup-002',
    supplierName: 'PT Dexa Medica',
    orderDate: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(),
    expectedDeliveryDate: new Date(new Date().setDate(new Date().getDate() + 4)).toISOString(),
    status: 'approved',
    items: [
      {
        id: 'poi-003',
        productId: 'prod-003',
        productName: 'Vitamin C 1000mg',
        productSku: 'VTC-1000',
        quantity: 200,
        unitPrice: 3500,
        unit: 'tab',
        subtotal: 700000,
        tax: 0,
        discount: 0,
        total: 700000
      },
      {
        id: 'poi-004',
        productId: 'prod-004',
        productName: 'Vitamin B Complex',
        productSku: 'VTB-001',
        quantity: 150,
        unitPrice: 5000,
        unit: 'tab',
        subtotal: 750000,
        tax: 0,
        discount: 0,
        total: 750000
      }
    ],
    subtotal: 1450000,
    tax: 0,
    discount: 0,
    total: 1450000,
    notes: 'Pesanan vitamin',
    createdBy: 'user-002',
    createdAt: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(),
    updatedAt: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(),
  },
  {
    id: 'po-003',
    poNumber: 'PO-2025-003',
    supplierId: 'sup-003',
    supplierName: 'PT Kalbe Farma',
    orderDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
    expectedDeliveryDate: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString(),
    status: 'approved',
    items: [
      {
        id: 'poi-005',
        productId: 'prod-005',
        productName: 'Antasida DOEN',
        productSku: 'ATD-001',
        quantity: 100,
        unitPrice: 2500,
        unit: 'botol',
        subtotal: 250000,
        tax: 0,
        discount: 0,
        total: 250000
      },
      {
        id: 'poi-006',
        productId: 'prod-006',
        productName: 'Loperamide 2mg',
        productSku: 'LPM-002',
        quantity: 300,
        unitPrice: 2000,
        unit: 'tab',
        subtotal: 600000,
        tax: 0,
        discount: 0,
        total: 600000
      },
      {
        id: 'poi-007',
        productId: 'prod-007',
        productName: 'OBH Combi 100ml',
        productSku: 'OBH-100',
        quantity: 50,
        unitPrice: 3400,
        unit: 'botol',
        subtotal: 170000,
        tax: 0,
        discount: 0,
        total: 170000
      }
    ],
    subtotal: 1020000,
    tax: 0,
    discount: 0,
    total: 1020000,
    notes: 'Order obat rutin',
    createdBy: 'user-001',
    createdAt: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
    updatedAt: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
  }
];

// Mock goods receipt data for development mode
const MOCK_GOODS_RECEIPTS: GoodsReceipt[] = [
  {
    id: 'gr-001',
    receiptNumber: 'GR-2025-001',
    purchaseOrderId: 'po-001',
    supplierId: 'sup-001',
    supplierName: 'PT Kimia Farma',
    date: new Date().toISOString(),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
    status: 'complete',
    subtotal: 4750000,
    tax: 500000,
    discount: 0,
    total: 5250000,
    financeStatus: 'paid',
    notes: 'Penerimaan rutin bulan April',
    items: [
      {
        id: 'gri-001',
        productId: 'prod-001',
        productName: 'Paracetamol 500mg',
        batchNumber: 'BTH-001-APR25',
        expiryDate: new Date(2026, 3, 15).toISOString(),
        quantity: 100,
        unitPrice: 8000,
        subtotal: 800000,
        taxAmount: 0,
        discountAmount: 0,
        total: 800000
      },
      {
        id: 'gri-002',
        productId: 'prod-002',
        productName: 'Amoxicillin 500mg',
        batchNumber: 'BTH-002-APR25',
        expiryDate: new Date(2026, 5, 20).toISOString(),
        quantity: 50,
        unitPrice: 20000,
        subtotal: 1000000,
        taxAmount: 0,
        discountAmount: 0,
        total: 1000000
      }
    ],
    createdBy: 'user-001',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'gr-002',
    receiptNumber: 'GR-2025-002',
    purchaseOrderId: 'po-002',
    supplierId: 'sup-002',
    supplierName: 'PT Dexa Medica',
    date: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString(),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 23)).toISOString(),
    status: 'pending',
    subtotal: 3100000,
    tax: 350000,
    discount: 0,
    total: 3450000,
    financeStatus: 'pending',
    notes: 'Pesanan vitamin dan suplemen',
    items: [
      {
        id: 'gri-003',
        productId: 'prod-003',
        productName: 'Vitamin C 1000mg',
        batchNumber: 'BTH-003-APR25',
        expiryDate: new Date(2026, 8, 10).toISOString(),
        quantity: 200,
        unitPrice: 3500,
        subtotal: 700000,
        taxAmount: 0,
        discountAmount: 0,
        total: 700000
      }
    ],
    createdBy: 'user-002',
    createdAt: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString(),
    updatedAt: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString(),
  }
];

/**
 * Service terintegrasi untuk penerimaan barang
 * Menghubungkan modul-modul: purchasing, inventory, produk, stok, POS, finance, faktur
 */
export class IntegratedReceiptService {
  // Product Integration

  /**
   * Mencari produk berdasarkan kriteria pencarian
   */
  async searchProducts(params: { 
    search?: string; 
    category?: string; 
    page?: number; 
    limit?: number; 
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    try {
      const result = await productService.searchProducts(params);
      return {
        products: result.products,
        pagination: result.pagination,
        isFallback: result.isFallback
      };
    } catch (error: unknown) {
      console.error('Error searching products:', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  /**
   * Mendapatkan produk berdasarkan ID
   */
  async getProductById(productId: string): Promise<ProductWithSKU | null> {
    try {
      return await productService.getProductById(productId);
    } catch (error: unknown) {
      console.error(`Error fetching product ${productId}:`, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  /**
   * Mendapatkan produk berdasarkan SKU
   */
  async getProductBySku(sku: string): Promise<ProductWithSKU | null> {
    try {
      return await productService.getProductBySku(sku);
    } catch (error: unknown) {
      console.error(`Error fetching product with SKU ${sku}:`, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }
  
  // Supplier Integration
  
  /**
   * Mendapatkan daftar supplier dengan pagination dan search
   */
  async getSuppliers(params?: { 
    page?: number; 
    limit?: number; 
    search?: string; 
    status?: string;
  }): Promise<{ suppliers: Supplier[], pagination: any, isFallback?: boolean }> {
    try {
      // Use supplier service to fetch suppliers
      const result = await supplierService.getSuppliers(params || {});
      return {
        suppliers: result.suppliers,
        pagination: result.pagination,
        isFallback: result.isFallback
      };
    } catch (error: unknown) {
      console.error('Error fetching suppliers:', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }
  
  /**
   * Mendapatkan detail supplier berdasarkan ID
   */
  async getSupplierById(supplierId: string): Promise<Supplier> {
    try {
      // Use supplier service to fetch supplier detail
      return await supplierService.getSupplierById(supplierId);
    } catch (error: unknown) {
      console.error(`Error fetching supplier ${supplierId}:`, error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }
  
  // Purchasing Integration
  
  /**
   * Mendapatkan daftar purchase order yang tersedia untuk penerimaan barang
   */
  async getPendingPurchaseOrders(): Promise<PurchaseOrder[]> {
    try {
      // Use mock data in development mode
      if (IS_DEVELOPMENT) {
        console.log('Using mock data for pending purchase orders in development mode');
        // Filter to only return approved orders
        return MOCK_PURCHASE_ORDERS.filter(order => order.status === 'approved');
      }
      
      const response = await api.get('/purchasing/orders?status=approved');
      return response.data.data;
    } catch (error: unknown) {
      console.error('Error fetching pending purchase orders:', error instanceof Error ? error.message : 'Unknown error');
      
      // Fallback to mock data if API request fails
      console.log('Falling back to mock purchase order data due to API error');
      return MOCK_PURCHASE_ORDERS.filter(order => order.status === 'approved');
    }
  }
  
  /**
   * Mendapatkan detail purchase order berdasarkan ID
   */
  async getPurchaseOrderById(purchaseOrderId: string): Promise<PurchaseOrder> {
    try {
      // Use mock data in development mode
      if (IS_DEVELOPMENT) {
        console.log(`Using mock data for purchase order ID ${purchaseOrderId} in development mode`);
        const purchaseOrder = MOCK_PURCHASE_ORDERS.find(po => po.id === purchaseOrderId);
        
        if (purchaseOrder) {
          console.log("Found PO:", purchaseOrderId);
          console.log("PO items count:", purchaseOrder.items.length);
          console.log("First item:", JSON.stringify(purchaseOrder.items[0], null, 2));
          return purchaseOrder;
        } else {
          throw new Error(`Purchase order with ID ${purchaseOrderId} not found in mock data`);
        }
      }
      
      const response = await api.get(`/purchasing/orders/${purchaseOrderId}`);
      return response.data.data;
    } catch (error: unknown) {
      console.error(`Error fetching purchase order ${purchaseOrderId}:`, error instanceof Error ? error.message : 'Unknown error');
      
      // Fallback to mock data if API request fails
      if (IS_DEVELOPMENT) {
        const purchaseOrder = MOCK_PURCHASE_ORDERS.find(po => po.id === purchaseOrderId);
        if (purchaseOrder) {
          return purchaseOrder;
        }
      }
      
      throw error;
    }
  }
  
  /**
   * Mengupdate status purchase order
   */
  async updatePurchaseOrderStatus(purchaseOrderId: string, status: string): Promise<boolean> {
    try {
      // Handle in development mode
      if (IS_DEVELOPMENT) {
        console.log(`Using mock data to update purchase order ID ${purchaseOrderId} status to ${status} in development mode`);
        // In a real implementation, we would update the mock data here
        return true;
      }
      
      await api.patch(`/purchasing/orders/${purchaseOrderId}/status`, { status });
      return true;
    } catch (error: unknown) {
      console.error(`Error updating purchase order ${purchaseOrderId} status:`, error instanceof Error ? error.message : 'Unknown error');
      
      // For development mode, pretend the update was successful
      if (IS_DEVELOPMENT) {
        return true;
      }
      
      throw error;
    }
  }
  
  // Inventory & Stock Integration
  
  /**
   * Memperbarui stok produk berdasarkan penerimaan barang
   */
  async updateInventoryStock(receiptItems: ReceiptItem[]): Promise<InventoryAdjustment[]> {
    try {
      // Use mock data in development mode
      if (IS_DEVELOPMENT) {
        console.log('Using mock data for inventory stock update in development mode');
        
        // Create mock adjustments as response
        return receiptItems.map(item => ({
          id: `adj-${Math.random().toString(36).substring(2, 10)}`,
          productId: item.productId,
          adjustmentType: 'in',
          previousStock: 0, // Mock value
          newStock: item.quantity, // Mock value
          adjustmentQuantity: item.quantity,
          reason: 'goods_receipt',
          referenceId: item.id,
          referenceType: 'receipt_item',
          batchNumber: item.batchNumber,
          createdBy: 'system',
          createdAt: new Date().toISOString()
        }));
      }
      
      const response = await api.post('/inventory/stock/bulk-adjust', {
        items: receiptItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          adjustmentType: 'in',
          reason: 'goods_receipt',
          batchNumber: item.batchNumber,
          expiryDate: item.expiryDate
        }))
      });
      
      return response.data.data;
    } catch (error: unknown) {
      console.error('Error updating inventory stock:', error instanceof Error ? error.message : 'Unknown error');
      
      // Fallback to mock data if API request fails
      if (IS_DEVELOPMENT) {
        console.log('Falling back to mock inventory adjustment data due to API error');
        
        return receiptItems.map(item => ({
          id: `adj-${Math.random().toString(36).substring(2, 10)}`,
          productId: item.productId,
          adjustmentType: 'in',
          previousStock: 0, // Mock value
          newStock: item.quantity, // Mock value
          adjustmentQuantity: item.quantity,
          reason: 'goods_receipt',
          referenceId: item.id,
          referenceType: 'receipt_item',
          batchNumber: item.batchNumber,
          createdBy: 'system',
          createdAt: new Date().toISOString()
        }));
      }
      
      throw error;
    }
  }
  
  /**
   * Membuat riwayat pergerakan stok
   */
  async createStockMovementHistory(
    receiptId: string, 
    items: ReceiptItem[], 
    notes: string
  ): Promise<boolean> {
    try {
      // Use mock data in development mode
      if (IS_DEVELOPMENT) {
        console.log('Using mock data for stock movement history in development mode');
        // In a real implementation, we would create and store the stock movement history
        return true;
      }
      
      await api.post('/inventory/stock/movements', {
        referenceId: receiptId,
        referenceType: 'goods_receipt',
        notes,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          movementType: 'in',
          batchNumber: item.batchNumber,
          expiryDate: item.expiryDate
        }))
      });
      
      return true;
    } catch (error: unknown) {
      console.error('Error creating stock movement history:', error instanceof Error ? error.message : 'Unknown error');
      
      // Fallback for development mode
      if (IS_DEVELOPMENT) {
        console.log('Falling back to mock stock movement history due to API error');
        return true;
      }
      
      throw error;
    }
  }
  
  // Finance & Faktur Integration
  
  /**
   * Membuat faktur pembelian di modul keuangan
   */
  async createPurchaseInvoice(receipt: GoodsReceipt): Promise<string> {
    try {
      // Use mock data in development mode
      if (IS_DEVELOPMENT) {
        console.log('Using mock data for purchase invoice creation in development mode');
        // Generate a fake invoice ID
        const mockInvoiceId = `inv-${Math.random().toString(36).substring(2, 10)}`;
        return mockInvoiceId;
      }
      
      const response = await api.post('/finance/purchase-invoices', {
        receiptId: receipt.id,
        supplierId: receipt.supplierId,
        amount: receipt.subtotal,
        tax: receipt.tax,
        discount: receipt.discount,
        total: receipt.total,
        dueDate: receipt.dueDate,
        notes: receipt.notes
      });
      
      return response.data.data.id;
    } catch (error: unknown) {
      console.error('Error creating purchase invoice:', error instanceof Error ? error.message : 'Unknown error');
      
      // Fallback for development mode
      if (IS_DEVELOPMENT) {
        console.log('Falling back to mock invoice data due to API error');
        const mockInvoiceId = `inv-${Math.random().toString(36).substring(2, 10)}`;
        return mockInvoiceId;
      }
      
      throw error;
    }
  }
  
  /**
   * Mengupdate status pembayaran faktur
   */
  async updateInvoicePaymentStatus(
    invoiceId: string, 
    paymentStatus: FinanceStatus
  ): Promise<boolean> {
    try {
      await api.patch(`/finance/invoices/${invoiceId}/payment-status`, {
        status: paymentStatus
      });
      return true;
    } catch (error) {
      console.error(`Error updating invoice ${invoiceId} payment status:`, error);
      throw error;
    }
  }
  
  // POS Integration
  
  /**
   * Memperbarui harga beli dan jual produk di POS
   */
  async updatePOSProductPricing(
    productUpdates: { 
      productId: string, 
      purchasePrice: number, 
      suggestedSellingPrice?: number 
    }[]
  ): Promise<boolean> {
    try {
      await api.post('/pos/products/update-pricing', {
        updates: productUpdates
      });
      return true;
    } catch (error) {
      console.error('Error updating POS product pricing:', error);
      throw error;
    }
  }
  
  // Core Receipt Operations
  
  /**
   * Membuat penerimaan barang baru
   */
  async createGoodsReceipt(receipt: GoodsReceipt): Promise<GoodsReceipt> {
    try {
      const response = await api.post('/inventory/goods-receipts', receipt);
      return response.data.data;
    } catch (error) {
      console.error('Error creating goods receipt:', error);
      throw error;
    }
  }
  
  /**
   * Mengupdate penerimaan barang yang sudah ada
   */
  async updateGoodsReceipt(receiptId: string, updates: Partial<GoodsReceipt>): Promise<GoodsReceipt> {
    try {
      const response = await api.patch(`/inventory/goods-receipts/${receiptId}`, updates);
      return response.data.data;
    } catch (error) {
      console.error(`Error updating goods receipt ${receiptId}:`, error);
      throw error;
    }
  }
  
  /**
   * Mendapatkan semua penerimaan barang
   */
  async getAllGoodsReceipts(
    page = 1, 
    limit = 10, 
    filters?: { 
      startDate?: string, 
      endDate?: string, 
      supplierId?: string,
      status?: ReceiptStatus
    }
  ): Promise<{ data: GoodsReceipt[], total: number, page: number, limit: number }> {
    try {
      // Use mock data in development mode or when API is unreachable
      if (IS_DEVELOPMENT) {
        console.log('Using mock data for goods receipts in development mode');
        let filteredData = [...MOCK_GOODS_RECEIPTS];
        
        // Apply filters if provided
        if (filters) {
          if (filters.supplierId) {
            filteredData = filteredData.filter(receipt => receipt.supplierId === filters.supplierId);
          }
          
          if (filters.status) {
            filteredData = filteredData.filter(receipt => receipt.status === filters.status);
          }
          
          if (filters.startDate && filters.endDate) {
            const startDate = new Date(filters.startDate).getTime();
            const endDate = new Date(filters.endDate).getTime();
            
            filteredData = filteredData.filter(receipt => {
              const receiptDate = new Date(receipt.date).getTime();
              return receiptDate >= startDate && receiptDate <= endDate;
            });
          }
        }
        
        // Calculate pagination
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
      
      // If not in development mode, use actual API
      const queryParams = new URLSearchParams();
      queryParams.append('page', page.toString());
      queryParams.append('limit', limit.toString());
      
      if (filters) {
        if (filters.startDate) queryParams.append('startDate', filters.startDate);
        if (filters.endDate) queryParams.append('endDate', filters.endDate);
        if (filters.supplierId) queryParams.append('supplierId', filters.supplierId);
        if (filters.status) queryParams.append('status', filters.status);
      }
      
      const response = await api.get(`/inventory/goods-receipts?${queryParams.toString()}`);
      
      return response.data;
    } catch (error: unknown) {
      console.error('Error fetching goods receipts:', error instanceof Error ? error.message : 'Unknown error');
      // Fallback to mock data if API request fails
      console.log('Falling back to mock data due to API error');
      
      return {
        data: MOCK_GOODS_RECEIPTS,
        total: MOCK_GOODS_RECEIPTS.length,
        page: 1,
        limit: 10
      };
    }
  }
  
  /**
   * Mendapatkan detail penerimaan barang berdasarkan ID
   */
  async getGoodsReceiptById(receiptId: string): Promise<GoodsReceipt> {
    try {
      // Use mock data in development mode or when API is unreachable
      if (IS_DEVELOPMENT) {
        console.log(`Using mock data for goods receipt ID ${receiptId} in development mode`);
        const receipt = MOCK_GOODS_RECEIPTS.find(r => r.id === receiptId);
        
        if (receipt) {
          return receipt;
        } else {
          throw new Error(`Receipt with ID ${receiptId} not found in mock data`);
        }
      }
      
      const response = await api.get(`/inventory/goods-receipts/${receiptId}`);
      return response.data.data;
    } catch (error: unknown) {
      console.error(`Error fetching goods receipt with ID ${receiptId}:`, error instanceof Error ? error.message : 'Unknown error');
      
      // Fallback to mock data if API request fails
      if (IS_DEVELOPMENT) {
        const receipt = MOCK_GOODS_RECEIPTS.find(r => r.id === receiptId);
        if (receipt) {
          return receipt;
        }
      }
      
      throw error;
    }
  }
  
  /**
   * Memproses penerimaan barang secara menyeluruh dengan integrasi ke semua modul
   */
  async processCompleteGoodsReceipt(receipt: GoodsReceipt): Promise<{
    success: boolean;
    receiptId?: string;
    invoiceId?: string;
    messages: string[];
  }> {
    const messages: string[] = [];
    try {
      if (IS_DEVELOPMENT && !API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1')) {
        console.log('Menggunakan mock data di development mode');
        // Simulasikan proses dengan mock data
        messages.push('✅ Penerimaan barang berhasil disimpan (simulasi)');
        messages.push('✅ Stok produk berhasil diperbarui (simulasi)');
        messages.push('✅ Riwayat pergerakan stok berhasil dibuat (simulasi)');
        messages.push('✅ Faktur pembelian berhasil dibuat: INV-001 (simulasi)');
        
        if (receipt.purchaseOrderId) {
          messages.push('✅ Status Purchase Order berhasil diperbarui (simulasi)');
        }
        
        messages.push('✅ Harga produk di POS berhasil diperbarui (simulasi)');
        
        return {
          success: true,
          receiptId: 'gr-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
          invoiceId: 'inv-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
          messages
        };
      }
      
      // Langkah 1: Buat penerimaan barang baru
      const response = await api.post('/inventory/receipts', receipt);
      const savedReceipt = response.data.data;
      messages.push('✅ Penerimaan barang berhasil disimpan');
      
      // Apabila proses penerimaan menggunakan endpoint integratif, semua langkah berikut
      // seharusnya sudah ditangani oleh backend, kita hanya perlu mengecek statusnya

      // Verifikasi status integrasi
      const integrationStatus = response.data.integration || {};
      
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
        messages.push(`✅ Faktur pembelian berhasil dibuat: ${integrationStatus.invoiceNumber || 'N/A'}`);
      } else {
        messages.push('⚠️ Pembuatan faktur di sistem keuangan gagal atau tidak dilakukan');
      }
      
      if (receipt.purchaseOrderId) {
        if (integrationStatus.purchaseOrder) {
          messages.push('✅ Status Purchase Order berhasil diperbarui');
        } else {
          messages.push('⚠️ Pembaruan status Purchase Order gagal atau tidak dilakukan');
        }
      }
      
      if (integrationStatus.pos) {
        messages.push('✅ Harga produk di POS berhasil diperbarui');
      } else {
        messages.push('⚠️ Pembaruan harga produk di POS gagal atau tidak dilakukan');
      }
      
      return {
        success: true,
        receiptId: savedReceipt.id,
        invoiceId: integrationStatus.invoiceId,
        messages
      };
    } catch (error: unknown) {
      console.error('Error processing goods receipt:', error);
      
      let errorMessage = 'Terjadi kesalahan saat memproses penerimaan barang';
      if (error instanceof Error) {
        errorMessage = `Error: ${error.message}`;
      } else if (axios.isAxiosError(error) && error.response) {
        // Handle Axios error dengan response
        errorMessage = `Server Error (${error.response.status}): ${
          error.response.data?.message || error.message
        }`;
        
        // Log respons lengkap untuk debugging
        console.error('Server response:', error.response.data);
      }
      
      messages.push(`❌ ${errorMessage}`);
      
      return {
        success: false,
        messages
      };
    }
  }
}

// Singleton instance
export const integratedReceiptService = new IntegratedReceiptService();
