import React, { useState, useCallback, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useToast } from '@/components/ui/use-toast';

// Import custom components
import ProductSearch from '@/modules/pos/components/ProductSearch';
import CartComponent from '@/modules/pos/components/CartComponent';
import ProductDetail from '@/modules/pos/components/ProductDetail';
import CustomerSelection from '@/modules/pos/components/CustomerSelection';
import PaymentProcessor from '@/modules/pos/components/PaymentProcessor';
import ReceiptGenerator from '@/modules/pos/components/ReceiptGenerator';

// Import hooks and data
import useProduct from '@/hooks/use-product';
import { SimplifiedProduct } from '@/types/simplified-products';
import { Voucher } from '@/pages/api/promotion/vouchers';

// Import the POS Wrapper for shift management integration
const POSWrapper = dynamic(() => import('@/modules/pos/components/pos-wrapper'), { ssr: false });
import ShiftStatus from '@/modules/pos/components/shift-status';

// Icons
import {
  FaHome,
  FaUser,
  FaShoppingCart,
  FaBarcode,
  FaBox,
  FaCashRegister,
  FaBoxes,
  FaClinicMedical,
  FaHistory,
  FaChartLine,
  FaWallet,
  FaCalendarAlt,
  FaSignOutAlt,
  FaUserCircle,
  FaTicketAlt,
  FaPercent,
  FaQuestionCircle,
  FaPowerOff,
  FaBell,
  FaCheckCircle,
  FaTimes,
  FaUpload
} from "react-icons/fa";
import { TbDiscount } from 'react-icons/tb';

// Define interfaces - adjusted to match the product structure from the hooks
interface ProductWithStock extends SimplifiedProduct {
  stock: number;
  minStock: number;
  buyPrice: number;
  barcode?: string;
  sku?: string;
  priceWithDiscount?: number;
  // Additional fields for product details
  warehouseLocation?: string;
  stockHistory?: string;
  manufacturer?: string;
  expiryDate?: string;
  lastUpdated?: string;
  batchNumber?: string;
  hasImage?: boolean;
  originalImageUrl?: string;
}

interface CartItem {
  product: ProductWithStock;
  quantity: number;
  subtotal: number;
  discount?: number;
}

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  type: string;
  createdAt: string;
}

