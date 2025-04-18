import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Pagination from '../common/Pagination';
import { toast } from 'react-hot-toast';
import { Spinner, Badge, Dialog } from '../ui';
import { ExclamationCircleIcon, WifiOffIcon } from '@heroicons/react/24/outline';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stockQuantity: number;
  description?: string;
  imagePath?: string;
  status: string;
  statusColor: string;
  subcategory?: string;
}

interface ProductListProps {
  initialProducts?: Product[];
  showFilters?: boolean;
}

const ProductList: React.FC<ProductListProps> = ({ initialProducts = [], showFilters = true }) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isOfflineData, setIsOfflineData] = useState<boolean>(false);
  const [showOfflineNotice, setShowOfflineNotice] = useState<boolean>(false);
  const router = useRouter();

  // Categories for the filter - with the red-orange color scheme
  const categories = [
    { name: 'All', color: '#ef4444' },
    { name: 'Analgesic', color: '#f97316' },
    { name: 'Antibiotic', color: '#ef4444' },
    { name: 'Antiseptic', color: '#f97316' },
    { name: 'Vitamin', color: '#ef4444' },
    { name: 'Supplement', color: '#f97316' }
  ];

  // Statuses for the filter - with the red-orange color scheme
  const statuses = [
    { name: 'All', color: '#ef4444' },
    { name: 'In Stock', color: '#ef4444' },
    { name: 'Low Stock', color: '#f97316' },
    { name: 'Out of Stock', color: '#b91c1c' }
  ];

  useEffect(() => {
    fetchProducts();
  }, [page, searchTerm, category, statusFilter, sortBy, sortOrder]);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    setIsOfflineData(false);

    try {
      const params: Record<string, string | number> = {
        page,
        limit: 10,
        sortBy,
        sortOrder
      };

      if (searchTerm) params.search = searchTerm;
      if (category && category !== 'All') params.category = category;
      if (statusFilter && statusFilter !== 'All') params.status = statusFilter;

      const response = await axios.get('/api/inventory/products', { params });
      
      // Check if the response indicates offline data
      if (response.headers['x-data-source'] === 'fallback' || response.data.data.isFallback) {
        setIsOfflineData(true);
        setShowOfflineNotice(true);
      }

      const { products, pagination } = response.data.data;
      setProducts(products);
      setTotalPages(pagination.totalPages);
    } catch (err) {
      console.error('Error fetching products:', err);
      
      // Attempt to load from localStorage as fallback
      const cachedData = localStorage.getItem('farmanesia_products');
      if (cachedData) {
        const { products, timestamp } = JSON.parse(cachedData);
        setProducts(products);
        setIsOfflineData(true);
        setShowOfflineNotice(true);
        
        // Show toast notification
        const cacheTime = new Date(timestamp).toLocaleString();
        toast.warning(`Using cached data from ${cacheTime}. Some features may be limited.`);
      } else {
        setError('Failed to load products. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Save current products to localStorage for offline use
  useEffect(() => {
    if (products.length > 0 && !isOfflineData) {
      localStorage.setItem('farmanesia_products', JSON.stringify({
        products,
        timestamp: new Date().toISOString()
      }));
    }
  }, [products, isOfflineData]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleProductClick = (productId: string) => {
    router.push(`/inventory/products/${productId}`);
  };

  if (loading && !products.length) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" color="#ef4444" />
      </div>
    );
  }

  if (error && !products.length) {
    return (
      <div className="bg-red-50 p-4 rounded-md border border-red-200 text-red-700">
        <div className="flex items-center">
          <ExclamationCircleIcon className="h-5 w-5 mr-2 text-red-500" />
          <p>{error}</p>
        </div>
        <button 
          onClick={fetchProducts}
          className="mt-3 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {isOfflineData && showOfflineNotice && (
        <Dialog
          open={showOfflineNotice}
          onClose={() => setShowOfflineNotice(false)}
          title="Offline Mode"
          icon={<WifiOffIcon className="h-6 w-6 text-amber-500" />}
        >
          <div className="py-4">
            <p className="text-gray-700">
              You're viewing data in offline mode. Some information may not be up to date.
            </p>
            <p className="text-gray-700 mt-2">
              Changes you make will be synchronized when your connection is restored.
            </p>
            <button 
              onClick={() => {
                setShowOfflineNotice(false);
                fetchProducts();
              }}
              className="mt-4 w-full px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-md hover:from-red-600 hover:to-orange-600"
            >
              Retry Connection
            </button>
          </div>
        </Dialog>
      )}

      {showFilters && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
              >
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name === 'All' ? '' : cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
              >
                {statuses.map((status) => (
                  <option key={status.name} value={status.name === 'All' ? '' : status.name}>
                    {status.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isOfflineData && (
            <div className="mt-3 flex items-center p-2 bg-amber-50 border border-amber-200 rounded-md">
              <WifiOffIcon className="h-5 w-5 text-amber-500 mr-2" />
              <span className="text-sm text-amber-800">
                You're viewing offline data. Some features may be limited.
              </span>
              <button 
                onClick={fetchProducts}
                className="ml-auto text-sm text-red-600 hover:text-red-800"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                onClick={() => handleSort('name')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                Product Name
                {sortBy === 'name' && (
                  <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
              <th
                onClick={() => handleSort('category')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                Category
                {sortBy === 'category' && (
                  <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
              <th
                onClick={() => handleSort('price')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                Price
                {sortBy === 'price' && (
                  <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
              <th
                onClick={() => handleSort('stockQuantity')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                Stock
                {sortBy === 'stockQuantity' && (
                  <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.length > 0 ? (
              products.map((product) => (
                <tr 
                  key={product.id} 
                  onClick={() => handleProductClick(product.id)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{product.category}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: 'IDR',
                        minimumFractionDigits: 0
                      }).format(product.price)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{product.stockQuantity}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge color={product.statusColor} text={product.status} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  No products found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="p-4 border-t border-gray-200">
        <Pagination 
          currentPage={page} 
          totalPages={totalPages} 
          onPageChange={handlePageChange} 
        />
      </div>
    </div>
  );
};

export default ProductList;
