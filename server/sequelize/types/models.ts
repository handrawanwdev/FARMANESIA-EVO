import { Model, ModelStatic, Optional } from 'sequelize';

export interface ITransactionAttributes {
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
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ITransactionCreationAttributes extends Optional<ITransactionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export interface ITransactionInstance
  extends Model<ITransactionAttributes, ITransactionCreationAttributes>,
    ITransactionAttributes {
  // Instance methods can be defined here
}

export type ITransactionModel = ModelStatic<ITransactionInstance> & {
  associate?: (models: any) => void;
};
