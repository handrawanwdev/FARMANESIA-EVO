import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from './index';
import SubscriptionPlan from './SubscriptionPlan';

// Interface untuk subscription
interface SubscriptionAttributes {
  id: string;
  tenantId: string;
  planId: string;
  status: 'active' | 'canceled' | 'trialing' | 'past_due' | 'unpaid' | 'incomplete';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  canceledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Interface untuk atribut opsional saat pembuatan
interface SubscriptionCreationAttributes extends Optional<SubscriptionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Model untuk subscription
class Subscription extends Model<SubscriptionAttributes, SubscriptionCreationAttributes> implements SubscriptionAttributes {
  public id!: string;
  public tenantId!: string;
  public planId!: string;
  public status!: 'active' | 'canceled' | 'trialing' | 'past_due' | 'unpaid' | 'incomplete';
  public currentPeriodStart!: Date;
  public currentPeriodEnd!: Date;
  public cancelAtPeriodEnd!: boolean;
  public canceledAt?: Date;
  public createdAt!: Date;
  public updatedAt!: Date;

  // Associations
  public readonly plan?: SubscriptionPlan;
}

Subscription.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    planId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'subscription_plans',
        key: 'id',
      },
    },
    status: {
      type: DataTypes.ENUM('active', 'canceled', 'trialing', 'past_due', 'unpaid', 'incomplete'),
      allowNull: false,
      defaultValue: 'incomplete',
    },
    currentPeriodStart: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    currentPeriodEnd: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    cancelAtPeriodEnd: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    canceledAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: 'Subscription',
    tableName: 'subscriptions',
    timestamps: true,
  }
);

// Set up associations
Subscription.belongsTo(SubscriptionPlan, {
  foreignKey: 'planId',
  as: 'plan',
});

export default Subscription;
