import { 
  ITransactionAttributes, 
  ITransactionCreationAttributes, 
  ITransactionInstance, 
  ITransactionModel 
} from './models';

declare const Transaction: ITransactionModel;

// Export types
export {
  ITransactionAttributes as ITransaction,
  ITransactionCreationAttributes,
  ITransactionInstance,
  ITransactionModel
};

export default Transaction;
