import { useState, useEffect } from 'react';
import api from '@/utils/api-client';

export interface LowStockProduct {
  id: string;
  name: string;
  sku: string;
  stock: number;
  reorderPoint: number;
  price: number;
  category?: {
    id: string;
    name: string;
  };
  supplier?: {
    id: string;
    name: string;
  };
}

interface LowStockResponse {
  data: LowStockProduct[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    isMock: boolean;
  };
}

interface UseLowStockProductsOptions {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  autoFetch?: boolean;
}

const mockLowStockProducts: LowStockProduct[] = [
  {
    id: '1',
    name: 'Paracetamol 500mg',
    sku: 'MED001',
    stock: 5,
    reorderPoint: 20,
    price: 15000,
    category: { id: '1', name: 'Obat Bebas' },
    supplier: { id: '1', name: 'PT. Kimia Farma' },
  },
  {
    id: '2',
    name: 'Amoxicillin 500mg',
    sku: 'MED002',
    stock: 3,
    reorderPoint: 15,
    price: 25000,
    category: { id: '2', name: 'Obat Resep' },
    supplier: { id: '2', name: 'PT. Kalbe Farma' },
  },
  {
    id: '3',
    name: 'Vitamin C 1000mg',
    sku: 'VIT001',
    stock: 8,
    reorderPoint: 25,
    price: 45000,
    category: { id: '3', name: 'Vitamin & Suplemen' },
    supplier: { id: '1', name: 'PT. Kimia Farma' },
  }
];

/**
 * Custom hook to fetch and manage low stock products
 * Follows the "Data Mock First" approach - initializing UI with mock data before API calls
 * Includes built-in error resilience with fallback to mock data
 */
export const useLowStockProducts = (options: UseLowStockProductsOptions = {}) => {
  const { 
    page = 1, 
    limit = 10, 
    search = '', 
    sortBy = 'stock', 
    sortOrder = 'ASC',
    autoFetch = true
  } = options;

  const [products, setProducts] = useState<LowStockProduct[]>(mockLowStockProducts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState({
    total: mockLowStockProducts.length,
    page,
    limit,
    totalPages: Math.ceil(mockLowStockProducts.length / limit),
    isMock: true
  });

  const fetchLowStockProducts = async (
    pageParam = page,
    searchParam = search,
    limitParam = limit,
    sortByParam = sortBy,
    sortOrderParam = sortOrder
  ) => {
    setLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams({
        page: pageParam.toString(),
        limit: limitParam.toString(),
        sortBy: sortByParam,
        sortOrder: sortOrderParam,
      });

      if (searchParam) {
        queryParams.append('search', searchParam);
      }

      const response = await api.get<{success: boolean, data: any[], meta: any}>(
        `/api/inventory/stock/search?lowStock=true&${queryParams.toString()}`
      );

      // Transform API data to match expected interface
      const transformedProducts: LowStockProduct[] = response.data.map((item: any) => ({
        id: item.id,
        name: item.name,
        sku: item.sku,
        stock: item.currentStock,
        reorderPoint: item.reorderPoint,
        price: item.price,
        category: item.category ? { id: '1', name: item.category } : undefined,
        supplier: item.supplier ? { id: '1', name: item.supplier } : undefined,
      }));

      setProducts(transformedProducts);
      setMeta({
        ...response.meta,
        isMock: response.meta.isMock || false
      });
    } catch (err: any) {
      console.error('Failed to fetch low stock products:', err);
      setError('Gagal memuat data produk stok rendah. Menampilkan data cadangan.');
      // Keep mock data as fallback (Data Mock First pattern)
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch when enabled
  useEffect(() => {
    if (autoFetch) {
      fetchLowStockProducts(page, search, limit, sortBy, sortOrder);
    }
  }, [autoFetch, page, search, limit, sortBy, sortOrder]);

  return {
    products,
    loading,
    error,
    meta,
    fetchLowStockProducts,
    isMockData: meta.isMock
  };
};

export default useLowStockProducts;
