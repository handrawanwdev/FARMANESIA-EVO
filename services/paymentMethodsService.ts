import { PaymentMethod } from '../types/payment-methods';
import { apiService as api } from './api';

export interface PaymentMethodInput {
  name: string;
  type: string;
  description?: string;
  fee?: number;
  requiresVerification?: boolean;
  isActive?: boolean;
  integrationKey?: string;
  currencyId?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

/**
 * Fetch all payment methods
 */
export const getPaymentMethods = async (): Promise<PaymentMethod[]> => {
  const response = await api.get<ApiResponse<PaymentMethod[]>>('/api/finance/payment-methods');
  return response.data || [];
};

/**
 * Fetch a specific payment method by ID
 */
export const getPaymentMethodById = async (id: string): Promise<PaymentMethod | null> => {
  const response = await api.get<ApiResponse<PaymentMethod>>(`/api/finance/payment-methods/${id}`);
  return response.data || null;
};

/**
 * Create a new payment method
 */
export const createPaymentMethod = async (paymentMethodData: PaymentMethodInput): Promise<PaymentMethod | null> => {
  const response = await api.post<ApiResponse<PaymentMethod>>('/api/finance/payment-methods', paymentMethodData);
  return response.data || null;
};

/**
 * Update an existing payment method
 */
export const updatePaymentMethod = async (id: string, paymentMethodData: PaymentMethodInput): Promise<PaymentMethod | null> => {
  const response = await api.put<ApiResponse<PaymentMethod>>(`/api/finance/payment-methods/${id}`, paymentMethodData);
  return response.data || null;
};

/**
 * Delete a payment method
 */
export const deletePaymentMethod = async (id: string): Promise<boolean> => {
  const response = await api.delete<ApiResponse<{ success: boolean }>>(`/api/finance/payment-methods/${id}`);
  return response.success || false;
};

/**
 * Toggle payment method active status
 */
export const togglePaymentMethodStatus = async (id: string, isActive: boolean): Promise<PaymentMethod | null> => {
  const response = await api.post<ApiResponse<PaymentMethod>>('/api/finance/payment-methods/toggle', { id, isActive });
  return response.data || null;
};
