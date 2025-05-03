import React from 'react';
import { FaTags } from 'react-icons/fa';

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  className?: string;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  className
}) => {
  return (
    <div className={`mb-6 ${className || ''}`} style={{ width: '100%' }}>
      <div className="flex items-center mb-3">
        <FaTags className="text-orange-500 mr-2" />
        <h3 className="text-xs font-medium text-gray-800">Kategori Produk</h3>
      </div>
      
      <div className="grid grid-cols-7 gap-2">
        <button
          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            selectedCategory === null
              ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          onClick={() => onSelectCategory(null)}
        >
          Semua
        </button>
        
        {categories.map((category) => (
          <button
            key={category}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              selectedCategory === category
                ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilter;
