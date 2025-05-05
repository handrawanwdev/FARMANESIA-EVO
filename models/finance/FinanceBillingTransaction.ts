import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '@/lib/db';

// Definisi atribut untuk model FinanceBillingTransaction
interface FinanceBillingTransactionAttributes {
  id: string;
  financeEntryId: string;
  billingInvoiceId: string;
  amount: number;
  transactionType: 'payment' | 'refund' | 'adjustment';
  transactionDate: Date;
  description: string;
  status: 'pending' | 'completed' | 'canceled';
  tenantId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk instance model (dengan atribut opsional saat pembuatan)
export interface FinanceBillingTransactionInput extends Optional<FinanceBillingTransactionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}
export interface FinanceBillingTransactionOutput extends Required<FinanceBillingTransactionAttributes> {}

// Definisi model Sequelize
class FinanceBillingTransaction extends Model<FinanceBillingTransactionAttributes, FinanceBillingTransactionInput> implements FinanceBillingTransactionAttributes {
  public id!: string;
  public financeEntryId!: string;
  public billingInvoiceId!: string;
  public amount!: number;
  public transactionType!: 'payment' | 'refund' | 'adjustment';
  public transactionDate!: Date;
  public description!: string;
  public status!: 'pending' | 'completed' | 'canceled';
  public tenantId!: string;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

FinanceBillingTransaction.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  financeEntryId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'ID entri pada buku besar keuangan',
  },
  billingInvoiceId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'ID invoice pada modul billing',
  },
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    comment: 'Jumlah transaksi',
  },
  transactionType: {
    type: DataTypes.ENUM('payment', 'refund', 'adjustment'),
    allowNull: false,
    comment: 'Jenis transaksi: pembayaran, pengembalian, atau penyesuaian',
  },
  transactionDate: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: 'Tanggal transaksi',
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Deskripsi transaksi',
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'canceled'),
    allowNull: false,
    defaultValue: 'pending',
    comment: 'Status transaksi',
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'ID tenant',
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },
}, {
  sequelize,
  tableName: 'finance_billing_transactions',
  modelName: 'FinanceBillingTransaction',
  timestamps: true,
  indexes: [
    {
      name: 'fin_bill_tenant_idx',
      fields: ['tenantId'],
    },
    {
      name: 'fin_bill_invoice_idx',
      fields: ['billingInvoiceId'],
    },
    {
      name: 'fin_bill_finance_entry_idx',
      fields: ['financeEntryId'],
    },
  ],
});

export default FinanceBillingTransaction;
