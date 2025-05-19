import { 
  Table, 
  Column, 
  Model, 
  DataType, 
  PrimaryKey, 
  AutoIncrement,
  AllowNull,
  Unique,
  HasOne,
  BelongsTo,
  HasMany,
  Default,
  DeletedAt,
  CreatedAt,
  UpdatedAt,
  ForeignKey,
  BelongsToMany,
} from 'sequelize-typescript';
import { 
  PharmacyAttributes, 
  PharmacyCreationAttributes 
} from '../../types/partner';

@Table({
  tableName: 'pharmacies',
  paranoid: true,
  underscored: true,
  timestamps: true,
})
export class Pharmacy 
  extends Model<PharmacyAttributes, PharmacyCreationAttributes> 
  implements PharmacyAttributes {
  
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.UUID)
  id!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  name!: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM('pusat', 'cabang', 'franchise', 'mitra'),
    comment: 'Tipe apotek',
  })
  type!: 'pusat' | 'cabang' | 'franchise' | 'mitra';

  @AllowNull(false)
  @Default('pending')
  @Column({
    type: DataType.ENUM('active', 'pending', 'suspended', 'inactive'),
    comment: 'Status aktifitas apotek',
  })
  status!: 'active' | 'pending' | 'suspended' | 'inactive';

  @Column(DataType.STRING)
  location?: string;

  @Column(DataType.TEXT)
  address?: string;

  @Column(DataType.STRING)
  phone?: string;

  @Column(DataType.STRING)
  email?: string;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  ownerId?: string;

  @ForeignKey(() => Pharmacy)
  @Column(DataType.UUID)
  parentId?: string;

  @Column(DataType.JSONB)
  settings?: Record<string, any>;

  @Column(DataType.STRING)
  logoUrl?: string;

  @Column(DataType.STRING)
  taxNumber?: string;

  @Column(DataType.STRING)
  businessLicenseNumber?: string;

  @Column({
    type: DataType.ENUM('basic', 'pro', 'premium', 'enterprise'),
    comment: 'Tipe langganan',
  })
  subscriptionPlan?: 'basic' | 'pro' | 'premium' | 'enterprise';

  @Column({
    type: DataType.ENUM('active', 'trial', 'expired', 'cancelled'),
    defaultValue: 'trial',
  })
  subscriptionStatus?: 'active' | 'trial' | 'expired' | 'cancelled';

  @Column(DataType.DATE)
  subscriptionExpiresAt?: Date | null;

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
  @BelongsTo(() => User, 'ownerId')
  owner?: User;

  @BelongsTo(() => Pharmacy, 'parentId')
  parent?: Pharmacy;

  @HasMany(() => Pharmacy, 'parentId')
  branches?: Pharmacy[];

  @HasOne(() => PharmacyCreditRating, 'pharmacyId')
  creditRating?: PharmacyCreditRating;

  // Add other associations as needed
  // @HasMany(() => Product, 'pharmacyId')
  // products?: Product[];
  
  // @HasMany(() => Transaction, 'pharmacyId')
  // transactions?: Transaction[];
  
  // @HasMany(() => PurchaseOrder, 'pharmacyId')
  // purchaseOrders?: PurchaseOrder[];
}
