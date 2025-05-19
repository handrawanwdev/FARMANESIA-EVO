import { 
  Table, 
  Column, 
  Model, 
  DataType, 
  PrimaryKey, 
  AutoIncrement,
  AllowNull,
  Default,
  ForeignKey,
  BelongsTo,
  HasMany,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
} from 'sequelize-typescript';
import { 
  FinanceTransactionAttributes, 
  FinanceTransactionCreationAttributes 
} from '../../types/finance-transaction';

@Table({
  tableName: 'finance_transactions',
  paranoid: true,
  underscored: true,
  timestamps: true,
})
export class FinanceTransaction 
  extends Model<FinanceTransactionAttributes, FinanceTransactionCreationAttributes> 
  implements FinanceTransactionAttributes {
  
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.UUID)
  tenantId!: string;

  @AllowNull(false)
  @Default(DataType.NOW)
  @Column(DataType.DATE)
  date!: Date;

  @AllowNull(false)
  @Default(0)
  @Column({
    type: DataType.DECIMAL(12, 2),
    comment: 'Jumlah transaksi',
  })
  amount!: number;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM('INCOME', 'EXPENSE', 'TRANSFER'),
    comment: 'Jenis transaksi',
  })
  type!: 'INCOME' | 'EXPENSE' | 'TRANSFER';

  @AllowNull(false)
  @Column(DataType.STRING)
  description!: string;

  @Column(DataType.STRING)
  referenceNumber?: string | null;

  @Column(DataType.TEXT)
  notes?: string | null;

  @ForeignKey(() => TransactionCategory)
  @Column(DataType.UUID)
  categoryId?: string | null;

  @ForeignKey(() => BankAccount)
  @Column(DataType.UUID)
  accountId?: string | null;

  @ForeignKey(() => PaymentMethod)
  @Column(DataType.UUID)
  paymentMethodId?: string | null;

  @Default(false)
  @Column(DataType.BOOLEAN)
  isRecurring!: boolean;

  @Column({
    type: DataType.ENUM('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'),
    comment: 'Interval perulangan untuk transaksi berulang',
  })
  recurringInterval?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | null;

  @Column(DataType.DATE)
  recurringEndDate?: Date | null;

  @Default(false)
  @Column(DataType.BOOLEAN)
  isTaxIncluded!: boolean;

  @Column({
    type: DataType.DECIMAL(12, 2),
    comment: 'Jumlah pajak',
  })
  taxAmount?: number | null;

  @AllowNull(false)
  @Default('PENDING')
  @Column({
    type: DataType.ENUM('PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED'),
    comment: 'Status transaksi',
  })
  status!: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';

  @Column(DataType.UUID)
  createdBy?: string | null;

  @Column(DataType.UUID)
  updatedBy?: string | null;

  @Column(DataType.UUID)
  approvedBy?: string | null;

  @Column(DataType.DATE)
  approvedAt?: Date | null;

  @Column(DataType.JSONB)
  metadata?: Record<string, any> | null;

  @Default(false)
  @Column(DataType.BOOLEAN)
  isDeleted!: boolean;

  @DeletedAt
  @Column(DataType.DATE)
  deletedAt?: Date | null;

  @Column(DataType.UUID)
  deletedBy?: string | null;

  @CreatedAt
  @Column(DataType.DATE)
  createdAt!: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updatedAt!: Date;

  // Associations
  @BelongsTo(() => TransactionCategory, 'categoryId')
  category?: TransactionCategory;

  @BelongsTo(() => BankAccount, 'accountId')
  account?: BankAccount;

  @BelongsTo(() => PaymentMethod, 'paymentMethodId')
  paymentMethod?: PaymentMethod;

  // @HasMany(() => TransactionAttachment, 'transactionId')
  // attachments?: TransactionAttachment[];
  
  // @HasMany(() => TransactionTax, 'transactionId')
  // taxes?: TransactionTax[];
}
