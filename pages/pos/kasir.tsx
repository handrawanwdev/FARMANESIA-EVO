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

// Import the POS Wrapper for shift management integration
const POSWrapper = dynamic(() => import('@/modules/pos/components/pos-wrapper'), { ssr: false });
import ShiftStatus from '@/modules/pos/components/shift-status';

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
  FaCashRegister,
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
  FaBoxes,
  FaClinicMedical,
  FaHistory,
  FaPlusCircle,
  FaMinusCircle,
  FaChartLine,
  FaWallet,
  FaCartPlus,
  FaList,
  FaCalendarAlt,
  FaSignOutAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaMoneyBillWave,
  FaMobileAlt,
  FaCalculator,
  FaHandPointLeft,
  FaShoppingBag,
  FaEnvelopeOpen,
  FaBuilding,
  FaFileInvoice,
  FaExpand,
  FaCompress,
  FaCamera,
  FaFileMedical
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
const KasirQuantum = () => {
  const router = useRouter();
  const { toast } = useToast();
  const productHook = useProduct();
  
  // State for shift modal
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  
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
        
        <div className="flex flex-col items-center space-y-5 flex-1">
          <Link href="/dashboard" className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200 relative group">
            <FaHome size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Dashboard
            </div>
          </Link>
          
          <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg flex items-center justify-center text-white relative group">
            <FaCashRegister size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              POS Kasir
            </div>
            <div className="absolute left-0 w-1 h-10 bg-red-600 rounded-l-lg"></div>
          </div>
          
          <Link href="/pos/history" className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200 relative group">
            <FaHistory size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Transaction History
            </div>
          </Link>
          
          <Link href="/inventory" className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200 relative group">
            <FaBoxes size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Inventory
            </div>
          </Link>
          
          <Link href="/schedule" className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200 relative group">
            <FaCalendarAlt size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Schedule
            </div>
          </Link>
          
          <Link href="/reports" className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200 relative group">
            <FaChartLine size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Reports
            </div>
          </Link>
        </div>
        
        <div className="mt-auto space-y-3">
          <button onClick={() => router.push('/settings')} className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200 relative group">
            <FaCog size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Settings
            </div>
          </button>
          
          <button onClick={() => router.push('/logout')} className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200 relative group mb-2">
            <FaSignOutAlt size={18} />
            <div className="absolute left-12 bg-black text-white text-xs px-2 py-1 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
              Logout
            </div>
          </button>
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Shift Status Banner - Shows the current shift information */}
        <div className="bg-red-50 border-b border-red-100 py-2 px-4 flex justify-between items-center text-sm">
          <ShiftStatus 
            onOpenShiftClose={() => setIsShiftModalOpen(true)} 
            isOverride={false} 
          />
        </div>

        {/* Top Header - Farmanesia Standard Header */}
        <div className="h-16 bg-white border-b border-gray-100 flex-shrink-0 shadow-sm">
          <div className="max-w-[1280px] relative z-10 h-full mx-auto flex items-center justify-between px-4">
            <div className="flex items-center">
              <Link className="flex items-center group" href="/dashboard">
                <div className="h-10 flex items-center justify-center group-hover:scale-105 transition-all duration-200">
                  <Image alt="Farmanesia Logo" width={48} height={48} className="object-contain" src="/assets/images/farmanesia.png" />
                </div>
                <div className="ml-2">
                  <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-red-500">Farmanesia</h1>
                  <p className="text-[10px] text-gray-500 -mt-1">Pharmacy System</p>
                </div>
              </Link>
            </div>
            
            <div className="flex-1 hidden md:flex justify-center max-w-md mx-4">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  placeholder="Cari produk, supplier, atau transaksi..." 
                  className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Link href="/settings">
                <button className="relative p-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600 group">
                  <FaBuilding className="h-5 w-5" />
                  <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">Pengaturan Bisnis</span>
                </button>
              </Link>
              
              <Link href="/billing">
                <button className="inline-flex items-center px-3 py-2 rounded-md text-sm font-medium text-white bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 transition-all shadow-md hover:shadow-lg">
                  <FaFileInvoice className="h-4 w-4 mr-2" />
                  Kelola Langganan
                </button>
              </Link>
              
              <Link href="/approvals">
                <button className="relative p-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600 group">
                  <FaUserClock className="h-5 w-5" />
                  <div className="rounded-md border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent text-primary-foreground shadow hover:bg-primary/80 absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-red-500">5</div>
                  <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">Persetujuan</span>
                </button>
              </Link>
              
              <button className="relative p-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600">
                <FaBell className="h-5 w-5" />
                <div className="rounded-md border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent text-primary-foreground shadow hover:bg-primary/80 absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-red-500">2</div>
              </button>

              <button className="relative p-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600">
                <FaEnvelopeOpen className="h-5 w-5" />
                <div className="rounded-md border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent text-primary-foreground shadow hover:bg-primary/80 absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 bg-red-500">3</div>
              </button>
              
              <button className="flex items-center space-x-1 p-1 rounded-md hover:bg-red-50 transition-colors" type="button">
                <span className="relative flex shrink-0 overflow-hidden rounded-full h-7 w-7 border border-gray-200">
                  <span className="relative flex h-full w-full shrink-0 overflow-hidden rounded-full">
                    <span className="flex h-full w-full items-center justify-center rounded-full bg-red-100 text-red-600 text-xs">AP</span>
                  </span>
                </span>
                <FaChevronDown className="h-3 w-3 text-gray-500" />
              </button>

              <button className="lg:hidden p-2 rounded-md hover:bg-red-50 text-gray-600 hover:text-red-600">
                <FaBars className="h-5 w-5" />
              </button>
            </div>
          </div>

        </div>
        
        {/* Content Area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Main Column - Product Display */}
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Category Navigation */}
            <div className="bg-white border-b border-gray-100 flex items-center px-4 overflow-x-auto shadow-sm flex-shrink-0 py-2">
              <div className="flex space-x-1 py-2">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors relative ${
                    selectedCategory === 'all'
                      ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  Semua Produk
                  {selectedCategory === 'all' && (
                    <div className="absolute top-0 right-0 w-1.5 h-1.5 rounded-full bg-white transform -translate-y-1 translate-x-1"></div>
                  )}
                </button>
                
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors relative ${
                      selectedCategory === category
                        ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-sm'
                        : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                    }`}
                  >
                    {category}
                    {selectedCategory === category && (
                      <div className="absolute top-0 right-0 w-1.5 h-1.5 rounded-full bg-white transform -translate-y-1 translate-x-1"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Products Grid */}
            <div className="flex-1 p-3 overflow-y-auto">
              <div className="grid grid-cols-5 gap-3 max-w-[1280px] mx-auto">
                {productHook.products?.filter((p: ProductWithStock) => 
                  (selectedCategory === 'all' || p.category === selectedCategory) &&
                  (searchQuery === '' || 
                    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())))
                ).map((product) => (
                  <div 
                    key={product.id} 
                    className="bg-white rounded-lg border border-gray-100 overflow-hidden shadow-sm transition-all hover:shadow-md"
                  >
                    {/* Decorative top gradient bar */}
                    <div className="h-1 w-full bg-gradient-to-r from-orange-500 to-red-500"></div>
                    
                    <div className="relative h-32 w-full bg-gray-50 overflow-hidden">
                      {/* Product image */}
                      {product.image ? (
                        <Image src={product.image} alt={product.name} fill className="object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <FaBoxOpen className="text-orange-200" size={24} />
                        </div>
                      )}
                      {/* Small decorative gradient accent */}
                      <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-orange-500 to-red-500"></div>
                      
                      {/* Stock indicator */}
                      {(product.stock || 0) <= 0 ? (
                        <div className="absolute bottom-0 left-0 right-0 bg-red-500 text-white text-[10px] font-medium py-0.5 text-center">
                          Stock Habis
                        </div>
                      ) : (product.stock || 0) <= 5 ? (
                        <div className="absolute bottom-0 left-0 right-0 bg-orange-500 text-white text-[10px] font-medium py-0.5 text-center">
                          Stock: {product.stock}
                        </div>
                      ) : (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-[10px] font-medium py-0.5 text-center">
                          Stock: {product.stock}
                        </div>
                      )}
                      
                      {/* Info button for details */}
                      <button 
                        onClick={() => handleOpenProductDetail(product)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white bg-opacity-80 flex items-center justify-center text-orange-600 shadow-sm hover:bg-opacity-100 transition-all"
                      >
                        <FaInfoCircle size={14} />
                      </button>
                    </div>
                    
                    <div className="p-2">
                      <h3 
                        className="text-sm font-medium text-gray-800 mb-1 line-clamp-1 cursor-pointer hover:text-orange-600" 
                        title={product.name}
                        onClick={() => handleOpenProductDetail(product)}
                      >
                        {product.name}
                      </h3>
                      
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-sm font-semibold text-orange-600">
                          {formatIDR(product.price)}
                        </span>
                        
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={(product.stock || 0) <= 0}
                          className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm transition-all ${
                            (product.stock || 0) <= 0
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-md active:scale-95'
                          }`}
                        >
                          <FaPlus size={10} />
                        </button>
                      </div>
                      
                      {product.category && (
                        <div className="mt-1">
                          <span className="inline-block px-1.5 py-0.5 bg-orange-50 text-orange-700 rounded text-xs">
                            {product.category}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Right Sidebar - Cart */}
          <div className="w-80 h-full bg-white border-l border-gray-100 flex flex-col overflow-hidden flex-shrink-0">
            <div className="h-14 bg-gradient-to-r from-orange-500 to-red-500 flex items-center px-3 justify-between shadow-sm flex-shrink-0">
              <h2 className="text-base font-medium text-white">Keranjang Belanja</h2>
              
              <div className="flex space-x-2">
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
        </div>
        
        {/* Product Search & Listing (Left) */}
        <div className="w-2/3 p-3 flex flex-col overflow-hidden">
          {/* Header with Title and User */}
          <div className="relative overflow-hidden rounded-lg mb-5 shadow-md">
            {/* Ornamentos animados */}
            <div className="absolute top-0 left-0 w-full h-full">
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-white opacity-10 rounded-full animate-pulse"></div>
              <div className="absolute top-10 right-10 w-12 h-12 bg-white opacity-10 rounded-full animate-pulse"></div>
              <div className="absolute bottom-2 left-1/3 w-8 h-8 bg-white opacity-10 rounded-full animate-pulse"></div>
              <div className="absolute -bottom-4 right-1/4 w-20 h-20 bg-white opacity-5 rounded-full animate-pulse"></div>
            </div>
            
            {/* Fondo con gradiente */}
            <div className="bg-gradient-to-r from-red-600 to-orange-500 p-4 relative">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-4">
                  <FaCashRegister className="text-white" size={20} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Kasir FARMANESIA</h1>
                  <p className="text-xs text-white/80">Sistem Point of Sale dengan UI Modern</p>
                </div>
              </div>
            </div>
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

// Wrapped component with shift validation
const KasirQuantumWithShiftValidation = () => {
  return (
    <POSWrapper>
      <KasirQuantum />
    </POSWrapper>
  );
};

export default KasirQuantumWithShiftValidation;
