import { Voucher } from "@/pages/api/promotion/vouchers";

// Define promotion interface
export interface Promotion {
  id: string;
  name: string;
  description: string;
  discountType: 'percentage' | 'fixed' | 'buy-x-get-y' | 'bundle';
  discountValue: number;
  productCategories: string[];
  minPurchase: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'expired';
  tenantId: string;
  code?: string;
  validFrom?: string;
  validUntil?: string;
  applyTo?: 'all' | 'category' | 'product';
  selectedItem?: string;
  usageCount?: number;
  buyQuantity?: number;
  getQuantity?: number;
  // Product selection for product-specific promotions
  selectedProducts?: {id: string, name: string, sku: string, quantity: number, discount: number}[];
  // Product bundling related fields
  bundleProducts?: {id: string, quantity: number, discount: number}[];
  minQtyBundle?: number;
  maxQtyBundle?: number;
  bundleDiscount?: number;
  bundleDiscountType?: 'percentage' | 'fixed';
}

// Statistics interface for promo/voucher dashboard
export interface PromoStatistics {
  totalDiscountAmount: number;
  totalDiscountCount: number;
  popularVoucher: {
    code: string;
    usageCount: number;
  };
  conversionRate: number;
  topProductCategory: string;
}

// Promo usage history interface for tracking usage
export interface PromoUsageHistory {
  id: string;
  type: 'voucher' | 'promotion';
  code?: string;
  name: string;
  transactionId: string;
  transactionDate: string;
  customerName: string;
  customerId?: string;
  discountAmount: number;
  productItems?: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    discountApplied: number;
  }[];
  employeeId?: string;
  employeeName?: string;
  storeId?: string;
  storeName?: string;
}

// Filter interface for promo usage history
export interface PromoUsageFilter {
  startDate?: string;
  endDate?: string;
  promoType?: 'all' | 'voucher' | 'promotion';
  customerId?: string;
  storeId?: string;
  employeeId?: string;
  minAmount?: number;
  maxAmount?: number;
}

/**
 * POS API Service for handling all POS-related API calls
 * Including: vouchers, promotions, discounts, and integrations with inventory/finance
 */
class PosApiService {
  // Base endpoint for all POS API calls
  private baseUrl = '/api';

  /**
   * Get all available vouchers
   */
  async getVouchers(): Promise<Voucher[]> {
    try {
      const response = await fetch(`${this.baseUrl}/promotion/vouchers`);
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch vouchers');
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
      
      try {
        const result = await response.json();
        return result.data || [];
      } catch (parseError) {
        console.error("Error parsing response as JSON:", parseError);
        throw new Error('Invalid response format from server');
      }
    } catch (error) {
      console.error("Error fetching vouchers:", error);
      // Return mock data for now, will be replaced with actual API call
      return this.getMockVouchers();
    }
  }

  /**
   * Get all available promotions
   */
  async getPromotions(): Promise<Promotion[]> {
    try {
      const response = await fetch(`${this.baseUrl}/promotion/promotions`);
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch promotions');
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
      
      try {
        const result = await response.json();
        return result.data || [];
      } catch (parseError) {
        console.error("Error parsing response as JSON:", parseError);
        throw new Error('Invalid response format from server');
      }
    } catch (error) {
      console.error("Error fetching promotions:", error);
      // Return mock data for now, will be replaced with actual API call
      return this.getMockPromotions();
    }
  }

  /**
   * Get promotion and discount statistics
   */
  async getPromoStatistics(): Promise<PromoStatistics> {
    try {
      const response = await fetch(`${this.baseUrl}/promotion/statistics`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const result = await response.json();
      return result.data || this.getMockStatistics();
    } catch (error) {
      console.error("Error fetching promo statistics:", error);
      // Return mock data for now
      return this.getMockStatistics();
    }
  }

  /**
   * Create or update a voucher
   */
  async saveVoucher(voucher: Partial<Voucher>): Promise<Voucher> {
    try {
      const method = voucher.id ? 'PUT' : 'POST';
      const url = voucher.id 
        ? `${this.baseUrl}/promotion/vouchers/${voucher.id}` 
        : `${this.baseUrl}/promotion/vouchers`;
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(voucher),
      });
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || `Failed to ${voucher.id ? 'update' : 'create'} voucher`);
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
      
