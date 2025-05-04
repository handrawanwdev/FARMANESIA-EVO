import React, { useState } from 'react';
import { 
  FaShoppingCart, 
  FaTrash, 
  FaPlus, 
  FaMinus, 
  FaReceipt,
  FaMoneyBillWave,
  FaCreditCard,
  FaQrcode,
  FaWallet,
  FaTicketAlt,
  FaCheck,
  FaGift,
  FaAngleRight,
  FaTimes,
  FaPercentage,
  FaMoneyBill
} from 'react-icons/fa';
import { Product } from './ProductCard';

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

export interface Voucher {
  code: string;
  discountAmount: number;
  discountType: 'percentage' | 'fixed';
  name: string;
  description: string;
  expiry: string;
  minPurchase?: number;
}

interface CartPanelProps {
  cart: CartItem[];
  onUpdateQuantity: (index: number, newQuantity: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckout: () => void;
  voucher?: Voucher | null;
  onApplyVoucher?: (code: string) => void;
  onRemoveVoucher?: () => void;
  availableVouchers?: Voucher[];
}

const CartPanel: React.FC<CartPanelProps> = ({ 
  cart, 
  onUpdateQuantity, 
  onRemoveItem,
  onCheckout,
  voucher = null,
  onApplyVoucher = () => {},
  onRemoveVoucher = () => {},
  availableVouchers = []
}) => {
  const [voucherCode, setVoucherCode] = useState('');
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  
  // Calculate subtotal
  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + item.subtotal, 0);
  };
  
  // Calculate tax (11% PPN)
  const calculateTax = () => {
    return calculateSubtotal() * 0.11;
  };
  
  // Calculate voucher discount
  const calculateVoucherDiscount = () => {
    if (!voucher) return 0;
    
    if (voucher.discountType === 'percentage') {
      return calculateSubtotal() * (voucher.discountAmount / 100);
    } else {
      return voucher.discountAmount;
    }
  };
  
  // Calculate total
  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() - calculateVoucherDiscount();
  };
  
  // Format to Rupiah
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Handle apply voucher
  const handleApplyVoucher = () => {
    if (voucherCode.trim() === '') return;
    onApplyVoucher(voucherCode);
  };

  // Apply voucher from modal
  const handleSelectVoucher = (voucher: Voucher) => {
    onApplyVoucher(voucher.code);
    setShowVoucherModal(false);
  };
  
  // Check if voucher is applicable (based on min purchase)
  const isVoucherApplicable = (voucher: Voucher) => {
    if (!voucher.minPurchase) return true;
    return calculateSubtotal() >= voucher.minPurchase;
  };
  
  return (
    <div className="bg-white shadow-xl rounded-2xl h-full flex flex-col overflow-hidden">
      {/* Cart Header with Gradient */}
      <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white p-3 shadow-md">
        <div className="flex items-center">
          <FaShoppingCart className="text-lg mr-2" />
          <div>
            <h2 className="font-bold text-base">Keranjang Belanja</h2>
            <p className="text-xs text-white text-opacity-80">{cart.length} item</p>
          </div>
        </div>
      </div>
      
      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-2 bg-gray-50">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 py-10">
            <FaShoppingCart className="text-5xl mb-3 opacity-30" />
            <p className="text-gray-500 font-medium">Keranjang Kosong</p>
            <p className="text-gray-400 text-sm mt-1">Tambahkan produk untuk memulai</p>
          </div>
        ) : (
          <div className="space-y-2">
            {cart.map((item, index) => (
              <div 
                key={index}
                className="bg-white rounded-lg p-2 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
              >
                {/* Decorative element */}
                <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-red-500 to-orange-500"></div>
                
                <div className="pl-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-800 text-sm line-clamp-1">{item.product.name}</h4>
                      <p className="text-xs text-orange-600 font-semibold">{formatRupiah(item.product.price)}</p>
                    </div>
                    
                    <button 
                      className="text-gray-400 hover:text-red-500 transition-colors ml-2"
                      onClick={() => onRemoveItem(index)}
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center mt-2">
                    <div className="flex items-center">
                      <button 
                        className="w-6 h-6 rounded-md bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200"
                        onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                      >
                        <FaMinus size={10} />
                      </button>
                      
                      <div className="w-8 text-center font-medium text-gray-800 text-sm">
                        {item.quantity}
                      </div>
                      
                      <button 
                        className="w-6 h-6 rounded-md bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200"
                        onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                      >
                        <FaPlus size={10} />
                      </button>
                    </div>
                    
                    <div className="font-bold text-sm">{formatRupiah(item.subtotal)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Voucher Section */}
      <div className="p-2 border-t border-gray-100 bg-gray-50">
        {voucher ? (
          <div className="flex items-center justify-between bg-orange-50 p-2 rounded-lg border border-orange-100">
            <div className="flex items-center">
              <FaTicketAlt className="text-orange-500 mr-2" size={14} />
              <div>
                <p className="text-xs font-medium text-gray-700">Voucher diterapkan: {voucher.code}</p>
                <p className="text-xs text-orange-600">
                  {voucher.discountType === 'percentage' 
                    ? `Diskon ${voucher.discountAmount}%` 
                    : `Diskon ${formatRupiah(voucher.discountAmount)}`}
                </p>
              </div>
            </div>
            <button 
              onClick={onRemoveVoucher}
              className="text-gray-400 hover:text-red-500"
            >
              <FaTrash size={12} />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                placeholder="Kode voucher"
                className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              <button
                onClick={() => setShowVoucherModal(true)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-orange-500 hover:text-orange-700"
                title="Lihat promo tersedia"
              >
                <FaGift size={14} />
              </button>
            </div>
            <button
              onClick={handleApplyVoucher}
              disabled={!voucherCode.trim()}
              className={`px-3 py-1.5 rounded-md text-sm flex items-center ${
                !voucherCode.trim() 
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
              }`}
            >
              <FaCheck size={10} className="mr-1" />
              Terapkan
            </button>
          </div>
        )}
      </div>
      
      {/* Prescription Upload Accordion */}
      <div className="mb-4 border border-red-100 rounded-lg overflow-hidden">
        <details className="group">
          <summary className="flex justify-between items-center p-3 font-medium cursor-pointer bg-gradient-to-r from-red-50 to-orange-50 hover:from-red-100 hover:to-orange-100 text-red-600">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              <span>Upload Resep Dokter</span>
            </div>
            <svg className="w-5 h-5 group-open:rotate-180 transition-transform" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="p-4 bg-white">
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Foto Resep
              </label>
              <div className="relative">
                <input
                  type="file"
                  className="hidden"
                  id="prescription-upload"
                  accept="image/*"
                />
                <label
                  htmlFor="prescription-upload"
                  className="cursor-pointer flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <svg className="w-10 h-10 text-red-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  <span className="text-sm text-gray-600">Klik untuk upload atau tarik gambar ke sini</span>
                </label>
              </div>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Catatan (opsional)
              </label>
              <textarea
                rows={2}
                className="w-full px-3 py-2 text-sm text-gray-700 border border-red-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Tambahkan catatan untuk apoteker..."
              ></textarea>
            </div>
            <button
              type="button"
              className="w-full py-2 px-4 bg-gradient-to-r from-red-500 to-orange-400 text-white font-medium rounded-lg hover:from-red-600 hover:to-orange-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 transition-colors"
            >
              Kirim Resep
            </button>
          </div>
        </details>
      </div>
      
      {/* Cart Summary */}
      <div className="p-3 border-t border-gray-100 bg-white">
        {/* Summary */}
        <div className="mb-4 space-y-1">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>Subtotal</span>
            <span className="font-medium">{formatRupiah(calculateSubtotal())}</span>
          </div>
          
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>PPN (11%)</span>
            <span className="font-medium">{formatRupiah(calculateTax())}</span>
          </div>
          
          {voucher && (
            <div className="flex justify-between items-center text-sm text-orange-600">
              <span>Diskon Voucher</span>
              <span className="font-medium">-{formatRupiah(calculateVoucherDiscount())}</span>
            </div>
          )}
          
          <div className="h-px bg-gray-200 my-2"></div>
          
          <div className="flex justify-between items-center">
            <span className="font-bold text-gray-800">Total</span>
            <span className="font-bold text-lg text-orange-600">{formatRupiah(calculateTotal())}</span>
          </div>
        </div>
        
        {/* Checkout Button */}
        <button
          className={`w-full py-3 rounded-xl font-medium text-white relative overflow-hidden ${
            cart.length === 0 
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 shadow-lg hover:shadow-orange-200'
          }`}
          disabled={cart.length === 0}
          onClick={onCheckout}
        >
          <span className="relative z-10 flex items-center justify-center">
            <FaReceipt className="mr-2" />
            Proses Pembayaran
          </span>
          
          {/* Animated background for button */}
          {cart.length > 0 && (
            <div className="absolute top-0 left-0 w-full h-full">
              <div className="absolute top-0 left-0 w-20 h-full bg-white opacity-10 transform -skew-x-20 transition-transform animate-shine"></div>
            </div>
          )}
        </button>
      </div>
      
      {/* Voucher Selection Modal */}
      {showVoucherModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
            <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white py-3 px-4 rounded-t-xl flex justify-between items-center">
              <div className="flex items-center">
                <FaTicketAlt className="mr-2" />
                <h3 className="font-bold">Promo & Voucher Tersedia</h3>
              </div>
              <button 
                onClick={() => setShowVoucherModal(false)}
                className="text-white hover:text-gray-200"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="overflow-y-auto p-3 flex-1">
              {availableVouchers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FaTicketAlt className="mx-auto text-gray-300 text-3xl mb-2" />
                  <p>Tidak ada promo tersedia saat ini</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {availableVouchers.map((v, index) => {
                    const isApplicable = isVoucherApplicable(v);
                    
                    return (
                      <div 
                        key={index}
                        className={`border rounded-lg overflow-hidden relative ${
                          isApplicable ? 'border-orange-200' : 'border-gray-200 opacity-70'
                        }`}
                      >
                        <div className="flex">
                          {/* Left side - icon */}
                          <div className={`w-16 flex items-center justify-center ${
                            isApplicable ? 'bg-gradient-to-br from-red-500 to-orange-500' : 'bg-gray-200'
                          }`}>
                            {v.discountType === 'percentage' ? (
                              <FaPercentage className="text-white text-2xl" />
                            ) : (
                              <FaMoneyBill className="text-white text-2xl" />
                            )}
                          </div>
                          
                          {/* Right side - content */}
                          <div className="p-3 flex-1">
                            <h4 className="font-bold text-sm text-gray-800">{v.name}</h4>
                            <p className="text-xs text-gray-600 mb-1">{v.description}</p>
                            <div className="flex justify-between items-center">
                              <div className="flex items-center">
                                <span className={`text-xs font-bold ${isApplicable ? 'text-orange-600' : 'text-gray-500'}`}>
                                  {v.discountType === 'percentage' 
                                    ? `${v.discountAmount}% off` 
                                    : formatRupiah(v.discountAmount)}
                                </span>
                                {v.minPurchase && (
                                  <span className="text-xs text-gray-500 ml-2">
                                    Min. {formatRupiah(v.minPurchase)}
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-gray-500">Exp. {v.expiry}</span>
                            </div>
                          </div>
                          
                          {/* Apply button */}
                          <div className="flex items-center p-2">
                            <button
                              onClick={() => isApplicable && handleSelectVoucher(v)}
                              disabled={!isApplicable}
                              className={`h-full px-3 rounded flex items-center ${
                                isApplicable 
                                  ? 'bg-orange-100 text-orange-600 hover:bg-orange-200' 
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              <span className="text-xs font-medium mr-1">Pilih</span>
                              <FaAngleRight size={12} />
                            </button>
                          </div>
                        </div>
                        
                        {/* Code display */}
                        <div className={`text-xs border-t px-3 py-1 flex justify-between items-center ${
                          isApplicable ? 'bg-orange-50 border-orange-100' : 'bg-gray-50 border-gray-100'
                        }`}>
                          <span className="font-mono font-medium">
                            {v.code}
                          </span>
                          {!isApplicable && v.minPurchase && (
                            <span className="text-red-500">
                              Minimal pembelian {formatRupiah(v.minPurchase)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            <div className="p-3 border-t border-gray-200">
              <button
                onClick={() => setShowVoucherModal(false)}
                className="w-full py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPanel;