// Function to format currency in IDR
const formatIDR = (value: number): string => {
  // Handle undefined, null, or NaN values
  if (value === undefined || value === null || isNaN(value)) {
    return 'Rp 0';
  }
  // Format using manual string formatting to ensure correct display
  return `Rp ${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};

// Main Page Component
const KasirUpdated = () => {
  const router = useRouter();
  const { toast } = useToast();
  const productHook = useProduct();
  
  // State for product search and cart
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<ProductWithStock | null>(null);
  const [isProductDetailOpen, setIsProductDetailOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  
  // State for vouchers and discounts
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [isVoucherListOpen, setIsVoucherListOpen] = useState(false);
  
  // Sample vouchers for demonstration
  const availableVouchers = [
    { code: 'SAVE10', discount: 10, description: 'Diskon 10% untuk semua produk' },
    { code: 'SAVE15', discount: 15, description: 'Diskon 15% untuk semua produk' },
    { code: 'SAVE20', discount: 20, description: 'Diskon 20% untuk pembelian min. Rp 100.000' }
  ];
  
  // Customer selection states
  const [isCustomerSelectionOpen, setIsCustomerSelectionOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // Sample customers for demonstration
  const sampleCustomers: Customer[] = [
    { id: 1, name: 'Budi Santoso', email: 'budi@example.com', phone: '081234567890', address: 'Jl. Sudirman No. 123, Jakarta', type: 'Regular', createdAt: '2024-01-15' },
    { id: 2, name: 'Ani Wijaya', email: 'ani@example.com', phone: '082345678901', address: 'Jl. Gatot Subroto No. 45, Jakarta', type: 'VIP', createdAt: '2024-02-20' },
    { id: 3, name: 'Citra Dewi', email: 'citra@example.com', phone: '083456789012', address: 'Jl. Thamrin No. 67, Jakarta', type: 'Regular', createdAt: '2024-03-10' },
    { id: 4, name: 'Deni Pratama', email: 'deni@example.com', phone: '084567890123', address: 'Jl. Kuningan No. 89, Jakarta', type: 'Regular', createdAt: '2024-01-05' },
    { id: 5, name: 'Eka Putri', email: 'eka@example.com', phone: '085678901234', address: 'Jl. Menteng No. 34, Jakarta', type: 'VIP', createdAt: '2024-02-15' }
  ];
  
  // Payment states
  const [isPaymentMethodOpen, setIsPaymentMethodOpen] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'cash' | 'card' | 'qris' | 'ewallet' | null>(null);
  const [cashAmount, setCashAmount] = useState<number>(0);
  const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState<string>('');
  
  // Prescription states
  const [hasPrescription, setHasPrescription] = useState(false);
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionPreviewUrl, setPrescriptionPreviewUrl] = useState<string | null>(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
  
  // Handle prescription file change
  const handlePrescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setPrescriptionFile(file);
      
      // Create a preview URL
      const fileReader = new FileReader();
      fileReader.onload = () => {
        setPrescriptionPreviewUrl(fileReader.result as string);
      };
      fileReader.readAsDataURL(file);
      
      setHasPrescription(true);
      setIsPrescriptionModalOpen(false);
      
      toast({
        title: "Resep berhasil diunggah",
        description: `File ${file.name} telah diunggah`,
      });
    }
  };

  // Remove prescription file
  const handleRemovePrescription = () => {
    setPrescriptionFile(null);
    setPrescriptionPreviewUrl(null);
    setHasPrescription(false);
    
    toast({
      title: "Resep dihapus",
      description: "File resep telah dihapus",
    });
  };
  
  // Calculate subtotal from cart
  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + item.subtotal, 0);
  };
  
  // Calculate discount amount
  const calculateDiscountAmount = () => {
    if (!appliedVoucher) return 0;
    return (calculateSubtotal() * appliedVoucher.discount) / 100;
  };
  
  // Calculate tax amount (11% PPN)
  const calculateTax = () => {
    const subtotalAfterDiscount = calculateSubtotal() - calculateDiscountAmount();
    return subtotalAfterDiscount * 0.11; // 11% tax
  };
  
  // Calculate total including tax and discount
  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscountAmount();
    const tax = calculateTax();
    
    return subtotal - discount + tax;
  };
  
  // Add product to cart
  const handleAddToCart = (product: ProductWithStock) => {
    if ((product.stock || 0) <= 0) {
      toast({
        title: "Stok tidak cukup",
        description: `Stok produk ${product.name} habis`,
        variant: "destructive"
      });
      return;
    }
    
    // Check if product already exists in cart
    const existingCartItemIndex = cart.findIndex(item => item.product.id === product.id);
    
    if (existingCartItemIndex !== -1) {
      // If product already exists, update its quantity
      const updatedCart = [...cart];
      const newQuantity = updatedCart[existingCartItemIndex].quantity + 1;
      
      if (newQuantity > (product.stock || 0)) {
        toast({
          title: "Stok tidak cukup",
          description: `Stok tersedia: ${product.stock}`,
          variant: "destructive"
        });
        return;
      }
      
      updatedCart[existingCartItemIndex] = {
        ...updatedCart[existingCartItemIndex],
        quantity: newQuantity,
        subtotal: product.price * newQuantity
      };
      
      setCart(updatedCart);
    } else {
      // If product doesn't exist, add it to cart
      const newItem: CartItem = {
        product: product,
        quantity: 1,
        subtotal: product.price,
        discount: 0
      };
      
      setCart([...cart, newItem]);
    }
    
    // Show toast notification
    toast({
      title: "Produk ditambahkan",
      description: `${product.name} telah ditambahkan ke keranjang.`,
    });
  };
  
  // Add selected product to cart from detail popup with specific quantity
  const handleAddSelectedToCart = (quantity: number) => {
    if (!selectedProduct || (selectedProduct.stock || 0) <= 0) return;
    
    // Check if product already exists in cart
    const existingCartItemIndex = cart.findIndex(item => item.product.id === selectedProduct.id);
    
    if (existingCartItemIndex !== -1) {
      // If product already exists, update its quantity
      const updatedCart = [...cart];
      const newQuantity = updatedCart[existingCartItemIndex].quantity + quantity;
      
      if (newQuantity > (selectedProduct.stock || 0)) {
        toast({
          title: "Stok tidak cukup",
          description: `Stok tersedia: ${selectedProduct.stock}`,
          variant: "destructive"
        });
        return;
      }
      
      updatedCart[existingCartItemIndex] = {
        ...updatedCart[existingCartItemIndex],
        quantity: newQuantity,
        subtotal: selectedProduct.price * newQuantity
      };
      
      setCart(updatedCart);
    } else {
      // If product doesn't exist, add it to cart
      if (quantity > (selectedProduct.stock || 0)) {
        toast({
          title: "Stok tidak cukup",
          description: `Stok tersedia: ${selectedProduct.stock}`,
          variant: "destructive"
        });
        return;
      }
      
      const newItem: CartItem = {
        product: selectedProduct,
        quantity: quantity,
        subtotal: selectedProduct.price * quantity,
        discount: 0
      };
      
      setCart([...cart, newItem]);
    }
    
    // Show toast notification and close detail
    toast({
      title: "Produk ditambahkan",
      description: `${selectedProduct.name} telah ditambahkan ke keranjang.`,
    });
    
    setIsProductDetailOpen(false);
  };
  
  // Update cart item quantity
  const handleUpdateCartQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 1) {
      // Remove item if quantity is zero or less
      handleRemoveFromCart(index);
      return;
    }
    
    const product = cart[index].product;
    if (newQuantity > (product.stock || 0)) {
      toast({
        title: "Stok tidak cukup",
        description: `Stok tersedia: ${product.stock}`,
        variant: "destructive"
      });
      return;
    }
    
    const updatedCart = [...cart];
    updatedCart[index] = {
      ...updatedCart[index],
      quantity: newQuantity,
      subtotal: product.price * newQuantity
    };
    
    setCart(updatedCart);
  };
  
  // Remove item from cart
  const handleRemoveFromCart = (index: number) => {
    const updatedCart = [...cart];
    updatedCart.splice(index, 1);
    setCart(updatedCart);
    
    toast({
      title: "Produk dihapus",
      description: "Produk telah dihapus dari keranjang.",
    });
  };
  
  // Handle barcode search
  const handleBarcodeSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && barcodeInput.trim() !== '') {
      // Find product by barcode
      const product = productHook.products?.find(
        (p: ProductWithStock) => p.barcode === barcodeInput.trim()
      );
      
      if (product) {
        handleAddToCart(product);
        setBarcodeInput('');
      } else {
        toast({
          title: "Produk tidak ditemukan",
          description: `Tidak ada produk dengan barcode ${barcodeInput}`,
          variant: "destructive",
        });
      }
    }
  };
  
  // Product detail popup
  const handleOpenProductDetail = (product: ProductWithStock) => {
    setSelectedProduct(product);
    setIsProductDetailOpen(true);
    setQuantity(1); // Reset quantity when opening product detail
  };
  
  // Apply voucher code
  const applyVoucher = () => {
    if (!voucherCode.trim()) {
      toast({
        title: "Kode voucher kosong",
        description: "Silakan masukkan kode voucher",
        variant: "destructive"
      });
      return;
    }
    
    // Make comparison case-insensitive
    const voucherToUse = voucherCode.trim().toUpperCase();
    const voucher = availableVouchers.find(v => v.code.toUpperCase() === voucherToUse);
    
    if (!voucher) {
      toast({
        title: "Voucher tidak valid",
        description: "Kode voucher yang Anda masukkan tidak valid",
        variant: "destructive"
      });
      return;
    }
    
    // Check minimum purchase for SAVE20
    if (voucher.code === 'SAVE20') {
      const subtotal = calculateSubtotal();
      if (subtotal < 100000) {
        toast({
          title: "Minimal pembelian tidak terpenuhi",
          description: "Minimal pembelian Rp 100.000 untuk menggunakan voucher ini",
          variant: "destructive"
        });
        return;
      }
    }
    
    // Create a voucher that matches the required interface
    const validVoucher: Voucher = {
      id: '1',
      code: voucher.code,
      discount: voucher.discount,
      discountType: 'percentage',
      minPurchase: 0,
      validUntil: '2025-12-31T23:59:59Z',
      description: voucher.description || 'Diskon voucher',
      status: 'active',
      tenantId: 'default-tenant'
    };
    
    setAppliedVoucher(validVoucher);
    setVoucherCode('');
    setIsVoucherListOpen(false);
    
    toast({
      title: "Voucher diterapkan",
      description: `Voucher ${voucher.code} berhasil diterapkan dengan diskon ${voucher.discount}%`,
    });
  };
  
  // Remove applied voucher
  const removeVoucher = () => {
    setAppliedVoucher(null);
    toast({
      title: "Voucher dihapus",
      description: "Voucher telah dihapus dari transaksi ini",
    });
  };
  
  // Handle proceed to payment
  const handleProceedToPayment = () => {
    if (cart.length === 0) {
      toast({
        title: "Keranjang kosong",
        description: "Silakan tambahkan produk ke keranjang",
        variant: "destructive"
      });
      return;
    }
    // Open customer selection dialog
    setIsCustomerSelectionOpen(true);
  };
  
  // Render the POS system with red-orange color scheme
  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      {/* Left Sidebar - Navigation */}
      <div className="w-16 h-screen bg-white border-r border-gray-100 flex flex-col items-center py-4 shadow-sm flex-shrink-0">
        <Link href="/dashboard" className="mb-6 relative group">
          <div className="w-11 h-11 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg flex items-center justify-center shadow-md transform transition-all duration-200 group-hover:scale-105">
            <FaClinicMedical className="text-white" size={20} />
          </div>
          <div className="absolute left-16 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
            Farmanesia Dashboard
          </div>
        </Link>
        
        <div className="flex-1 w-full flex flex-col items-center gap-3">
          <button className="relative w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center group hover:bg-red-100 transition-colors">
            <FaHome className="text-red-500" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Dashboard
            </div>
          </button>
          
          <button className="relative w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center group transition-colors">
            <FaCashRegister className="text-white" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Kasir
            </div>
          </button>
          
          <button className="relative w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center group hover:bg-red-100 transition-colors">
            <FaBoxes className="text-red-500" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Inventory
            </div>
          </button>
          
          <button className="relative w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center group hover:bg-red-100 transition-colors">
            <FaUser className="text-red-500" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Pelanggan
            </div>
          </button>
          
          <button className="relative w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center group hover:bg-red-100 transition-colors">
            <FaChartLine className="text-red-500" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Laporan
            </div>
          </button>
          
          <button className="relative w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center group hover:bg-red-100 transition-colors">
            <TbDiscount className="text-red-500" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Promo
            </div>
          </button>
        </div>
        
        <div className="mt-auto flex flex-col items-center gap-3">
          <button className="relative w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center group hover:bg-red-100 transition-colors">
            <FaBell className="text-red-500" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Notifikasi
            </div>
          </button>
          
          <button className="relative w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center group hover:bg-red-100 transition-colors">
            <FaUserCircle className="text-red-500" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Profil
            </div>
          </button>
          
          <button className="relative w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center group hover:bg-red-100 transition-colors">
            <FaSignOutAlt className="text-red-500" size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Logout
            </div>
          </button>
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Product Search & Listing (Left) */}
        <div className="w-2/3 p-4 flex flex-col overflow-hidden">
          {/* Header with Title and User */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Kasir FARMANESIA</h1>
              <p className="text-sm text-gray-500">Sistem Point of Sale dengan UI Modern</p>
            </div>
            
            <div className="flex items-center">
              <div className="flex items-center bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                <FaCheckCircle className="mr-1" size={12} />
                <span>Shift Aktif</span>
              </div>
              <div className="ml-4 flex items-center">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center mr-2">
                  <FaUserCircle className="text-red-500" size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">Kasir</p>
                  <p className="text-xs text-gray-500">Online</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Prescription Button */}
          <div className="mb-4">
            <button 
              onClick={() => setIsPrescriptionModalOpen(true)}
              className={`w-full py-2 px-4 rounded-lg flex items-center justify-center gap-2 ${hasPrescription ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-600'}`}
            >
              {hasPrescription ? (
                <>
                  <div className="flex-1 text-left flex items-center">
                    <FaCheckCircle className="mr-2" size={14} />
                    <span className="font-medium">Resep Dokter Terunggah</span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemovePrescription();
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTimes size={14} />
                  </button>
                </>
              ) : (
                <>
                  <FaTicketAlt size={14} />
                  <span>Unggah Resep Dokter</span>
                </>
              )}
            </button>
          </div>
          
          {/* Product Search Component */}
          <div className="flex-1 overflow-hidden">
            <ProductSearch
              products={productHook.products || []}
              onProductSelect={handleAddToCart}
              onDetailView={handleOpenProductDetail}
              isLoading={productHook.isLoading}
            />
          </div>
        </div>
        
        {/* Cart & Checkout (Right) */}
        <div className="w-1/3 border-l border-gray-200 flex flex-col">
          <CartComponent
            cartItems={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            appliedVoucher={appliedVoucher}
            onRemoveVoucher={removeVoucher}
            calculateSubtotal={calculateSubtotal}
            calculateDiscountAmount={calculateDiscountAmount}
            calculateTax={calculateTax}
            calculateTotal={calculateTotal}
            onProceedToPayment={handleProceedToPayment}
            onApplyVoucher={applyVoucher}
            onOpenVoucherDialog={() => setIsVoucherListOpen(true)}
          />
        </div>
      </div>
      
      {/* Product Detail Modal */}
      <ProductDetail
        product={selectedProduct}
        isOpen={isProductDetailOpen}
        onClose={() => setIsProductDetailOpen(false)}
        onAddToCart={handleAddSelectedToCart}
      />
      
      {/* Customer Selection Modal */}
      <CustomerSelection
        isOpen={isCustomerSelectionOpen}
        onClose={() => setIsCustomerSelectionOpen(false)}
        onSelectCustomer={(customer) => {
          setSelectedCustomer(customer);
          toast({
            title: "Pelanggan dipilih",
            description: `${customer.name} dipilih untuk transaksi ini`,
          });
          // Proceed to payment method selection
          setIsCustomerSelectionOpen(false);
          setIsPaymentMethodOpen(true);
        }}
        onRegisterCustomer={(customerData) => {
          // Create new customer (in real app, this would be an API call)
          const createdCustomer: Customer = {
            id: sampleCustomers.length + 1,
            name: customerData.name,
            email: customerData.email,
            phone: customerData.phone,
            address: customerData.address,
            type: 'Regular',
            createdAt: new Date().toISOString().split('T')[0]
          };
          // Select the newly created customer
          setSelectedCustomer(createdCustomer);
          toast({
            title: "Pelanggan baru terdaftar",
            description: `${createdCustomer.name} berhasil didaftarkan`,
          });
          // Proceed to payment method selection
          setIsCustomerSelectionOpen(false);
          setIsPaymentMethodOpen(true);
        }}
        onWalkInCustomer={() => {
          setSelectedCustomer(null);
          toast({
            title: "Walk-in Customer",
            description: "Melanjutkan sebagai pelanggan tanpa akun",
          });
          // Proceed to payment method selection
          setIsCustomerSelectionOpen(false);
          setIsPaymentMethodOpen(true);
        }}
        customers={sampleCustomers}
      />
      
      {/* Payment Method Modal */}
      <PaymentProcessor
        isOpen={isPaymentMethodOpen}
        onClose={() => setIsPaymentMethodOpen(false)}
        total={calculateTotal()}
        onCompletePayment={(method, amount) => {
          setSelectedPaymentMethod(method);
          if (method === 'cash' && amount) {
            setCashAmount(amount);
          }
          // Close payment modal and show receipt
          setIsPaymentMethodOpen(false);
          setIsPaymentSuccess(true);
          setShowReceipt(true);
        }}
        customer={selectedCustomer}
      />
      
      {/* Receipt Modal */}
      <ReceiptGenerator
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        items={cart}
        customerName={selectedCustomer?.name || 'Pelanggan Umum'}
        cashierName="Kasir"
        paymentMethod={selectedPaymentMethod || 'cash'}
        cashAmount={cashAmount || 0}
        change={selectedPaymentMethod === 'cash' ? (cashAmount || 0) - calculateTotal() : 0}
        date={new Date().toISOString()}
        subtotal={calculateSubtotal()}
        discount={calculateDiscountAmount()}
        tax={calculateTax()}
        total={calculateTotal()}
        onPrint={() => {
          // Reset all states
          setCart([]);
          setAppliedVoucher(null);
          setSelectedCustomer(null);
          setSelectedPaymentMethod(null);
          setCashAmount(0);
          setShowReceipt(false);
          setPrescriptionFile(null);
          setPrescriptionPreviewUrl(null);
          setHasPrescription(false);
          
          toast({
            title: "Transaksi selesai",
            description: "Siap untuk transaksi berikutnya",
          });
        }}
        onSendToWhatsApp={(phoneNumber) => {
          // Format the receipt text
          const items = cart.map(item => 
            `${item.product.name} x${item.quantity} - ${formatIDR(item.subtotal)}`
          ).join('\n');
          
          const receiptText = 
            `*FARMANESIA - Struk Digital*\n\n` +
            `No. Transaksi: INV-${Date.now()}\n` +
            `Tanggal: ${new Date().toLocaleDateString('id-ID')}\n` +
            `Waktu: ${new Date().toLocaleTimeString('id-ID')}\n` +
            (selectedCustomer ? `Pelanggan: ${selectedCustomer.name}\n` : '') +
            '\n*Item:*\n' + items + '\n\n' +
            `Subtotal: ${formatIDR(calculateSubtotal())}\n` +
            (appliedVoucher ? `Diskon: -${formatIDR(calculateDiscountAmount())}\n` : '') +
            `PPN (11%): ${formatIDR(calculateTax())}\n` +
            `*TOTAL: ${formatIDR(calculateTotal())}*\n\n` +
            `Metode Pembayaran: ${selectedPaymentMethod === 'cash' ? 'Tunai' : 
                                selectedPaymentMethod === 'card' ? 'Kartu' : 
                                selectedPaymentMethod === 'qris' ? 'QRIS' : 'E-Wallet'}\n\n` +
            `Terima kasih telah berbelanja di FARMANESIA!`;
          
          // Format phone number for WhatsApp (remove leading zero, add country code)
          let formattedNumber = phoneNumber;
          if (formattedNumber.startsWith('0')) {
            formattedNumber = '62' + formattedNumber.substring(1);
          }
          if (!formattedNumber.startsWith('62')) {
            formattedNumber = '62' + formattedNumber;
          }
          
          // Open WhatsApp with the receipt text
          window.open(`https://wa.me/${formattedNumber}?text=${encodeURIComponent(receiptText)}`, '_blank');
        }}
      />
    </div>
  );
};

// Don't need to wrap with shift validation - the pos-wrapper does this internally
export default KasirUpdated;
