import logger from '../../lib/logger';

interface ProductSupplierInfo {
  product_id: string;
  supplier_id: string;
  supplier_name: string;
  supplier_code: string;
  last_purchase_price: number;
  last_purchase_date: string;
  lead_time_days: number;
  minimum_order_quantity: number;
}

interface ReorderAlert {
  product_id: string;
  product_name: string;
  product_code: string;
  current_stock: number;
  reorder_level: number;
  suggested_order_quantity: number;
  preferred_supplier: ProductSupplierInfo;
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

interface PurchaseOrderSuggestion {
  supplier_id: string;
  supplier_name: string;
  items: {
    product_id: string;
    product_name: string;
    suggested_quantity: number;
    last_purchase_price: number;
    estimated_total: number;
  }[];
  total_estimated_cost: number;
  priority: number;
}

export class POSPurchasingIntegration {
  /**
   * Get supplier information for products sold in POS
   */
  static async getProductSupplierInfo(
    tenantId: string,
    productIds: string[]
  ): Promise<ProductSupplierInfo[]> {
    try {
      logger.info('Fetching supplier info for POS products', {
        tenantId,
        productCount: productIds.length
      });

      const supplierInfo: ProductSupplierInfo[] = [];

      for (const productId of productIds) {
        try {
          const response = await fetch(`/api/purchasing/products/${productId}/suppliers?tenant_id=${tenantId}`);
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data.length > 0) {
              // Get the preferred supplier (first one)
              const supplier = data.data[0];
              supplierInfo.push({
                product_id: productId,
                supplier_id: supplier.supplier_id,
                supplier_name: supplier.supplier_name,
                supplier_code: supplier.supplier_code,
                last_purchase_price: supplier.last_purchase_price || 0,
                last_purchase_date: supplier.last_purchase_date,
                lead_time_days: supplier.lead_time_days || 7,
                minimum_order_quantity: supplier.minimum_order_quantity || 1
              });
            }
          }
        } catch (error) {
          logger.warn('Failed to fetch supplier info for product', { productId, error });
        }
      }

