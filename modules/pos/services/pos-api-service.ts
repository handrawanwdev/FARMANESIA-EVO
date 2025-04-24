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
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch promo statistics');
        } catch (parseError) {
          // Handle case where response is not valid JSON (e.g. HTML error page)
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }
      
      try {
        const result = await response.json();
        return result.data || {};
      } catch (parseError) {
        console.error("Error parsing response as JSON:", parseError);
        throw new Error('Invalid response format from server');
      }
    } catch (error) {
      console.error("Error fetching promo statistics:", error);
      // Return mock data for now, will be replaced with actual API call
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
      totalDiscountAmount: 8750000,
      totalDiscountCount: 345,
      popularVoucher: {
        code: 'WELCOME20',
        usageCount: 156
      },
      conversionRate: 64.7,
      topProductCategory: 'Vitamin & Supplement'
    };
  }
}

// Export a singleton instance
export const posApiService = new PosApiService();
