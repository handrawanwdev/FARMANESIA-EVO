import { sequelize } from '@/lib/db';
import FinanceBillingTransaction from '@/models/finance/FinanceBillingTransaction';
import { Invoice, Subscription } from '@/models/billing/models';
import { Transaction } from 'sequelize';

/**
 * Service untuk mengintegrasikan transaksi billing dengan finance ledger
 */
class BillingFinanceIntegrationService {
  /**
   * Mencatat pembayaran invoice ke dalam finance ledger
   * @param invoiceId ID invoice yang dibayar
   * @param tenantId ID tenant
   * @param userId ID user yang melakukan pembayaran
   * @param notes Catatan tambahan
   */
  async recordInvoicePayment(
    invoiceId: string,
    tenantId: string,
    userId: string = 'system',
    notes: string = ''
  ): Promise<FinanceBillingTransaction> {
    // Gunakan transaksi database untuk memastikan konsistensi data
    const transaction = await sequelize.transaction();
    
    try {
      // Cari invoice yang akan diproses
      const invoice = await Invoice.findOne({
        where: { id: invoiceId, tenantId },
        transaction
      });
      
      if (!invoice) {
        throw new Error(`Invoice dengan ID ${invoiceId} tidak ditemukan`);
      }
      
      // Cari subscription terkait
      const subscription = await Subscription.findOne({
        where: { id: invoice.subscriptionId, tenantId },
        transaction
      });
      
      // Siapkan entri jurnal keuangan (catatan: ID entri finance seharusnya didapat dari modul Finance)
      const financeEntryId = `FIN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      // Format deskripsi transaksi
      let description = `Pembayaran invoice ${invoice.invoiceNumber}`;
      if (subscription) {
        description += ` untuk langganan ${subscription.id}`;
      }
      if (notes) {
        description += ` - ${notes}`;
      }
      
      // Buat entri di tabel penghubung
      const billingFinanceTransaction = await FinanceBillingTransaction.create({
        financeEntryId,
        billingInvoiceId: invoiceId,
        amount: invoice.amount,
        transactionType: 'payment',
        transactionDate: new Date(),
        description,
        status: 'completed',
        tenantId
      }, { transaction });
      
      // Update status invoice menjadi paid
      await invoice.update({
        status: 'paid',
        paidAt: new Date()
      }, { transaction });
      
      // Commit transaksi jika semua operasi berhasil
      await transaction.commit();
      
      return billingFinanceTransaction;
    } catch (error) {
      // Rollback transaksi jika ada error
      await transaction.rollback();
      console.error('Gagal mencatat pembayaran invoice:', error);
      throw error;
    }
  }
  
  /**
   * Mencatat pembatalan invoice ke dalam finance ledger
   * @param invoiceId ID invoice yang dibatalkan
   * @param tenantId ID tenant
   * @param userId ID user yang melakukan pembatalan
   * @param reason Alasan pembatalan
   */
  async recordInvoiceCancellation(
    invoiceId: string,
    tenantId: string,
    userId: string = 'system',
    reason: string = ''
  ): Promise<FinanceBillingTransaction> {
    const transaction = await sequelize.transaction();
    
    try {
      // Cari invoice yang akan diproses
      const invoice = await Invoice.findOne({
        where: { id: invoiceId, tenantId },
        transaction
      });
      
      if (!invoice) {
        throw new Error(`Invoice dengan ID ${invoiceId} tidak ditemukan`);
      }
      
      // Cek apakah invoice sudah dibayar
      if (invoice.status === 'paid') {
        throw new Error(`Invoice dengan ID ${invoiceId} sudah dibayar dan tidak dapat dibatalkan`);
      }
      
      // Siapkan entri jurnal keuangan (catatan: ID entri finance seharusnya didapat dari modul Finance)
      const financeEntryId = `FIN-CANCEL-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      // Format deskripsi transaksi
      let description = `Pembatalan invoice ${invoice.invoiceNumber}`;
      if (reason) {
        description += ` - Alasan: ${reason}`;
      }
      
      // Buat entri di tabel penghubung
      const billingFinanceTransaction = await FinanceBillingTransaction.create({
        financeEntryId,
        billingInvoiceId: invoiceId,
        amount: invoice.amount,
        transactionType: 'adjustment',
        transactionDate: new Date(),
        description,
        status: 'completed',
        tenantId
      }, { transaction });
      
      // Update status invoice menjadi canceled
      await invoice.update({
        status: 'canceled',
        canceledAt: new Date()
      }, { transaction });
      
      // Commit transaksi jika semua operasi berhasil
      await transaction.commit();
      
      return billingFinanceTransaction;
    } catch (error) {
      // Rollback transaksi jika ada error
      await transaction.rollback();
      console.error('Gagal mencatat pembatalan invoice:', error);
      throw error;
    }
  }
  
