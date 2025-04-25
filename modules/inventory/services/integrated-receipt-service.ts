import axios from 'axios';
import { 
  GoodsReceipt, 
  ReceiptItem, 
  ReceiptStatus, 
  FinanceStatus, 
  InventoryAdjustment, 
  PurchaseOrder 
} from '../types/receipt-types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.farmanesia.id/v1';

/**
 * Service terintegrasi untuk penerimaan barang
 * Menghubungkan modul-modul: purchasing, inventory, produk, stok, POS, finance, faktur
 */
export class IntegratedReceiptService {
  // Purchasing Integration
  
  /**
   * Mendapatkan daftar purchase order yang tersedia untuk penerimaan barang
   */
  async getPendingPurchaseOrders(): Promise<PurchaseOrder[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/purchasing/orders?status=approved`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching pending purchase orders:', error);
      throw error;
    }
  }
  
  /**
   * Mendapatkan detail purchase order berdasarkan ID
   */
  async getPurchaseOrderById(purchaseOrderId: string): Promise<PurchaseOrder> {
    try {
      const response = await axios.get(`${API_BASE_URL}/purchasing/orders/${purchaseOrderId}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error fetching purchase order ${purchaseOrderId}:`, error);
      throw error;
    }
  }
  
  /**
   * Mengupdate status purchase order
   */
  async updatePurchaseOrderStatus(purchaseOrderId: string, status: string): Promise<boolean> {
    try {
      await axios.patch(`${API_BASE_URL}/purchasing/orders/${purchaseOrderId}`, { status });
      return true;
    } catch (error) {
      console.error(`Error updating purchase order ${purchaseOrderId} status:`, error);
      throw error;
    }
  }
  
  // Inventory & Stock Integration
  
  /**
   * Memperbarui stok produk berdasarkan penerimaan barang
   */
  async updateInventoryStock(receiptItems: ReceiptItem[]): Promise<InventoryAdjustment[]> {
    try {
      const response = await axios.post(`${API_BASE_URL}/inventory/stock/update-batch`, { 
        items: receiptItems,
        source: 'goods_receipt',
        referenceType: 'receipt'
      });
      return response.data.data;
    } catch (error) {
      console.error('Error updating inventory stock:', error);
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
      await axios.post(`${API_BASE_URL}/inventory/stock/movements`, {
        sourceId: receiptId,
        sourceType: 'goods_receipt',
        movementType: 'in',
        items,
        notes
      });
      return true;
    } catch (error) {
      console.error('Error creating stock movement history:', error);
      throw error;
    }
  }
  
  // Finance & Faktur Integration
  
  /**
   * Membuat faktur pembelian di modul keuangan
   */
  async createPurchaseInvoice(receipt: GoodsReceipt): Promise<string> {
    try {
      const response = await axios.post(`${API_BASE_URL}/finance/invoices/purchase`, {
        receiptId: receipt.id,
        supplierId: receipt.supplierId,
        invoiceNumber: receipt.invoiceNumber,
        invoiceDate: receipt.date,
        dueDate: receipt.dueDate,
        amount: receipt.total,
        tax: receipt.tax,
        discount: receipt.discount,
        items: receipt.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
          taxAmount: item.taxAmount
        }))
      });
      return response.data.data.invoiceId;
    } catch (error) {
      console.error('Error creating purchase invoice:', error);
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
      await axios.patch(`${API_BASE_URL}/finance/invoices/${invoiceId}/payment-status`, {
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
      await axios.post(`${API_BASE_URL}/pos/products/update-pricing`, {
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
      const response = await axios.post(`${API_BASE_URL}/inventory/goods-receipts`, receipt);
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
      const response = await axios.patch(`${API_BASE_URL}/inventory/goods-receipts/${receiptId}`, updates);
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
      const queryParams = new URLSearchParams();
      queryParams.append('page', page.toString());
      queryParams.append('limit', limit.toString());
      
      if (filters) {
        if (filters.startDate) queryParams.append('startDate', filters.startDate);
        if (filters.endDate) queryParams.append('endDate', filters.endDate);
        if (filters.supplierId) queryParams.append('supplierId', filters.supplierId);
        if (filters.status) queryParams.append('status', filters.status);
      }
      
      const response = await axios.get(`${API_BASE_URL}/inventory/goods-receipts?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching goods receipts:', error);
      throw error;
    }
  }
  
  /**
   * Mendapatkan detail penerimaan barang berdasarkan ID
   */
  async getGoodsReceiptById(receiptId: string): Promise<GoodsReceipt> {
    try {
      const response = await axios.get(`${API_BASE_URL}/inventory/goods-receipts/${receiptId}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error fetching goods receipt ${receiptId}:`, error);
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
      // 1. Buat penerimaan barang baru
      const savedReceipt = await this.createGoodsReceipt(receipt);
      messages.push('✅ Penerimaan barang berhasil disimpan');
      
      // 2. Update stok inventori
      await this.updateInventoryStock(receipt.items);
      messages.push('✅ Stok produk berhasil diperbarui');
      
      // 3. Buat riwayat pergerakan stok
      await this.createStockMovementHistory(
        savedReceipt.id, 
        receipt.items, 
        `Penerimaan barang nomor: ${receipt.receiptNumber}`
      );
      messages.push('✅ Riwayat pergerakan stok berhasil dibuat');
      
      // 4. Buat faktur pembelian di finance
      const invoiceId = await this.createPurchaseInvoice(savedReceipt);
      messages.push(`✅ Faktur pembelian berhasil dibuat: ${invoiceId}`);
      
      // 5. Update status PO jika berasal dari PO
      if (receipt.purchaseOrderId) {
        await this.updatePurchaseOrderStatus(receipt.purchaseOrderId, 'received');
        messages.push('✅ Status Purchase Order berhasil diperbarui');
      }
      
      // 6. Update harga produk di POS
      const productUpdates = receipt.items.map(item => ({
        productId: item.productId,
        purchasePrice: item.unitPrice,
        // Hitung harga jual yang disarankan (+30% dari harga beli sebagai default margin)
        suggestedSellingPrice: Math.ceil(item.unitPrice * 1.3)
      }));
      
      await this.updatePOSProductPricing(productUpdates);
      messages.push('✅ Harga produk di POS berhasil diperbarui');
      
      return {
        success: true,
        receiptId: savedReceipt.id,
        invoiceId,
        messages
      };
    } catch (error) {
      console.error('Error processing goods receipt:', error);
      messages.push(`❌ Error: ${error.message}`);
      return {
        success: false,
        messages
      };
    }
  }
}

// Singleton instance
export const integratedReceiptService = new IntegratedReceiptService();
