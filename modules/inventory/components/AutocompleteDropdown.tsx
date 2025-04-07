import React from 'react';
import { createPortal } from 'react-dom';
import { FaPlus } from 'react-icons/fa';

// Tipe produk
export interface Product {
  id: string;
  name: string;
  sku?: string;
  unit: string;
  categoryId?: string;
  categoryName?: string;
  drugClassification?: string;
}

interface AutocompleteDropdownProps {
  products: Product[];
  isOpen: boolean;
  position: { top: number; left: number; width: number };
  onSelectProduct: (product: Product) => void;
}

const AutocompleteDropdown: React.FC<AutocompleteDropdownProps> = ({
  products,
  isOpen,
  position,
  onSelectProduct
}) => {
  if (!isOpen || products.length === 0) return null;

  return createPortal(
    <div 
      className="fixed z-[9999] overflow-auto rounded-lg bg-white py-1 shadow-xl border-2 border-orange-300 max-h-[300px]"
      style={{
        position: 'absolute',
        top: `${position.top}px`, 
        left: `${position.left}px`,
        width: `${position.width}px`,
      }}
    >
      {products.map((product) => (
        <div
          key={product.id}
          className="flex items-center justify-between px-4 py-2 cursor-pointer hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 transition-colors"
          onClick={() => onSelectProduct(product)}
        >
          <div className="flex-1">
            <div className="font-medium">{product.name}</div>
            <div className="flex flex-wrap items-center text-xs text-gray-500 mt-0.5">
              <span className="bg-orange-100 text-orange-800 rounded-full px-2 py-0.5 mr-2">{product.sku || 'N/A'}</span>
              <span>{product.unit}</span>
              {product.categoryName && (
                <span className="ml-2 text-gray-400">• {product.categoryName}</span>
              )}
            </div>
          </div>
          <div>
            <div className="rounded-full bg-gradient-to-r from-orange-500 to-amber-600 text-white p-1 hover:from-orange-600 hover:to-amber-700 transition-all">
              <FaPlus className="h-3 w-3" />
            </div>
          </div>
        </div>
      ))}
    </div>,
    document.body
  );
};

export default AutocompleteDropdown;
