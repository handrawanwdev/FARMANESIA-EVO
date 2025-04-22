import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useToast } from '@/components/ui/use-toast';

// Import custom components
import ProductSearch from '@/modules/pos/components/ProductSearch';
import ProductDetail from '@/modules/pos/components/ProductDetail';
import CartComponent from '@/modules/pos/components/CartComponent';
import CustomerSelection from '@/modules/pos/components/CustomerSelection';
import PaymentProcessor from '@/modules/pos/components/PaymentProcessor';
import ReceiptGenerator from '@/modules/pos/components/ReceiptGenerator';
import RealTimeClock from '@/modules/pos/components/RealTimeClock';
import ShiftManager from '@/modules/pos/components/ShiftManager';
import POSSidebar from '@/modules/pos/components/POSSidebar';
import VoucherSelector from '@/modules/pos/components/VoucherSelector';

// Import hooks and data
import useProduct from '@/hooks/use-product';
import { SimplifiedProduct } from '@/types/simplified-products';
import { Voucher } from '@/pages/api/promotion/vouchers';

// Import the POS Wrapper for shift management integration
const POSWrapper = dynamic(() => import('@/modules/pos/components/pos-wrapper'), { ssr: false });

// Import barcode scanner components
const BarcodeScannerCamera = dynamic(() => import('@/modules/pos/components/BarcodeScannerCamera'), { ssr: false });

