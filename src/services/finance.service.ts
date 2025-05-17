import axios from 'axios';
import { logger } from '../utils/logger';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

class FinanceService {
  private logger = logger.child({ module: 'FinanceService' });
  private headers = {
    'Content-Type': 'application/json',
  };

  /**
   * Set authentication token
   */
  setAuthToken(token: string) {
    this.headers = {
      ...this.headers,
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Get finance summary
   */
  async getFinanceSummary(tenantId: string, startDate?: string, endDate?: string) {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await axios.get(
        `${API_BASE_URL}/finance/summary?${params.toString()}`,
        { headers: this.headers }
      );

      return response.data;
    } catch (error) {
      this.logger.error('Error in getFinanceSummary:', error);
      throw error;
    }
  }

  /**
   * Get transactions with filters
   */
  async getTransactions(params: any) {
    try {
      const response = await axios.get(`${API_BASE_URL}/finance/transactions`, {
        params,
        headers: this.headers,
      });

      return response.data;
    } catch (error) {
      this.logger.error('Error in getTransactions:', error);
      throw error;
    }
  }

  /**
   * Get transaction by ID
   */
  async getTransactionById(id: string) {
    try {
      const response = await axios.get(`${API_BASE_URL}/finance/transactions/${id}`, {
        headers: this.headers,
      });

      return response.data;
    } catch (error) {
      this.logger.error('Error in getTransactionById:', error);
      throw error;
    }
  }

  /**
   * Create a new transaction
   */
  async createTransaction(data: any) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/finance/transactions`,
        data,
        { headers: this.headers }
      );

      return response.data;
    } catch (error) {
      this.logger.error('Error in createTransaction:', error);
      throw error;
    }
  }

  /**
   * Update a transaction
   */
  async updateTransaction(id: string, data: any) {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/finance/transactions/${id}`,
        data,
        { headers: this.headers }
      );

      return response.data;
    } catch (error) {
      this.logger.error('Error in updateTransaction:', error);
      throw error;
    }
  }

  /**
   * Delete a transaction
   */
  async deleteTransaction(id: string) {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/finance/transactions/${id}`,
        { headers: this.headers }
      );

      return response.data;
    } catch (error) {
      this.logger.error('Error in deleteTransaction:', error);
      throw error;
    }
  }

  /**
   * Get transaction categories
   */
  async getTransactionCategories(type?: string) {
    try {
      const params = type ? { type } : {};
      const response = await axios.get(`${API_BASE_URL}/finance/categories`, {
        params,
        headers: this.headers,
      });

      return response.data;
    } catch (error) {
      this.logger.error('Error in getTransactionCategories:', error);
      throw error;
    }
  }

  /**
   * Get bank accounts
   */
  async getBankAccounts() {
    try {
      const response = await axios.get(`${API_BASE_URL}/finance/accounts`, {
        headers: this.headers,
      });

      return response.data;
    } catch (error) {
      this.logger.error('Error in getBankAccounts:', error);
      throw error;
    }
  }

  /**
   * Get payment methods
   */
  async getPaymentMethods() {
    try {
      const response = await axios.get(`${API_BASE_URL}/finance/payment-methods`, {
        headers: this.headers,
      });

      return response.data;
    } catch (error) {
      this.logger.error('Error in getPaymentMethods:', error);
      throw error;
    }
  }
}

export const financeService = new FinanceService();
