import React, { useState } from 'react';
import { FaPills, FaPlus, FaMinus, FaTrash, FaShoppingCart, FaPercentage, FaPauseCircle, FaTicketAlt } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { SimplifiedProduct } from '@/types/simplified-products';
import VoucherSelector from './VoucherSelector';
import { Voucher } from '@/pages/api/promotion/vouchers';

// Define product type with stock information
interface ProductWithStock extends SimplifiedProduct {
  stock: number;
  minStock: number;
  buyPrice: number;
  barcode?: string;
  sku?: string;
  priceWithDiscount?: number;
}

interface CartItem {
  product: ProductWithStock;
  quantity: number;
  subtotal: number;
  discount?: number;
}

// Using Voucher interface imported from VoucherSelector

interface CartComponentProps {
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, newQuantity: number) => void;
  onRemoveItem: (index: number) => void;
  appliedVoucher: Voucher | null;
  onRemoveVoucher: () => void;
  onApplyVoucher: (voucher: Voucher) => void;
  calculateSubtotal: () => number;
  calculateDiscountAmount: () => number;
  calculateTax: () => number;
  calculateTotal: () => number;
  onProceedToPayment: () => void;
  onOpenVoucherDialog?: () => void; // Baru: untuk membuka dialog voucher
}

// Function to format currency in IDR
const formatIDR = (value: number): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return 'Rp 0';
  }
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};

// Using sample vouchers imported from VoucherSelector

const CartComponent: React.FC<CartComponentProps> = ({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  appliedVoucher,
  onRemoveVoucher,
  onApplyVoucher,
  calculateSubtotal,
  calculateDiscountAmount,
  calculateTax,
  calculateTotal,
  onProceedToPayment,
  onOpenVoucherDialog
}) => {
  const [voucherCode, setVoucherCode] = useState('');
  const [isVoucherDialogOpen, setIsVoucherDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Handler for applying voucher from the VoucherSelector component
  const handleVoucherApply = (voucher: Voucher) => {
    onApplyVoucher(voucher);
  };
  // Empty cart state
  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <div className="bg-white px-4 py-3 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <FaShoppingCart className="text-red-500" />
            <span>Cart Items</span>
          </h2>
          <div className="w-7 h-7 flex items-center justify-center bg-gray-100 rounded-md text-gray-500">
            <span className="text-sm font-medium">0</span>
          </div>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <FaShoppingCart className="text-red-300" size={32} />
          </div>
          <h3 className="text-lg font-medium text-gray-800">Keranjang Kosong</h3>
          <p className="text-gray-500 mt-1 mb-4">Silakan pilih produk untuk ditambahkan ke keranjang</p>
        </div>
        
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="flex justify-between mb-1 text-sm text-gray-500">
            <span>Subtotal</span>
            <span>Rp 0,00</span>
          </div>
          <div className="flex justify-between mb-3 text-sm text-gray-500">
            <span>Tax</span>
            <span>Rp 0,00</span>
          </div>
          <div className="flex justify-between mb-4 font-bold">
            <span className="text-gray-800">Total</span>
            <span className="text-lg text-red-600">Rp 0,00</span>
          </div>
          <Button 
            onClick={onProceedToPayment}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white" 
            disabled
          >
            Proceed to Pay
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Cart header */}
      <div className="bg-white px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <FaShoppingCart className="text-red-500" />
          <span>Cart Items</span>
        </h2>
        <div className="w-7 h-7 flex items-center justify-center bg-red-100 rounded-md text-red-600">
          <span className="text-sm font-medium">{cartItems.length}</span>
        </div>
      </div>
      
      {/* Cart items */}
      <div className="flex-1 overflow-y-auto bg-white divide-y divide-gray-100 hide-scrollbar">
        {cartItems.map((item, index) => (
          <div key={`${item.product.id}-${index}`} className="p-3">
            <div className="flex items-center">
              {/* Product info */}
              <div className="flex-1">
                <h4 className="text-sm font-medium text-gray-800 line-clamp-1">{item.product.name}</h4>
                <div className="flex items-baseline mt-1">
                  <span className="text-sm font-bold text-red-600">{formatIDR(item.product.price)}</span>
                  {item.discount !== undefined && item.discount > 0 && (
                    <span className="ml-2 text-xs text-gray-500 line-through">
                      {formatIDR(item.product.price * (1 + item.discount / 100))}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Quantity controls */}
              <div className="flex items-center space-x-2">
                <div className="flex items-center border border-gray-200 rounded">
                  <button 
                    onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                    className="h-7 w-7 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                    aria-label="Decrease quantity"
                  >
                    <FaMinus size={10} />
                  </button>
                  <span className="h-7 w-8 flex items-center justify-center text-sm font-medium">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                    className="h-7 w-7 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                    aria-label="Increase quantity"
                  >
                    <FaPlus size={10} />
                  </button>
                </div>
                
                <button 
                  onClick={() => onRemoveItem(index)}
                  className="text-gray-400 hover:text-red-500"
                  aria-label="Remove item"
                >
                  <FaTrash size={14} />
                </button>
              </div>
            </div>
            
            {/* Item total */}
            <div className="flex justify-end mt-1">
              <span className="text-sm text-gray-500">{formatIDR(item.subtotal)}</span>
            </div>
          </div>
        ))}
      </div>
      
      {/* Cart summary */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex justify-between mb-1 text-sm text-gray-500">
          <span>Subtotal</span>
          <span>{formatIDR(calculateSubtotal())}</span>
        </div>
        
        {/* Voucher section */}
        {appliedVoucher ? (
          <div className="flex justify-between mb-2 text-sm">
            <div className="flex items-center gap-1 text-gray-500">
              <span>Discount</span>
              <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-medium">
                {appliedVoucher.code} ({appliedVoucher.discount}%)
              </span>
              <button 
                onClick={onRemoveVoucher}
                className="text-gray-400 hover:text-red-500"
                aria-label="Remove voucher"
              >
                <FaTrash size={10} />
              </button>
            </div>
            <span className="text-red-600">-{formatIDR(calculateDiscountAmount())}</span>
          </div>
        ) : (
          <div className="mb-2">
            <Button
              variant="outline"
              onClick={onOpenVoucherDialog || (() => {})} 
              className="flex items-center text-sm py-1 px-2 gap-1 border-dashed border-red-300 text-red-600 hover:bg-red-50"
              disabled={appliedVoucher !== null}
            >
              <FaTicketAlt size={12} />
              Tambah Voucher
            </Button>
            
            {/* Voucher Selector Dialog */}
            <VoucherSelector
              isOpen={isVoucherDialogOpen}
              onClose={() => setIsVoucherDialogOpen(false)}
              onApplyVoucher={handleVoucherApply}
              currentSubtotal={calculateSubtotal()}
            />
          </div>
        )}
        
        <div className="flex justify-between mb-3 text-sm text-gray-500">
          <span>Tax</span>
          <span>{formatIDR(calculateTax())}</span>
        </div>
        
        <div className="flex justify-between mb-4 font-bold">
          <span className="text-gray-800">Total</span>
          <span className="text-lg text-red-600">{formatIDR(calculateTotal())}</span>
        </div>
        
        <Button 
          onClick={onProceedToPayment}
          className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white shadow-md font-medium py-6"
        >
          Proceed to Pay
        </Button>
      </div>
    </div>
  );
};

export default CartComponent;
