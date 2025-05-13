import axios from 'axios';

// Types
export interface ExpiryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber: string;
  expiryDate: Date;
  daysRemaining: number;
  currentStock: number;
  value: number;
  status: "expired" | "critical" | "warning" | "good";
  category: string;
  quantity: number;
  location: string;
  supplier: string;
  costPrice: number;
}

export interface OrderHistory {
  id: string;
  orderDate: Date;
  orderNumber: string;
  quantity: number;
  staff: {
    id: string;
    name: string;
    avatar: string;
    position: string;
  };
}

// Calculate days between two dates
export function getDaysBetween(date1: Date, date2: Date): number {
  const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
  const diffDays = Math.round(Math.abs((date1.getTime() - date2.getTime()) / oneDay));
  return diffDays;
}

// Fetch expiry data from API
export async function fetchExpiryData() {
  try {
    // Set up AbortController for timeout handling
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    // Call API to get expiry data
    const response = await axios.get('/api/inventory/expiry', {
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response.data.success) {
      return {
        data: response.data.data || [],
        isFromMock: response.data.isFromMock || false,
        message: response.data.message || 'Data produk kadaluarsa',
        success: true
      };
    } else {
      console.warn('API returned success=false:', response.data);
      return {
        data: [],
        isFromMock: true,
        message: response.data.message || 'Respons API tidak sukses, menggunakan data sementara',
        success: false
      };
    }
  } catch (error) {
    console.error('Error fetching expiry data:', error);
    return {
      data: [],
      isFromMock: true,
      message: 'Gagal terhubung ke server, menggunakan data sementara',
      success: false
    };
  }
}

// Fetch order history from API
export async function fetchOrderHistory(productId: string) {
  try {
    // Set up AbortController for timeout handling
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    // Call API to get order history
    const response = await axios.get('/api/inventory/expiry', {
      signal: controller.signal,
      params: {
        dataType: 'orderHistory',
        productId
      }
    });
    
    clearTimeout(timeoutId);
    
    if (response.data.success) {
      return {
        data: response.data.data || [],
        isFromMock: response.data.isFromMock || false,
        message: response.data.message || 'Riwayat pemesanan produk',
        success: true
      };
    } else {
      console.warn('API returned success=false for order history:', response.data);
      return {
        data: [],
        isFromMock: true,
        message: 'Respons API tidak sukses, menggunakan data sementara',
        success: false
      };
    }
  } catch (error) {
    console.error('Error fetching order history:', error);
    return {
      data: [],
      isFromMock: true,
      message: 'Gagal terhubung ke server, menggunakan data sementara',
      success: false
    };
  }
}

// Process expiry action (discard, defecta, sales promotion)
export async function processExpiryAction(action: string, items: ExpiryItem[]) {
  try {
    // Set up AbortController for timeout handling
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    // Call API to process action
    const response = await axios.post('/api/inventory/expiry', {
      action,
      items
    }, {
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response.data.success) {
      return {
        success: true,
        message: response.data.message || 'Aksi berhasil diproses'
      };
    } else {
      return {
        success: false,
        message: response.data.message || 'Terjadi kesalahan saat memproses aksi'
      };
    }
  } catch (error) {
    console.error(`Error processing ${action} action:`, error);
    return {
      success: false,
      message: 'Terjadi kesalahan saat menghubungi server'
    };
  }
}
