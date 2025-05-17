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

@Table({
  tableName: 'bank_accounts',
  paranoid: true,
  underscored: true,
  timestamps: true,
})
export class BankAccount extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  name!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  accountNumber!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  bankName!: string;

  @Column(DataType.STRING)
  branchName?: string | null;

  @Column(DataType.STRING)
  accountHolderName?: string | null;

  @Column(DataType.STRING)
  currency?: string | null;

  @Default(0)
  @Column({
    type: DataType.DECIMAL(15, 2),
    comment: 'Saldo awal rekening',
  })
  initialBalance!: number;

  @Default(0)
  @Column({
    type: DataType.DECIMAL(15, 2),
    comment: 'Saldo saat ini',
  })
  currentBalance!: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  isActive!: boolean;

  @Column(DataType.BOOLEAN)
  isDefault?: boolean | null;

  @Column(DataType.TEXT)
  description?: string | null;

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
  @HasMany(() => FinanceTransaction, 'accountId')
  transactions?: FinanceTransaction[];
}
