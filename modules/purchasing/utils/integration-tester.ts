import axios from 'axios';
import { PurchaseInvoice } from './finance-integration';
import { ProductSalesStatistics } from './pos-integration';
import { InventoryProduct } from './inventory-integration';

// Tipe untuk hasil testing integrasi
export interface IntegrationTestResult {
  success: boolean;
  module: 'purchasing' | 'inventory' | 'pos' | 'finance';
  endpoint: string;
  responseTime: number;
  error?: string;
  timestamp: Date;
}

// Tipe untuk hasil testing lengkap
export interface IntegrationTestSummary {
  overallSuccess: boolean;
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
  failedModules: string[];
  results: IntegrationTestResult[];
  timestamp: Date;
}

/**
 * Fungsi untuk menguji koneksi ke endpoint API
 */
const testEndpoint = async (
  endpoint: string, 
  module: 'purchasing' | 'inventory' | 'pos' | 'finance'
): Promise<IntegrationTestResult> => {
  const startTime = Date.now();
  try {
    const response = await axios.get(endpoint, { timeout: 5000 });
    const responseTime = Date.now() - startTime;
    
    return {
      success: response.status >= 200 && response.status < 300,
      module,
      endpoint,
      responseTime,
      timestamp: new Date()
    };
  } catch (error: any) {
    return {
      success: false,
      module,
      endpoint,
      responseTime: Date.now() - startTime,
      error: error?.message || 'Unknown error',
      timestamp: new Date()
    };
  }
};

/**
 * Fungsi untuk menguji alur data dari POS -> Purchasing
 * Verifikasi bahwa data produk terlaris dapat digunakan untuk rekomendasi pembelian
 */
export const testPOStoPurchasingFlow = async (): Promise<boolean> => {
  try {
    // 1. Dapatkan produk terlaris dari POS
    const posResponse = await axios.get('/api/pos/analytics/top-selling-products?limit=5');
    const topSellingProducts: ProductSalesStatistics[] = posResponse.data;
    
    if (!topSellingProducts || !Array.isArray(topSellingProducts) || topSellingProducts.length === 0) {
      console.error('Tidak dapat mendapatkan data produk terlaris dari POS');
      return false;
    }
    
    // 2. Gunakan data untuk rekomendasi pembelian
    const productIds = topSellingProducts.map(product => product.productId);
    const purchasingResponse = await axios.post('/api/purchasing/orders/optimize', { productIds });
    
    // 3. Verifikasi respon
    return purchasingResponse.status === 200 && Array.isArray(purchasingResponse.data);
  } catch (error: any) {
    console.error('Error dalam testing alur POS -> Purchasing:', error);
    return false;
  }
};

/**
 * Fungsi untuk menguji alur data dari Inventory -> Purchasing
 * Verifikasi bahwa data stok dapat digunakan untuk membuat pesanan pembelian
 */
export const testInventoryToPurchasingFlow = async (): Promise<boolean> => {
  try {
    // 1. Dapatkan produk dengan stok rendah dari Inventory
    const inventoryResponse = await axios.get('/api/inventory/products/low-stock');
    const lowStockProducts: InventoryProduct[] = inventoryResponse.data;
    
    if (!lowStockProducts || !Array.isArray(lowStockProducts) || lowStockProducts.length === 0) {
      console.error('Tidak dapat mendapatkan data produk stok rendah dari Inventory');
      return false;
    }
    
    // 2. Coba buat purchase order draft berdasarkan data stok rendah
    const poData = {
      supplierId: 'sup001', // ID supplier untuk testing
      items: lowStockProducts.map(product => ({
        productId: product.id,
        productName: product.name,
        quantity: Math.max(product.reorderPoint - product.stock, 10),
        unitPrice: product.purchasePrice || 1000
      }))
    };
    
    const purchasingResponse = await axios.post('/api/purchasing/orders', poData);
    
    // 3. Verifikasi respon
    return purchasingResponse.status === 200 && purchasingResponse.data.id;
  } catch (error: any) {
    console.error('Error dalam testing alur Inventory -> Purchasing:', error);
    return false;
  }
};

/**
 * Fungsi untuk menguji alur data dari Purchasing -> Finance
 * Verifikasi bahwa purchase order dapat dikonversi menjadi faktur
 */
export const testPurchasingToFinanceFlow = async (): Promise<boolean> => {
  try {
    // 1. Dapatkan purchase order terbaru
    const purchasingResponse = await axios.get('/api/purchasing/orders?limit=1&sortBy=created_at&sortOrder=desc');
    const recentPO = purchasingResponse.data?.data?.[0];
    
    if (!recentPO || !recentPO.id) {
      console.error('Tidak dapat mendapatkan purchase order terbaru');
      return false;
    }
    
    // 2. Coba buat faktur dari purchase order
    const invoiceData = {
      poId: recentPO.id,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // Jatuh tempo 30 hari
    };
    
    const financeResponse = await axios.post('/api/finance/purchase-invoices', invoiceData);
    
    // 3. Verifikasi respon
    return financeResponse.status === 201 && financeResponse.data.id;
  } catch (error: any) {
    console.error('Error dalam testing alur Purchasing -> Finance:', error);
    return false;
  }
};

