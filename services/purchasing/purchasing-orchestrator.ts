import logger from '../../lib/logger';
import { PurchasingFinanceIntegration } from '../integration/purchasing-finance-integration';
import { PurchasingInventoryIntegration } from '../integration/purchasing-inventory-integration';
import { POSPurchasingIntegration } from '../integration/pos-purchasing-integration';

interface PurchaseOrderData {
  id: string;
  po_number: string;
  supplier_id: string;
  order_date: string;
  total_amount: number;
  tax_amount: number;
  discount_amount: number;
  shipping_cost: number;
  status: string;
  items: any[];
}

interface PurchaseReceiptData {
  id: string;
  purchase_order_id: string;
  receipt_date: string;
  items: any[];
}

export class PurchasingOrchestrator {
  /**
   * Process complete purchase order workflow
   */
  static async processPurchaseOrder(
    tenantId: string,
    purchaseOrderData: PurchaseOrderData,
    userId: string
  ): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      logger.info('Processing purchase order workflow', {
        tenantId,
        poNumber: purchaseOrderData.po_number,
        supplierId: purchaseOrderData.supplier_id
      });

      // 1. Validate product availability
      const availabilityCheck = await PurchasingInventoryIntegration.checkProductAvailability(
        tenantId,
        purchaseOrderData.items
      );

      if (!availabilityCheck.available) {
        logger.warn('Product availability issues found', {
          issues: availabilityCheck.issues
        });
        // Continue but log warnings
      }

      // 2. Calculate financial impact
      const financialImpact = await PurchasingFinanceIntegration.calculatePurchaseOrderImpact(
        tenantId,
        purchaseOrderData
      );

      logger.info('Purchase order financial impact calculated', {
        inventoryImpact: financialImpact.inventory_impact,
        cashFlowImpact: financialImpact.cash_flow_impact,
        totalLiability: financialImpact.total_liability
      });

      // 3. Create journal entries if order is approved
      if (purchaseOrderData.status === 'approved') {
        await PurchasingFinanceIntegration.createPurchaseOrderJournalEntry(
          tenantId,
          purchaseOrderData,
          userId
        );
      }