// Import UI components
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Icons
import { 
  FaBarcode, 
  FaUserCircle, 
  FaTicketAlt, 
  FaPercent, 
  FaQuestionCircle, 
  FaPowerOff,
  FaHome,
  FaCog,
  FaBars,
  FaUserClock,
  FaPrescription,
  FaQrcode, 
  FaBell, 
  FaCheckCircle, 
  FaTimes, 
  FaUpload, 
  FaArrowLeft, 
  FaArrowRight, 
  FaSearch, 
  FaUserPlus, 
  FaCreditCard, 
  FaPlus, 
  FaMinus, 
  FaTrash, 
  FaFilter, 
  FaUsers, 
  FaPercentage, 
  FaBoxOpen, 
  FaStore, 
  FaChevronLeft, 
  FaChevronRight, 
  FaCheck, 
  FaReceipt, 
  FaInfoCircle, 
  FaMapMarkerAlt, 
  FaWarehouse, 
  FaTag, 
  FaClock, 
  FaCalendar, 
  FaMoneyCheck, 
  FaChevronDown, 
  FaWhatsapp, 
  FaPrint, 
  FaDownload, 
  FaExclamationTriangle,
  // Eliminados duplicados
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
  
  // Current user info - in a real app, this would come from auth context
  const currentUser = {
    id: '3',
    name: 'Budi Santoso',
    role: 'Kasir'
  };
  
  // State for product search and cart
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<ProductWithStock | null>(null);
  const [isProductDetailOpen, setIsProductDetailOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [salesData, setSalesData] = useState<any[]>([]);
  // Sidebar state - collapsed by default
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  
  // State for barcode scanner camera
  const [isBarcodeScannerOpen, setIsBarcodeScannerOpen] = useState(false);
  
  // State untuk manajemen shift
  const [isShiftDialogOpen, setIsShiftDialogOpen] = useState(false);
  const [currentShift, setCurrentShift] = useState<{ active: boolean; startTime?: Date } | null>(null);
  
  // State for vouchers and discounts
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [isVoucherListOpen, setIsVoucherListOpen] = useState(false);
  
  // Reference to VoucherSelector component
  const voucherDialogRef = useRef<() => void>(() => {});
  
  // Sample vouchers for demonstration
  const availableVouchers: Voucher[] = [
    {
      id: '1',
      code: 'SAVE10',
      discount: 10,
      discountType: 'percentage',
      minPurchase: 0,
      maxDiscount: 50000,
      validUntil: '2025-12-31T23:59:59Z',
      description: 'Diskon 10% untuk semua produk',
      status: 'active',
      tenantId: 'default-tenant'
    },
    {
      id: '2',
      code: 'SAVE15',
      discount: 15,
      discountType: 'percentage',
      minPurchase: 50000,
      maxDiscount: 100000,
      validUntil: '2025-12-31T23:59:59Z',
      description: 'Diskon 15% untuk pembelian min. Rp 50.000',
      status: 'active',
      tenantId: 'default-tenant'
    },
    {
      id: '3',
      code: 'SAVE20',
      discount: 20,
      discountType: 'percentage',
      minPurchase: 100000,
      maxDiscount: 200000,
      validUntil: '2025-12-31T23:59:59Z',
      description: 'Diskon 20% untuk pembelian min. Rp 100.000',
      status: 'active',
      tenantId: 'default-tenant'
    }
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
  const [prescriptionPreviewUrl, setPrescriptionPreviewUrl] = useState<string | null>(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
  
  // Handle prescription upload
  const handlePrescriptionUpload = (file: File) => {
    setPrescriptionFile(file);
    const fileReader = new FileReader();
    fileReader.onload = () => {
      setPrescriptionPreviewUrl(fileReader.result as string);
    };
    fileReader.readAsDataURL(file);
    
    setHasPrescription(true);
    setIsPrescriptionModalOpen(false);
    
    toast({
      title: "Resep Diunggah",
      description: `File ${file.name} berhasil diunggah`,
    });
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
  
  // Handle shift status update
  const handleShiftUpdate = useCallback((isActive: boolean) => {
    if (isActive) {
      // Ketika shift dibuka
      const storedShift = localStorage.getItem('currentShift');
      if (storedShift) {
        const parsedShift = JSON.parse(storedShift);
        setCurrentShift({
          active: true,
          startTime: new Date(parsedShift.startTime)
        });
        
        // Notifikasi pengguna
        toast({
          title: "Shift dibuka",
          description: "Shift kasir telah berhasil dibuka",
          variant: "default",
        });
      }
    } else {
      // Ketika shift ditutup
      setCurrentShift({ active: false });
      
      // Notifikasi pengguna
      toast({
        title: "Shift ditutup",
        description: "Shift kasir telah berhasil ditutup",
        variant: "default",
      });
    }
  }, [toast]);
  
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
      searchProductByBarcode(barcodeInput.trim());
    }
  };
  
  // Handle barcode scan result
  const handleBarcodeScan = (barcode: string) => {
    searchProductByBarcode(barcode);
  };
  
  // Search product by barcode
  const searchProductByBarcode = (barcode: string) => {
    // Find product by barcode
    const product = productHook.products?.find(
      (p: ProductWithStock) => p.barcode === barcode
    );
    
    if (product) {
      handleAddToCart(product);
      setBarcodeInput('');
      toast({
        title: "Produk ditemukan",
        description: `${product.name} ditambahkan ke keranjang`,
        variant: "default",
      });
    } else {
      toast({
        title: "Produk tidak ditemukan",
        description: `Tidak ada produk dengan barcode ${barcode}`,
        variant: "destructive",
      });
    }
  };
  
  // Product detail popup
  const handleOpenProductDetail = (product: ProductWithStock) => {
    setSelectedProduct(product);
    setIsProductDetailOpen(true);
    setQuantity(1); // Reset quantity when opening product detail
  };
  
  // Apply voucher directly from the voucher selector
  const applyVoucher = (voucher: Voucher) => {
    // Check minimum purchase
    const subtotal = calculateSubtotal();
    if (voucher.minPurchase && subtotal < voucher.minPurchase) {
      const formattedMinPurchase = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(voucher.minPurchase);
      
      toast({
        title: "Minimal pembelian tidak terpenuhi",
        description: `Minimal pembelian ${formattedMinPurchase} untuk menggunakan voucher ini`,
        variant: "destructive"
      });
      return;
    }
    
    setAppliedVoucher(voucher);
    setIsVoucherListOpen(false);
    
    toast({
      title: "Voucher berhasil diterapkan",
      description: `Voucher ${voucher.code} (${voucher.discount}%) telah diterapkan pada pesanan Anda`
    });
  };

  // Remove applied voucher
  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    
    toast({
      title: "Voucher removed",
      description: "The voucher has been removed from your order",
    });
  };
  
  // Handle voucher button in cart
  const handleVoucherButtonClick = () => {
    setIsVoucherListOpen(true);
    // Clear any previous voucher code input
    setVoucherCode('');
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
  
  // Toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // Reset after receipt is shown
  const handleReceiptClose = () => {
    setShowReceipt(false);
    setCart([]);
    setAppliedVoucher(null);
    setSelectedCustomer(null);
    setCashAmount(0);
    setSelectedPaymentMethod(null);
    setIsPaymentSuccess(false);
    setPrescriptionFile(null);
    // Inform user
    toast({
      title: "Transaksi Selesai",
      description: "Transaksi telah selesai. Keranjang telah dikosongkan.",
    });
  };
  
  // Handle payment
  const handlePayment = () => {
    // Show warning if prescription products exist in cart but no prescription uploaded
    const hasPrescriptionItems = cart.some(item => item.product.name.toLowerCase().includes('resep'));
    if (hasPrescriptionItems && !prescriptionFile) {
      toast({
        title: "Perhatian",
        description: "Anda memiliki obat resep di keranjang. Mohon upload resep dokter sebelum melanjutkan.",
        variant: "destructive",
      });
      return;
    }
    setIsCustomerSelectionOpen(true);
  };

  return (
    <div className="flex h-screen max-h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <POSSidebar isCollapsed={isSidebarCollapsed} toggleSidebar={toggleSidebar} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">        
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 z-10">
          <div className="px-4 sm:px-6">
            <div className="flex justify-between items-center py-2">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={toggleSidebar} 
                  className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md"
                >
                  <FaBars size={16} />
                </button>
                <Link href="/dashboard" className="flex items-center">
                  <FaHome className="h-5 w-5 text-red-500" />
                  <span className="ml-2 text-sm font-medium text-gray-700">Dashboard</span>
                </Link>
                <div className="h-5 border-r border-gray-300" />
                <h1 className="text-lg font-bold text-gray-900">Point of Sale</h1>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Real-time clock */}
                <RealTimeClock className="mr-4" />
                
                {/* Barcode Scanner Button */}
                <button
                  onClick={() => setIsBarcodeScannerOpen(true)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg hover:from-red-700 hover:to-orange-600 transition-colors shadow-sm"
                >
                  <FaBarcode size={14} />
                  <span className="text-xs font-medium">Scan Barcode</span>
                </button>
                
                {/* Pengaturan Struk */}
                <Link href="/pos/settings" className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg hover:from-red-700 hover:to-orange-600 transition-colors shadow-sm">
                  <FaCog size={14} />
                  <span className="text-xs font-medium">Pengaturan Struk</span>
                </Link>
                
                {/* Tombol Buka/Tutup Shift */}
                <button
                  onClick={() => setIsShiftDialogOpen(true)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg hover:from-red-700 hover:to-orange-600 transition-colors shadow-sm"
                >
                  <FaUserClock size={14} />
                  <span className="text-xs font-medium">{currentShift && currentShift.active ? "Tutup Shift" : "Buka Shift"}</span>
                </button>

                <div className="ml-3 flex items-center">
                  <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center mr-2">
                    <FaUserCircle className="text-red-500" size={14} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-800">Kasir</p>
                    <p className="text-[10px] text-gray-500">Online</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>
      
        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
        {/* Product Search & Listing (Left) */}
        <div className="w-2/3 p-3 flex flex-col overflow-hidden">
          {/* Header with Title and User */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold text-gray-800">Kasir FARMANESIA</h1>
              <p className="text-xs text-gray-500">Sistem Point of Sale dengan UI Modern</p>
            </div>
            
            <div className="flex items-center">

              <div className="ml-3 flex items-center">
                <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center mr-2">
                  <FaUserCircle className="text-red-500" size={14} />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-800">Kasir</p>
                  <p className="text-[10px] text-gray-500">Online</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Prescription Button */}
          <div className="mb-2">
            <Button
              variant="ghost"
              className="bg-gray-100 hover:bg-gray-200 py-1 h-8"
              onClick={() => setIsPrescriptionModalOpen(true)}
            >
              <FaPrescription className="mr-2 h-4 w-4" />
              <span>Resep</span>
            </Button>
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
        <div className="w-1/3 border-l border-gray-200 flex flex-col overflow-hidden">
          <CartComponent
            cartItems={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            appliedVoucher={appliedVoucher}
            onRemoveVoucher={handleRemoveVoucher}
            onApplyVoucher={applyVoucher}
            calculateSubtotal={calculateSubtotal}
            calculateDiscountAmount={calculateDiscountAmount}
            calculateTax={calculateTax}
            calculateTotal={calculateTotal}
            onProceedToPayment={handlePayment}
            onOpenVoucherDialog={handleVoucherButtonClick}
            onPrescriptionUpload={handlePrescriptionUpload}
          />
        </div>
      </div>
      
      </div>
      {/* Product Detail Modal */}
      <ProductDetail
        product={selectedProduct}
        isOpen={isProductDetailOpen}
        onClose={() => setIsProductDetailOpen(false)}
        onAddToCart={handleAddSelectedToCart}
      />
      
      {/* Voucher Selector Modal */}
      <VoucherSelector
        isOpen={isVoucherListOpen}
        onClose={() => setIsVoucherListOpen(false)}
        onApplyVoucher={applyVoucher}
        currentSubtotal={calculateSubtotal()}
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
        // Add prescription info to receipt data
        hasPrescription={prescriptionFile !== null}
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
      
      {/* Shift Manager Dialog */}
      <Dialog
        open={isShiftDialogOpen}
        onOpenChange={(open) => setIsShiftDialogOpen(open)}
      >
        <DialogContent className="max-w-md">
          <ShiftManager
            userId="cashier_1" // Gunakan ID kasir yang sesuai dari konteks otentikasi
            userName="Kasir" // Gunakan nama kasir yang sesuai dari konteks otentikasi
            onShiftUpdate={(isActive) => {
              setCurrentShift({
                active: isActive,
                startTime: isActive ? new Date() : undefined
              });
              setIsShiftDialogOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
      
      {/* Barcode Scanner Camera */}
      <BarcodeScannerCamera 
        isOpen={isBarcodeScannerOpen}
        onClose={() => setIsBarcodeScannerOpen(false)}
        onScan={handleBarcodeScan}
      />
    </div>
  );
};

// Don't need to wrap with shift validation - the pos-wrapper does this internally
// Wrap the KasirUpdated component with POSWrapper for shift validation
export default dynamic(() => Promise.resolve(KasirUpdated), {
  ssr: false
});
