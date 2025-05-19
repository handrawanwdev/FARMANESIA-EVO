import axios, { AxiosResponse } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

// Types
export interface Category {
  id: string;
  name: string;
  description?: string;
  color?: string;
  productCount: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Response type for paginated results
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const warehouseService = {
  getAll: () => axios.get(`${API_URL}/inventory/warehouses`),
  getById: (id: string) => axios.get(`${API_URL}/inventory/warehouses/${id}`),
  create: (data: any) => axios.post(`${API_URL}/inventory/warehouses`, data),
  update: (id: string, data: any) => axios.put(`${API_URL}/inventory/warehouses/${id}`, data),
  delete: (id: string) => axios.delete(`${API_URL}/inventory/warehouses/${id}`)
};

export const rackService = {
  getAll: () => axios.get(`${API_URL}/inventory/racks`),
  getByWarehouse: (warehouseId: string) => axios.get(`${API_URL}/inventory/racks?warehouseId=${warehouseId}`),
  getById: (id: string) => axios.get(`${API_URL}/inventory/racks/${id}`),
  create: (data: any) => axios.post(`${API_URL}/inventory/racks`, data),
  update: (id: string, data: any) => axios.put(`${API_URL}/inventory/racks/${id}`, data),
  delete: (id: string) => axios.delete(`${API_URL}/inventory/racks/${id}`)
};

export const categoryService = {
  /**
   * Get all categories with pagination and search
   */
  getAll: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
  }): Promise<AxiosResponse<PaginatedResponse<Category>>> => {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());
    
    const queryString = queryParams.toString();
    return axios.get(`${API_URL}/inventory/categories${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get a single category by ID
   */
  getById: (id: string): Promise<AxiosResponse<Category>> => {
    return axios.get(`${API_URL}/inventory/categories/${id}`);
  },

  /**
   * Create a new category
   */
  create: (data: Omit<Category, 'id' | 'productCount' | 'createdAt' | 'updatedAt'>): Promise<AxiosResponse<Category>> => {
    return axios.post(`${API_URL}/inventory/categories`, data);
  },

  /**
   * Update an existing category
   */
  update: (id: string, data: Partial<Omit<Category, 'id' | 'productCount' | 'createdAt' | 'updatedAt'>>): Promise<AxiosResponse<Category>> => {
    return axios.put(`${API_URL}/inventory/categories/${id}`, data);
  },

  /**
   * Delete a category
   */
  delete: (id: string): Promise<AxiosResponse<void>> => {
    return axios.delete(`${API_URL}/inventory/categories/${id}`);
  },

  /**
   * Toggle category active status
   */
  toggleStatus: (id: string, isActive: boolean): Promise<AxiosResponse<Category>> => {
    return axios.patch(`${API_URL}/inventory/categories/${id}/status`, { isActive });
  },

  /**
   * Get category statistics
   */
  getStats: (): Promise<AxiosResponse<{
    total: number;
    active: number;
    inactive: number;
  }>> => {
    return axios.get(`${API_URL}/inventory/categories/stats`);
  }
};

// Add axios response interceptor for error handling
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('API Error:', error.response.data);
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('API Error: No response received', error.request);
      return Promise.reject({ message: 'Tidak ada respons dari server' });
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('API Error:', error.message);
      return Promise.reject({ message: error.message });
    }
  }
);
