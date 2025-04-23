import React, { useState, useEffect } from 'react';
import { FaSearch, FaPills, FaTablets, FaCapsules, FaSyringe, FaFlask, FaVials, FaInfoCircle, FaBandAid, FaEye, FaHeart, FaBaby, FaStethoscope, FaUserMd, FaAllergies, FaTooth, FaPlus } from 'react-icons/fa';
import { Input } from '@/components/ui/input';
import { SimplifiedProduct } from '@/types/simplified-products';

interface ProductWithStock extends SimplifiedProduct {
  stock: number;
  minStock: number;
  buyPrice: number;
  barcode?: string;
  sku?: string;
  categoryId?: string; // Added to match inventory product structure
}

interface ProductSearchProps {
  products: ProductWithStock[];
  onProductSelect: (product: ProductWithStock) => void;
  onDetailView: (product: ProductWithStock) => void;
  isLoading: boolean;
}

// Helper function to format currency
const formatIDR = (value: number): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return 'Rp 0';
  }
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};

// Define categories with icons
// Function to get category icon based on category name
const getCategoryIcon = (category?: string) => {
  const categoryLower = (category || '').toLowerCase();
  
  if (categoryLower.includes('bebas terbatas')) return <FaTablets size={16} className="text-white" />;
  if (categoryLower.includes('keras')) return <FaCapsules size={16} className="text-white" />;
  if (categoryLower.includes('bebas')) return <FaPills size={16} className="text-white" />;
  if (categoryLower.includes('suplemen')) return <FaFlask size={16} className="text-white" />;
  if (categoryLower.includes('alat kesehatan') || categoryLower.includes('alkes')) return <FaSyringe size={16} className="text-white" />;
  if (categoryLower.includes('kosmetik')) return <FaEye size={16} className="text-white" />;
  if (categoryLower.includes('herbal')) return <FaAllergies size={16} className="text-white" />;
  if (categoryLower.includes('bayi') || categoryLower.includes('anak')) return <FaBaby size={16} className="text-white" />;
  if (categoryLower.includes('alat bantu')) return <FaStethoscope size={16} className="text-white" />;
  if (categoryLower.includes('perawatan')) return <FaHeart size={16} className="text-white" />;
  
  // Default icon
  return <FaPills size={16} className="text-white" />;
};

const categories = [
  { id: 'all', name: 'Semua Produk', icon: <FaPills size={16} /> },
  { id: '1', name: 'Obat Bebas', icon: <FaPills size={16} /> },
  { id: '2', name: 'Obat Bebas Terbatas', icon: <FaTablets size={16} /> },
  { id: '3', name: 'Obat Keras', icon: <FaCapsules size={16} /> },
  { id: '4', name: 'Suplemen', icon: <FaFlask size={16} /> },
  { id: '5', name: 'Alat Kesehatan', icon: <FaSyringe size={16} /> },
  { id: '6', name: 'Kosmetik', icon: <FaEye size={16} /> },
  { id: '7', name: 'Herbal', icon: <FaAllergies size={16} /> },
  { id: '8', name: 'Bayi & Anak', icon: <FaBaby size={16} /> },
  { id: '9', name: 'Alat Bantu', icon: <FaStethoscope size={16} /> },
  { id: '10', name: 'Perawatan Tubuh', icon: <FaHeart size={16} /> },
];

