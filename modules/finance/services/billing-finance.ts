import axios from 'axios';
// import { Invoice, PaymentMethod } from '@/models/billing/models';
// import { formatCurrency } from '@/utils/format';

// Interface untuk data keuangan
export interface FinanceTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  account: string;
  reference?: string;
  status: 'completed' | 'pending' | 'canceled';
}

// Interface untuk ringkasan langganan di dashboard
export interface SubscriptionSummary {
  planName: string;
  status: string;
  nextBillingDate: string;
  amount: number;
  unpaidInvoices: number;
}

/**
 * Layanan untuk mengintegrasikan data Billing dengan Finance
 */
export const BillingFinanceService = {
  /**
   * Mendapatkan transaksi keuangan dari data invoice billing
   */
  async getBillingTransactions(): Promise<FinanceTransaction[]> {
    try {
      // Ambil data invoice dari API billing
      const response = await axios.get('/api/billing/invoices', {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.data.success) {
        // Transformasi data invoice menjadi format transaksi finance
        return response.data.data.map((invoice: any) => ({
          id: `billing-invoice-${invoice.id}`,
          date: invoice.paidAt || invoice.createdAt,
          description: `${invoice.description} (Invoice #${invoice.invoiceNumber || invoice.id})`,
          amount: invoice.amount,
          type: 'income',
          category: 'Subscription',
          account: 'Billing',
          reference: invoice.id,
          status: invoice.status === 'paid' ? 'completed' : 
                  invoice.status === 'pending' ? 'pending' : 'canceled'
        }));
      }
      return [];
    } catch (error) {
      console.error('Error fetching billing transactions:', error);
      // Fallback ke data kosong
      return [];
    }
  },

  /**
   * Mendapatkan ringkasan langganan untuk dashboard
   */
  async getSubscriptionSummary(): Promise<SubscriptionSummary | null> {
    try {
      // Ambil data subscription dari API billing dengan timeout 5 detik
      const response = await axios.get('/api/billing/subscription', {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 5000, // 5 detik timeout
        // Jangan throw error untuk kode status HTTP error (seperti 401, 500)
        validateStatus: () => true
      });

      // Jika status 401 atau 403, langsung gunakan data mock tanpa error
      if (response.status === 401 || response.status === 403) {
        console.log(`Auth error (${response.status}), using mock data`);
        return this.getMockSubscriptionData();
      }

      if (response.data.success) {
        const data = response.data.data;
        
        try {
          // Hitung jumlah invoice yang belum dibayar (dengan timeout terpisah)
          const invoicesResponse = await axios.get('/api/billing/invoices', {
            withCredentials: true,
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 3000, // 3 detik timeout
            validateStatus: () => true // Jangan throw error untuk status apapun
          });
          
          let unpaidInvoices = 0;
          if (invoicesResponse.status === 200 && invoicesResponse.data.success) {
            unpaidInvoices = invoicesResponse.data.data.filter(
              (inv: any) => inv.status === 'pending' || inv.status === 'overdue'
            ).length;
          }
          
          // Format dan return data
          return {
            planName: data.plan.name,
            status: data.subscription.status,
            nextBillingDate: new Date(data.subscription.currentPeriodEnd).toLocaleDateString('id-ID'),
            amount: data.plan.price,
            unpaidInvoices
          };
        } catch (invoiceError) {
          console.error('Error fetching invoice data:', invoiceError);
          // Fallback jika invoices API gagal tapi subscription API berhasil
          return {
            planName: data.plan.name,
            status: data.subscription.status,
            nextBillingDate: new Date(data.subscription.currentPeriodEnd).toLocaleDateString('id-ID'),
            amount: data.plan.price,
            unpaidInvoices: 0
          };
        }
      }
      
      // Fallback ke mock data jika API response tidak berhasil
      return this.getMockSubscriptionData();
    } catch (error) {
      console.error('Error fetching subscription summary:', error);
      // Fallback ke mock data
      return this.getMockSubscriptionData();
    }
  },
  
  /**
   * Mendapatkan data langganan mock untuk fallback
   */
  getMockSubscriptionData(): SubscriptionSummary {
    return {
      planName: 'Paket Standard',
      status: 'active',
      nextBillingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString('id-ID'),
      amount: 299000,
      unpaidInvoices: 0
    };
  },

  /**
   * Mencatat pembayaran invoice di Finance Ledger
   */
  async recordInvoicePayment(invoiceId: string): Promise<boolean> {
    try {
      // Get invoice details
      const invoiceResponse = await axios.get(`/api/billing/invoices/${invoiceId}`, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!invoiceResponse.data.success) {
        throw new Error('Failed to fetch invoice details');
      }
      
      const invoice = invoiceResponse.data.data;
      
      // Create finance transaction for this invoice
      const transaction: Partial<FinanceTransaction> = {
        date: new Date().toISOString(),
        description: `Pembayaran ${invoice.description} (Invoice #${invoice.invoiceNumber || invoice.id})`,
        amount: invoice.amount,
        type: 'income',
        category: 'Subscription',
        account: 'Billing',
        reference: invoice.id,
        status: 'completed'
      };
      
      // Post to finance ledger API
      await axios.post('/api/finance/ledger', transaction, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      return true;
    } catch (error) {
      console.error('Error recording invoice payment in finance:', error);
      return false;
    }
  },

  /**
   * Membuat laporan pendapatan dari billing subscription
   */
  async generateBillingIncomeReport(
    startDate: Date, 
    endDate: Date
  ): Promise<{ totalAmount: number; transactions: FinanceTransaction[] }> {
    try {
      const transactions = await this.getBillingTransactions();
      
      // Filter transactions by date and completed status
      const filteredTransactions = transactions.filter(tx => {
        const txDate = new Date(tx.date);
        return txDate >= startDate && 
               txDate <= endDate && 
               tx.status === 'completed';
      });
      
      // Calculate total amount
      const totalAmount = filteredTransactions.reduce(
        (sum, tx) => sum + tx.amount, 0
      );
      
      return { totalAmount, transactions: filteredTransactions };
    } catch (error) {
      console.error('Error generating billing income report:', error);
      return { totalAmount: 0, transactions: [] };
    }
  }
};

export default BillingFinanceService;
