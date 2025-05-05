import { Model, DataTypes } from 'sequelize';
import sequelize from './index';

// Interface untuk fitur dan batasan paket
interface PlanFeature {
  name: string;
}

interface PlanLimitation {
  name: string;
}

// Model untuk subscription plan
class SubscriptionPlan extends Model {
  public id!: string;
  public name!: string;
  public price!: number;
  public interval!: 'month' | 'year';
  public description!: string;
  public maxUsers!: number;
  public maxStorage!: number;
  public maxBranches!: number | null;
  public popular?: boolean;
  public features!: string[]; // Stored as JSON
  public limitations?: string[]; // Stored as JSON
  public color!: string;
  public colorLight!: string;
  public createdAt!: Date;
  public updatedAt!: Date;
}

SubscriptionPlan.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    price: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    interval: {
      type: DataTypes.ENUM('month', 'year'),
      allowNull: false,
      defaultValue: 'month',
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    maxUsers: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    maxStorage: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    maxBranches: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    popular: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    features: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    limitations: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    color: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'from-gray-600 to-gray-700',
    },
    colorLight: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'from-gray-100 to-gray-200',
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
    modelName: 'SubscriptionPlan',
    tableName: 'subscription_plans',
    timestamps: true,
  }
);

export default SubscriptionPlan;
