import { Model, Optional } from 'sequelize';

export interface TransactionAttributes {
  id: string;
  receiptNumber?: string;
  date: Date;
  total: number;
  tax: number;
  discount: number;
  paymentMethod: string;
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  customerId?: string;
  tenantId: string;
  departmentType: string;
  status: string;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionCreationAttributes extends Optional<TransactionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export interface TransactionInstance
  extends Model<TransactionAttributes, TransactionCreationAttributes>,
    TransactionAttributes {
  // Instance methods can be defined here
  count: (options?: any) => Promise<number>;
  sum: (field: string, options?: any) => Promise<number>;
}

const Transaction: {
  new (): TransactionInstance;
  associate?: (models: any) => void;
};

export default Transaction;
