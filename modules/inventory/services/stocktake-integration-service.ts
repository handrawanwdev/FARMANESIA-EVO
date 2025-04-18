import { StocktakeItem, StocktakeSession } from './stocktake-service';
import { sampleStockMovements } from '../pos-integration/stock-data';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

// Extended StocktakeItem interface with required properties for POS integration
interface ExtendedStocktakeItem extends StocktakeItem {
  stocktakeId: string;
  countedQuantity: number;
  locationId: string; // Make locationId required to match StocktakeItem
}

// Interface untuk stok di POS
export interface POSStockData {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  locationId: string;
  transactionId?: string;
  updatedAt: Date;
}

// Interface untuk menghubungkan stocktake dengan modul finance
export interface StocktakeFinanceData {
  stocktakeId: string;
  totalValue: number;
  valueVariance: number;
  costCenter: string;
  affectedAccounts: {
    accountId: string;
    accountName: string;
    amount: number;
    isDebit: boolean;
  }[];
  createdAt: Date;
  updatedBy: string;
}

// Interface untuk menghubungkan stocktake dengan data purchasing
export interface StocktakePurchasingData {
  stocktakeId: string;
  relatedPurchaseOrders: {
    poId: string;
    poNumber: string;
    poDate: Date;
    supplierId: string;
    supplierName: string;
    affectedProducts: {
      productId: string;
      quantity: number;
    }[];
  }[];
}

// Interface untuk notification yang berhubungan dengan stocktake
export interface StocktakeNotification {
  id: string;
  stocktakeId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  createdAt: Date;
  isRead: boolean;
  targetUsers: string[];
}

/**
 * Mengambil data stok terbaru dari modul POS
 * untuk digunakan dalam stocktake
 */
