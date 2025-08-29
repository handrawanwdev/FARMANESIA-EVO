import { Transaction, TransactionItem } from '@/pages/api/pos/transactions';
import logger from '@/lib/logger';

/**
 * POS-Finance Integration Service
 * Handles automatic creation of finance journal entries from POS transactions
 */

export interface JournalEntryLine {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  description: string;
}

export interface AutoJournalEntry {
  date: string;
  description: string;
  reference: string;
  lines: JournalEntryLine[];
  totalDebit: number;
  totalCredit: number;
  sourceModule: 'POS';
  sourceTransactionId: string;
}

/**
 * Chart of Accounts mapping for POS transactions
 */
const CHART_OF_ACCOUNTS = {
  CASH: { code: '1110', name: 'Kas' },
  CARD: { code: '1120', name: 'Bank - Kartu Kredit' },
  QRIS: { code: '1130', name: 'Bank - QRIS' },
  EWALLET: { code: '1140', name: 'Bank - E-Wallet' },
  SALES_REVENUE: { code: '4110', name: 'Pendapatan Penjualan' },
  SALES_TAX: { code: '2210', name: 'PPN Keluaran' },
  SALES_DISCOUNT: { code: '4120', name: 'Diskon Penjualan' },
  COST_OF_GOODS_SOLD: { code: '5110', name: 'Harga Pokok Penjualan' },
  INVENTORY: { code: '1210', name: 'Persediaan Barang Dagang' }
};

/**
 * Create journal entry from POS transaction
 */
export async function createJournalEntryFromTransaction(
  transaction: Transaction
): Promise<AutoJournalEntry | null> {
  try {
    // Only process completed transactions
    if (transaction.status !== 'completed') {
      logger.info(`Skipping journal entry for non-completed transaction: ${transaction.id}`);
      return null;
    }

    const journalLines: JournalEntryLine[] = [];
    
    // 1. Debit: Cash/Bank Account (based on payment method)
    const paymentAccount = getPaymentMethodAccount(transaction.paymentMethod);
    journalLines.push({
      accountCode: paymentAccount.code,
      accountName: paymentAccount.name,
      debit: transaction.total,
      credit: 0,
      description: `Penjualan ${transaction.id} - ${transaction.customerName}`
    });

    // 2. Credit: Sales Revenue (subtotal - discount)
    const salesAmount = transaction.subtotal - transaction.discount;
    journalLines.push({
      accountCode: CHART_OF_ACCOUNTS.SALES_REVENUE.code,
      accountName: CHART_OF_ACCOUNTS.SALES_REVENUE.name,
      debit: 0,
      credit: salesAmount,
      description: `Pendapatan penjualan ${transaction.id}`
    });

    // 3. Credit: Sales Tax (if any)
    if (transaction.tax > 0) {
      journalLines.push({
        accountCode: CHART_OF_ACCOUNTS.SALES_TAX.code,
        accountName: CHART_OF_ACCOUNTS.SALES_TAX.name,
        debit: 0,
        credit: transaction.tax,
        description: `PPN penjualan ${transaction.id}`
      });
    }

    // 4. Debit: Sales Discount (if any)
    if (transaction.discount > 0) {
      journalLines.push({
        accountCode: CHART_OF_ACCOUNTS.SALES_DISCOUNT.code,
        accountName: CHART_OF_ACCOUNTS.SALES_DISCOUNT.name,
        debit: transaction.discount,
        credit: 0,
        description: `Diskon penjualan ${transaction.id}`
      });
    }

    // Calculate totals
    const totalDebit = journalLines.reduce((sum, line) => sum + line.debit, 0);
    const totalCredit = journalLines.reduce((sum, line) => sum + line.credit, 0);

    // Validate balanced entry
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      logger.error(`Unbalanced journal entry for transaction ${transaction.id}`, {
        totalDebit,
        totalCredit,
        difference: totalDebit - totalCredit
      } as any);
      throw new Error('Journal entry is not balanced');
    }

    const journalEntry: AutoJournalEntry = {
      date: transaction.date,
      description: `Penjualan ${transaction.id} - ${transaction.customerName}`,
      reference: transaction.id,
      lines: journalLines,
      totalDebit,
      totalCredit,
      sourceModule: 'POS',
      sourceTransactionId: transaction.id
    };

    logger.info(`Created journal entry for transaction ${transaction.id}`, {
      totalDebit,
      totalCredit,
      linesCount: journalLines.length
    } as any);

    return journalEntry;

  } catch (error) {
    logger.error(`Error creating journal entry for transaction ${transaction.id}:`, error as any);
    return null;
  }
}

