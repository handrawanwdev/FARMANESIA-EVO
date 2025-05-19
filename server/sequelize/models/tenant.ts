import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';

class Tenant extends Model {
  public id!: string;
  public name!: string;
  public isActive!: boolean;
  public subscriptionPackageId?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  
  // Define associations
  public static associate(models: any) {
    Tenant.belongsTo(models.SubscriptionPackage, {
      foreignKey: 'subscriptionPackageId',
      as: 'subscription',
    });
  }
}

Tenant.init(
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
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    subscriptionPackageId: {
      type: DataTypes.UUID,
      references: {
        model: 'subscription_packages',
        key: 'id',
      },
    },
  },
  {
    tableName: 'tenants',
    sequelize,
  }
);

export default Tenant;