export const getPOSStockData = async (
  productIds?: string[]
): Promise<POSStockData[]> => {
  try {
    // Build query parameters
    const queryParams = productIds?.length ? 
      `?${productIds.map(id => `productId=${encodeURIComponent(id)}`).join('&')}` : '';
    
    // Make API call to POS stock endpoint
    const response = await fetch(`/api/pos/stock${queryParams}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Error fetching POS stock data: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Map API response to POSStockData format
    return data.map((item: any) => ({
      productId: item.productId,
      productName: item.productName,
      sku: item.sku || item.productId,
      quantity: item.quantity,
      locationId: item.locationId || item.branchId,
      transactionId: item.transactionId || item.referenceId,
      updatedAt: new Date(item.updatedAt || item.date)
    }));
  } catch (error) {
    console.error('Error fetching POS stock data:', error);
    
    // Fallback to sample data if API fails
    const posStockData: POSStockData[] = sampleStockMovements.map((movement: any) => ({
      productId: movement.productId,
      productName: movement.productName,
      sku: movement.productId,
      quantity: movement.stockAfter,
      locationId: movement.branchId,
      transactionId: movement.referenceId,
      updatedAt: new Date(movement.date)
    }));

    // Filter based on productIds if provided
    if (productIds && productIds.length > 0) {
      return posStockData.filter(item => 
        productIds.includes(item.productId)
      );
    }

    return posStockData;
  }
};

/**
 * Memperbarui data stok di modul POS setelah stocktake
 */
export const updatePOSStock = async (
  stocktakeItems: StocktakeItem[]
): Promise<boolean> => {
  try {
    // Prepare data for API call
    const payload = (stocktakeItems as ExtendedStocktakeItem[]).map(item => ({
      productId: item.productId,
      adjustedQuantity: item.countedQuantity,
      locationId: item.locationId || '',
      notes: `Stock adjustment from stocktake ${item.stocktakeId}`,
      referenceId: item.stocktakeId
    }));
    
    // Make API call to update POS stock
    const response = await fetch('/api/pos/stock/update', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        stocktakeItems: payload,
        updateSource: 'stocktake'
      })
    });
    
    if (!response.ok) {
      throw new Error(`Error updating POS stock: ${response.statusText}`);
    }
    
    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error('Error updating POS stock:', error);
    
    // Log attempted update for debugging
    console.log('Attempted to update POS stock with stocktake data:', stocktakeItems);
    
    // Return false to indicate failure
    return false;
  }
};

/**
 * Mendaftarkan journal entry di modul finance berdasarkan hasil stocktake
 */
export const registerFinanceJournalEntry = async (
  stocktakeSession: StocktakeSession
): Promise<StocktakeFinanceData> => {
  // Simulasi delay API
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Hitung nilai finansial dari stocktake
  const variantItems = stocktakeSession.items.filter(item => item.hasVariance);
  
  // Data dummy untuk nilai barang
  const itemValues = {
    'damaged': 25000,
    'theft': 50000,
    'expired': 35000,
    'wrong-entry': 15000,
    'return': 30000,
    'sample': 20000,
    'custom': 40000
  };
  
  let totalValue = 0;
  let valueVariance = 0;
  
  // Menghitung total nilai dan selisih
  const affectedAccounts = variantItems.map(item => {
    const reason = item.reason || 'custom';
    const baseValue = itemValues[reason as keyof typeof itemValues] || 40000;
    const itemValue = baseValue * Math.abs(item.variance);
    
    totalValue += itemValue;
    valueVariance += (item.variance < 0 ? -itemValue : itemValue);
    
    return {
      accountId: `ACC-${Math.floor(Math.random() * 1000)}`,
      accountName: item.variance < 0 ? 'Inventory Loss' : 'Inventory Adjustment',
      amount: itemValue,
      isDebit: item.variance < 0
    };
  });
  
  return {
    stocktakeId: stocktakeSession.id,
    totalValue,
    valueVariance,
    costCenter: 'INVENTORY',
    affectedAccounts,
    createdAt: new Date(),
    updatedBy: stocktakeSession.stocktakeBy
  };
};

/**
 * Mendapatkan data purchasing yang terkait dengan stocktake
 */
export const getRelatedPurchasingData = async (
  productIds: string[]
): Promise<StocktakePurchasingData> => {
  // Simulasi delay API
  await new Promise(resolve => setTimeout(resolve, 600));
  
  // Data dummy PO terkait dengan produk dalam stocktake
  return {
    stocktakeId: `SO-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    relatedPurchaseOrders: [
      {
        poId: 'PO-2025-001',
        poNumber: 'PO/2025/04/001',
        poDate: new Date('2025-04-01'),
        supplierId: 'SUP-001',
        supplierName: 'PT Distributor Farmasi Indonesia',
        affectedProducts: productIds.slice(0, 3).map(productId => ({
          productId,
          quantity: Math.floor(Math.random() * 100) + 10
        }))
      },
      {
        poId: 'PO-2025-002',
        poNumber: 'PO/2025/04/002',
        poDate: new Date('2025-04-03'),
        supplierId: 'SUP-002',
        supplierName: 'PT Anugerah Pharmindo Lestari',
        affectedProducts: productIds.slice(3, 5).map(productId => ({
          productId,
          quantity: Math.floor(Math.random() * 50) + 20
        }))
      }
    ]
  };
};

/**
 * Membuat notifikasi berdasarkan hasil stocktake
 */
export const createStocktakeNotifications = async (
  stocktakeSession: StocktakeSession
): Promise<StocktakeNotification[]> => {
  // Simulasi delay API
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const notifications: StocktakeNotification[] = [];
  
  // Notifikasi standar setelah stocktake selesai
  notifications.push({
    id: `NOTIF-${Date.now()}`,
    stocktakeId: stocktakeSession.id,
    title: 'Stock Opname Selesai',
    message: `Stock opname ${stocktakeSession.id} telah selesai pada ${format(
      new Date(), 
      'dd MMMM yyyy, HH:mm', 
      { locale: id }
    )}`,
    type: 'info',
    createdAt: new Date(),
    isRead: false,
    targetUsers: ['admin', 'manager', 'pharmacist']
  });
  
  // Jika ada selisih, buat notifikasi tambahan
  if (stocktakeSession.itemsWithVariance > 0) {
    notifications.push({
      id: `NOTIF-${Date.now() + 1}`,
      stocktakeId: stocktakeSession.id,
      title: 'Selisih Stok Terdeteksi',
      message: `Terdapat ${stocktakeSession.itemsWithVariance} produk dengan selisih stok pada stock opname ${stocktakeSession.id}`,
      type: 'warning',
      createdAt: new Date(),
      isRead: false,
      targetUsers: ['admin', 'manager', 'owner']
    });
  }
  
  return notifications;
};

/**
 * Mendapatkan analitik dan rekomendasi berdasarkan hasil stocktake
 */
export const getStocktakeAnalytics = async (
  stocktakeId: string
): Promise<{
  frequentVarianceProducts: string[];
  recommendedActions: string[];
  stockValueImpact: number;
  historicalComparison: {
    previousMonth: number;
    percentChange: number;
  };
}> => {
  // Simulasi delay API
  await new Promise(resolve => setTimeout(resolve, 700));
  
  return {
    frequentVarianceProducts: [
      'Paracetamol 500mg',
      'Vitamin C 1000mg',
      'Amoxicillin 500mg'
    ],
    recommendedActions: [
      'Periksa kembali sistem pencatatan stok untuk produk Paracetamol 500mg',
      'Evaluasi penyimpanan Vitamin C 1000mg untuk mengurangi risiko kehilangan',
      'Periksa keamanan area penyimpanan Amoxicillin 500mg'
    ],
    stockValueImpact: 1250000,
    historicalComparison: {
      previousMonth: 950000,
      percentChange: 31.58
    }
  };
};
