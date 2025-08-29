import logger from '../../lib/logger';

interface PurchaseOrderItem {
  product_id: string;
  quantity_ordered: number;
  unit_cost: number;
  discount_amount?: number;
  tax_amount?: number;
}

interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier_id: string;
  order_date: string;
  total_amount: number;
  tax_amount: number;
  discount_amount: number;
  shipping_cost: number;
  items: PurchaseOrderItem[];
}

interface JournalEntry {
  reference_type: 'purchase_order' | 'purchase_receipt' | 'supplier_payment';
  reference_id: string;
  description: string;
  entries: {
    account_code: string;
    account_name: string;
    debit_amount: number;
    credit_amount: number;
    description: string;
  }[];
}

export class PurchasingFinanceIntegration {
  /**
   * Create journal entries when purchase order is approved
   */
  static async createPurchaseOrderJournalEntry(
    tenantId: string,
    purchaseOrder: PurchaseOrder,
    userId: string
  ): Promise<void> {
    try {
      logger.info('Creating journal entry for purchase order', {
        tenantId,
        poNumber: purchaseOrder.po_number,
        totalAmount: purchaseOrder.total_amount
      });

      const journalEntry: JournalEntry = {
        reference_type: 'purchase_order',
        reference_id: purchaseOrder.id,
        description: `Purchase Order ${purchaseOrder.po_number}`,
        entries: [
          // Debit: Inventory (Asset)
          {
            account_code: '1-1400',
            account_name: 'Inventory - Raw Materials',
            debit_amount: purchaseOrder.total_amount - purchaseOrder.tax_amount,
            credit_amount: 0,
            description: `Inventory purchase - PO ${purchaseOrder.po_number}`
          },
          // Debit: Input VAT (if applicable)
          ...(purchaseOrder.tax_amount > 0 ? [{
            account_code: '1-1350',
            account_name: 'Input VAT',
            debit_amount: purchaseOrder.tax_amount,
            credit_amount: 0,
            description: `Input VAT - PO ${purchaseOrder.po_number}`
          }] : []),
          // Credit: Accounts Payable
          {
            account_code: '2-2100',
            account_name: 'Accounts Payable - Trade',
            debit_amount: 0,
            credit_amount: purchaseOrder.total_amount,
            description: `Supplier payable - PO ${purchaseOrder.po_number}`
          }
        ]
      };

      // Post to finance ledger
      const response = await fetch('/api/finance/ledger', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tenant_id: tenantId,
          ...journalEntry,
          created_by: userId,
          transaction_date: purchaseOrder.order_date
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create journal entry');
      }

      logger.info('Successfully created purchase order journal entry', {
        poNumber: purchaseOrder.po_number
      });
    } catch (error) {
      logger.error('Error creating purchase order journal entry:', error);
      throw new Error('Failed to create financial records');
    }
  }

  /**
   * Create journal entries when goods are received
   */
  static async createReceiptJournalEntry(
    tenantId: string,
    receiptId: string,
    purchaseOrderId: string,
    receivedAmount: number,
    userId: string
  ): Promise<void> {
    try {
      logger.info('Creating journal entry for purchase receipt', {
        tenantId,
        receiptId,
        receivedAmount
      });

      // Get original PO details
      const poResponse = await fetch(`/api/purchasing/purchase-orders/${purchaseOrderId}`);
      const poData = await poResponse.json();
      const purchaseOrder = poData.data;

      const journalEntry: JournalEntry = {
        reference_type: 'purchase_receipt',
        reference_id: receiptId,
        description: `Goods Receipt - PO ${purchaseOrder.po_number}`,
        entries: [
          // No additional entries needed if using perpetual inventory
          // The inventory movements will be handled by inventory module
          // This could be used for accrual adjustments if needed
        ]
      };

      // Only create entry if there are actual accounting adjustments needed
      if (journalEntry.entries.length > 0) {
        const response = await fetch('/api/finance/ledger', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            tenant_id: tenantId,
            ...journalEntry,
            created_by: userId,
            transaction_date: new Date().toISOString()
          })
        });