/**
 * Get payment method account mapping
 */
function getPaymentMethodAccount(paymentMethod: string) {
  switch (paymentMethod.toLowerCase()) {
    case 'cash':
      return CHART_OF_ACCOUNTS.CASH;
    case 'card':
      return CHART_OF_ACCOUNTS.CARD;
    case 'qris':
      return CHART_OF_ACCOUNTS.QRIS;
    case 'ewallet':
      return CHART_OF_ACCOUNTS.EWALLET;
    default:
      return CHART_OF_ACCOUNTS.CASH; // Default to cash
  }
}

/**
 * Post journal entry to finance ledger
 */
export async function postJournalEntryToLedger(
  journalEntry: AutoJournalEntry
): Promise<boolean> {
  try {
    // Convert to finance ledger format
    const ledgerEntry = {
      date: journalEntry.date,
      description: journalEntry.description,
      reference: journalEntry.reference,
      lines: journalEntry.lines.map(line => ({
        accountCode: line.accountCode,
        accountName: line.accountName,
        debit: line.debit,
        credit: line.credit,
        description: line.description
      })),
      sourceModule: journalEntry.sourceModule,
      sourceTransactionId: journalEntry.sourceTransactionId,
      createdBy: 'SYSTEM_AUTO',
      isAutoGenerated: true
    };

    // Post to finance ledger API
    const response = await fetch('/api/finance/ledger', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(ledgerEntry)
    });

    if (!response.ok) {
      throw new Error(`Failed to post journal entry: ${response.statusText}`);
    }

    const result = await response.json();
    
    if (result.success) {
      logger.info(`Successfully posted journal entry to ledger for transaction ${journalEntry.sourceTransactionId}`);
      return true;
    } else {
      logger.error(`Failed to post journal entry to ledger:`, result.message);
      return false;
    }

  } catch (error) {
    logger.error(`Error posting journal entry to ledger:`, error as any);
    return false;
  }
}

/**
 * Process POS transaction and create corresponding finance entries
 */
export async function processPOSTransactionToFinance(
  transaction: Transaction
): Promise<{ success: boolean; journalEntryId?: string; error?: string }> {
  try {
    // Create journal entry
    const journalEntry = await createJournalEntryFromTransaction(transaction);
    
    if (!journalEntry) {
      return {
        success: false,
        error: 'Failed to create journal entry from transaction'
      };
    }

    // Post to finance ledger
    const posted = await postJournalEntryToLedger(journalEntry);
    
    if (posted) {
      return {
        success: true,
        journalEntryId: journalEntry.reference
      };
    } else {
      return {
        success: false,
        error: 'Failed to post journal entry to finance ledger'
      };
    }

  } catch (error) {
    logger.error(`Error processing POS transaction to finance:`, error as any);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Batch process multiple transactions
 */
export async function batchProcessPOSTransactions(
  transactions: Transaction[]
): Promise<{
  processed: number;
  successful: number;
  failed: number;
  errors: string[];
}> {
  const results = {
    processed: 0,
    successful: 0,
    failed: 0,
    errors: [] as string[]
  };

  for (const transaction of transactions) {
    results.processed++;
    
    const result = await processPOSTransactionToFinance(transaction);
    
    if (result.success) {
      results.successful++;
    } else {
      results.failed++;
      results.errors.push(`${transaction.id}: ${result.error}`);
    }
  }

  logger.info(`Batch processed ${results.processed} transactions`, {
    successful: results.successful,
    failed: results.failed
  });

  return results;
}

export default {
  createJournalEntryFromTransaction,
  postJournalEntryToLedger,
  processPOSTransactionToFinance,
  batchProcessPOSTransactions
};
