import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { SubscriptionFeature } from './subscription-feature';

class SubscriptionPackage extends Model {
  public id!: string;
  public name!: string;
  public description?: string;
  public price!: number;
  public billingCycle!: 'monthly' | 'quarterly' | 'annual';
  public isPopular!: boolean;
  public isActive!: boolean;
  public readonly features?: SubscriptionFeature[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

SubscriptionPackage.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    billingCycle: {
      type: DataTypes.ENUM('monthly', 'quarterly', 'annual'),
      defaultValue: 'monthly',
      allowNull: false,
    },
    isPopular: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'subscription_packages',
    sequelize,
  }
);

export default SubscriptionPackage;