        if (!response.ok) {
          throw new Error('Failed to create receipt journal entry');
        }
      }

      logger.info('Successfully processed receipt journal entry', {
        receiptId
      });
    } catch (error) {
      logger.error('Error creating receipt journal entry:', error);
      throw new Error('Failed to create receipt financial records');
    }
  }

  /**
   * Create journal entries for supplier payments
   */
  static async createSupplierPaymentJournalEntry(
    tenantId: string,
    paymentId: string,
    supplierId: string,
    paymentAmount: number,
    paymentMethod: 'cash' | 'bank_transfer' | 'check' | 'credit_card',
    referenceNumbers: string[],
    userId: string
  ): Promise<void> {
    try {
      logger.info('Creating journal entry for supplier payment', {
        tenantId,
        paymentId,
        paymentAmount,
        paymentMethod
      });

      // Determine cash/bank account based on payment method
      let cashBankAccount = '1-1100'; // Default to Cash
      let cashBankName = 'Cash';

      switch (paymentMethod) {
        case 'bank_transfer':
          cashBankAccount = '1-1200';
          cashBankName = 'Bank - Checking Account';
          break;
        case 'check':
          cashBankAccount = '1-1200';
          cashBankName = 'Bank - Checking Account';
          break;
        case 'credit_card':
          cashBankAccount = '1-1250';
          cashBankName = 'Credit Card Clearing';
          break;
      }

      const journalEntry: JournalEntry = {
        reference_type: 'supplier_payment',
        reference_id: paymentId,
        description: `Supplier Payment - ${paymentMethod.replace('_', ' ').toUpperCase()}`,
        entries: [
          // Debit: Accounts Payable
          {
            account_code: '2-2100',
            account_name: 'Accounts Payable - Trade',
            debit_amount: paymentAmount,
            credit_amount: 0,
            description: `Payment to supplier - Ref: ${referenceNumbers.join(', ')}`
          },
          // Credit: Cash/Bank
          {
            account_code: cashBankAccount,
            account_name: cashBankName,
            debit_amount: 0,
            credit_amount: paymentAmount,
            description: `Supplier payment via ${paymentMethod.replace('_', ' ')}`
          }
        ]
      };

      const response = await fetch('/api/finance/ledger', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tenant_id: tenantId,
          ...journalEntry,
          created_by: userId,
          transaction_date: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create payment journal entry');
      }

      logger.info('Successfully created supplier payment journal entry', {
        paymentId,
        paymentAmount
      });
    } catch (error) {
      logger.error('Error creating supplier payment journal entry:', error);
      throw new Error('Failed to create payment financial records');
    }
  }

  /**
   * Get supplier balance and aging
   */
  static async getSupplierFinancialSummary(
    tenantId: string,
    supplierId: string
  ): Promise<any> {
    try {
      const response = await fetch(`/api/finance/suppliers/${supplierId}/balance?tenant_id=${tenantId}`);
      
      if (!response.ok) {
        // Return mock data if API fails
        return {
          supplier_id: supplierId,
          current_balance: 0,
          aging: {
            current: 0,
            days_30: 0,
            days_60: 0,
            days_90: 0,
            over_90: 0
          },
          credit_limit: 0,
          available_credit: 0,
          last_payment_date: null,
          last_payment_amount: 0
        };
      }

      return await response.json();
    } catch (error) {
      logger.error('Error fetching supplier financial summary:', error);
      return {
        supplier_id: supplierId,
        current_balance: 0,
        aging: {
          current: 0,
          days_30: 0,
          days_60: 0,
          days_90: 0,
          over_90: 0
        },
        credit_limit: 0,
        available_credit: 0,
        last_payment_date: null,
        last_payment_amount: 0
      };
    }
  }

  /**
   * Calculate purchase order financial impact
   */
  static async calculatePurchaseOrderImpact(
    tenantId: string,
    purchaseOrder: PurchaseOrder
  ): Promise<{
    inventory_impact: number;
    cash_flow_impact: number;
    tax_impact: number;
    total_liability: number;
  }> {
    try {
      return {
        inventory_impact: purchaseOrder.total_amount - purchaseOrder.tax_amount,
        cash_flow_impact: -purchaseOrder.total_amount, // Negative because it's an outflow
        tax_impact: purchaseOrder.tax_amount,
        total_liability: purchaseOrder.total_amount
      };
    } catch (error) {
      logger.error('Error calculating purchase order impact:', error);
      return {
        inventory_impact: 0,
        cash_flow_impact: 0,
        tax_impact: 0,
        total_liability: 0
      };
    }
  }

  /**
   * Generate purchase analytics for finance reporting
   */
  static async generatePurchaseAnalytics(
    tenantId: string,
    startDate: string,
    endDate: string
  ): Promise<any> {
    try {
      const response = await fetch(
        `/api/purchasing/analytics?tenant_id=${tenantId}&start_date=${startDate}&end_date=${endDate}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch purchase analytics');
      }

      const analytics = await response.json();
      
      return {
        total_purchases: analytics.data?.totalPurchases || 0,
        total_amount: analytics.data?.totalAmount || 0,
        average_order_value: analytics.data?.averageOrderValue || 0,
        supplier_count: analytics.data?.supplierCount || 0,
        top_suppliers: analytics.data?.topSuppliers || [],
        monthly_trend: analytics.data?.monthlyTrend || [],
        category_breakdown: analytics.data?.categoryBreakdown || []
      };
    } catch (error) {
      logger.error('Error generating purchase analytics:', error);
      return {
        total_purchases: 0,
        total_amount: 0,
        average_order_value: 0,
        supplier_count: 0,
        top_suppliers: [],
        monthly_trend: [],
        category_breakdown: []
      };
    }
  }
}
