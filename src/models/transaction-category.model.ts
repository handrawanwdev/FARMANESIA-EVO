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
  tableName: 'transaction_categories',
  paranoid: true,
  underscored: true,
  timestamps: true,
})
export class TransactionCategory extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  name!: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM('INCOME', 'EXPENSE', 'TRANSFER'),
    comment: 'Jenis transasi yang dapat menggunakan kategori ini',
  })
  type!: 'INCOME' | 'EXPENSE' | 'TRANSFER';

  @Column(DataType.STRING)
  description?: string | null;

  @Column(DataType.STRING)
  color?: string | null;

  @Default(true)
  @Column(DataType.BOOLEAN)
  isActive!: boolean;

  @Column(DataType.UUID)
  parentId?: string | null;

  @Default(0)
  @Column(DataType.INTEGER)
  sortOrder!: number;

  @Column(DataType.JSONB)
  metadata?: Record<string, any> | null;

  @Default(false)
  @Column(DataType.BOOLEAN)
  isSystem!: boolean;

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
  @HasMany(() => FinanceTransaction, 'categoryId')
  transactions?: FinanceTransaction[];
}
