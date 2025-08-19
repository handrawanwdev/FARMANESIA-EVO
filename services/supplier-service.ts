import axios from 'axios';
import { AxiosRequestConfig } from 'axios';

// Type definitions
export interface Supplier {
  id: string;
  name: string;
  code: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
  website?: string;
  taxId?: string;
  status: 'active' | 'inactive';
  statusColor?: string;
  paymentTerms?: string;
  bankName?: string;
  bankAccount?: string;
  bankAccountName?: string;
  notes?: string;
  rating?: number;
  categories?: string[];
  registrationDate?: string;
  lastOrder?: string;
  totalOrders?: number;
  totalSpent?: number;
}

export interface SupplierPaginationResult {
  suppliers: Supplier[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  isFallback?: boolean;
}

// Mock data for development and fallback
const mockSuppliers: Supplier[] = [
  {
    id: 'S001',
    name: 'PT Pharma Indonesia',
    code: 'PHARIND',
    contactPerson: 'Budi Dharma',
    email: 'budi.dharma@pharmaindonesia.com',
    phone: '021-5551234',
    address: 'Jl. Industri Farmasi No. 45, Jakarta Timur',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '13950',
    country: 'Indonesia',
    website: 'https://www.pharmaindonesia.com',
    taxId: '15.555.612.3-017.000',
    status: 'active',
    statusColor: '#ef4444', // Red for active suppliers
    paymentTerms: 'NET 30',
    bankName: 'Bank Mandiri',
    bankAccount: '1234567890',
    bankAccountName: 'PT Pharma Indonesia',
    notes: 'Pemasok utama obat-obatan',
    rating: 5,
    categories: ['Obat Bebas', 'Obat Resep', 'Suplemen'],
    registrationDate: '2024-01-10',
    lastOrder: '2025-04-10',
    totalOrders: 12,
    totalSpent: 156500000
  },
  {
    id: 'S002',
    name: 'PT Medika Farma',
    code: 'MEDFARM',
    contactPerson: 'Lina Wijaya',
    email: 'lina@medikafarma.co.id',
    phone: '021-6667890',
    address: 'Jl. Raya Bogor Km. 24, Jakarta Timur',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '13750',
    country: 'Indonesia',
    website: 'https://www.medikafarma.co.id',
    taxId: '15.666.432.3-017.000',
    status: 'active',
    statusColor: '#ef4444', // Red for active suppliers
    paymentTerms: 'NET 15',
    bankName: 'BCA',
    bankAccount: '9876543210',
    bankAccountName: 'PT Medika Farma',
    notes: 'Pemasok antibiotik dan obat resep',
    rating: 4,
    categories: ['Obat Resep', 'Obat Keras'],
    registrationDate: '2024-02-15',
    lastOrder: '2025-04-16',
    totalOrders: 8,
    totalSpent: 92750000
  },
  {
    id: 'S003',
    name: 'PT Medical Supplies',
    code: 'MEDSUP',
    contactPerson: 'Hendro Santoso',
    email: 'hendro@medicalsupplies.co.id',
    phone: '021-7778901',
    address: 'Jl. Raya Serpong No. 88, Tangerang Selatan',
    city: 'Tangerang',
    province: 'Banten',
    postalCode: '15310',
    country: 'Indonesia',
    website: 'https://www.medicalsupplies.co.id',
    taxId: '15.777.321.3-017.000',
    status: 'active',
    statusColor: '#ef4444', // Red for active suppliers
    paymentTerms: 'NET 45',
    bankName: 'BNI',
    bankAccount: '1122334455',
    bankAccountName: 'PT Medical Supplies',
    notes: 'Pemasok alat kesehatan',
    rating: 4,
    categories: ['Alat Kesehatan', 'Masker', 'Sarung Tangan'],
    registrationDate: '2024-03-20',
    lastOrder: '2025-04-18',
    totalOrders: 5,
    totalSpent: 45250000
  }
];

/**
 * SupplierService class for interacting with the supplier API
 */
class SupplierService {
  private apiBaseUrl: string;
  private isDevelopment: boolean;

