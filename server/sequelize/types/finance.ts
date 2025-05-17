import { Model, ModelStatic } from 'sequelize';

export interface TransactionAttributes {
  id: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  date: Date;
  description?: string;
  categoryId?: string;
  accountId?: string;
  destinationAccountId?: string;
  tenantId: string;
  createdBy: string;
  updatedBy?: string;
  referenceNumber?: string;
  notes?: string;
  isRecurring?: boolean;
  recurringRule?: any;
  attachments?: any[];
  metadata?: Record<string, any>;
  referenceId?: string;
  referenceType?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TransactionInstance extends Model<TransactionAttributes>, TransactionAttributes {}

export interface TransactionCategoryAttributes {
  id: string;
  name: string;
  type: 'INCOME' | 'EXPENSE';
  tenantId: string;
  description?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TransactionCategoryInstance extends Model<TransactionCategoryAttributes>, TransactionCategoryAttributes {}

export interface BankAccountAttributes {
  id: string;
  name: string;
  accountNumber?: string;
  bankName?: string;
  balance: number;
  type: 'BANK' | 'CASH' | 'E_WALLET';
  currency?: string;
  isActive?: boolean;
  tenantId: string;
  metadata?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface BankAccountInstance extends Model<BankAccountAttributes>, BankAccountAttributes {}

export interface FinanceDBInterface {
  Transaction: ModelStatic<TransactionInstance>;
  TransactionCategory: ModelStatic<TransactionCategoryInstance>;
  BankAccount: ModelStatic<BankAccountInstance>;
  User: ModelStatic<any>;
  Tenant: ModelStatic<any>;
}