      return {
        success: true,
        message: 'Purchase order processed successfully',
        data: {
          financial_impact: financialImpact,
          availability_issues: availabilityCheck.issues
        }
      };
    } catch (error) {
      logger.error('Error processing purchase order workflow:', error);
      return {
        success: false,
        message: 'Failed to process purchase order workflow'
      };
    }
  }

  /**
   * Process complete purchase receipt workflow
   */
  static async processPurchaseReceipt(
    tenantId: string,
    receiptData: PurchaseReceiptData,
    userId: string
  ): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      logger.info('Processing purchase receipt workflow', {
        tenantId,
        receiptId: receiptData.id,
        purchaseOrderId: receiptData.purchase_order_id
      });

      const results = {
        inventory_movements_created: false,
        product_costs_updated: false,
        journal_entries_created: false
      };

      // 1. Create inventory movements
      try {
        await PurchasingInventoryIntegration.createInventoryMovementsFromReceipt(
          tenantId,
          receiptData.id,
          receiptData.items,
          userId
        );
        results.inventory_movements_created = true;
      } catch (error) {
        logger.error('Failed to create inventory movements:', error);
      }

      // 2. Update product costs
      try {
        await PurchasingInventoryIntegration.updateProductCostsFromReceipt(
          tenantId,
          receiptData.items
        );
        results.product_costs_updated = true;
      } catch (error) {
        logger.error('Failed to update product costs:', error);
      }

      // 3. Create receipt journal entries
      try {
        const totalReceived = receiptData.items.reduce((sum, item) => 
          sum + (item.quantity_accepted * item.unit_cost), 0
        );

        await PurchasingFinanceIntegration.createReceiptJournalEntry(
          tenantId,
          receiptData.id,
          receiptData.purchase_order_id,
          totalReceived,
          userId
        );
        results.journal_entries_created = true;
      } catch (error) {
        logger.error('Failed to create receipt journal entries:', error);
      }

      return {
        success: true,
        message: 'Purchase receipt processed successfully',
        data: results
      };
    } catch (error) {
      logger.error('Error processing purchase receipt workflow:', error);
      return {
        success: false,
        message: 'Failed to process purchase receipt workflow'
      };
    }
  }

  /**
   * Process supplier payment workflow
   */
  static async processSupplierPayment(
    tenantId: string,
    paymentData: {
      id: string;
      supplier_id: string;
      amount: number;
      payment_method: 'cash' | 'bank_transfer' | 'check' | 'credit_card';
      reference_numbers: string[];
    },
    userId: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      logger.info('Processing supplier payment workflow', {
        tenantId,
        paymentId: paymentData.id,
        supplierId: paymentData.supplier_id,
        amount: paymentData.amount
      });

      // Create payment journal entries
      await PurchasingFinanceIntegration.createSupplierPaymentJournalEntry(
        tenantId,
        paymentData.id,
        paymentData.supplier_id,
        paymentData.amount,
        paymentData.payment_method,
        paymentData.reference_numbers,
        userId
      );

      return {
        success: true,
        message: 'Supplier payment processed successfully'
      };
    } catch (error) {
      logger.error('Error processing supplier payment workflow:', error);
      return {
        success: false,
        message: 'Failed to process supplier payment workflow'
      };
    }
  }

  /**
   * Generate comprehensive purchasing dashboard data
   */
  static async generateDashboardData(
    tenantId: string,
    startDate: string,
    endDate: string
  ): Promise<any> {
    try {
      logger.info('Generating purchasing dashboard data', {
        tenantId,
        startDate,
        endDate
      });

      // Get purchase analytics
      const purchaseAnalytics = await PurchasingFinanceIntegration.generatePurchaseAnalytics(
        tenantId,
        startDate,
        endDate
      );

      // Get reorder suggestions
      const reorderSuggestions = await PurchasingInventoryIntegration.generateReorderSuggestions(
        tenantId
      );

      // Get supplier financial summaries for top suppliers
      const supplierSummaries = [];
      if (purchaseAnalytics.top_suppliers && purchaseAnalytics.top_suppliers.length > 0) {
        for (const supplier of purchaseAnalytics.top_suppliers.slice(0, 5)) {
          try {
            const summary = await PurchasingFinanceIntegration.getSupplierFinancialSummary(
              tenantId,
              supplier.supplier_id
            );
            supplierSummaries.push({
              ...supplier,
              financial_summary: summary
            });
          } catch (error) {
            logger.warn('Failed to get supplier financial summary', {
              supplierId: supplier.supplier_id
            });
          }
        }
      }

      return {
        purchase_analytics: purchaseAnalytics,
        reorder_suggestions: reorderSuggestions,
        supplier_summaries: supplierSummaries,
        dashboard_metrics: {
          total_purchases: purchaseAnalytics.total_purchases,
          total_amount: purchaseAnalytics.total_amount,
          average_order_value: purchaseAnalytics.average_order_value,
          active_suppliers: purchaseAnalytics.supplier_count,
          pending_reorders: reorderSuggestions.length,
          total_payables: supplierSummaries.reduce((sum, s) => 
            sum + (s.financial_summary?.current_balance || 0), 0
          )
        }
      };
    } catch (error) {
      logger.error('Error generating purchasing dashboard data:', error);
      return {
        purchase_analytics: {},
        reorder_suggestions: [],
        supplier_summaries: [],
        dashboard_metrics: {
          total_purchases: 0,
          total_amount: 0,
          average_order_value: 0,
          active_suppliers: 0,
          pending_reorders: 0,
          total_payables: 0
        }
      };
    }
  }

  /**
   * Process POS-triggered reorder workflow
   */
  static async processPOSReorderWorkflow(
    tenantId: string,
    soldItems: { product_id: string; quantity_sold: number }[],
    userId: string
  ): Promise<{
    reorder_alerts: any[];
    purchase_suggestions: any[];
    auto_orders_created: any[];
  }> {
    try {
      logger.info('Processing POS reorder workflow', {
        tenantId,
        soldItemsCount: soldItems.length
      });

      // 1. Check for reorder alerts
      const reorderAlerts = await POSPurchasingIntegration.checkReorderAlerts(
        tenantId,
        soldItems
      );

      // 2. Generate purchase order suggestions
      const purchaseSuggestions = await POSPurchasingIntegration.generatePurchaseOrderSuggestions(
        tenantId,
        reorderAlerts
      );

      // 3. Create automatic orders for critical items (optional)
      const autoOrdersCreated = [];
      const criticalSuggestions = purchaseSuggestions.filter(s => 
        s.items.some(item => 
          reorderAlerts.find(alert => 
            alert.product_id === item.product_id && alert.urgency === 'critical'
          )
        )
      );

      for (const suggestion of criticalSuggestions.slice(0, 2)) { // Limit to 2 auto orders
        try {
          const result = await POSPurchasingIntegration.createAutomaticPurchaseOrder(
            tenantId,
            suggestion,
            userId
          );
          
          if (result.success) {
            autoOrdersCreated.push({
              supplier_id: suggestion.supplier_id,
              supplier_name: suggestion.supplier_name,
              purchase_order_id: result.purchaseOrderId,
              total_cost: suggestion.total_estimated_cost
            });
          }
        } catch (error) {
          logger.warn('Failed to create automatic purchase order', {
            supplierId: suggestion.supplier_id,
            error
          });
        }
      }

      return {
        reorder_alerts: reorderAlerts,
        purchase_suggestions: purchaseSuggestions,
        auto_orders_created: autoOrdersCreated
      };
    } catch (error) {
      logger.error('Error processing POS reorder workflow:', error);
      return {
        reorder_alerts: [],
        purchase_suggestions: [],
        auto_orders_created: []
      };
    }
  }

  /**
   * Health check for all purchasing integrations
   */
  static async healthCheck(tenantId: string): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    services: {
      finance_integration: boolean;
      inventory_integration: boolean;
      pos_integration: boolean;
      database_connection: boolean;
    };
    issues: string[];
  }> {
    const services = {
      finance_integration: false,
      inventory_integration: false,
      pos_integration: false,
      database_connection: false
    };
    const issues: string[] = [];

    try {
      // Test finance integration
      try {
        await PurchasingFinanceIntegration.getSupplierFinancialSummary(tenantId, 'test');
        services.finance_integration = true;
      } catch (error) {
        issues.push('Finance integration unavailable');
      }

      // Test inventory integration
      try {
        await PurchasingInventoryIntegration.generateReorderSuggestions(tenantId);
        services.inventory_integration = true;
      } catch (error) {
        issues.push('Inventory integration unavailable');
      }

      // Test POS integration
      try {
        await POSPurchasingIntegration.getProductSupplierInfo(tenantId, ['test']);
        services.pos_integration = true;
      } catch (error) {
        issues.push('POS integration unavailable');
      }

      // Test database connection
      try {
        const response = await fetch(`/api/purchasing/suppliers?tenant_id=${tenantId}&limit=1`);
        services.database_connection = response.ok;
        if (!response.ok) {
          issues.push('Database connection issues');
        }
      } catch (error) {
        issues.push('Database connection failed');
      }

      const healthyServices = Object.values(services).filter(Boolean).length;
      const totalServices = Object.keys(services).length;

      let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
      if (healthyServices === 0) {
        status = 'unhealthy';
      } else if (healthyServices < totalServices) {
        status = 'degraded';
      }

      return { status, services, issues };
    } catch (error) {
      logger.error('Error during purchasing health check:', error);
      return {
        status: 'unhealthy',
        services,
        issues: [...issues, 'Health check failed']
      };
    }
  }
}
