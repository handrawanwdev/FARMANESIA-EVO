import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from './index';

// Interface untuk payment method
interface PaymentMethodAttributes {
  id: string;
  tenantId: string;
  type: 'card' | 'bank_transfer' | 'e-wallet';
  brand?: string;
  last4?: string;
  expMonth?: number;
  expYear?: number;
  bank?: string;
  accountLast4?: string;
  holderName?: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Interface untuk atribut opsional saat pembuatan
interface PaymentMethodCreationAttributes extends Optional<PaymentMethodAttributes, 'id' | 'isDefault' | 'createdAt' | 'updatedAt'> {}

// Model untuk payment method
class PaymentMethod extends Model<PaymentMethodAttributes, PaymentMethodCreationAttributes> implements PaymentMethodAttributes {
  public id!: string;
  public tenantId!: string;
  public type!: 'card' | 'bank_transfer' | 'e-wallet';
  public brand?: string;
  public last4?: string;
  public expMonth?: number;
  public expYear?: number;
  public bank?: string;
  public accountLast4?: string;
  public holderName?: string;
  public isDefault!: boolean;
  public createdAt!: Date;
  public updatedAt!: Date;
  public deletedAt?: Date;
}

PaymentMethod.init(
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
    type: {
      type: DataTypes.ENUM('card', 'bank_transfer', 'e-wallet'),
      allowNull: false,
    },
    brand: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    last4: {
      type: DataTypes.STRING(4),
      allowNull: true,
    },
    expMonth: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 12,
      },
    },
    expYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    bank: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    accountLast4: {
      type: DataTypes.STRING(4),
      allowNull: true,
    },
    holderName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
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
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'PaymentMethod',
    tableName: 'payment_methods',
    timestamps: true,
    paranoid: true, // Enable soft deletes
    hooks: {
      beforeCreate: async (paymentMethod: PaymentMethod) => {
        // If this payment method is set as default, unset any existing default
        if (paymentMethod.isDefault) {
          await PaymentMethod.update(
            { isDefault: false },
            { 
              where: { 
                tenantId: paymentMethod.tenantId,
                isDefault: true 
              } 
            }
          );
        }
      },
      beforeUpdate: async (paymentMethod: PaymentMethod) => {
        // If this payment method is being set as default, unset any existing default
        if (paymentMethod.isDefault) {
          await PaymentMethod.update(
            { isDefault: false },
            { 
              where: { 
                tenantId: paymentMethod.tenantId,
                isDefault: true,
                id: { [sequelize.getDialect() === 'postgres' ? 'ne' : '!=']: paymentMethod.id }
              } 
            }
          );
        }
      }
    }
  }
);

export default PaymentMethod;
