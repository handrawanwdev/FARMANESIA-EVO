import axios from 'axios';
import { 
  ProductWithSKU, 
  ProductFilterParams,
  PaginatedResponse,
  ProductSearchResult
} from '../../types/inventory';

// Default API base URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class ProductService {
  async searchProducts(params: ProductFilterParams): Promise<ProductSearchResult> {
    try {
      const response = await axios.get(`${API_URL}/api/inventory/products/search`, {
        params: {
          ...params,
          limit: params.limit || 20,
          page: params.page || 1,
          sortBy: params.sortBy || 'name',
          sortOrder: params.sortOrder || 'asc'
        }
      });
      
      return {
        products: response.data.products,
        pagination: response.data.pagination,
        isFallback: false
      };
    } catch (error) {
      console.error('Error searching products:', error);
      
      // Fallback to mock data in case of error
      return this.getFallbackProducts(params);
    }
  }
  
  async getProductById(id: string): Promise<ProductWithSKU | null> {
    try {
      const response = await axios.get(`${API_URL}/api/inventory/products/${id}`);
      return response.data.product;
    } catch (error) {
      console.error(`Error fetching product with id ${id}:`, error);
      
      // Return null if product not found
      return null;
    }
  }
  
  async getProductBySku(sku: string): Promise<ProductWithSKU | null> {
    try {
      const response = await axios.get(`${API_URL}/api/inventory/products/sku/${sku}`);
      return response.data.product;
    } catch (error) {
      console.error(`Error fetching product with sku ${sku}:`, error);
      
      // Return null if product not found
      return null;
    }
  }
  
  // Fallback mock data for products
  private getFallbackProducts(params: ProductFilterParams): ProductSearchResult {
    console.warn('Using fallback mock products data');
    
    const mockProducts: ProductWithSKU[] = [
      {
        id: 'prod-001',
        sku: 'MED-PAR-001',
        name: 'Paracetamol 500mg',
        description: 'Obat pereda nyeri dan demam',
        category: 'MEDICINE',
        subcategory: 'ANALGESIC',
        price: 5000,
        costPrice: 3000,
        stock: 150,
        minimumStock: 30,
        unit: 'STRIP',
        unitsPerPack: 10,
        isActive: true,
        expiryDate: '2025-12-31',
        manufacturer: 'PT. Kimia Farma',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'prod-002',
        sku: 'MED-AMO-001',
        name: 'Amoxicillin 500mg',
        description: 'Antibiotik untuk infeksi bakteri',
        category: 'MEDICINE',
        subcategory: 'ANTIBIOTIC',
        price: 12000,
        costPrice: 8000,
        stock: 80,
        minimumStock: 20,
        unit: 'STRIP',
        unitsPerPack: 10,
        isActive: true,
        expiryDate: '2025-10-15',
        manufacturer: 'PT. Kalbe Farma',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'prod-003',
        sku: 'SUP-VIT-001',
        name: 'Vitamin C 1000mg',
        description: 'Suplemen vitamin untuk daya tahan tubuh',
        category: 'SUPPLEMENT',
        subcategory: 'VITAMIN',
        price: 25000,
        costPrice: 18000,
        stock: 100,
        minimumStock: 15,
        unit: 'BOTTLE',
        unitsPerPack: 30,
        isActive: true,
        expiryDate: '2026-05-20',
        manufacturer: 'PT. Bintang Toedjoe',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    
    // Simple client-side filtering based on the search parameters
    let filteredProducts = [...mockProducts];
    
    // Filter by search term
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      filteredProducts = filteredProducts.filter(
        p => p.name.toLowerCase().includes(searchLower) || 
             p.sku.toLowerCase().includes(searchLower) ||
             (p.description && p.description.toLowerCase().includes(searchLower))
      );
    }
    
    // Filter by category
    if (params.category) {
      filteredProducts = filteredProducts.filter(p => p.category === params.category);
    }
    
    // Calculate total pages for pagination
    const total = filteredProducts.length;
    const limit = params.limit || 20;
    const page = params.page || 1;
    const totalPages = Math.ceil(total / limit);
    
    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = Math.min(startIndex + limit, total);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    return {
      products: paginatedProducts,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        pageSize: limit
      },
      isFallback: true
    };
  }
}

export default new ProductService();
