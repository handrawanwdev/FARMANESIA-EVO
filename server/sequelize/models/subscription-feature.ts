import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { SubscriptionPackage } from './subscription-package';

class SubscriptionFeature extends Model {
  public id!: string;
  public name!: string;
  public description?: string;
  public isActive!: boolean;
  public subscriptionPackageId!: string;
  public readonly package?: SubscriptionPackage;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

SubscriptionFeature.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    subscriptionPackageId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'subscription_packages',
        key: 'id',
      },
    },
  },
  {
    tableName: 'subscription_features',
    sequelize,
  }
);

// Define associations
SubscriptionFeature.belongsTo(SubscriptionPackage, {
  foreignKey: 'subscriptionPackageId',
  as: 'package',
});

SubscriptionPackage.hasMany(SubscriptionFeature, {
  foreignKey: 'subscriptionPackageId',
  as: 'features',
});

export default SubscriptionFeature;
