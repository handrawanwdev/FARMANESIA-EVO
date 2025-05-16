import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../connection';

interface TransferAttributes {
  id: string;
  date: Date;
  sourceAccountId: string;
  sourceAccount: string;
  destinationAccountId: string;
  destinationAccount: string;
  amount: number;
  type: 'Deposit' | 'Withdrawal' | 'Transfer';
  description: string | null;
  status: 'Completed' | 'Pending' | 'Failed';
  createdBy: string;
  branchId: string | null;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

type TransferCreationAttributes = Optional<TransferAttributes, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>;

export class Transfer extends Model<TransferAttributes, TransferCreationAttributes> implements TransferAttributes {
  public id!: string;
  public date!: Date;
  public sourceAccountId!: string;
  public sourceAccount!: string;
  public destinationAccountId!: string;
  public destinationAccount!: string;
  public amount!: number;
  public type!: 'Deposit' | 'Withdrawal' | 'Transfer';
  public description!: string | null;
  public status!: 'Completed' | 'Pending' | 'Failed';
  public createdBy!: string;
  public branchId!: string | null;
  public tenantId!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;
}

Transfer.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    sourceAccountId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'source_account_id',
    },
    sourceAccount: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'source_account',
    },
    destinationAccountId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'destination_account_id',
    },
    destinationAccount: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'destination_account',
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('Deposit', 'Withdrawal', 'Transfer'),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('Completed', 'Pending', 'Failed'),
      allowNull: false,
      defaultValue: 'Pending',
    },
    createdBy: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'created_by',
    },
    branchId: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'branch_id',
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'tenant_id',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updated_at',
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'deleted_at',
    },
  },
  {
    sequelize,
    tableName: 'transfers',
    modelName: 'Transfer',
    timestamps: true,
    paranoid: true,
    underscored: true,
  }
);

export default Transfer;
