import React, { useState, useRef } from 'react';
import { FaPills, FaPlus, FaMinus, FaTrash, FaShoppingCart, FaPercentage, FaPauseCircle, FaTicketAlt, FaPrescription, FaFileUpload, FaFileMedical, FaImage, FaTimes, FaCheckCircle } from 'react-icons/fa';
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
  onPrescriptionUpload?: (file: File) => void; // Handler for prescription upload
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
  onOpenVoucherDialog,
  onPrescriptionUpload
}) => {
  const [voucherCode, setVoucherCode] = useState('');
  const [isVoucherDialogOpen, setIsVoucherDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionPreview, setPrescriptionPreview] = useState<string | null>(null);
  const [showPrescriptionUpload, setShowPrescriptionUpload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Handler for applying voucher from the VoucherSelector component
  const handleVoucherApply = (voucher: Voucher) => {
    onApplyVoucher(voucher);
  };
  
  // Handler for prescription file upload
  const handlePrescriptionUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPrescriptionFile(file);
      
      // Create a preview URL for the image
      const previewUrl = URL.createObjectURL(file);
      setPrescriptionPreview(previewUrl);
      
      // Call the external handler if provided
      if (onPrescriptionUpload) {
        onPrescriptionUpload(file);
      }
    }
  };
  
  // Handler to trigger file input click
  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };
  
  // Handler to remove prescription
  const removePrescription = () => {
    setPrescriptionFile(null);
    setPrescriptionPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  // Empty cart state
  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col h-full max-h-screen overflow-hidden">
        <div className="bg-white px-4 py-2 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <FaShoppingCart className="text-red-500" />
            <span>Cart Items</span>
          </h2>
          <div className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded-md text-gray-500">
            <span className="text-xs font-medium">0</span>
          </div>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <FaShoppingCart className="text-red-300" size={32} />
          </div>
          <h3 className="text-lg font-medium text-gray-800">Keranjang Kosong</h3>
          <p className="text-gray-500 mt-1 mb-4">Silakan pilih produk untuk ditambahkan ke keranjang</p>
        </div>
        
        <div className="p-3 bg-white border-t border-gray-200">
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
            className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white shadow-md" 
            disabled
          >
            <span>Lanjut ke Pembayaran</span>
          {prescriptionFile && <FaFileMedical size={14} />}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full max-h-screen overflow-hidden w-full">
      {/* Cart header */}
      <div className="bg-white px-4 py-2 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
          <FaShoppingCart className="text-red-500" />
          <span>Cart Items</span>
        </h2>
        <div className="w-6 h-6 flex items-center justify-center bg-red-100 rounded-md text-red-600">
          <span className="text-xs font-medium">{cartItems.length}</span>
        </div>
      </div>
      
      {/* Cart items */}
      <div className="flex-1 overflow-y-auto bg-white divide-y divide-gray-100 hide-scrollbar" style={{ maxHeight: 'calc(100vh - 205px)' }}>
        {cartItems.map((item, index) => (
          <div key={`${item.product.id}-${index}`} className="py-1.5 px-2">
            <div className="flex items-center space-x-1.5">
              {/* Product info */}
              <div className="flex-1 min-w-0 pr-2">
                <h4 className="text-xs font-medium text-gray-800 line-clamp-1">{item.product.name}</h4>
                <div className="flex items-baseline mt-0.5">
                  <span className="text-xs font-bold text-red-600">{formatIDR(item.product.price)}</span>
                  {item.discount !== undefined && item.discount > 0 && (
                    <span className="ml-1 text-[10px] text-gray-500 line-through">
                      {formatIDR(item.product.price * (1 + item.discount / 100))}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Quantity controls */}
              <div className="flex items-center space-x-1">
                <div className="flex items-center border border-gray-200 rounded h-5">
                  <button 
                    onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                    className="h-5 w-5 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                    aria-label="Decrease quantity"
                  >
                    <FaMinus size={8} />
                  </button>
                  <span className="h-5 w-6 flex items-center justify-center text-xs font-medium">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                    className="h-5 w-5 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                    aria-label="Increase quantity"
                  >
                    <FaPlus size={8} />
                  </button>
                </div>
                
                <button 
                  onClick={() => onRemoveItem(index)}
                  className="text-gray-400 hover:text-red-500"
                  aria-label="Remove item"
                >
                  <FaTrash size={12} />
                </button>
              </div>
            </div>
            
            {/* Item total */}
            <div className="flex justify-end mt-0.5">
              <span className="text-xs text-gray-500">{formatIDR(item.subtotal)}</span>
            </div>
          </div>
        ))}
      </div>
      
      {/* Prescription upload section */}
      <div className="bg-white border-t border-gray-200 p-2">
        {prescriptionFile && prescriptionPreview ? (
          <div className="bg-blue-50 rounded-lg p-2 mb-1">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-1.5">
                <FaFileMedical className="text-blue-600" size={14} />
                <span className="text-xs font-medium text-blue-800">Resep Terunggah</span>
              </div>
              <button
                onClick={removePrescription}
                className="text-blue-500 hover:text-blue-700"
                aria-label="Remove prescription"
              >
                <FaTimes size={14} />
              </button>
            </div>
            <div className="relative rounded-md overflow-hidden border border-blue-200 bg-white">
              <img
                src={prescriptionPreview}
                alt="Preview resep"
                className="w-full h-24 object-contain"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-500/20 to-transparent p-1">
                <span className="text-[10px] text-blue-800 flex items-center gap-1">
                  <FaCheckCircle size={10} />
                  {prescriptionFile.name.length > 20 
                    ? prescriptionFile.name.substring(0, 20) + '...' 
                    : prescriptionFile.name}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowPrescriptionUpload(!showPrescriptionUpload)}
            className="flex items-center w-full justify-between text-xs py-1 px-2 border border-dashed border-blue-300 rounded-lg text-blue-600 hover:bg-blue-50 mb-1"
          >
            <span className="flex items-center gap-1.5">
              <FaPrescription size={12} />
              Upload Copy Resep
            </span>
            <FaFileUpload size={12} />
          </button>
        )}
        
        {showPrescriptionUpload && !prescriptionFile && (
          <div className="bg-blue-50 rounded-lg p-2 mb-1">
            <div className="text-xs text-blue-700 mb-2">
              Upload foto resep dokter untuk pembelian obat resep
            </div>
            <div 
              onClick={triggerFileUpload}
              className="border-2 border-dashed border-blue-300 rounded-md p-3 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-100/50"
            >
              <FaImage className="text-blue-400 mb-1" size={20} />
              <span className="text-xs text-blue-600 font-medium">Klik untuk pilih file</span>
              <span className="text-[10px] text-blue-400">JPG, PNG, atau PDF (Maks 2MB)</span>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePrescriptionUpload}
                accept="image/jpeg,image/png,application/pdf"
                className="hidden"
              />
            </div>
          </div>
        )}
      </div>
      
      {/* Cart summary */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex justify-between mb-0.5 text-xs text-gray-500">
          <span>Subtotal</span>
          <span>{formatIDR(calculateSubtotal())}</span>
        </div>
        
        {/* Voucher section */}
        {appliedVoucher ? (
          <div className="flex justify-between mb-2 text-sm">
            <div className="flex items-center gap-1 text-gray-500">
              <span>Discount</span>
              <span className="text-xs bg-red-100 text-red-600 px-1 py-0.5 rounded-full font-medium text-[10px]">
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
          <div className="mb-1">
            <Button
              variant="outline"
              onClick={() => {
                // If external handler is provided, use it, otherwise use internal state
                if (onOpenVoucherDialog) {
                  onOpenVoucherDialog();
                } else {
                  setIsVoucherDialogOpen(true);
                }
              }} 
              className="flex items-center text-xs py-0.5 px-2 gap-1 border-dashed border-red-300 text-red-600 hover:bg-red-50 h-6"
              disabled={appliedVoucher !== null}
            >
              <FaTicketAlt size={10} />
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
        
        <div className="flex justify-between mb-1 text-xs text-gray-500">
          <span>Tax</span>
          <span>{formatIDR(calculateTax())}</span>
        </div>
        
        <div className="flex justify-between mb-2 font-bold">
          <span className="text-gray-800">Total</span>
          <span className="text-base text-red-600">{formatIDR(calculateTotal())}</span>
        </div>
        
        <Button 
          onClick={onProceedToPayment}
          className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white shadow-md font-medium py-2 h-10 flex items-center justify-center gap-2"
        >
          <span>Lanjut ke Pembayaran</span>
          {prescriptionFile && <FaFileMedical size={14} />}
        </Button>
      </div>
    </div>
  );
};

export default CartComponent;
