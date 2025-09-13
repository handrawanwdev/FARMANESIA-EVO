import api from '@/utils/api-client';
import { ProductDetail } from '@/components/inventory/ProductDetailModal';

export interface DefektaIntegrationResult {
  success: boolean;
  message: string;
  defektaId?: string;
  error?: string;
}

export class InventoryDefektaIntegrationService {
  /**
   * Add a product from inventory to purchasing defekta
   */
  static async addProductToDefekta(product: ProductDetail): Promise<DefektaIntegrationResult> {
    try {
      const defektaPayload = {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        currentStock: product.currentStock,
        reorderPoint: product.reorderPoint,
        price: product.price,
        supplier: product.supplier,
        category: product.category,
        unit: product.unit,
        location: product.location,
        reason: this.generateDefektaReason(product),
        priority: this.calculatePriority(product)
      };

      const response = await api.post('/api/inventory/products/add-to-defekta', defektaPayload) as any;

      if (response.data.success) {
        return {
          success: true,
          message: `${product.name} berhasil ditambahkan ke daftar defekta`,
          defektaId: response.data.data.defektaItem.id
        };
      } else {
        throw new Error(response.data.message || 'Failed to add to defekta');
      }
    } catch (error: any) {
      console.error('Error adding product to defekta:', error);
      return {
        success: false,
        message: 'Gagal menambahkan produk ke defekta',
        error: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Generate appropriate reason for defekta based on product status
   */
  private static generateDefektaReason(product: ProductDetail): string {
    if (product.currentStock === 0) {
      return 'Stok habis - perlu segera dipesan';
    }
    
    if (product.currentStock <= product.reorderPoint) {
      return `Stok rendah (${product.currentStock}/${product.reorderPoint}) - perlu restock`;
    }
    
    if (product.expiryDate) {
      const daysUntilExpiry = this.getDaysUntilExpiry(product.expiryDate);
      if (daysUntilExpiry <= 30) {
        return `Akan kadaluarsa dalam ${daysUntilExpiry} hari - perlu rotasi stok`;
      } else if (daysUntilExpiry <= 90) {
        return `Mendekati kadaluarsa (${daysUntilExpiry} hari) - perlu perhatian`;
      }
    }
    
    return 'Memerlukan pemesanan ulang';
  }

  /**
   * Calculate priority based on product conditions
   */
  private static calculatePriority(product: ProductDetail): 'high' | 'medium' | 'low' {
    // Out of stock = high priority
    if (product.currentStock === 0) {
      return 'high';
    }
    
    // Very low stock (below 50% of reorder point) = high priority
    if (product.currentStock <= product.reorderPoint * 0.5) {
      return 'high';
    }
    
    // Expiring soon = high priority
    if (product.expiryDate) {
      const daysUntilExpiry = this.getDaysUntilExpiry(product.expiryDate);
      if (daysUntilExpiry <= 30) {
        return 'high';
      }
    }
    
    // Low stock (below reorder point) = medium priority
    if (product.currentStock <= product.reorderPoint) {
      return 'medium';
    }
    
    // Expiring in 90 days = medium priority
    if (product.expiryDate) {
      const daysUntilExpiry = this.getDaysUntilExpiry(product.expiryDate);
      if (daysUntilExpiry <= 90) {
        return 'medium';
      }
    }
    
    return 'low';
  }

  /**
   * Calculate days until expiry
   */
  private static getDaysUntilExpiry(expiryDate: Date): number {
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Get product details for defekta integration
   */
  static async getProductDetails(productId: string): Promise<ProductDetail | null> {
    try {
      const response = await api.get(`/api/inventory/products/${productId}`) as any;
      return response.data;
    } catch (error) {
      console.error('Error fetching product details:', error);
      return null;
    }
  }

  /**
   * Check if product already exists in defekta
   */
  static async checkProductInDefekta(productId: string): Promise<boolean> {
    try {
      const response = await api.get(`/api/purchasing/defecta/?search=${productId}`) as any;
      const defektaItems = response.data.items || [];
      return defektaItems.some((item: any) => item.productId === productId);
    } catch (error) {
      console.error('Error checking product in defekta:', error);
      return false;
    }
  }

  /**
   * Bulk add multiple products to defekta
   */
  static async bulkAddToDefekta(products: ProductDetail[]): Promise<{
    successful: string[];
    failed: { productId: string; error: string }[];
  }> {
    const successful: string[] = [];
    const failed: { productId: string; error: string }[] = [];

    for (const product of products) {
      try {
        const result = await this.addProductToDefekta(product);
        if (result.success) {
          successful.push(product.id);
        } else {
          failed.push({ productId: product.id, error: result.error || 'Unknown error' });
        }
      } catch (error: any) {
        failed.push({ productId: product.id, error: error.message });
      }
    }

    return { successful, failed };
  }

  /**
   * Navigate to purchasing defekta page
   */
  static navigateToDefekta(): void {
    if (typeof window !== 'undefined') {
      window.open('/purchasing#defekta', '_blank');
    }
  }

  /**
   * Navigate to purchasing defekta page with specific product filter
   */
  static navigateToDefektaWithProduct(productId: string): void {
    if (typeof window !== 'undefined') {
      window.open(`/purchasing#defekta?product=${productId}`, '_blank');
    }
  }
}
