import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { 
  ProductStock,
  BatchStock,
  StockMovement,
  ReceiptItem,
  ApiResponse,
  PaginatedResponse 
} from '../types/receipt-types';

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
const MOCK_PRODUCT_STOCKS: ProductStock[] = [
  {
    productId: 'prod-001',
    productName: 'Paracetamol 500mg',
    productSku: 'PCT-500',
    totalStock: 500,
    avgUnitPrice: 8000,
    batches: [
      {
        batchNumber: 'BATCH-001',
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 12)).toISOString(),
        quantity: 250,
        unitPrice: 7800,
        location: 'RAK-A1',
        lastUpdated: new Date().toISOString()
      },
      {
        batchNumber: 'BATCH-002',
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 18)).toISOString(),
        quantity: 250,
        unitPrice: 8200,
        location: 'RAK-A2',
        lastUpdated: new Date().toISOString()
      }
    ]
  },
  {
    productId: 'prod-002',
    productName: 'Amoxicillin 500mg',
    productSku: 'AMX-500',
    totalStock: 150,
    avgUnitPrice: 20000,
    batches: [
      {
        batchNumber: 'BATCH-003',
        expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 15)).toISOString(),
        quantity: 150,
        unitPrice: 20000,
        location: 'RAK-B1',
        lastUpdated: new Date().toISOString()
      }
    ]
  }
];

/**
 * Service untuk mengelola stok produk dan pergerakannya
 */
export class StockManagementService {
  
  /**
   * Mendapatkan informasi stok produk berdasarkan ID
   * @param productId ID produk
   * @returns Informasi stok produk
   */
  async getProductStock(productId: string): Promise<ProductStock | null> {
    try {
      // Gunakan mock data di development mode
      if (IS_DEVELOPMENT) {
        console.log(`[DEV] Mendapatkan stok produk ID: ${productId} dari mock data`);
        const mockProduct = MOCK_PRODUCT_STOCKS.find(p => p.productId === productId);
        return mockProduct || null;
      }
      
      // Panggil API untuk mendapatkan stok produk
      const response = await api.get<ApiResponse<ProductStock>>(`/inventory/stock/product/${productId}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error mengambil stok produk ${productId}:`, error);
      
      // Fallback ke mock data jika error
      if (IS_DEVELOPMENT) {
        const mockProduct = MOCK_PRODUCT_STOCKS.find(p => p.productId === productId);
        return mockProduct || null;
      }
      
      return null;
    }
  }
  
  /**
   * Mendapatkan informasi batch stok
   * @param productId ID produk
   * @param batchNumber Nomor batch
   * @returns Informasi batch
   */
  async getBatchStock(productId: string, batchNumber: string): Promise<BatchStock | null> {
    try {
      const productStock = await this.getProductStock(productId);
      if (!productStock) return null;
      
      const batch = productStock.batches.find(b => b.batchNumber === batchNumber);
      return batch || null;
    } catch (error) {
      console.error(`Error mengambil batch ${batchNumber} untuk produk ${productId}:`, error);
      return null;
    }
  }
  
  /**
   * Membuat pergerakan stok dari penerimaan barang
   * @param receiptId ID penerimaan barang
   * @param receiptNumber Nomor penerimaan
   * @param items Item yang diterima
   * @param warehouseId ID gudang
   * @returns Status keberhasilan
   */
  async createReceiptStockMovements(
    receiptId: string,
    receiptNumber: string,
    items: ReceiptItem[],
    warehouseId: string
  ): Promise<boolean> {
    try {
      // Gunakan mock data di development mode
      if (IS_DEVELOPMENT) {
        console.log(`[DEV] Membuat pergerakan stok untuk penerimaan: ${receiptNumber}`);
        console.log(`[DEV] ${items.length} item ditambahkan ke stok`);
        return true;
      }
      
      // Membuat array pergerakan stok
      const movements: StockMovement[] = items.map(item => ({
        id: uuidv4(),
        productId: item.productId,
        movementType: 'in',
        quantity: item.quantity,
        balance: 0, // Akan diupdate oleh backend
        sourceId: receiptId,
        sourceType: 'receipt',
        referenceNumber: receiptNumber,
        notes: `Penerimaan barang: ${receiptNumber}`,
        batch: item.batch,
        expiryDate: item.expiryDate,
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        branchId: warehouseId
      }));
      
      // Panggil API untuk membuat pergerakan stok
      await api.post('/inventory/stock/movements/bulk', { movements });
      return true;
    } catch (error) {
      console.error(`Error membuat pergerakan stok untuk penerimaan ${receiptNumber}:`, error);
      return false;
    }
  }
  
  /**
   * Cek ketersediaan stok batch
   * @param productId ID produk
   * @param batchNumber Nomor batch
   * @param quantity Jumlah yang dibutuhkan
   * @returns Status ketersediaan
   */
  async checkBatchAvailability(
    productId: string,
    batchNumber: string,
    quantity: number
  ): Promise<{ available: boolean; currentStock: number }> {
    try {
      const batch = await this.getBatchStock(productId, batchNumber);
      if (!batch) return { available: false, currentStock: 0 };
      
      return {
        available: batch.quantity >= quantity,
        currentStock: batch.quantity
      };
    } catch (error) {
      console.error(`Error mengecek ketersediaan batch ${batchNumber} untuk produk ${productId}:`, error);
      return { available: false, currentStock: 0 };
    }
  }
  
  /**
   * Mendapatkan riwayat pergerakan stok untuk produk
   * @param productId ID produk
   * @param page Halaman
   * @param limit Limit
   * @returns Daftar pergerakan stok
   */
  async getProductStockMovements(
    productId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<PaginatedResponse<StockMovement>> {
    try {
      // Gunakan mock data di development mode
      if (IS_DEVELOPMENT) {
        console.log(`[DEV] Mendapatkan pergerakan stok untuk produk ID: ${productId}`);
        return {
          success: true,
          data: [],
          pagination: {
            total: 0,
            page,
            limit,
            totalPages: 0
          }
        };
      }
      
      // Panggil API untuk mendapatkan riwayat pergerakan stok
      const response = await api.get<PaginatedResponse<StockMovement>>(
        `/inventory/stock/movements/product/${productId}?page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error) {
      console.error(`Error mengambil pergerakan stok untuk produk ${productId}:`, error);
      
      // Return empty paginated response if error
      return {
        success: false,
        data: [],
        pagination: {
          total: 0,
          page,
          limit,
          totalPages: 0
        },
        message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
  
  /**
   * Menghitung nilai stok produk (total dan per batch)
   * @param productId ID produk
   * @returns Informasi nilai stok
   */
  async calculateProductStockValue(
    productId: string
  ): Promise<{ totalValue: number; batchValues: { batchNumber: string; value: number }[] }> {
    try {
      const productStock = await this.getProductStock(productId);
      if (!productStock) {
        return { totalValue: 0, batchValues: [] };
      }
      
      const batchValues = productStock.batches.map(batch => ({
        batchNumber: batch.batchNumber,
        value: batch.quantity * batch.unitPrice
      }));
      
      const totalValue = batchValues.reduce((sum, item) => sum + item.value, 0);
      
      return { totalValue, batchValues };
    } catch (error) {
      console.error(`Error menghitung nilai stok untuk produk ${productId}:`, error);
      return { totalValue: 0, batchValues: [] };
    }
  }
}

// Singleton instance
export const stockManagementService = new StockManagementService();