  /**
   * Mencatat pengembalian dana (refund) ke dalam finance ledger
   * @param invoiceId ID invoice yang direfund
   * @param tenantId ID tenant
   * @param amount Jumlah yang dikembalikan
   * @param userId ID user yang memproses refund
   * @param reason Alasan refund
   */
  async recordInvoiceRefund(
    invoiceId: string,
    tenantId: string,
    amount: number,
    userId: string = 'system',
    reason: string = ''
  ): Promise<FinanceBillingTransaction> {
    const transaction = await sequelize.transaction();
    
    try {
      // Cari invoice yang akan diproses
      const invoice = await Invoice.findOne({
        where: { id: invoiceId, tenantId },
        transaction
      });
      
      if (!invoice) {
        throw new Error(`Invoice dengan ID ${invoiceId} tidak ditemukan`);
      }
      
      // Cek apakah invoice sudah dibayar
      if (invoice.status !== 'paid') {
        throw new Error(`Invoice dengan ID ${invoiceId} belum dibayar dan tidak dapat direfund`);
      }
      
      // Validasi jumlah refund
      if (amount <= 0 || amount > invoice.amount) {
        throw new Error(`Jumlah refund ${amount} tidak valid untuk invoice dengan total ${invoice.amount}`);
      }
      
      // Siapkan entri jurnal keuangan (catatan: ID entri finance seharusnya didapat dari modul Finance)
      const financeEntryId = `FIN-REFUND-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      // Format deskripsi transaksi
      let description = `Refund invoice ${invoice.invoiceNumber}`;
      if (reason) {
        description += ` - Alasan: ${reason}`;
      }
      
      // Buat entri di tabel penghubung
      const billingFinanceTransaction = await FinanceBillingTransaction.create({
        financeEntryId,
        billingInvoiceId: invoiceId,
        amount: amount,
        transactionType: 'refund',
        transactionDate: new Date(),
        description,
        status: 'completed',
        tenantId
      }, { transaction });
      
      // Update status invoice jika refund penuh
      if (amount === invoice.amount) {
        await invoice.update({
          status: 'refunded',
          updatedAt: new Date()
        }, { transaction });
      } else {
        // Jika refund sebagian, tambahkan catatan di invoice
        await invoice.update({
          notes: invoice.notes ? 
            `${invoice.notes}\nRefund sebagian: ${amount} pada ${new Date().toISOString()} - ${reason}` : 
            `Refund sebagian: ${amount} pada ${new Date().toISOString()} - ${reason}`,
          updatedAt: new Date()
        }, { transaction });
      }
      
      // Commit transaksi jika semua operasi berhasil
      await transaction.commit();
      
      return billingFinanceTransaction;
    } catch (error) {
      // Rollback transaksi jika ada error
      await transaction.rollback();
      console.error('Gagal mencatat refund invoice:', error);
      throw error;
    }
  }
  
  /**
   * Mendapatkan semua transaksi finance-billing untuk tenant tertentu
   * @param tenantId ID tenant
   * @param options Opsi filter tambahan
   */
  async getFinanceBillingTransactions(
    tenantId: string,
    options: {
      startDate?: Date,
      endDate?: Date,
      status?: 'pending' | 'completed' | 'canceled',
      transactionType?: 'payment' | 'refund' | 'adjustment'
    } = {}
  ): Promise<FinanceBillingTransaction[]> {
    try {
      const { startDate, endDate, status, transactionType } = options;
      
      // Bangun filter WHERE
      const whereClause: any = { tenantId };
      
      if (startDate && endDate) {
        whereClause.transactionDate = {
          [sequelize.Op.between]: [startDate, endDate]
        };
      } else if (startDate) {
        whereClause.transactionDate = {
          [sequelize.Op.gte]: startDate
        };
      } else if (endDate) {
        whereClause.transactionDate = {
          [sequelize.Op.lte]: endDate
        };
      }
      
      if (status) {
        whereClause.status = status;
      }
      
      if (transactionType) {
        whereClause.transactionType = transactionType;
      }
      
      // Eksekusi query
      const transactions = await FinanceBillingTransaction.findAll({
        where: whereClause,
        order: [['transactionDate', 'DESC']]
      });
      
      return transactions;
    } catch (error) {
      console.error('Gagal mendapatkan transaksi finance-billing:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new BillingFinanceIntegrationService();
