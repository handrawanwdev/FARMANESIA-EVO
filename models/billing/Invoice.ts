import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from './index';

// Interface untuk invoice items
interface InvoiceItem {
  description: string;
  amount: number;
}

// Interface untuk invoice
interface InvoiceAttributes {
  id: string;
  tenantId: string;
  subscriptionId?: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: 'pending' | 'paid' | 'overdue' | 'canceled';
  description: string;
  items?: InvoiceItem[]; // stored as JSON
  subtotal?: number;
  tax?: number;
  createdAt: Date;
  dueDate: Date;
  paidAt?: Date;
  paymentMethodId?: string;
  transactionId?: string;
  updatedAt: Date;
}

// Interface untuk atribut opsional saat pembuatan
interface InvoiceCreationAttributes extends Optional<InvoiceAttributes, 'id' | 'invoiceNumber' | 'createdAt' | 'updatedAt'> {}

// Model untuk invoice
class Invoice extends Model<InvoiceAttributes, InvoiceCreationAttributes> implements InvoiceAttributes {
  public id!: string;
  public tenantId!: string;
  public subscriptionId?: string;
  public invoiceNumber!: string;
  public amount!: number;
  public currency!: string;
  public status!: 'pending' | 'paid' | 'overdue' | 'canceled';
  public description!: string;
  public items?: InvoiceItem[];
  public subtotal?: number;
  public tax?: number;
  public createdAt!: Date;
  public dueDate!: Date;
  public paidAt?: Date;
  public paymentMethodId?: string;
  public transactionId?: string;
  public updatedAt!: Date;
}

Invoice.init(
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
    subscriptionId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: 'subscriptions',
        key: 'id',
      },
    },
    invoiceNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    amount: {
      type: DataTypes.INTEGER, // Store as integer in smallest currency unit (e.g., sen)
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'IDR',
    },
    status: {
      type: DataTypes.ENUM('pending', 'paid', 'overdue', 'canceled'),
      allowNull: false,
      defaultValue: 'pending',
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    items: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    subtotal: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    tax: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    paymentMethodId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: 'payment_methods',
        key: 'id',
      },
    },
    transactionId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: 'Invoice',
    tableName: 'invoices',
    timestamps: true,
    hooks: {
      beforeCreate: (invoice: Invoice) => {
        // Generate invoice number if not provided
        if (!invoice.invoiceNumber) {
          const date = new Date();
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
          invoice.invoiceNumber = `INV-${year}${month}${day}-${random}`;
        }
      }
    }
  }
);

export default Invoice;
