import axios from 'axios';
import { PurchaseOrder, PurchaseItem, ReceivePurchaseOrderRequest } from '@/types/purchasing';

/**
 * Service responsible for integrating the purchasing module with other modules
 * - Inventory Integration: Updates stock when goods are received
 * - Finance Integration: Creates financial transactions when payments are made
 * - Supplier Integration: Updates supplier analytics
 */
export class PurchaseIntegrationService {
  /**
   * When goods are received, update inventory stock levels
   */
  async updateInventoryOnReceive(purchaseOrderId: string, items: ReceivePurchaseOrderRequest['items']) {
    try {
      // Get the purchase order with all items
      const response = await axios.get(`/api/purchasing/orders/${purchaseOrderId}`);
      const purchaseOrder: PurchaseOrder = response.data;
      
      // Prepare inventory updates for each item
      const inventoryUpdates = items.map(receivedItem => {
        // Find the corresponding PO item to get product details
        const poItem = purchaseOrder.items?.find(item => item.id === receivedItem.id);
        
        if (!poItem || !poItem.productId) return null;
        
        // Return inventory update object
        return {
          productId: poItem.productId,
          quantity: receivedItem.receivedQuantity,
          batchNumber: receivedItem.batchNumber,
          expiryDate: receivedItem.expiryDate,
          source: 'purchase_order',
          sourceId: purchaseOrderId,
          notes: `Received from PO: ${purchaseOrder.orderNumber}`
        };
      }).filter(Boolean); // Remove null items
      
      if (inventoryUpdates.length === 0) {
        console.warn('No valid inventory updates to process');
        return { success: false, message: 'No valid inventory updates to process' };
      }
      
      // Send inventory updates to inventory module
      const inventoryResponse = await axios.post('/api/inventory/stock/batch-update', {
        updates: inventoryUpdates
      });
      
      return {
        success: true,
        message: `Updated inventory for ${inventoryUpdates.length} products`,
        details: inventoryResponse.data
      };
    } catch (error: any) {
      console.error('Error updating inventory from purchase:', error);
      return {
        success: false,
        message: error.message || 'Failed to update inventory',
        error
      };
    }
  }
  
  /**
   * Create financial transaction when payment is made for a purchase order
   */
  async createFinanceTransaction(purchaseOrderId: string, paymentData: {
    amount: number;
    accountId: string;
    paymentMethod: string;
    paymentDate: Date;
    reference?: string;
    notes?: string;
  }) {
    try {
      // Get the purchase order details
      const response = await axios.get(`/api/purchasing/orders/${purchaseOrderId}`);
      const purchaseOrder: PurchaseOrder = response.data;
      
      // Create financial transaction
      const transactionData = {
        transactionDate: paymentData.paymentDate,
        amount: paymentData.amount,
        type: 'expense',
        description: `Payment for PO: ${purchaseOrder.orderNumber}`,
        reference: paymentData.reference || purchaseOrder.orderNumber,
        paymentMethod: paymentData.paymentMethod,
        status: 'completed',
        categoryId: 'purchases', // Assuming a category for purchases exists
        accountId: paymentData.accountId,
        notes: paymentData.notes || `Payment for order to ${purchaseOrder.supplierId}`,
        // Include any attatchments or additional fields needed
      };
      
      // Send transaction to finance module
      const financeResponse = await axios.post('/api/finance/transactions', transactionData);
      
      // Update purchase order payment status
      const remainingAmount = purchaseOrder.totalAmount - paymentData.amount;
      const paymentStatus = remainingAmount <= 0 ? 'paid' : 'partial';
      
      await axios.put(`/api/purchasing/orders/${purchaseOrderId}`, {
        paymentStatus
      });
      
      return {
        success: true,
        message: `Created financial transaction for ${paymentData.amount}`,
        transactionId: financeResponse.data.id,
        paymentStatus
      };
    } catch (error: any) {
      console.error('Error creating finance transaction for purchase:', error);
      return {
        success: false,
        message: error.message || 'Failed to create financial transaction',
        error
      };
    }
  }
  
  /**
   * Update supplier analytics when a purchase order is completed
   */
  async updateSupplierAnalytics(purchaseOrderId: string) {
    try {
      // Get the purchase order details
      const response = await axios.get(`/api/purchasing/orders/${purchaseOrderId}`);
      const purchaseOrder: PurchaseOrder = response.data;
      
      // Get supplier details
      const supplierResponse = await axios.get(`/api/suppliers/${purchaseOrder.supplierId}`);
      const supplier = supplierResponse.data;
      
      // Create/update supplier analytics
      const analyticsResponse = await axios.post('/api/purchasing/analytics/suppliers', {
        supplierId: purchaseOrder.supplierId,
        supplierName: supplier.name,
        purchaseOrderId: purchaseOrderId,
        // Additional data needed for analytics
        isOnTime: purchaseOrder.receivedAt && purchaseOrder.expectedDelivery 
          ? new Date(purchaseOrder.receivedAt) <= new Date(purchaseOrder.expectedDelivery)
          : false
      });
      
      return {
        success: true,
        message: `Updated analytics for supplier ${supplier.name}`,
        details: analyticsResponse.data
      };
    } catch (error: any) {
      console.error('Error updating supplier analytics:', error);
      return {
        success: false,
        message: error.message || 'Failed to update supplier analytics',
        error
      };
    }
  }
  
  /**
   * Generate defecta items from inventory
   * This helps identify products that need to be ordered
   */
  async generateDefectaFromInventory() {
    try {
      // Get low stock items from inventory
      const inventoryResponse = await axios.get('/api/inventory/products', {
        params: { lowStock: true }
      });
      
      const lowStockProducts = inventoryResponse.data;
      
      // Create defecta items for each low stock product
      const defectaItems = lowStockProducts.map(product => ({
        productId: product.id,
        productName: product.name,
        currentStock: product.stock,
        minimumStock: product.minStock || 10,
        suggestedOrder: Math.max((product.minStock || 10) * 2 - product.stock, 5),
        priority: product.stock <= 0 ? 'high' : 
                 product.stock < (product.minStock || 10) / 2 ? 'medium' : 'low',
        status: 'pending'
      }));
      
      // Save generated defecta items
      const defectaResponse = await axios.post('/api/purchasing/defecta/batch', {
        items: defectaItems
      });
      
      return {
        success: true,
        message: `Generated ${defectaItems.length} defecta items`,
        details: defectaResponse.data
      };
    } catch (error: any) {
      console.error('Error generating defecta from inventory:', error);
      return {
        success: false,
        message: error.message || 'Failed to generate defecta items',
        error
      };
    }
  }
}