      return supplierInfo;
    } catch (error) {
      logger.error('Error fetching product supplier info:', error);
      return [];
    }
  }

  /**
   * Check for reorder alerts when products are sold
   */
  static async checkReorderAlerts(
    tenantId: string,
    soldItems: { product_id: string; quantity_sold: number }[]
  ): Promise<ReorderAlert[]> {
    try {
      logger.info('Checking reorder alerts for sold items', {
        tenantId,
        itemCount: soldItems.length
      });

      const alerts: ReorderAlert[] = [];

      for (const item of soldItems) {
        try {
          // Get current stock level
          const stockResponse = await fetch(`/api/inventory/products/${item.product_id}/stock?tenant_id=${tenantId}`);
          
          if (stockResponse.ok) {
            const stockData = await stockResponse.json();
            const currentStock = stockData.data.current_stock;
            const reorderLevel = stockData.data.reorder_level || 10;
            const maxStock = stockData.data.max_stock || reorderLevel * 3;

            // Check if reorder is needed
            if (currentStock <= reorderLevel) {
              // Get supplier info
              const supplierInfo = await this.getProductSupplierInfo(tenantId, [item.product_id]);
              
              if (supplierInfo.length > 0) {
                const supplier = supplierInfo[0];
                const suggestedQuantity = Math.max(
                  maxStock - currentStock,
                  supplier.minimum_order_quantity
                );

                // Determine urgency
                let urgency: 'low' | 'medium' | 'high' | 'critical' = 'low';
                const stockRatio = currentStock / reorderLevel;
                
                if (stockRatio <= 0) urgency = 'critical';
                else if (stockRatio <= 0.5) urgency = 'high';
                else if (stockRatio <= 0.8) urgency = 'medium';

                alerts.push({
                  product_id: item.product_id,
                  product_name: stockData.data.name,
                  product_code: stockData.data.code,
                  current_stock: currentStock,
                  reorder_level: reorderLevel,
                  suggested_order_quantity: suggestedQuantity,
                  preferred_supplier: supplier,
                  urgency
                });
              }
            }
          }
        } catch (error) {
          logger.warn('Failed to check reorder alert for product', { 
            productId: item.product_id, 
            error 
          });
        }
      }

      // Sort by urgency (critical first)
      alerts.sort((a, b) => {
        const urgencyOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return urgencyOrder[b.urgency] - urgencyOrder[a.urgency];
      });

      return alerts;
    } catch (error) {
      logger.error('Error checking reorder alerts:', error);
      return [];
    }
  }

  /**
   * Generate purchase order suggestions based on POS sales patterns
   */
  static async generatePurchaseOrderSuggestions(
    tenantId: string,
    reorderAlerts: ReorderAlert[]
  ): Promise<PurchaseOrderSuggestion[]> {
    try {
      logger.info('Generating purchase order suggestions', {
        tenantId,
        alertCount: reorderAlerts.length
      });

      // Group alerts by supplier
      const supplierGroups = new Map<string, ReorderAlert[]>();
      
      for (const alert of reorderAlerts) {
        const supplierId = alert.preferred_supplier.supplier_id;
        if (!supplierGroups.has(supplierId)) {
          supplierGroups.set(supplierId, []);
        }
        supplierGroups.get(supplierId)!.push(alert);
      }

      const suggestions: PurchaseOrderSuggestion[] = [];

      for (const [supplierId, alerts] of supplierGroups) {
        const supplierName = alerts[0].preferred_supplier.supplier_name;
        
        const items = alerts.map(alert => ({
          product_id: alert.product_id,
          product_name: alert.product_name,
          suggested_quantity: alert.suggested_order_quantity,
          last_purchase_price: alert.preferred_supplier.last_purchase_price,
          estimated_total: alert.suggested_order_quantity * alert.preferred_supplier.last_purchase_price
        }));

        const totalEstimatedCost = items.reduce((sum, item) => sum + item.estimated_total, 0);
        
        // Calculate priority based on urgency and cost
        const urgencyScore = alerts.reduce((sum, alert) => {
          const urgencyScores = { critical: 10, high: 7, medium: 4, low: 1 };
          return sum + urgencyScores[alert.urgency];
        }, 0);
        
        const priority = urgencyScore + (totalEstimatedCost > 1000000 ? 5 : 0); // Boost priority for large orders

        suggestions.push({
          supplier_id: supplierId,
          supplier_name: supplierName,
          items,
          total_estimated_cost: totalEstimatedCost,
          priority
        });
      }

      // Sort by priority (highest first)
      suggestions.sort((a, b) => b.priority - a.priority);

      return suggestions;
    } catch (error) {
      logger.error('Error generating purchase order suggestions:', error);
      return [];
    }
  }

  /**
   * Create automatic purchase order from POS reorder alerts
   */
  static async createAutomaticPurchaseOrder(
    tenantId: string,
    suggestion: PurchaseOrderSuggestion,
    userId: string
  ): Promise<{ success: boolean; purchaseOrderId?: string; error?: string }> {
    try {
      logger.info('Creating automatic purchase order', {
        tenantId,
        supplierId: suggestion.supplier_id,
        itemCount: suggestion.items.length,
        totalCost: suggestion.total_estimated_cost
      });

      const orderData = {
        supplier_id: suggestion.supplier_id,
        order_date: new Date().toISOString(),
        expected_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        status: 'draft',
        notes: 'Auto-generated from POS reorder alerts',
        items: suggestion.items.map(item => ({
          product_id: item.product_id,
          quantity_ordered: item.suggested_quantity,
          unit_cost: item.last_purchase_price,
          total_cost: item.estimated_total
        }))
      };

      const response = await fetch('/api/purchasing/purchase-orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': tenantId
        },
        body: JSON.stringify(orderData)
      });

      if (response.ok) {
        const result = await response.json();
        logger.info('Successfully created automatic purchase order', {
          purchaseOrderId: result.data.id,
          poNumber: result.data.po_number
        });

        return {
          success: true,
          purchaseOrderId: result.data.id
        };
      } else {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || 'Failed to create purchase order'
        };
      }
    } catch (error) {
      logger.error('Error creating automatic purchase order:', error);
      return {
        success: false,
        error: 'Failed to create automatic purchase order'
      };
    }
  }

  /**
   * Get purchase history for products sold in POS
   */
  static async getProductPurchaseHistory(
    tenantId: string,
    productId: string,
    limit: number = 10
  ): Promise<any[]> {
    try {
      const response = await fetch(
        `/api/purchasing/products/${productId}/history?tenant_id=${tenantId}&limit=${limit}`
      );

      if (response.ok) {
        const data = await response.json();
        return data.data || [];
      }

      return [];
    } catch (error) {
      logger.error('Error fetching product purchase history:', error);
      return [];
    }
  }

  /**
   * Update product demand forecasting based on POS sales
   */
  static async updateDemandForecasting(
    tenantId: string,
    salesData: {
      product_id: string;
      quantity_sold: number;
      sale_date: string;
      sale_price: number;
    }[]
  ): Promise<void> {
    try {
      logger.info('Updating demand forecasting from POS sales', {
        tenantId,
        salesCount: salesData.length
      });

      // Send sales data to purchasing analytics for demand forecasting
      await fetch('/api/purchasing/analytics/demand-forecast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': tenantId
        },
        body: JSON.stringify({
          sales_data: salesData,
          source: 'pos'
        })
      });

      logger.info('Successfully updated demand forecasting');
    } catch (error) {
      logger.error('Error updating demand forecasting:', error);
    }
  }
}
