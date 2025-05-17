import { 
  Table, 
  Column, 
  Model, 
  DataType, 
  PrimaryKey, 
  AutoIncrement,
  AllowNull,
  Default,
  HasMany,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
} from 'sequelize-typescript';
import { FinanceTransaction } from './finance-transaction.model';

type PaymentMethodType = 'CASH' | 'BANK_TRANSFER' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'E_WALLET' | 'QRIS' | 'OTHER';

type PaymentMethodStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';

@Table({
  tableName: 'payment_methods',
  paranoid: true,
  underscored: true,
  timestamps: true,
})
export class PaymentMethod extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  name!: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM(
      'CASH', 
      'BANK_TRANSFER', 
      'CREDIT_CARD', 
      'DEBIT_CARD', 
      'E_WALLET',
      'QRIS',
      'OTHER'
    ),
    comment: 'Jenis metode pembayaran',
  })
  type!: PaymentMethodType;

  @Column(DataType.TEXT)
  description?: string | null;

  @Column(DataType.STRING)
  logoUrl?: string | null;

  @Default(0)
  @Column({
    type: DataType.DECIMAL(5, 2),
    comment: 'Biaya admin dalam persen',
  })
  feePercentage!: number;

  @Default(0)
  @Column({
    type: DataType.DECIMAL(12, 2),
    comment: 'Biaya admin tetap',
  })
  feeFixed!: number;

  @Default('ACTIVE')
  @Column({
    type: DataType.ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE'),
    comment: 'Status metode pembayaran',
  })
  status!: PaymentMethodStatus;

  @Default(false)
  @Column(DataType.BOOLEAN)
  isOnlinePayment!: boolean;

  @Column(DataType.JSONB)
  metadata?: Record<string, any> | null;

  @CreatedAt
  @Column(DataType.DATE)
  createdAt!: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updatedAt!: Date;

  @DeletedAt
  @Column(DataType.DATE)
  deletedAt?: Date | null;

  // Associations
  @HasMany(() => FinanceTransaction, 'paymentMethodId')
  transactions?: FinanceTransaction[];
}
