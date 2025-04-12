import { TransactionWithTotal } from '../types';

const API_BASE_URL = "http://localhost:3001/api";

export const transactionAPI = {
  create: async (transaction: Omit<TransactionWithTotal, 'id'>): Promise<TransactionWithTotal> => {
    const response = await fetch(`${API_BASE_URL}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transaction)
    });
    return await response.json();
  },
  getByDate: async (date: string): Promise<TransactionWithTotal[]> => {
    const response = await fetch(`${API_BASE_URL}/transactions?date=${date}`);
    return await response.json();
  }
};
