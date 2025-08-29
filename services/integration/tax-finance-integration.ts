import logger from '@/lib/logger';

interface TaxJournalEntry {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  description: string;
}

interface TaxIntegrationData {
  transactionId: string;
  taxType: 'PPN_OUTPUT' | 'PPN_INPUT' | 'PPH21' | 'PPH23' | 'PPH_BADAN';
  sourceModule: 'POS' | 'INVENTORY' | 'FINANCE' | 'HR';
  baseAmount: number;
  taxAmount: number;
  description: string;
  referenceNumber?: string;
  customerSupplier?: string;
  date: string;
  branchId?: string;
  tenantId?: string;
}

class TaxFinanceIntegrationService {
  private logger = logger;

  // Account mapping for different tax types
  private taxAccountMapping = {
    PPN_OUTPUT: {
      taxAccount: '2111001', // PPN Keluaran
      revenueAccount: '4111001', // Penjualan
      receivableAccount: '1111001' // Piutang Dagang
    },
    PPN_INPUT: {
      taxAccount: '1151001', // PPN Masukan
      expenseAccount: '5111001', // Pembelian
      payableAccount: '2111002' // Hutang Dagang
    },
    PPH21: {
      taxAccount: '2112001', // PPh 21 Terutang
      expenseAccount: '5211001', // Beban Gaji
      cashAccount: '1111002' // Kas
    },
    PPH23: {
      taxAccount: '2112002', // PPh 23 Terutang
      expenseAccount: '5311001', // Beban Jasa
      cashAccount: '1111002' // Kas
    },
    PPH_BADAN: {
      taxAccount: '2112003', // PPh Badan Terutang
      expenseAccount: '5411001', // Beban Pajak
      cashAccount: '1111002' // Kas
    }
  };

