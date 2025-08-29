import logger from '../../lib/logger';

interface PurchaseOrderItem {
  product_id: string;
  quantity_ordered: number;
  unit_cost: number;
}

interface PurchaseReceiptItem {
  product_id: string;
  quantity_received: number;
  quantity_accepted: number;
  batch_number?: string;
  expiry_date?: string;
  unit_cost: number;
}

interface InventoryMovement {
  product_id: string;
  movement_type: 'in' | 'out';
  quantity: number;
  unit_cost: number;
  reference_type: 'purchase_order' | 'purchase_receipt';
  reference_id: string;
  notes?: string;
  batch_number?: string;
  expiry_date?: string;
}

export class PurchasingInventoryIntegration {
  /**
   * Create inventory movements when purchase order is received
   */
  static async createInventoryMovementsFromReceipt(
    tenantId: string,
    receiptId: string,
    items: PurchaseReceiptItem[],
    userId: string
  ): Promise<void> {
    try {
      logger.info('Creating inventory movements from purchase receipt', {
        tenantId,
        receiptId,
        itemCount: items.length
      });

      const movements: InventoryMovement[] = items
        .filter(item => item.quantity_accepted > 0)
        .map(item => ({
          product_id: item.product_id,
          movement_type: 'in' as const,
          quantity: item.quantity_accepted,
          unit_cost: item.unit_cost,
          reference_type: 'purchase_receipt' as const,
          reference_id: receiptId,
          batch_number: item.batch_number,
          expiry_date: item.expiry_date,
          notes: `Stock received from purchase receipt`
        }));

      // Call inventory API to create movements
      for (const movement of movements) {
        await fetch('/api/inventory/movements', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...movement,
            tenant_id: tenantId,
            created_by: userId
          })
        });
      }

      // Update product stock levels
      await this.updateProductStockLevels(tenantId, movements);

      logger.info('Successfully created inventory movements from receipt', {
        receiptId,
        movementCount: movements.length
      });
    } catch (error) {
      logger.error('Error creating inventory movements from receipt:', error);
      throw new Error('Failed to create inventory movements');
    }
  }

  /**
   * Update product stock levels based on movements
   */
  private static async updateProductStockLevels(
    tenantId: string,
    movements: InventoryMovement[]
  ): Promise<void> {
    try {
      for (const movement of movements) {
        const response = await fetch(`/api/inventory/products/${movement.product_id}/stock`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            tenant_id: tenantId,
            quantity_change: movement.movement_type === 'in' ? movement.quantity : -movement.quantity,
            unit_cost: movement.unit_cost
          })
        });

        if (!response.ok) {
          logger.warn('Failed to update product stock level', {
            productId: movement.product_id,
            quantity: movement.quantity
          });
        }
      }
    } catch (error) {
      logger.error('Error updating product stock levels:', error);
    }
  }

  /**
   * Check product availability for purchase order
   */
  static async checkProductAvailability(
    tenantId: string,
    items: PurchaseOrderItem[]
  ): Promise<{ available: boolean; issues: string[] }> {
    try {
      const issues: string[] = [];

      for (const item of items) {
        const response = await fetch(`/api/inventory/products/${item.product_id}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const product = await response.json();
          
          if (!product.data.is_active) {
            issues.push(`Product ${product.data.name} is inactive`);
          }

          if (product.data.current_stock < product.data.reorder_level) {
            logger.info(`Product ${product.data.name} is below reorder level`, {
              currentStock: product.data.current_stock,
              reorderLevel: product.data.reorder_level
            });
          }
        }
      }

      return {
        available: issues.length === 0,
        issues
      };
    } catch (error) {
      logger.error('Error checking product availability:', error);
      return {
        available: true,
        issues: ['Unable to verify product availability']
      };
    }
  }

  /**
   * Generate reorder suggestions based on inventory levels
   */
  static async generateReorderSuggestions(tenantId: string): Promise<any[]> {
    try {
      const response = await fetch(`/api/inventory/products/low-stock?tenant_id=${tenantId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch low stock products');
      }

      const lowStockProducts = await response.json();
      
      const suggestions = lowStockProducts.data.map((product: any) => ({
        product_id: product.id,
        product_name: product.name,
        product_code: product.code,
        current_stock: product.current_stock,
        reorder_level: product.reorder_level,
        suggested_quantity: Math.max(
          product.reorder_level * 2 - product.current_stock,
          product.minimum_order_quantity || 1
        ),
        last_purchase_price: product.last_purchase_price,
        preferred_supplier: product.preferred_supplier
      }));

      return suggestions;
    } catch (error) {
      logger.error('Error generating reorder suggestions:', error);
      return [];
    }
  }

  /**
   * Update product costs from purchase receipts
   */
  static async updateProductCostsFromReceipt(
    tenantId: string,
    items: PurchaseReceiptItem[]
  ): Promise<void> {
    try {
      for (const item of items) {
        await fetch(`/api/inventory/products/${item.product_id}/cost`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            tenant_id: tenantId,
            last_purchase_price: item.unit_cost,
            updated_at: new Date().toISOString()
          })
        });
      }

      logger.info('Updated product costs from receipt', {
        itemCount: items.length
      });
    } catch (error) {
      logger.error('Error updating product costs:', error);
    }
  }
}