const ProductSearch: React.FC<ProductSearchProps> = ({ products, onProductSelect, onDetailView, isLoading }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filteredProducts, setFilteredProducts] = useState<ProductWithStock[]>(products);
  
  // Filter products whenever search term or category changes
  useEffect(() => {
    if (isLoading) return;
    
    const filtered = products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           (product.barcode && product.barcode.includes(searchTerm)) ||
                           (product.sku && product.sku.includes(searchTerm));
      
      const matchesCategory = selectedCategory === 'all' || 
                             (product.categoryId === selectedCategory) || 
                             (product.category && typeof product.category === 'string' && product.category.toLowerCase().includes(selectedCategory.toLowerCase()));
      
      return matchesSearch && matchesCategory;
    });
    
    setFilteredProducts(filtered);
  }, [searchTerm, selectedCategory, products, isLoading]);
  
  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  // Handle category selection
  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };
  
  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-12 h-12 rounded-full border-4 border-red-200 border-t-red-500 animate-spin"></div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-full max-h-screen overflow-hidden">
      {/* Search Input */}
      <div className="mb-2">
        <div className="relative">
          <Input
            placeholder="Cari produk kesehatan, obat..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="pl-10 py-2 h-9 border-gray-200 rounded focus:ring-2 focus:ring-red-500 focus:border-red-500"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
        </div>
      </div>
      
      {/* Category Selection */}
      <div className="mb-2">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategorySelect(category.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors ${selectedCategory === category.id ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-red-50'}`}
            >
              <span>{category.icon}</span>
              <span className="whitespace-nowrap">{category.name}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto hide-scrollbar" style={{ maxHeight: 'calc(100vh - 140px)' }}>
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <FaPills className="text-red-300" size={32} />
            </div>
            <h3 className="text-lg font-medium text-gray-800">Produk Tidak Ditemukan</h3>
            <p className="text-gray-500 mt-1">Coba sesuaikan pencarian atau kategori</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {filteredProducts.map((product) => (
              <div 
                key={product.id} 
                className="rounded-lg overflow-hidden shadow hover:shadow-md transition-all flex flex-col relative group border border-gray-100 transform hover:scale-[1.01] hover:border-red-200"
              >
                {/* Stylish Card Header with Category Icon */}
                <div 
                  className="relative overflow-hidden cursor-pointer"
                  onClick={() => onDetailView(product)}
                >
                  <div className="h-16 bg-gradient-to-r from-red-500 to-orange-400 flex items-center justify-between p-2 relative overflow-hidden">
                    {/* Dynamic category icon based on product category */}
                    <div className="bg-white bg-opacity-20 h-10 w-10 rounded-full flex items-center justify-center backdrop-blur-sm">
                      {getCategoryIcon(product.category)}
                    </div>
                    
                    {/* Product Type Pill */}
                    <div className="text-xs font-semibold text-white px-2 py-0.5 rounded-full bg-white bg-opacity-20 backdrop-blur-sm">
                      {product.unit || 'Pcs'}
                    </div>
                    
                    {/* Decorative elements */}
                    <div className="absolute -right-6 -bottom-6 w-12 h-12 bg-white opacity-10 rounded-full"></div>
                    <div className="absolute -left-2 -top-2 w-8 h-8 bg-white opacity-10 rounded-full"></div>
                  </div>
                  
                  {/* Stock Badge - Positioned at the bottom of the gradient header */}
                  <div className={`absolute bottom-0 right-0 text-xs font-medium px-2 py-0.5 rounded-tl-md ${product.stock > product.minStock ? 'bg-green-100 text-green-800' : product.stock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                    {product.stock > product.minStock ? 'Stok Ada' : product.stock > 0 ? 'Stok Rendah' : 'Habis'}
                  </div>
                </div>
                
                {/* Product Details */}
                <div className="p-2.5 flex-1 flex flex-col justify-between bg-white">
                  <div>
                    <h3 
                      className="font-medium text-gray-800 line-clamp-2 text-xs"
                      onClick={() => onDetailView(product)}
                      title={product.name}
                    >
                      {product.name}
                    </h3>
                    <div className="mt-1 flex items-center text-[10px] text-gray-500">
                      <span className="font-medium text-orange-600">{product.category || 'General'}</span>
                    </div>
                  </div>
                  
                  <div className="mt-2 flex items-center justify-between">
                    <div className="font-bold text-red-600 text-xs">{formatIDR(product.price)}</div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onProductSelect(product);
                      }}
                      className="p-1 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-md hover:from-red-600 hover:to-orange-600 transition-colors shadow-sm"
                      title="Add to cart"
                      disabled={product.stock <= 0}
                    >
                      <FaPlus size={10} />
                    </button>
                  </div>
                </div>
                
                {/* Detail button */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDetailView(product);
                  }}
                  className="absolute top-1 left-1 h-5 w-5 rounded-full bg-white bg-opacity-30 text-white flex items-center justify-center hover:bg-opacity-50 backdrop-blur-sm"
                  title="View Details"
                >
                  <FaInfoCircle size={10} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductSearch;
