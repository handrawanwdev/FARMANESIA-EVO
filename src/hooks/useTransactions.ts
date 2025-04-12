import { useState } from 'react';
import { transactionAPI } from '../services/api';
import { TransactionWithTotal } from '../types';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<TransactionWithTotal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTransaction = async (transactionData: Omit<TransactionWithTotal, 'id'>) => {
    setLoading(true);
    try {
      const newTransaction = await transactionAPI.create(transactionData);
      setTransactions(prev => [...prev, newTransaction]);
      return newTransaction;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactionsByDate = async (date: string) => {
    setLoading(true);
    try {
      const data = await transactionAPI.getByDate(date);
      setTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return { transactions, loading, error, createTransaction, fetchTransactionsByDate };
};
