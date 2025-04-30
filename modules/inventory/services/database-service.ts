import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.farmanesia.id/v1';
const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';

// Konfigurasi default axios dengan token
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Tambahkan token otentikasi jika tersedia
api.interceptors.request.use(config => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, error => Promise.reject(error));

/**
 * Service untuk operasi database
 */
export class DatabaseService {
  private tableName: string;
  
  constructor(tableName: string) {
    this.tableName = tableName;
  }
  
  /**
   * Mendapatkan semua data dari tabel
   * @param params Parameter query
   * @returns Data dari database
   */
  async getAll<T>(params: Record<string, any> = {}): Promise<T[]> {
    try {
      // Konversi params menjadi query string
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        queryParams.append(key, String(value));
      });
      
      const response = await api.get(`/${this.tableName}?${queryParams.toString()}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error mendapatkan data dari ${this.tableName}:`, error);
      return [];
    }
  }
  
  /**
   * Mendapatkan data berdasarkan ID
   * @param id ID
   * @returns Data
   */
  async getById<T>(id: string): Promise<T | null> {
    try {
      const response = await api.get(`/${this.tableName}/${id}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error mendapatkan data ${this.tableName} dengan ID ${id}:`, error);
      return null;
    }
  }
  
  /**
   * Membuat data baru
   * @param data Data
   * @returns Data yang dibuat
   */
  async create<T>(data: any): Promise<T | null> {
    try {
      const response = await api.post(`/${this.tableName}`, data);
      return response.data.data;
    } catch (error) {
      console.error(`Error membuat data ${this.tableName}:`, error);
      return null;
    }
  }
  
  /**
   * Memperbarui data
   * @param id ID
   * @param data Data
   * @returns Data yang diperbarui
   */
  async update<T>(id: string, data: any): Promise<T | null> {
    try {
      const response = await api.put(`/${this.tableName}/${id}`, data);
      return response.data.data;
    } catch (error) {
      console.error(`Error memperbarui data ${this.tableName} dengan ID ${id}:`, error);
      return null;
    }
  }
  
  /**
   * Menghapus data
   * @param id ID
   * @returns Status keberhasilan
   */
  async delete(id: string): Promise<boolean> {
    try {
      await api.delete(`/${this.tableName}/${id}`);
      return true;
    } catch (error) {
      console.error(`Error menghapus data ${this.tableName} dengan ID ${id}:`, error);
      return false;
    }
  }
  
  /**
   * Query kustom
   * @param endpoint Endpoint
   * @param method Metode HTTP
   * @param data Data
   * @returns Hasil query
   */
  async customQuery<T>(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', data?: any): Promise<T | null> {
    try {
      let response;
      
      switch (method) {
        case 'GET':
          response = await api.get(endpoint);
          break;
        case 'POST':
          response = await api.post(endpoint, data);
          break;
        case 'PUT':
          response = await api.put(endpoint, data);
          break;
        case 'DELETE':
          response = await api.delete(endpoint);
          break;
      }
      
      return response?.data.data || null;
    } catch (error) {
      console.error(`Error menjalankan query kustom ${endpoint}:`, error);
      return null;
    }
  }
}

// Services berdasarkan entitas
export const goodsReceiptService = new DatabaseService('inventory/receipts');
export const stockService = new DatabaseService('inventory/stock');
export const productService = new DatabaseService('products');
export const supplierService = new DatabaseService('suppliers');
export const purchaseOrderService = new DatabaseService('purchasing/orders');
export const financeService = new DatabaseService('finance');
