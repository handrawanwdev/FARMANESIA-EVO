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
const categories = [
  { id: 'all', name: 'All Products', icon: <FaPills size={16} /> },
  { id: 'tablet', name: 'Tablets', icon: <FaTablets size={16} /> },
  { id: 'capsule', name: 'Capsules', icon: <FaCapsules size={16} /> },
  { id: 'syrup', name: 'Syrups', icon: <FaFlask size={16} /> },
  { id: 'injection', name: 'Injections', icon: <FaSyringe size={16} /> },
  { id: 'topical', name: 'Topical', icon: <FaBandAid size={16} /> },
  { id: 'eyedrop', name: 'Eye Drops', icon: <FaEye size={16} /> },
  { id: 'vitamin', name: 'Vitamins', icon: <FaHeart size={16} /> },
  { id: 'baby', name: 'Baby Care', icon: <FaBaby size={16} /> },
  { id: 'equipment', name: 'Medical Equip', icon: <FaStethoscope size={16} /> },
  { id: 'prescription', name: 'Prescription', icon: <FaUserMd size={16} /> },
  { id: 'herbal', name: 'Herbal', icon: <FaAllergies size={16} /> },
  { id: 'dental', name: 'Dental', icon: <FaTooth size={16} /> },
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
                             (product.category && product.category.toLowerCase() === selectedCategory.toLowerCase());
      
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
            placeholder="Search for medicines, health products..."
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
              <span>{category.name}</span>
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
            <h3 className="text-lg font-medium text-gray-800">No Products Found</h3>
            <p className="text-gray-500 mt-1">Try adjusting your search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {filteredProducts.map((product) => (
              <div 
                key={product.id} 
                className="bg-white rounded-lg overflow-hidden shadow hover:shadow-md transition-all flex flex-col relative group border border-gray-100"
              >
                {/* Product Image */}
                <div 
                  className="h-24 bg-gray-100 flex items-center justify-center relative overflow-hidden"
                  onClick={() => onDetailView(product)}
                >
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-red-50">
                      <FaPills className="text-red-400" size={24} />
                    </div>
                  )}
                  
                  {/* Stock Badge */}
                  <div className={`absolute top-2 right-2 text-xs font-medium px-1.5 py-0.5 rounded-full ${product.stock > product.minStock ? 'bg-green-100 text-green-800' : product.stock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                    {product.stock > product.minStock ? 'Stok Ada' : product.stock > 0 ? 'Stok Rendah' : 'Habis'}
                  </div>
                </div>
                
                {/* Product Details */}
                <div className="p-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 
                      className="font-medium text-gray-800 line-clamp-2 text-xs"
                      onClick={() => onDetailView(product)}
                      title={product.name}
                    >
                      {product.name}
                    </h3>
                    <div className="mt-0.5 flex items-center text-[10px] text-gray-500">
                      <span>{product.category || 'General'}</span>
                      <span className="mx-1">•</span>
                      <span>{product.unit || 'Pcs'}</span>
                    </div>
                  </div>
                  
                  <div className="mt-2 flex items-center justify-between">
                    <div className="font-bold text-red-600 text-xs">{formatIDR(product.price)}</div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onProductSelect(product);
                      }}
                      className="p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      title="Add to cart"
                      disabled={product.stock <= 0}
                    >
                      <FaPlus size={12} />
                    </button>
                  </div>
                </div>
                
                {/* Detail button */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDetailView(product);
                  }}
                  className="absolute top-2 left-2 h-6 w-6 rounded-full bg-white bg-opacity-80 text-red-500 flex items-center justify-center hover:bg-opacity-100"
                  title="View Details"
                >
                  <FaInfoCircle size={12} />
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