/**
 * Fungsi utama untuk menjalankan semua test integrasi
 */
export const runIntegrationTests = async (): Promise<IntegrationTestSummary> => {
  // Daftar endpoint yang akan diuji
  const endpoints = [
    { url: '/api/purchasing/orders', module: 'purchasing' as const },
    { url: '/api/purchasing/suppliers', module: 'purchasing' as const },
    { url: '/api/inventory/products', module: 'inventory' as const },
    { url: '/api/inventory/stock', module: 'inventory' as const },
    { url: '/api/pos/analytics/product-sales', module: 'pos' as const },
    { url: '/api/pos/analytics/top-selling', module: 'pos' as const },
    { url: '/api/finance/purchase-invoices', module: 'finance' as const },
    { url: '/api/finance/summary', module: 'finance' as const }
  ];
  
  // Test koneksi ke semua endpoint
  const results: IntegrationTestResult[] = [];
  for (const endpoint of endpoints) {
    const result = await testEndpoint(endpoint.url, endpoint.module);
    results.push(result);
  }
  
  // Test alur data antar modul
  const posToPoFlow = await testPOStoPurchasingFlow();
  const inventoryToPoFlow = await testInventoryToPurchasingFlow();
  const poToFinanceFlow = await testPurchasingToFinanceFlow();
  
  // Tambahkan hasil test alur data
  if (!posToPoFlow) {
    results.push({
      success: false,
      module: 'pos',
      endpoint: 'POS -> Purchasing Flow',
      responseTime: 0,
      error: 'Alur data dari POS ke Purchasing gagal',
      timestamp: new Date()
    });
  }
  
  if (!inventoryToPoFlow) {
    results.push({
      success: false,
      module: 'inventory',
      endpoint: 'Inventory -> Purchasing Flow',
      responseTime: 0,
      error: 'Alur data dari Inventory ke Purchasing gagal',
      timestamp: new Date()
    });
  }
  
  if (!poToFinanceFlow) {
    results.push({
      success: false,
      module: 'finance',
      endpoint: 'Purchasing -> Finance Flow',
      responseTime: 0,
      error: 'Alur data dari Purchasing ke Finance gagal',
      timestamp: new Date()
    });
  }
  
  // Hitung hasil test
  const testsPassed = results.filter(r => r.success).length;
  const testsFailed = results.filter(r => !r.success).length;
  const failedModules = [...new Set(results.filter(r => !r.success).map(r => r.module))];
  
  // Buat ringkasan test
  return {
    overallSuccess: testsFailed === 0,
    testsRun: results.length,
    testsPassed,
    testsFailed,
    failedModules,
    results,
    timestamp: new Date()
  };
};

/**
 * Fungsi untuk memeriksa pembaruan data di komponen dashboard
 * Ini akan mengecek apakah data di semua modul diperbarui dengan benar
 */
export const verifyDashboardDataUpdates = async (): Promise<{
  success: boolean;
  updatedComponents: string[];
  failedComponents: string[];
}> => {
  try {
    // Kita akan memanggil beberapa endpoint yang digunakan dashboard
    // dan memastikan semua data tersedia dan dalam format yang benar
    
    // 1. Cek data low stock dari inventory
    const lowStockResponse = await axios.get('/api/inventory/products/low-stock');
    const lowStockValid = Array.isArray(lowStockResponse.data) && lowStockResponse.data.every(
      (item: any) => item.id && typeof item.stock === 'number'
    );
    
    // 2. Cek data top selling dari POS
    const topSellingResponse = await axios.get('/api/pos/analytics/top-selling');
    const topSellingValid = Array.isArray(topSellingResponse.data) && topSellingResponse.data.every(
      (item: any) => item.productId && typeof item.totalSold === 'number'
    );
    
    // 3. Cek data unpaid invoices dari finance
    const invoicesResponse = await axios.get('/api/finance/purchase-invoices/unpaid');
    const invoicesValid = Array.isArray(invoicesResponse.data) && invoicesResponse.data.every(
      (item: any) => item.id && item.totalAmount
    );
    
    // 4. Cek data financial summary dari finance
    const summaryResponse = await axios.get('/api/finance/summary');
    const summaryValid = summaryResponse.data && 
                         typeof summaryResponse.data.totalPayable === 'number' &&
                         typeof summaryResponse.data.budgetRemaining === 'number';
    
    // Buat daftar komponen yang berhasil dan gagal update
    const updatedComponents = [];
    const failedComponents = [];
    
    if (lowStockValid) updatedComponents.push('inventory-low-stock');
    else failedComponents.push('inventory-low-stock');
    
    if (topSellingValid) updatedComponents.push('pos-top-selling');
    else failedComponents.push('pos-top-selling');
    
    if (invoicesValid) updatedComponents.push('finance-unpaid-invoices');
    else failedComponents.push('finance-unpaid-invoices');
    
    if (summaryValid) updatedComponents.push('finance-summary');
    else failedComponents.push('finance-summary');
    
    return {
      success: failedComponents.length === 0,
      updatedComponents,
      failedComponents
    };
  } catch (error: any) {
    console.error('Error verifying dashboard data updates:', error);
    return {
      success: false,
      updatedComponents: [],
      failedComponents: ['all-components']
    };
  }
};