      try {
        const result = await response.json();
        return result.data;
      } catch (parseError) {
        console.error("Error parsing response as JSON:", parseError);
        throw new Error('Invalid response format from server');
      }
    } catch (error) {
      console.error(`Error ${voucher.id ? 'updating' : 'creating'} voucher:`, error);
      throw error;
    }
  }

  /**
   * Create or update a promotion
   */
  async savePromotion(promotion: Partial<Promotion>): Promise<Promotion> {
    try {
      const method = promotion.id ? 'PUT' : 'POST';
      const url = promotion.id 
        ? `${this.baseUrl}/promotion/promotions/${promotion.id}` 
        : `${this.baseUrl}/promotion/promotions`;
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(promotion),
      });
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || `Failed to ${promotion.id ? 'update' : 'create'} promotion`);
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
      
      try {
        const result = await response.json();
        return result.data;
      } catch (parseError) {
        console.error("Error parsing response as JSON:", parseError);
        throw new Error('Invalid response format from server');
      }
    } catch (error) {
      console.error(`Error ${promotion.id ? 'updating' : 'creating'} promotion:`, error);
      throw error;
    }
  }

  /**
   * Delete a voucher
   */
  async deleteVoucher(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/promotion/vouchers/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to delete voucher');
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
    } catch (error) {
      console.error("Error deleting voucher:", error);
      throw error;
    }
  }

  /**
   * Delete a promotion
   */
  async deletePromotion(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/promotion/promotions/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to delete promotion');
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
    } catch (error) {
      console.error("Error deleting promotion:", error);
      throw error;
    }
  }

  /**
   * Apply a voucher to a transaction
   * This integrates with the POS cashier module
   */
  async applyVoucherToTransaction(voucherCode: string, subtotal: number): Promise<Voucher> {
    try {
      const response = await fetch(`${this.baseUrl}/promotion/vouchers/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: voucherCode, subtotal }),
      });
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to apply voucher');
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
      
      try {
        const result = await response.json();
        return result.data;
      } catch (parseError) {
        console.error("Error parsing response as JSON:", parseError);
        throw new Error('Invalid response format from server');
      }
    } catch (error) {
      console.error("Error applying voucher:", error);
      throw error;
    }
  }

  /**
   * Track voucher usage in transaction
   * Called when a transaction with a voucher is completed
   */
  async trackVoucherUsage(voucherId: string, transactionId: string, amount: number): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/promotion/vouchers/usage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          voucherId, 
          transactionId, 
          discountAmount: amount 
        }),
      });
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to track voucher usage');
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
    } catch (error) {
      console.error("Error tracking voucher usage:", error);
      // Don't throw - just log the error to ensure transaction completes
    }
  }

  /**
   * Get promo usage history with filtering options
   * Integrated with transaction, customer, and inventory data
   */
  async getPromoUsageHistory(filter: PromoUsageFilter = {}): Promise<PromoUsageHistory[]> {
    try {
      // Build query parameters from filter
      const params = new URLSearchParams();
      if (filter.startDate) params.append('startDate', filter.startDate);
      if (filter.endDate) params.append('endDate', filter.endDate);
      if (filter.promoType && filter.promoType !== 'all') params.append('type', filter.promoType);
      if (filter.customerId) params.append('customerId', filter.customerId);
      if (filter.storeId) params.append('storeId', filter.storeId);
      if (filter.employeeId) params.append('employeeId', filter.employeeId);
      if (filter.minAmount) params.append('minAmount', filter.minAmount.toString());
      if (filter.maxAmount) params.append('maxAmount', filter.maxAmount.toString());
      
      // Perbaikan: endpoint yang benar untuk promo usage sesuai format API
      const response = await fetch(`${this.baseUrl}/promotion/promos/usage?${params.toString()}`);
      
      if (!response.ok) {
        // Jika masih error, gunakan fallback mock data
        console.error(`Server error: ${response.status}`);
        return this.getMockPromoUsageHistory();
      }
      
      const result = await response.json();
      return result.data || [];
    } catch (error) {
      console.error("Error fetching promo usage history:", error);
      // Always return mock data when error occurs
      return this.getMockPromoUsageHistory();
    }
  }
  
  /**
   * Get detailed usage analytics for a specific promotion or voucher
   * Includes customer demographics, product categories, and time-based trends
   */
  async getPromoAnalytics(promoId: string, type: 'voucher' | 'promotion'): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/promotion/analytics/${type}/${promoId}`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const result = await response.json();
      return result.data || {};
    } catch (error) {
      console.error("Error fetching promo analytics:", error);
      // Return empty object for now
      return {};
    }
  }

  // Mock data for development
  private getMockVouchers(): Voucher[] {
    return [
      {
        id: '1',
        code: 'PHARMACY10',
        discount: 10,
        discountType: 'percentage',
        minPurchase: 0,
        description: 'Diskon 10% untuk semua produk',
        validUntil: '2025-12-31T23:59:59Z',
        status: 'active',
        tenantId: 'default-tenant'
      },
      {
        id: '2',
        code: 'WELCOME20',
        discount: 20,
        discountType: 'percentage',
        minPurchase: 200000,
        maxDiscount: 50000,
        description: 'Diskon 20% untuk pembelian di atas Rp 200.000 (maks. Rp 50.000)',
        validUntil: '2025-12-31T23:59:59Z',
        status: 'active',
        tenantId: 'default-tenant',
        usageLimit: 500,
        currentUsage: 123
      },
      {
        id: '3',
        code: 'HEALTH25',
        discount: 25,
        discountType: 'percentage',
        minPurchase: 100000,
        maxDiscount: 100000,
        description: 'Diskon 25% untuk pembelian di atas Rp 100.000 (maks. Rp 100.000)',
        validUntil: '2025-12-31T23:59:59Z',
        status: 'active',
        tenantId: 'default-tenant',
        usageLimit: 1000,
        currentUsage: 456
      },
      {
        id: '4',
        code: 'FIX50K',
        discount: 50000,
        discountType: 'fixed',
        minPurchase: 300000,
        description: 'Potongan Rp 50.000 untuk pembelian di atas Rp 300.000',
        validUntil: '2025-10-31T23:59:59Z',
        status: 'active',
        tenantId: 'default-tenant',
        isOneTime: true
      }
    ];
  }

  private getMockPromotions(): Promotion[] {
    return [
      {
        id: '1',
        name: 'Diskon Vitamin',
        description: 'Diskon 15% untuk semua produk kategori vitamin',
        discountType: 'percentage',
        discountValue: 15,
        productCategories: ['vitamin', 'supplement'],
        minPurchase: 0,
        startDate: '2025-01-01T00:00:00Z',
        endDate: '2025-12-31T23:59:59Z',
        status: 'active',
        tenantId: 'default-tenant'
      },
      {
        id: '2',
        name: 'Promo Obat Demam',
        description: 'Diskon 10% untuk semua obat demam dan flu',
        discountType: 'percentage',
        discountValue: 10,
        productCategories: ['fever', 'flu', 'cold'],
        minPurchase: 50000,
        maxDiscount: 25000,
        startDate: '2025-06-01T00:00:00Z',
        endDate: '2025-08-31T23:59:59Z',
        status: 'active',
        tenantId: 'default-tenant'
      },
      {
        id: '3',
        name: 'Promo Bundle Kesehatan',
        description: 'Diskon Rp 100.000 untuk pembelian produk kesehatan min. Rp 500.000',
        discountType: 'fixed',
        discountValue: 100000,
        productCategories: ['health', 'wellness'],
        minPurchase: 500000,
        startDate: '2025-01-01T00:00:00Z',
        endDate: '2025-12-31T23:59:59Z',
        status: 'active',
        tenantId: 'default-tenant'
      }
    ];
  }

  private getMockStatistics(): PromoStatistics {
    return {
      totalDiscountAmount: 2450000,
      totalDiscountCount: 124,
      popularVoucher: {
        code: "WELCOME25",
        usageCount: 45
      },
      conversionRate: 78.5,
      topProductCategory: "Obat Resep"
    };
  }
  
  private getMockPromoUsageHistory(): PromoUsageHistory[] {
    return [
      { id: '1', type: 'voucher', code: 'FARMACIA10', name: 'Diskon 10% Farmacia', transactionId: 'TRX-001', transactionDate: '2025-04-22', customerName: 'Budi Santoso', customerId: 'CUST-001', discountAmount: 25000, employeeName: 'Anita Wijaya', employeeId: 'EMP-012', storeId: 'ST-1', storeName: 'Farmacia Pusat' },
      { id: '2', type: 'promotion', name: 'Promo Vitamin C 25%', transactionId: 'TRX-002', transactionDate: '2025-04-22', customerName: 'Siti Aminah', customerId: 'CUST-042', discountAmount: 15000, employeeName: 'Bambang Hernowo', employeeId: 'EMP-005', storeId: 'ST-1', storeName: 'Farmacia Pusat' },
      { id: '3', type: 'voucher', code: 'NEWCUST', name: 'Voucher New Customer', transactionId: 'TRX-005', transactionDate: '2025-04-23', customerName: 'Dewi Wahyuni', customerId: 'CUST-103', discountAmount: 50000, employeeName: 'Anita Wijaya', employeeId: 'EMP-012', storeId: 'ST-1', storeName: 'Farmacia Pusat' },
      { id: '4', type: 'promotion', name: 'Bundling Produk Kesehatan', transactionId: 'TRX-007', transactionDate: '2025-04-23', customerName: 'Ahmad Hidayat', customerId: 'CUST-078', discountAmount: 35000, employeeName: 'Bambang Hernowo', employeeId: 'EMP-005', storeId: 'ST-2', storeName: 'Farmacia Cabang Utara' },
      { id: '5', type: 'voucher', code: 'MEMBER25', name: 'Diskon Member 25%', transactionId: 'TRX-012', transactionDate: '2025-04-24', customerName: 'Rini Susanti', customerId: 'CUST-054', discountAmount: 45000, employeeName: 'Clara Sihotang', employeeId: 'EMP-008', storeId: 'ST-2', storeName: 'Farmacia Cabang Utara' },
      { id: '6', type: 'promotion', name: 'Buy 1 Get 1 Paracetamol', transactionId: 'TRX-015', transactionDate: '2025-04-24', customerName: 'Hendro Wibowo', customerId: 'CUST-067', discountAmount: 12000, employeeName: 'Clara Sihotang', employeeId: 'EMP-008', storeId: 'ST-1', storeName: 'Farmacia Pusat' },
    ];
  }
}

// Export a singleton instance
export const posApiService = new PosApiService();
