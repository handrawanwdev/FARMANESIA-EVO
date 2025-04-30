import { Integration, IntegrationSyncLog, IntegrationSyncResult } from '../types/integration';
import { apiService as api } from './api';

export interface IntegrationInput {
  name: string;
  type: string;
  description?: string;
  apiEndpoint: string;
  apiKey: string;
  isActive?: boolean;
  syncFrequency?: string;
}

export interface IntegrationFilters {
  type?: string;
  isActive?: boolean;
  name?: string;
  page?: number;
  pageSize?: number;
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
 * Fetch integrations with optional filtering
 */
export const getIntegrations = async (filters: IntegrationFilters = {}): Promise<{
  data: Integration[];
  pagination: { total: number; page: number; pageSize: number; totalPages: number };
}> => {
  const response = await api.get<ApiResponse<Integration[]>>('/api/integration/settings', { 
    params: filters 
  });
  
  return {
    data: response.data || [],
    pagination: response.pagination || { total: 0, page: 1, pageSize: 10, totalPages: 0 }
  };
};

/**
 * Fetch a specific integration by ID
 */
export const getIntegrationById = async (id: string): Promise<Integration | null> => {
  const response = await api.get<ApiResponse<Integration>>(`/api/integration/settings/${id}`);
  return response.data || null;
};

/**
 * Create a new integration
 */
export const createIntegration = async (integrationData: IntegrationInput): Promise<Integration | null> => {
  const response = await api.post<ApiResponse<Integration>>('/api/integration/settings', integrationData);
  return response.data || null;
};

/**
 * Update an existing integration
 */
export const updateIntegration = async (id: string, integrationData: IntegrationInput): Promise<Integration | null> => {
  const response = await api.put<ApiResponse<Integration>>(`/api/integration/settings/${id}`, integrationData);
  return response.data || null;
};

/**
 * Delete an integration
 */
export const deleteIntegration = async (id: string): Promise<boolean> => {
  const response = await api.delete<ApiResponse<{ success: boolean }>>(`/api/integration/settings/${id}`);
  return response.success || false;
};

/**
 * Toggle integration active status
 */
export const toggleIntegrationStatus = async (id: string, isActive: boolean): Promise<Integration | null> => {
  const response = await api.post<ApiResponse<Integration>>('/api/integration/settings/toggle', { id, isActive });
  return response.data || null;
};

/**
 * Trigger manual sync for an integration
 */
export const syncIntegration = async (id: string): Promise<{
  integration: Integration;
  syncResult: IntegrationSyncResult;
} | null> => {
  const response = await api.post<ApiResponse<{
    integration: Integration;
    syncResult: IntegrationSyncResult;
  }>>('/api/integration/settings/sync', { id });
  return response.data || null;
};
