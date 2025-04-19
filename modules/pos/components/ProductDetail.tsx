import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SimplifiedProduct } from '@/types/simplified-products';
import { 
  FaBox, 
  FaPlus, 
  FaMinus, 
  FaWarehouse, 
  FaCalendarAlt,
  FaInfoCircle,
  FaBarcode,
  FaBoxes,
  FaTag,
  FaThermometerHalf,
  FaExclamationTriangle,
  FaShieldAlt,
  FaCapsules
} from 'react-icons/fa';

// Define product type with stock information
interface ProductWithStock extends SimplifiedProduct {
  stock: number;
  minStock: number;
  buyPrice: number;
  barcode?: string;
  sku?: string;
  expiry?: string;
  dosage?: string;
  manufacturer?: string;
}

interface ProductDetailProps {
  product: ProductWithStock | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (quantity: number) => void;
}

// Function to format currency in IDR
const formatIDR = (value: number): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return 'Rp 0';
  }
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};

const ProductDetail: React.FC<ProductDetailProps> = ({ product, isOpen, onClose, onAddToCart }) => {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details'|'storage'|'prescription'>('details');
  
  // Reset quantity when product changes
  React.useEffect(() => {
    setQuantity(1);
    setActiveTab('details');
  }, [product]);
  
  // Handle quantity change
  const handleIncreaseQuantity = () => {
    if (product && quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    }
  };
  
  const handleDecreaseQuantity = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  };
  
  // Handle add to cart
  const handleAddToCart = () => {
    if (product) {
      onAddToCart(quantity);
      onClose();
    }
  };
  
  if (!product) return null;
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden rounded-xl">
        <div className="bg-gradient-to-r from-red-600 to-orange-500 p-4 text-white">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold text-white flex items-center gap-2">
              <FaInfoCircle className="text-white" />
              Product Details
            </DialogTitle>
            <div className="flex">
              <div className={`px-2 py-1 rounded-md text-xs font-medium flex items-center ${product.stock > product.minStock ? 'bg-green-100 text-green-800' : product.stock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                {product.stock > product.minStock ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-green-600 mr-1"></div>
                    In Stock
                  </>
                ) : product.stock > 0 ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-yellow-600 mr-1"></div>
                    Low Stock
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 rounded-full bg-red-600 mr-1"></div>
                    Out of Stock
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-6 mb-6">
            {/* Product Image */}
            <div className="md:w-2/5">
              <div className="bg-gray-100 rounded-xl h-[220px] w-full flex items-center justify-center overflow-hidden shadow-inner">
                {product.image ? (
                  <img src={product.image} alt={product.name} className="w-full h-full object-contain p-4" />
                ) : (
                  <div className="flex items-center justify-center w-full h-full bg-red-50">
                    <FaBox className="text-red-300" size={64} />
                  </div>
                )}
              </div>
              
              {/* Price Card */}
              <div className="bg-red-50 border border-red-100 rounded-xl p-4 mt-4 flex justify-between items-center">
                <div>
                  <h4 className="text-sm text-gray-500 font-medium">Price</h4>
                  <p className="text-2xl font-bold text-red-600">{formatIDR(product.price)}</p>
                </div>
                <div className="text-right">
                  <h4 className="text-sm text-gray-500 font-medium">Stock</h4>
                  <p className="text-lg font-semibold text-gray-700">{product.stock} units</p>
                </div>
              </div>
            </div>
            
            {/* Product Info */}
            <div className="md:w-3/5 flex flex-col">
              <h3 className="text-xl font-bold text-gray-800 mb-4">{product.name}</h3>
              
              {/* Tabs */}
              <div className="flex space-x-4 border-b border-gray-200 mb-4">
                <button 
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 px-1 font-medium text-sm ${activeTab === 'details' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}
                >
                  Details
                </button>
                <button 
                  onClick={() => setActiveTab('storage')}
                  className={`pb-2 px-1 font-medium text-sm ${activeTab === 'storage' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}
                >
                  Storage & Handling
                </button>
                <button 
                  onClick={() => setActiveTab('prescription')}
                  className={`pb-2 px-1 font-medium text-sm ${activeTab === 'prescription' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}
                >
                  Requirements
                </button>
              </div>
              
              {/* Tab Content */}
              <div className="flex-1">
                {activeTab === 'details' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      {product.barcode && (
                        <div className="flex items-center">
                          <FaBarcode className="text-red-500 mr-2" size={14} />
                          <div>
                            <p className="text-xs text-gray-500">Barcode</p>
                            <p className="text-sm font-medium">{product.barcode}</p>
                          </div>
                        </div>
                      )}
                      {product.sku && (
                        <div className="flex items-center">
                          <FaTag className="text-red-500 mr-2" size={14} />
                          <div>
                            <p className="text-xs text-gray-500">SKU</p>
                            <p className="text-sm font-medium">{product.sku}</p>
                          </div>
                        </div>
                      )}
                      {product.category && (
                        <div className="flex items-center">
                          <FaBoxes className="text-red-500 mr-2" size={14} />
                          <div>
                            <p className="text-xs text-gray-500">Category</p>
                            <p className="text-sm font-medium">{product.category}</p>
                          </div>
                        </div>
                      )}
                      {product.expiry && (
                        <div className="flex items-center">
                          <FaCalendarAlt className="text-red-500 mr-2" size={14} />
                          <div>
                            <p className="text-xs text-gray-500">Expiry</p>
                            <p className="text-sm font-medium">{product.expiry}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {product.description && (
                      <div className="mt-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Description:</h4>
                        <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">{product.description}</p>
                      </div>
                    )}
                  </div>
                )}
                
                {activeTab === 'storage' && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg">
                      <FaThermometerHalf className="text-blue-500 mt-0.5" size={16} />
                      <div>
                        <h4 className="text-sm font-medium text-blue-700">Storage Conditions</h4>
                        <p className="text-sm text-gray-600">Store at room temperature between 15-30°C (59-86°F). Protect from light and moisture.</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 bg-yellow-50 p-3 rounded-lg">
                      <FaExclamationTriangle className="text-yellow-500 mt-0.5" size={16} />
                      <div>
                        <h4 className="text-sm font-medium text-yellow-700">Handling Precautions</h4>
                        <p className="text-sm text-gray-600">Keep out of reach of children. Do not use if seal is broken or shows signs of tampering.</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {activeTab === 'prescription' && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 bg-red-50 p-3 rounded-lg">
                      <FaShieldAlt className="text-red-500 mt-0.5" size={16} />
                      <div>
                        <h4 className="text-sm font-medium text-red-700">Prescription Requirements</h4>
                        <p className="text-sm text-gray-600">{product.category?.toLowerCase().includes('prescription') ? 'Requires a valid prescription from a licensed healthcare provider.' : 'No prescription required. Available for over-the-counter purchase.'}</p>
                      </div>
                    </div>
                    
                    {product.dosage && (
                      <div className="flex items-start gap-3 bg-green-50 p-3 rounded-lg">
                        <FaCapsules className="text-green-500 mt-0.5" size={16} />
                        <div>
                          <h4 className="text-sm font-medium text-green-700">Dosage Information</h4>
                          <p className="text-sm text-gray-600">{product.dosage}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Quantity Control and Add to Cart */}
          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-gray-700">Quantity:</span>
              <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                <button 
                  onClick={handleDecreaseQuantity}
                  className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                  disabled={quantity <= 1}
                >
                  <FaMinus size={12} />
                </button>
                <div className="w-14 h-10 flex items-center justify-center bg-gray-50 text-gray-800 font-medium border-x border-gray-200">
                  {quantity}
                </div>
                <button
                  onClick={handleIncreaseQuantity}
                  className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                  disabled={quantity >= (product.stock || 0)}
                >
                  <FaPlus size={12} />
                </button>
              </div>
            </div>
            
            <Button 
              onClick={handleAddToCart}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white flex items-center gap-2 h-10 px-5"
              disabled={(product.stock || 0) <= 0}
            >
              <FaPlus size={12} />
              Add to Cart
              <span className="ml-1 bg-white bg-opacity-20 px-2 py-0.5 rounded text-xs font-medium">
                {formatIDR(product.price * quantity)}
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetail;
