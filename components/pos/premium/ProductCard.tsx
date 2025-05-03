import React from 'react';
import { FaPlus, FaStar, FaTag, FaInfoCircle, FaPills, FaCapsules, FaTablets, FaFlask, FaFirstAid, FaPrescriptionBottleAlt, FaVial, FaStethoscope } from 'react-icons/fa';

// Product interface
export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
  barcode?: string;
  image?: string;
  description?: string;
  isFeatured?: boolean;
  discount?: number;
  rating?: number;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onViewDetails }) => {
  // Calculate discounted price if applicable
  const discountedPrice = product.discount 
    ? product.price - (product.price * product.discount / 100)
    : null;
  
  // Stock status
  const stockStatus = product.stock > 20 
    ? { color: 'emerald', label: 'Tersedia' }
    : product.stock > 5 
      ? { color: 'amber', label: 'Terbatas' }
      : { color: 'rose', label: 'Hampir Habis' };
  
  // Choose icon based on category
  const getCategoryIcon = () => {
    const category = product.category.toLowerCase();
    if (category.includes('analgesik') || category.includes('obat')) return FaPills;
    if (category.includes('vitamin') || category.includes('suplemen')) return FaCapsules;
    if (category.includes('antibiotik')) return FaTablets;
    if (category.includes('alat') || category.includes('kesehatan')) return FaFirstAid;
    if (category.includes('cerna') || category.includes('pencernaan')) return FaPrescriptionBottleAlt;
    if (category.includes('kulit')) return FaVial;
    if (category.includes('batuk') || category.includes('pilek')) return FaStethoscope;
    if (category.includes('alergi')) return FaFlask;
    return FaPills; // Default icon
  };
  
  const CategoryIcon = getCategoryIcon();
  
  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 relative">
      {/* Pharmacy ornament in the background */}
      <div className="absolute top-1 right-1 text-gray-100 opacity-20 z-0">
        <CategoryIcon size={40} />
      </div>
      
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-red-500 to-orange-500 py-2 px-2.5 relative z-10">
        {/* Category with icon */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-white font-medium flex items-center">
            <CategoryIcon className="mr-1 text-xs" />
            {product.category}
          </span>
          
          {/* Rating if available */}
          {product.rating && (
            <div className="flex items-center">
              <FaStar className="text-white mr-0.5 text-[10px]" />
              <span className="text-xs text-white">{product.rating}</span>
            </div>
          )}
        </div>

        {/* Discount tag if applicable */}
        {product.discount && (
          <div className="absolute top-0 right-0 bg-red-600 text-white text-2xs font-bold px-1.5 py-0.5 rounded-bl-md">
            -{product.discount}%
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-3 relative z-10">
        {/* Decorative pharmacy element */}
        <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-red-500 via-transparent to-orange-500 opacity-40"></div>
        
        {/* Product Name */}
        <h3 className="font-medium text-gray-800 text-sm mb-2 h-10 line-clamp-2 pl-2">{product.name}</h3>
        
        {/* Price */}
        <div className="flex items-end mb-2 pl-2">
          {discountedPrice ? (
            <>
              <span className="text-sm font-bold text-red-600">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(discountedPrice)}</span>
              <span className="text-xs text-gray-400 line-through ml-1">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}</span>
            </>
          ) : (
            <span className="text-sm font-bold text-gray-800">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}</span>
          )}
        </div>
        
        {/* Stock indicator and action buttons */}
        <div className="flex items-center justify-between mt-2 pl-2">
          <div className="flex items-center">
            <div className={`w-1.5 h-1.5 rounded-full bg-${stockStatus.color}-500 mr-1.5`}></div>
            <span className="text-xs text-gray-600">{product.stock}</span>
          </div>
          
          <div className="flex space-x-1">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(product);
              }}
              className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-all"
            >
              <FaInfoCircle size={10} />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              className="w-6 h-6 rounded-md bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center text-white hover:from-red-600 hover:to-orange-600 transition-all"
            >
              <FaPlus size={10} />
            </button>
          </div>
        </div>
      </div>
      
      {/* Featured badge if applicable */}
      {product.isFeatured && (
        <div className="absolute bottom-0 right-0 w-0 h-0 border-solid border-8 border-t-transparent border-l-transparent border-r-orange-500 border-b-orange-500"></div>
      )}
    </div>
  );
};

export default ProductCard;