  /**
   * Create journal entries for tax transactions
   */
  async createTaxJournalEntries(data: TaxIntegrationData): Promise<any> {
    try {
      this.logger.info(`Creating tax journal entries for ${data.taxType}`);

      const journalEntries = this.generateJournalEntries(data);
      
      // Post to finance ledger API
      const response = await fetch('/api/finance/ledger', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          referenceNumber: `TAX-${data.transactionId}`,
          description: `${data.description} - Tax Integration`,
          transactionDate: data.date,
          entries: journalEntries,
          sourceModule: 'TAX',
          sourceTransactionId: data.transactionId,
          branchId: data.branchId,
          tenantId: data.tenantId
        })
      });

      const result = await response.json();

      if (result.success) {
        this.logger.info(`Tax journal entries created successfully: ${result.data.id}`);
        return {
          success: true,
          journalEntryId: result.data.id,
          entries: journalEntries
        };
      } else {
        throw new Error(`Failed to create journal entries: ${result.error}`);
      }

    } catch (error) {
      this.logger.error('Error creating tax journal entries:', { error });
      throw error;
    }
  }

  /**
   * Generate journal entries based on tax type
   */
  private generateJournalEntries(data: TaxIntegrationData): TaxJournalEntry[] {
    const mapping = this.taxAccountMapping[data.taxType];
    const entries: TaxJournalEntry[] = [];

    switch (data.taxType) {
      case 'PPN_OUTPUT':
        // Sales transaction with output VAT
        entries.push({
          accountCode: mapping.receivableAccount,
          accountName: 'Piutang Dagang',
          debit: data.baseAmount + data.taxAmount,
          credit: 0,
          description: `${data.description} - Total dengan PPN`
        });
        entries.push({
          accountCode: mapping.revenueAccount,
          accountName: 'Penjualan',
          debit: 0,
          credit: data.baseAmount,
          description: `${data.description} - Penjualan`
        });
        entries.push({
          accountCode: mapping.taxAccount,
          accountName: 'PPN Keluaran',
          debit: 0,
          credit: data.taxAmount,
          description: `${data.description} - PPN 11%`
        });
        break;

      case 'PPN_INPUT':
        // Purchase transaction with input VAT
        entries.push({
          accountCode: mapping.expenseAccount,
          accountName: 'Pembelian',
          debit: data.baseAmount,
          credit: 0,
          description: `${data.description} - Pembelian`
        });
        entries.push({
          accountCode: mapping.taxAccount,
          accountName: 'PPN Masukan',
          debit: data.taxAmount,
          credit: 0,
          description: `${data.description} - PPN Masukan 11%`
        });
        entries.push({
          accountCode: mapping.payableAccount,
          accountName: 'Hutang Dagang',
          debit: 0,
          credit: data.baseAmount + data.taxAmount,
          description: `${data.description} - Total dengan PPN`
        });
        break;

      case 'PPH21':
        // Salary payment with PPh21
        entries.push({
          accountCode: mapping.expenseAccount,
          accountName: 'Beban Gaji',
          debit: data.baseAmount,
          credit: 0,
          description: `${data.description} - Gaji Kotor`
        });
        entries.push({
          accountCode: mapping.taxAccount,
          accountName: 'PPh 21 Terutang',
          debit: 0,
          credit: data.taxAmount,
          description: `${data.description} - PPh 21`
        });
        entries.push({
          accountCode: mapping.cashAccount,
          accountName: 'Kas',
          debit: 0,
          credit: data.baseAmount - data.taxAmount,
          description: `${data.description} - Gaji Bersih`
        });
        break;

      case 'PPH23':
        // Service payment with PPh23
        entries.push({
          accountCode: mapping.expenseAccount,
          accountName: 'Beban Jasa',
          debit: data.baseAmount,
          credit: 0,
          description: `${data.description} - Beban Jasa`
        });
        entries.push({
          accountCode: mapping.taxAccount,
          accountName: 'PPh 23 Terutang',
          debit: 0,
          credit: data.taxAmount,
          description: `${data.description} - PPh 23`
        });
        entries.push({
          accountCode: mapping.cashAccount,
          accountName: 'Kas',
          debit: 0,
          credit: data.baseAmount - data.taxAmount,
          description: `${data.description} - Pembayaran Bersih`
        });
        break;

      case 'PPH_BADAN':
        // Corporate tax
        entries.push({
          accountCode: mapping.expenseAccount,
          accountName: 'Beban Pajak',
          debit: data.taxAmount,
          credit: 0,
          description: `${data.description} - PPh Badan`
        });
        entries.push({
          accountCode: mapping.taxAccount,
          accountName: 'PPh Badan Terutang',
          debit: 0,
          credit: data.taxAmount,
          description: `${data.description} - PPh Badan Terutang`
        });
        break;

      default:
        throw new Error(`Unsupported tax type: ${data.taxType}`);
    }

    return entries;
  }

  /**
   * Process POS transaction for tax integration
   */
  async processPOSTransaction(transactionData: any): Promise<any> {
    try {
      const taxData: TaxIntegrationData = {
        transactionId: transactionData.id,
        taxType: 'PPN_OUTPUT',
        sourceModule: 'POS',
        baseAmount: transactionData.subtotal,
        taxAmount: transactionData.tax,
        description: `Penjualan POS - ${transactionData.id}`,
        referenceNumber: transactionData.id,
        customerSupplier: transactionData.customerName,
        date: transactionData.date,
        branchId: transactionData.branchId,
        tenantId: transactionData.tenantId
      };

      return await this.createTaxJournalEntries(taxData);
    } catch (error) {
      this.logger.error('Error processing POS transaction for tax:', { error });
      throw error;
    }
  }

  /**
   * Process inventory purchase for tax integration
   */
  async processInventoryPurchase(purchaseData: any): Promise<any> {
    try {
      const taxData: TaxIntegrationData = {
        transactionId: purchaseData.id,
        taxType: 'PPN_INPUT',
        sourceModule: 'INVENTORY',
        baseAmount: purchaseData.subtotal,
        taxAmount: purchaseData.inputVAT,
        description: `Pembelian Inventory - ${purchaseData.purchaseOrderNumber}`,
        referenceNumber: purchaseData.purchaseOrderNumber,
        customerSupplier: purchaseData.supplierName,
        date: purchaseData.date,
        branchId: purchaseData.branchId,
        tenantId: purchaseData.tenantId
      };

      return await this.createTaxJournalEntries(taxData);
    } catch (error) {
      this.logger.error('Error processing inventory purchase for tax:', { error });
      throw error;
    }
  }

  /**
   * Process payroll for PPh21 integration
   */
  async processPayrollTransaction(payrollData: any): Promise<any> {
    try {
      const taxData: TaxIntegrationData = {
        transactionId: payrollData.id,
        taxType: 'PPH21',
        sourceModule: 'HR',
        baseAmount: payrollData.grossSalary,
        taxAmount: payrollData.pph21Amount,
        description: `Gaji ${payrollData.employeeName} - ${payrollData.period}`,
        referenceNumber: payrollData.payrollNumber,
        customerSupplier: payrollData.employeeName,
        date: payrollData.payDate,
        branchId: payrollData.branchId,
        tenantId: payrollData.tenantId
      };

      return await this.createTaxJournalEntries(taxData);
    } catch (error) {
      this.logger.error('Error processing payroll for tax:', { error });
      throw error;
    }
  }

  /**
   * Get tax integration summary
   */
  async getTaxIntegrationSummary(period?: string): Promise<any> {
    try {
      // Fetch tax transactions from finance ledger
      const params = new URLSearchParams({
        sourceModule: 'TAX',
        ...(period && { period })
      });

      const response = await fetch(`/api/finance/ledger?${params}`);
      const result = await response.json();

      if (result.success) {
        const transactions = result.data.data || [];
        
        const summary = {
          totalTransactions: transactions.length,
          totalTaxAmount: transactions.reduce((sum: number, t: any) => 
            sum + (t.entries?.reduce((entrySum: number, e: any) => 
              entrySum + (e.accountCode?.startsWith('21') ? e.credit : 0), 0) || 0), 0),
          byTaxType: {
            PPN_OUTPUT: transactions.filter((t: any) => t.description?.includes('PPN Keluaran')).length,
            PPN_INPUT: transactions.filter((t: any) => t.description?.includes('PPN Masukan')).length,
            PPH21: transactions.filter((t: any) => t.description?.includes('PPh 21')).length,
            PPH23: transactions.filter((t: any) => t.description?.includes('PPh 23')).length
          },
          lastProcessed: transactions.length > 0 ? transactions[0].createdAt : null
        };

        return {
          success: true,
          data: summary
        };
      } else {
        throw new Error('Failed to fetch tax integration summary');
      }
    } catch (error) {
      this.logger.error('Error getting tax integration summary:', { error });
      return {
        success: false,
        error: 'Failed to get tax integration summary'
      };
    }
  }

  /**
   * Validate tax calculation
   */
  validateTaxCalculation(baseAmount: number, taxRate: number, calculatedTax: number): boolean {
    const expectedTax = Math.floor(baseAmount * taxRate / 100);
    return Math.abs(calculatedTax - expectedTax) <= 1; // Allow 1 rupiah difference for rounding
  }

  /**
   * Get tax account mapping
   */
  getTaxAccountMapping(): typeof this.taxAccountMapping {
    return this.taxAccountMapping;
  }
}

export default new TaxFinanceIntegrationService();
