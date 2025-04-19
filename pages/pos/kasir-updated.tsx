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
import BarcodeScanner from '@/modules/pos/components/BarcodeScanner';
import VoucherSelector from '@/modules/pos/components/VoucherSelector';
import { Voucher } from '@/pages/api/promotion/vouchers';

// Import custom hooks
import useVoucher from '@/hooks/use-voucher';

// Import hooks and data
import useProduct from '@/hooks/use-product';
import { SimplifiedProduct } from '@/types/simplified-products';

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
  const [barcodeSearchResult, setBarcodeSearchResult] = useState<ProductWithStock | null>(null);
  
  // Calculate subtotal from cart
  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.subtotal, 0);
  };
  
  // Voucher dialog state
  const [isVoucherListOpen, setIsVoucherListOpen] = useState(false);
  
  // Use voucher hook for voucher management
  const {
    vouchers,
    selectedVoucher,
    applyVoucher,
    removeVoucher,
    calculateDiscountAmount,
    fetchVouchers
  } = useVoucher({ initialSubtotal: 0 });
  
  // Fetch vouchers when component mounts
  useEffect(() => {
    fetchVouchers();
  }, []);
  
  // Handle open voucher selection dialog
  const handleOpenVoucherDialog = () => {
    setIsVoucherListOpen(true);
  };
  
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
  
  // Already defined above
  
  // Calculate discount amount using voucher hook
  const getDiscountAmount = () => {
    const subtotal = calculateSubtotal();
    return calculateDiscountAmount(subtotal);
  };
  
  // Calculate tax amount (10% PPN)
  const calculateTax = () => {
    // The tax is calculated on the discounted subtotal
    const subtotal = calculateSubtotal();
    const discount = getDiscountAmount();
    const taxableAmount = subtotal - discount;
    return Math.round(taxableAmount * 0.1); // 10% tax
  };
  
  // Calculate total including tax and discount
  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discount = getDiscountAmount();
    const tax = calculateTax();
    return subtotal - discount + tax;
  };
  
  // Add product to cart
  const handleAddToCart = (product: ProductWithStock, qty: number = 1) => {
    // Check if product already in cart
    const existingItemIndex = cart.findIndex(item => item.product.id === product.id);
    
    if (existingItemIndex !== -1) {
      // Update quantity of existing item
      const updatedCart = [...cart];
      const newQuantity = updatedCart[existingItemIndex].quantity + qty;
      
      // Check if we have enough stock
      if (newQuantity > product.stock) {
        toast({
          title: "Stok tidak cukup",
          description: `Sisa stok: ${product.stock}`,
          variant: "destructive"
        });
        return;
      }
      
      updatedCart[existingItemIndex].quantity = newQuantity;
      updatedCart[existingItemIndex].subtotal = newQuantity * product.price;
      setCart(updatedCart);
    } else {
      // Add new item to cart
      if (qty > product.stock) {
        toast({
          title: "Stok tidak cukup",
          description: `Sisa stok: ${product.stock}`,
          variant: "destructive"
        });
        return;
      }
      
      const newItem: CartItem = {
        product,
        quantity: qty,
        subtotal: qty * product.price
      };
      
      setCart([...cart, newItem]);
    }
    
    // Close product detail if open
    if (isProductDetailOpen) {
      setIsProductDetailOpen(false);
    }
  };
  
  // Update cart item quantity
  const handleUpdateQuantity = (index: number, newQuantity: number) => {
    const updatedCart = [...cart];
    const item = updatedCart[index];
    
    // Validate quantity
    if (newQuantity <= 0) {
      // If quantity is zero or negative, remove the item
      handleRemoveItem(index);
      return;
    }
    
    // Check stock
    if (newQuantity > item.product.stock) {
      toast({
        title: "Stok tidak cukup",
        description: `Sisa stok: ${item.product.stock}`,
        variant: "destructive"
      });
      return;
    }
    
    // Update the item
    item.quantity = newQuantity;
    item.subtotal = newQuantity * item.product.price;
    setCart(updatedCart);
  };
  
  // Remove item from cart
  const handleRemoveItem = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };
  
  // Add selected product to cart from detail popup with specific quantity
  const handleAddSelectedToCart = (quantity: number) => {
    if (!selectedProduct) return;
    
    handleAddToCart(selectedProduct, quantity);
    setIsProductDetailOpen(false); // Close the modal after adding
    
    toast({
      title: "Produk ditambahkan",
      description: `${selectedProduct.name} x${quantity} berhasil ditambahkan ke keranjang`
    });
  };
  
  // Handle barcode scanning result
  const handleBarcodeScan = (barcode: string) => {
    if (!barcode) return;
    
    // Find product by barcode - use id or product name that matches
    const product = productHook.products.find(p => 
      p.id.toString() === barcode || 
      (p.name && p.name.toLowerCase().includes(barcode.toLowerCase()))
    );
    
    if (!product) {
      toast({
        title: "Produk tidak ditemukan",
        description: `Kode ${barcode} tidak ditemukan dalam sistem`,
        variant: "destructive"
      });
      return;
    }
    
    // Add product to cart
    handleAddToCart(product);
    toast({
      title: "Produk ditambahkan",
      description: `${product.name} berhasil ditambahkan ke keranjang`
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
  
  // Handle new customer registration
  const handleRegisterCustomer = (customerData: {
    name: string;
    email: string;
    phone: string;
    address: string;
  }) => {
    // Validate data is already done in the CustomerSelection component
    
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
    processPayment();
  };
  
  // Handle select customer
  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    
    toast({
      title: "Pelanggan dipilih",
      description: `${customer.name} dipilih untuk transaksi ini`,
    });
    
    // Proceed to payment method selection
    processPayment();
  };
  
  // Handle walk-in customer (no registration)
  const handleWalkInCustomer = () => {
    setSelectedCustomer(null);
    
    toast({
      title: "Walk-in Customer",
      description: "Melanjutkan sebagai pelanggan tanpa akun",
    });
    
    // Proceed to payment method selection
    processPayment();
  };
  
  // Process payment after customer selection
  const processPayment = () => {
    // Close customer selection modal and open payment method modal
    setIsCustomerSelectionOpen(false);
    setIsPaymentMethodOpen(true);
  };
  
  // Handle payment completion
  const handleCompletePayment = (method: 'cash' | 'card' | 'qris' | 'ewallet', amount?: number) => {
    setSelectedPaymentMethod(method);
    if (method === 'cash' && amount) {
      setCashAmount(amount);
    }
    
    // Close payment modal and show receipt
    setIsPaymentMethodOpen(false);
    setIsPaymentSuccess(true);
    setShowReceipt(true);
  };
  
  // Generate and send receipt via WhatsApp
  const handleSendToWhatsApp = (phoneNumber: string) => {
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
      (selectedVoucher ? `Diskon: -${formatIDR(getDiscountAmount())}\n` : '') +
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
  };
  
  // Close receipt and reset transaction
  const handleFinishTransaction = () => {
    // Reset all states
    setCart([]);
    removeVoucher();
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
  };
  
  // Handle voucher selection from VoucherSelector component
  const handleVoucherSelect = (voucher: Voucher) => {
    const subtotal = calculateSubtotal();
    applyVoucher(voucher, subtotal);
    setIsVoucherListOpen(false); // Close dialog after selecting voucher
    
    toast({
      title: "Voucher berhasil diterapkan",
      description: `Voucher ${voucher.code} berhasil diterapkan dengan diskon ${voucher.discount}%`
    });
  };
  
  // Render the POS system with red-orange color scheme
  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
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
        <div className="w-2/3 p-4 flex flex-col overflow-hidden bg-white">
          {/* Header with Title and User */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Kasir FARMANESIA</h1>
              <p className="text-sm text-gray-500">Sistem Point of Sale untuk Produk Farmasi</p>
            </div>
            
            <div className="flex items-center gap-4">
              <BarcodeScanner onScan={handleBarcodeScan} />
              
              <div className="flex items-center gap-1">
                <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200">
                  <FaBell size={14} />
                </button>
                <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200">
                  <FaUserCircle size={14} />
                </button>
              </div>
              <div className="flex items-center bg-green-100 text-green-700 px-3 py-1 rounded text-xs font-medium">
                <FaCheckCircle className="mr-1" size={12} />
                <span>Shift Aktif</span>
              </div>
            </div>
          </div>
          
          {/* Product search result grid - with red-orange theme */}
          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-4 auto-rows-max">
            {productHook.products?.slice(0, 20).map((product) => (
              <div
                key={product.id}
                className="bg-white border border-gray-100 rounded-xl p-3 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => {
                  setSelectedProduct(product);
                  setIsProductDetailOpen(true);
                  setQuantity(1); // Reset quantity
                }}
              >
                <div className="flex flex-col items-center">
                  <img src={product.image} alt={product.name} className="w-20 h-20 rounded-full mb-2" />
                  <h2 className="text-lg font-bold text-gray-700">{product.name}</h2>
                  <p className="text-sm text-gray-500">{product.description}</p>
                  <p className="text-lg font-bold text-red-500">Rp {formatIDR(product.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Cart & Checkout (Right) */}
        <div className="w-96 flex-shrink-0 border-l border-gray-100 h-full flex flex-col">
          <div className="flex-1 flex flex-col hide-scrollbar">
            {/* Cart items and checkout component */}
            <CartComponent 
              cartItems={cart}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              appliedVoucher={selectedVoucher}
              onRemoveVoucher={removeVoucher}
              onApplyVoucher={handleVoucherSelect}
              calculateSubtotal={calculateSubtotal}
              calculateDiscountAmount={getDiscountAmount}
              calculateTax={calculateTax}
              calculateTotal={calculateTotal}
              onProceedToPayment={handleProceedToPayment}
              onOpenVoucherDialog={handleOpenVoucherDialog}
            />
            
            {/* Voucher Selector Dialog */}
            {isVoucherListOpen && (
              <VoucherSelector
                isOpen={isVoucherListOpen}
                onClose={() => setIsVoucherListOpen(false)}
                onApplyVoucher={handleVoucherSelect}
                currentSubtotal={calculateSubtotal()}
              />
            )}
          </div>
        </div>
      </div>
      
      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          isOpen={isProductDetailOpen}
          onClose={() => setIsProductDetailOpen(false)}
          onAddToCart={handleAddSelectedToCart}
        />
      )}
      
      {/* Customer Selection Modal */}
      <CustomerSelection
        isOpen={isCustomerSelectionOpen}
        onClose={() => setIsCustomerSelectionOpen(false)}
        onSelectCustomer={handleSelectCustomer}
        onRegisterCustomer={handleRegisterCustomer}
        onWalkInCustomer={handleWalkInCustomer}
        customers={sampleCustomers}
      />
      
      {/* Payment Method Modal */}
      <PaymentProcessor
        isOpen={isPaymentMethodOpen}
        onClose={() => setIsPaymentMethodOpen(false)}
        total={calculateTotal()}
        onCompletePayment={handleCompletePayment}
        hasMinimumAmount={true}
      />
      
      {/* Receipt Modal */}
      <ReceiptGenerator
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        customerName={selectedCustomer?.name || 'Pelanggan Umum'}
        cashierName="Kasir"
        items={cart}
        subtotal={calculateSubtotal()}
        discount={getDiscountAmount()}
        tax={calculateTax()}
        total={calculateTotal()}
        paymentMethod={selectedPaymentMethod || 'cash'}
        cashAmount={cashAmount}
        change={selectedPaymentMethod === 'cash' ? cashAmount - calculateTotal() : 0}
        date={new Date().toISOString()}
        onPrint={() => handleFinishTransaction()}
        onSendToWhatsApp={(phoneNumber) => handleSendToWhatsApp(phoneNumber)}
      />
    </div>
  );
};

// Don't need to wrap with shift validation - the pos-wrapper does this internally
export default KasirUpdated;