  constructor() {
    this.apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || '';
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  /**
   * Get all suppliers with search and pagination
   */
  async getSuppliers(params: { 
    page?: number; 
    limit?: number; 
    search?: string; 
    status?: string;
  }): Promise<SupplierPaginationResult> {
    try {
      const config: AxiosRequestConfig = {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          search: params.search || '',
          status: params.status || ''
        }
      };

      const response = await axios.get(`${this.apiBaseUrl}/api/purchasing/suppliers`, config);
      
      // Check if data is from fallback
      if (response.headers['x-data-source'] === 'fallback') {
        console.warn('Using fallback supplier data from API');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      
      // Fall back to mock data in case of error
      console.warn('Falling back to local mock supplier data');
      
      // Filter suppliers based on search query
      let filteredSuppliers = [...mockSuppliers];
      
      if (params.search) {
        const searchLower = params.search.toLowerCase();
        filteredSuppliers = filteredSuppliers.filter(supplier => 
          supplier.name.toLowerCase().includes(searchLower) ||
          supplier.code.toLowerCase().includes(searchLower) ||
          supplier.contactPerson?.toLowerCase().includes(searchLower) ||
          supplier.email?.toLowerCase().includes(searchLower) ||
          supplier.phone?.includes(params.search || '')
        );
      }
      
      // Filter by status if provided
      if (params.status) {
        filteredSuppliers = filteredSuppliers.filter(supplier => 
          supplier.status === params.status
        );
      }
      
      // Pagination logic
      const page = params.page || 1;
      const limit = params.limit || 10;
      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;
      const paginatedSuppliers = filteredSuppliers.slice(startIndex, endIndex);
      
      return {
        suppliers: paginatedSuppliers,
        pagination: {
          total: filteredSuppliers.length,
          page,
          limit,
          totalPages: Math.ceil(filteredSuppliers.length / limit)
        },
        isFallback: true
      };
    }
  }

  /**
   * Get a supplier by ID
   */
  async getSupplierById(id: string): Promise<Supplier> {
    try {
      const response = await axios.get(`${this.apiBaseUrl}/api/purchasing/suppliers?id=${id}`);
      
      // Check if data is from fallback
      if (response.headers['x-data-source'] === 'fallback') {
        console.warn('Using fallback supplier data from API');
      }
      
      return response.data;
    } catch (error) {
      console.error(`Error fetching supplier with ID ${id}:`, error);
      
      // Fall back to mock data in case of error
      console.warn('Falling back to local mock supplier data');
      
      const supplier = mockSuppliers.find(s => s.id === id);
      
      if (!supplier) {
        throw new Error(`Supplier with ID ${id} not found`);
      }
      
      return {
        ...supplier,
        isFallback: true
      };
    }
  }

  /**
   * Create a new supplier
   */
  async createSupplier(supplierData: Partial<Supplier>): Promise<Supplier> {
    try {
      const response = await axios.post(`${this.apiBaseUrl}/api/purchasing/suppliers`, supplierData);
      
      // Check if data is from fallback
      if (response.headers['x-data-source'] === 'fallback') {
        console.warn('Using fallback supplier creation from API');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error creating supplier:', error);
      
      // In development mode, create a mock supplier
      if (this.isDevelopment) {
        console.warn('Creating mock supplier locally');
        
        // Generate a unique supplier ID
        const supplierId = `S${String(mockSuppliers.length + 1).padStart(3, '0')}`;
        
        // Create new supplier object with default values
        const newSupplier: Supplier = {
          id: supplierId,
          name: supplierData.name || 'New Supplier',
          code: supplierData.code || `SUP${mockSuppliers.length + 1}`,
          phone: supplierData.phone || '021-0000000',
          status: 'active',
          statusColor: '#ef4444', // Red for active suppliers
          registrationDate: new Date().toISOString().split('T')[0],
          totalOrders: 0,
          ...supplierData
        };
        
        // Add to mock suppliers array
        mockSuppliers.push(newSupplier);
        
        return {
          ...newSupplier,
          isFallback: true
        };
      }
      
      throw error;
    }
  }

  /**
   * Update an existing supplier
   */
  async updateSupplier(id: string, updateData: Partial<Supplier>): Promise<Supplier> {
    try {
      const response = await axios.put(`${this.apiBaseUrl}/api/purchasing/suppliers`, {
        id,
        ...updateData
      });
      
      // Check if data is from fallback
      if (response.headers['x-data-source'] === 'fallback') {
        console.warn('Using fallback supplier update from API');
      }
      
      return response.data;
    } catch (error) {
      console.error(`Error updating supplier with ID ${id}:`, error);
      
      // In development mode, update a mock supplier
      if (this.isDevelopment) {
        console.warn('Updating mock supplier locally');
        
        // Find the supplier by ID
        const supplierIndex = mockSuppliers.findIndex(s => s.id === id);
        
        if (supplierIndex === -1) {
          throw new Error(`Supplier with ID ${id} not found`);
        }
        
        // Update supplier data
        const updatedSupplier = {
          ...mockSuppliers[supplierIndex],
          ...updateData
        };
        
        // Update the array
        mockSuppliers[supplierIndex] = updatedSupplier;
        
        return {
          ...updatedSupplier,
          isFallback: true
        };
      }
      
      throw error;
    }
  }

  /**
   * Delete a supplier
   */
  async deleteSupplier(id: string): Promise<{ message: string; id: string }> {
    try {
      const response = await axios.delete(`${this.apiBaseUrl}/api/purchasing/suppliers?id=${id}`);
      
      // Check if data is from fallback
      if (response.headers['x-data-source'] === 'fallback') {
        console.warn('Using fallback supplier deletion from API');
      }
      
      return response.data;
    } catch (error) {
      console.error(`Error deleting supplier with ID ${id}:`, error);
      
      // In development mode, delete a mock supplier
      if (this.isDevelopment) {
        console.warn('Deleting mock supplier locally');
        
        // Find the supplier by ID
        const supplierIndex = mockSuppliers.findIndex(s => s.id === id);
        
        if (supplierIndex === -1) {
          throw new Error(`Supplier with ID ${id} not found`);
        }
        
        // Remove supplier from array
        mockSuppliers.splice(supplierIndex, 1);
        
        return {
          message: 'Supplier deleted successfully',
          id,
          isFallback: true
        };
      }
      
      throw error;
    }
  }
}

// Export a singleton instance
const supplierService = new SupplierService();
export default supplierService;
