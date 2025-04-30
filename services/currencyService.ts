import { Currency } from '../types/currency';
import { apiService as api } from './api';

export interface CurrencyInput {
  code: string;
  name: string;
  symbol: string;
  exchangeRate: number;
  isDefault?: boolean;
}

export interface CurrencyConversionInput {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
}

export interface CurrencyConversionResult {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
  convertedAmount: number;
  rate: number;
  fromSymbol: string;
  toSymbol: string;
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
 * Fetch all currencies
 */
export const getCurrencies = async (): Promise<Currency[]> => {
  const response = await api.get<ApiResponse<Currency[]>>('/api/finance/currency');
  return response.data || [];
};

/**
 * Fetch a specific currency by ID
 */
export const getCurrencyById = async (id: string): Promise<Currency | null> => {
  const response = await api.get<ApiResponse<Currency>>(`/api/finance/currency/${id}`);
  return response.data || null;
};

/**
 * Create a new currency
 */
export const createCurrency = async (currencyData: CurrencyInput): Promise<Currency | null> => {
  const response = await api.post<ApiResponse<Currency>>('/api/finance/currency', currencyData);
  return response.data || null;
};

/**
 * Update an existing currency
 */
export const updateCurrency = async (id: string, currencyData: CurrencyInput): Promise<Currency | null> => {
  const response = await api.put<ApiResponse<Currency>>(`/api/finance/currency/${id}`, currencyData);
  return response.data || null;
};

/**
 * Delete a currency
 */
export const deleteCurrency = async (id: string): Promise<boolean> => {
  const response = await api.delete<ApiResponse<{ success: boolean }>>(`/api/finance/currency/${id}`);
  return response.success || false;
};

/**
 * Convert currency from one to another
 */
export const convertCurrency = async (
  conversionData: CurrencyConversionInput
): Promise<CurrencyConversionResult | null> => {
  const response = await api.post<ApiResponse<CurrencyConversionResult>>('/api/finance/currency/convert', conversionData);
  return response.data || null;
};
