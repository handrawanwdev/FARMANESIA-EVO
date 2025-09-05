import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { 
  FaExclamationTriangle, 
  FaShoppingBag,
  FaSpinner,
  FaTicketAlt,
  FaTags,
  FaPercent,
  FaCalendarAlt,
  FaTimesCircle,
  FaLock,
  FaPlay
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useRolePermissions } from '@/hooks/useRolePermissions';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// Import custom components
import PremiumSidebar from '../../components/pos/premium/PremiumSidebar';
import PremiumHeader from '../../components/pos/premium/PremiumHeader';
import ProductCard, { Product } from '../../components/pos/premium/ProductCard';
import CartPanel, { CartItem } from '../../components/pos/premium/CartPanel';
import CategoryFilter from '../../components/pos/premium/CategoryFilter';
import PaymentModal from '../../components/pos/premium/PaymentModal';
import CustomerSelectModal, { Customer } from '../../components/pos/premium/CustomerSelectModal';

// Mock Products Data
const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Paracetamol 500mg',
    price: 15000,
    stock: 120,
    category: 'Analgesik',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Obat pereda nyeri dan penurun demam',
    barcode: '8992695100116',
    isFeatured: true,
    rating: 4.8
  },
  {
    id: 2,
    name: 'Amoxicillin 500mg',
    price: 45000,
    stock: 75,
    category: 'Antibiotik',
    image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Antibiotik untuk infeksi bakteri',
    barcode: '8992695100123'
  },
  {
    id: 3,
    name: 'Vitamin C 1000mg',
    price: 65000,
    stock: 48,
    category: 'Vitamin & Suplemen',
    image: 'https://images.unsplash.com/photo-1584362917136-75bc2c8d1570?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Suplemen vitamin C untuk imunitas',
    barcode: '8992695100130',
    discount: 15,
    isFeatured: true
  },
  {
    id: 4,
    name: 'Omeprazole 20mg',
    price: 32000,
    stock: 60,
    category: 'Saluran Cerna',
    image: 'https://images.unsplash.com/photo-1550572017-82b6161a7165?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Obat untuk GERD dan sakit maag',
    barcode: '8992695100147'
  },
  {
    id: 5,
    name: 'Cetirizine 10mg',
    price: 28000,
    stock: 90,
    category: 'Alergi',
    image: 'https://images.unsplash.com/photo-1550572017-82b6161a7165?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Antihistamin untuk alergi',
    barcode: '8992695100154'
  },
  {
    id: 6,
    name: 'Ibuprofen 400mg',
    price: 18000,
    stock: 110,
    category: 'Analgesik',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Anti-inflamasi dan analgesik',
    barcode: '8992695100161',
    discount: 10
  },
  {
    id: 7,
    name: 'Multivitamin Harian',
    price: 85000,
    stock: 35,
    category: 'Vitamin & Suplemen',
    image: 'https://images.unsplash.com/photo-1584362917136-75bc2c8d1570?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Multivitamin lengkap kebutuhan harian',
    barcode: '8992695100178',
    isFeatured: true,
    rating: 4.5
  },
  {
    id: 8,
    name: 'Metformin 500mg',
    price: 54000,
    stock: 45,
    category: 'Diabetes',
    image: 'https://images.unsplash.com/photo-1550572017-82b6161a7165?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Obat untuk diabetes tipe 2',
    barcode: '8992695100185'
  },
  {
    id: 9,
    name: 'Masker Medis (50 pcs)',
    price: 50000,
    stock: 30,
    category: 'Alat Kesehatan',
    image: 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Masker medis 3 ply',
    barcode: '8992695100192',
    discount: 20
  },
  {
    id: 10,
    name: 'Hand Sanitizer 500ml',
    price: 65000,
    stock: 25,
    category: 'Alat Kesehatan',
    image: 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Hand sanitizer dengan alkohol 70%',
    barcode: '8992695100208',
    rating: 4.2
  },
  {
    id: 11,
    name: 'Sirup Batuk Dewasa',
    price: 38000,
    stock: 55,
    category: 'Batuk & Pilek',
    image: 'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Obat batuk untuk dewasa',
    barcode: '8992695100215',
    isFeatured: true
  },
  {
    id: 12,
    name: 'Sirup Batuk Anak',
    price: 42000,
    stock: 48,
    category: 'Batuk & Pilek',
    image: 'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Obat batuk rasa jeruk untuk anak',
    barcode: '8992695100222',
    discount: 5
  },
  {
    id: 13,
    name: 'Salep Kulit Anti Jamur',
    price: 29000,
    stock: 50,
    category: 'Kulit',
    image: 'https://images.unsplash.com/photo-1550572017-82b6161a7165?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Salep untuk mengatasi jamur pada kulit',
    barcode: '8992695100239'
  },
  {
    id: 14,
    name: 'Tensimeter Digital',
    price: 350000,
    stock: 10,
    category: 'Alat Kesehatan',
    image: 'https://images.unsplash.com/photo-1550572017-82b6161a7165?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Tensimeter digital otomatis',
    barcode: '8992695100246',
    discount: 10,
    rating: 4.6
  },
  {
    id: 15,
    name: 'Termometer Digital',
    price: 125000,
    stock: 15,
    category: 'Alat Kesehatan',
    image: 'https://images.unsplash.com/photo-1550572017-82b6161a7165?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: 'Termometer digital infrared',
    barcode: '8992695100253',
    isFeatured: true
  },
];

// Extract unique categories
const categories = Array.from(new Set(mockProducts.map(product => product.category)));

const KasirPremium = () => {
  const { data: session, status } = useSession();
  const { user } = useAuth();
  const { hasPermission } = useRolePermissions();
  const router = useRouter();
  
  // Permission and shift states
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  const [shiftActive, setShiftActive] = useState(false);
  const [showShiftDialog, setShowShiftDialog] = useState(false);
  const [shiftData, setShiftData] = useState({
    startingCash: '',
    notes: ''
  });
  
  // Check POS access permission - CASHIER role should have full POS access
  const canAccessPOS = session?.user?.role === 'CASHIER' || session?.user?.role === 'ADMIN' || session?.user?.role === 'SUPER_ADMIN' || hasPermission('pos', 'view') || hasPermission('pos', 'edit');
  const [isLoading, setIsLoading] = useState(true);
  
  // State management
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [productDetailModal, setProductDetailModal] = useState<Product | null>(null);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Check authentication and permissions on mount
  useEffect(() => {
    if (status === 'loading') return;
    
    if (status === 'unauthenticated' || (!session && !user)) {
      router.push('/auth/login');
      return;
    }

    if (!canAccessPOS) {
      setShowAccessDenied(true);
      return;
    }

    // Check if shift is active from localStorage
    const activeShift = localStorage.getItem('pos_active_shift');
    if (activeShift) {
      setShiftActive(true);
    }
    
    setIsLoading(false);
  }, [status, session, user, canAccessPOS, router]);

  // Handle shift opening
  const handleOpenShift = () => {
    if (!shiftData.startingCash || parseFloat(shiftData.startingCash) < 0) {
      toast.error('Masukkan jumlah kas awal yang valid');
      return;
    }

    const shiftInfo = {
      startTime: new Date().toISOString(),
      startingCash: parseFloat(shiftData.startingCash),
      notes: shiftData.notes,
      userId: user?.id || session?.user?.id,
      userName: user?.name || session?.user?.name
    };

    localStorage.setItem('pos_active_shift', JSON.stringify(shiftInfo));
    setShiftActive(true);
    setShowShiftDialog(false);
    toast.success('Shift berhasil dibuka!');
  };

  // Handle access denied dialog close
  const handleAccessDeniedClose = () => {
    setShowAccessDenied(false);
    router.push('/dashboard');
  };

  // Prevent POS actions if shift not active
  const handlePOSAction = (action: () => void) => {
    if (!shiftActive) {
      toast.error('Silakan buka shift terlebih dahulu untuk melakukan transaksi');
      setShowShiftDialog(true);
      return;
    }
    action();
  };
  const [voucher, setVoucher] = useState<{
    code: string;
    discountAmount: number;
    discountType: 'percentage' | 'fixed';
    name: string;
    description: string;
    expiry: string;
    minPurchase?: number;
  } | null>(null);
  const [availableVouchers, setAvailableVouchers] = useState<any[]>([]);
  const [availablePromotions, setAvailablePromotions] = useState<any[]>([]);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  
  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    
    // Fetch vouchers and promotions from API
    fetchPromosAndVouchers();
    
    return () => clearTimeout(timer);
  }, []);
  
  // Function to fetch promos and vouchers from the promo page
  const fetchPromosAndVouchers = async () => {
    try {
      // Using a relative URL to fetch from the same domain
      const response = await fetch('/api/promotion/promotions');
      
      if (!response.ok) {
        throw new Error('Failed to fetch promos and vouchers');
      }
      
      const data = await response.json();
      
      if (data.success) {
        // Convert vouchers to the format expected by the kasir page
        const formattedVouchers = data.vouchers?.map((voucher: any) => ({
          code: voucher.code,
          name: voucher.code,
          description: `${voucher.discountType === 'percentage' ? `Diskon ${voucher.discountValue}%` : `Potongan Rp${formatNumber(voucher.discountValue)}`} ${voucher.minPurchase ? `untuk pembelian minimum Rp${formatNumber(voucher.minPurchase)}` : ''}`,
          discountAmount: voucher.discountValue,
          discountType: voucher.discountType,
          expiry: new Date(voucher.validUntil).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
          minPurchase: voucher.minPurchase,
          status: voucher.status
        })) || [];
        
        setAvailableVouchers(formattedVouchers);
        setAvailablePromotions(data.promotions || []);
      } else {
        console.error('Error fetching promo data:', data.message);
        
        // Fallback to mock data if API fails
        setAvailableVouchers([
          { 
            code: 'FARMA10', 
            name: 'Diskon 10%', 
            description: 'Diskon 10% untuk semua produk farmasi', 
            discountAmount: 10, 
            discountType: 'percentage' as const,
            expiry: '31 Mei 2025',
          },
          { 
            code: 'FARMA20', 
            name: 'Diskon 20%', 
            description: 'Diskon 20% untuk pembelian minimum Rp200.000', 
            discountAmount: 20, 
            discountType: 'percentage' as const,
            expiry: '15 Mei 2025',
            minPurchase: 200000,
          },
          { 
            code: 'DISKON50K', 
            name: 'Potongan Rp50.000', 
            description: 'Potongan Rp50.000 untuk pembelian minimum Rp300.000', 
            discountAmount: 50000, 
            discountType: 'fixed' as const,
            expiry: '10 Mei 2025',
            minPurchase: 300000,
          },
          { 
            code: 'VITAMIN25', 
            name: 'Diskon Vitamin 25%', 
            description: 'Diskon 25% khusus untuk pembelian vitamin dan suplemen', 
            discountAmount: 25, 
            discountType: 'percentage' as const,
            expiry: '20 Mei 2025',
          },
          { 
            code: 'NEWUSER', 
            name: 'Diskon Pengguna Baru', 
            description: 'Diskon Rp25.000 untuk pengguna baru FARMANESIA', 
            discountAmount: 25000, 
            discountType: 'fixed' as const,
            expiry: '31 Des 2025',
          },
        ]);
      }
    } catch (error) {
      console.error('Error fetching promos and vouchers:', error);
      
      // Fallback to mock data if fetch fails
      setAvailableVouchers([
        { 
          code: 'FARMA10', 
          name: 'Diskon 10%', 
          description: 'Diskon 10% untuk semua produk farmasi', 
          discountAmount: 10, 
          discountType: 'percentage' as const,
          expiry: '31 Mei 2025',
        },
        { 
          code: 'FARMA20', 
          name: 'Diskon 20%', 
          description: 'Diskon 20% untuk pembelian minimum Rp200.000', 
          discountAmount: 20, 
          discountType: 'percentage' as const,
          expiry: '15 Mei 2025',
          minPurchase: 200000,
        },
        { 
          code: 'DISKON50K', 
          name: 'Potongan Rp50.000', 
          description: 'Potongan Rp50.000 untuk pembelian minimum Rp300.000', 
          discountAmount: 50000, 
          discountType: 'fixed' as const,
          expiry: '10 Mei 2025',
          minPurchase: 300000,
        },
        { 
          code: 'VITAMIN25', 
          name: 'Diskon Vitamin 25%', 
          description: 'Diskon 25% khusus untuk pembelian vitamin dan suplemen', 
          discountAmount: 25, 
          discountType: 'percentage' as const,
          expiry: '20 Mei 2025',
        },
        { 
          code: 'NEWUSER', 
          name: 'Diskon Pengguna Baru', 
          description: 'Diskon Rp25.000 untuk pengguna baru FARMANESIA', 
          discountAmount: 25000, 
          discountType: 'fixed' as const,
          expiry: '31 Des 2025',
        },
      ]);
    }
  };
  
  // Filtered products based on search and category
  const filteredProducts = mockProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.barcode?.includes(searchQuery);
    
    const matchesCategory = selectedCategory === null || product.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });
  
  // Check if user is authenticated and authorized
  useEffect(() => {
    if (status === 'loading') return;
    
    // Remove authentication requirement for development/testing
    /*
    if (!session) {
      router.push('/api/auth/signin?callbackUrl=/pos/kasir');
      setIsLoading(false);
      return;
    }
    
    const role = session?.user?.role;
    if (!(role === 'ADMIN' || role === 'MANAGER' || role === 'CASHIER' || role === 'PHARMACIST')) {
      router.push('/dashboard');
      return;
    }
    */
    
    setIsLoading(false);
  }, [session, status, router]);
  
  // Add to cart function with shift check
  const handleAddToCart = (product: Product) => {
    handlePOSAction(() => {
      const existingItem = cart.find(item => item.product.id === product.id);
      
      if (existingItem) {
        setCart(cart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * (product.discount ? product.price - (product.price * product.discount / 100) : product.price) }
            : item
        ));
      } else {
        const price = product.discount 
          ? product.price - (product.price * product.discount / 100)
          : product.price;
        
        setCart([...cart, {
          product,
          quantity: 1,
          subtotal: price
        }]);
      }
      
      toast.success(`${product.name} ditambahkan ke keranjang`);
    });
  };
  
  const handleUpdateQuantity = (index: number, newQuantity: number) => {
    handlePOSAction(() => {
      if (newQuantity <= 0) {
        // Remove item if quantity is zero or negative
        handleRemoveCartItem(index);
        return;
      }
      
      // Ensure we don't exceed available stock
      if (newQuantity > cart[index].product.stock) {
        alert(`Hanya tersedia ${cart[index].product.stock} stok`);
        return;
      }
      
      const updatedCart = [...cart];
      const price = cart[index].product.discount 
        ? cart[index].product.price - (cart[index].product.price * cart[index].product.discount / 100)
        : cart[index].product.price;
      
      updatedCart[index] = {
        ...updatedCart[index],
        quantity: newQuantity,
        subtotal: newQuantity * price
      };
      
      setCart(updatedCart);
    });
  };
  
  const handleRemoveCartItem = (index: number) => {
    handlePOSAction(() => {
      const updatedCart = [...cart];
      updatedCart.splice(index, 1);
      setCart(updatedCart);
    });
  };
  
  const handleCheckout = () => {
    handlePOSAction(() => {
      if (cart.length === 0) {
        toast.error('Keranjang belanja kosong');
        return;
      }
      
      setIsCustomerModalOpen(true);
    });
  };
  
  const handleCustomerSelected = (customer: Customer | null) => {
    setSelectedCustomer(customer);
    setIsCustomerModalOpen(false);
    setShowPaymentModal(true);
  };
  
  const handlePaymentComplete = () => {
    // In a real app, you would submit the transaction to the backend here
    setShowPaymentModal(false);
    setCart([]);
    setSelectedCustomer(null);
    setVoucher(null);
    toast.success('Transaksi berhasil!');
  };
  
  const handleBarcodeScanner = () => {
    handlePOSAction(() => {
      const barcode = prompt('Scan atau masukkan barcode produk:');
      if (barcode) {
        const product = mockProducts.find(p => p.barcode === barcode);
        if (product) {
          handleAddToCart(product);
        } else {
          alert('Produk dengan barcode tersebut tidak ditemukan');
        }
      }
    });
  };
  
  const handleViewProductDetails = (product: Product) => {
    setProductDetailModal(product);
  };
  
  // Handle voucher application
  const handleApplyVoucher = (code: string) => {
    handlePOSAction(() => {
      // Find the voucher in our available vouchers
      const foundVoucher = availableVouchers.find(v => v.code === code);
      
      if (foundVoucher) {
        // Check if the voucher has minimum purchase requirement
        if (foundVoucher.minPurchase && calculateCartTotal() < foundVoucher.minPurchase) {
          toast.error(`Minimal pembelian Rp${formatNumber(foundVoucher.minPurchase)} untuk menggunakan voucher ini`);
          return;
        }
        
        setVoucher(foundVoucher);
        toast.success(`Voucher ${code} berhasil diterapkan`);
      } else {
        toast.error('Kode voucher tidak valid');
      }
    });
  };
  
  // Calculate cart total for voucher validation
  const calculateCartTotal = () => {
    return cart.reduce((total, item) => total + item.subtotal, 0);
  };
  
  // Format number to IDR without currency symbol
  const formatNumber = (amount: number) => {
    return new Intl.NumberFormat('id-ID').format(amount);
  };
  
  // Handle removing voucher
  const handleRemoveVoucher = () => {
    handlePOSAction(() => {
      setVoucher(null);
      toast.success('Voucher telah dihapus');
    });
  };
  
  // If loading, show loading state
  if (isLoading || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }
  
  // If not authorized or not authenticated, show appropriate message
  if (!session) {
    // Comment this out to allow access without session for demo
    /*
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <FaExclamationTriangle className="text-4xl text-orange-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Akses Ditolak</h1>
          <p className="text-gray-600 mb-6">Silakan login terlebih dahulu untuk mengakses halaman ini</p>
        </div>
      </div>
    );
    */
  }
  
  return (
    <>
      <Head>
        <title>POS Kasir Premium | FARMANESIA</title>
      </Head>
      
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar */}
        <div className="h-full flex-shrink-0">
          <PremiumSidebar />
        </div>
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="p-1">
            <PremiumHeader 
              onSearch={setSearchQuery} 
              cartItemCount={cart.length}
              onScanBarcode={handleBarcodeScanner}
              products={mockProducts}
            />
          </div>
          
          {/* Body */}
          <div className="flex-1 overflow-hidden p-0">
            <div className="flex h-full">
              {/* Product Area */}
              <div className="flex-[1.5] overflow-hidden flex flex-col rounded-xl bg-white shadow-lg m-1 p-2">
                {/* Category Filter */}
                <CategoryFilter 
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  className="mb-2"
                />
                
                {/* Red-orange divider */}
                <div className="h-0.5 w-full bg-gradient-to-r from-red-600 to-orange-500 mb-3 opacity-80"></div>
                
                {/* Products Grid */}
                <div className="flex-1 overflow-y-auto">
                  {filteredProducts.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-center">
                      <div>
                        <FaShoppingBag className="text-5xl text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-600 mb-1">Tidak ada produk</h3>
                        <p className="text-gray-500">Coba ubah filter atau kata kunci pencarian</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-2">
                      {filteredProducts.map((product) => (
                        <ProductCard 
                          key={product.id}
                          product={product}
                          onAddToCart={handleAddToCart}
                          onViewDetails={handleViewProductDetails}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Cart */}
              <div className="w-96 h-full flex-shrink-0">
                <CartPanel 
                  cart={cart} 
                  onUpdateQuantity={handleUpdateQuantity} 
                  onRemoveItem={handleRemoveCartItem}
                  onCheckout={handleCheckout}
                  voucher={voucher}
                  onApplyVoucher={handleApplyVoucher}
                  onRemoveVoucher={handleRemoveVoucher}
                  availableVouchers={availableVouchers}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Modal for displaying Promos and Vouchers */}
      {showVoucherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="p-5 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 flex items-center">
                <FaTicketAlt className="text-orange-500 mr-2" />
                Promo & Voucher Tersedia
              </h2>
              <button 
                onClick={() => setShowVoucherModal(false)}
                className="text-gray-500 hover:text-red-500 transition-colors"
              >
                <FaTimesCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-auto p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Vouchers Section */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white p-4">
                    <h3 className="font-bold text-lg flex items-center">
                      <FaTicketAlt className="mr-2" />
                      Voucher Tersedia
                    </h3>
                  </div>
                  <div className="p-4">
                    {availableVouchers.length === 0 ? (
                      <div className="text-center py-6 text-gray-500">
                        <p>Tidak ada voucher tersedia saat ini</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {availableVouchers.map((voucher) => (
                          <div 
                            key={voucher.code}
                            className="border border-gray-200 rounded-lg p-4 hover:border-orange-300 hover:bg-orange-50 transition-colors cursor-pointer"
                            onClick={() => {
                              handleApplyVoucher(voucher.code);
                              setShowVoucherModal(false);
                            }}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-gray-800">{voucher.code}</h4>
                                <p className="text-sm text-gray-600 mt-1">{voucher.description}</p>
                              </div>
                              <div className="bg-orange-100 text-orange-800 py-1 px-3 rounded-full text-xs font-semibold">
                                {voucher.discountType === 'percentage' ? `${voucher.discountAmount}%` : `Rp${formatNumber(voucher.discountAmount)}`}
                              </div>
                            </div>
                            <div className="flex items-center mt-3 text-xs text-gray-500">
                              <FaCalendarAlt className="mr-1" />
                              <span>Berlaku hingga: {voucher.expiry}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Promotions Section */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white p-4">
                    <h3 className="font-bold text-lg flex items-center">
                      <FaPercent className="mr-2" />
                      Promo Tersedia
                    </h3>
                  </div>
                  <div className="p-4">
                    {availablePromotions.length === 0 ? (
                      <div className="text-center py-6 text-gray-500">
                        <p>Tidak ada promo tersedia saat ini</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {availablePromotions.map((promo) => (
                          <div 
                            key={promo.id}
                            className="border border-gray-200 rounded-lg p-4 hover:border-orange-300 hover:bg-orange-50 transition-colors"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-gray-800">{promo.name}</h4>
                                <p className="text-sm text-gray-600 mt-1">
                                  {promo.discountType === 'percentage' 
                                    ? `Diskon ${promo.discountValue}%` 
                                    : promo.discountType === 'fixed'
                                      ? `Potongan Rp${formatNumber(promo.discountValue)}`
                                      : `Beli ${promo.buyQuantity} Gratis ${promo.getQuantity}`}
                                  {promo.applyTo === 'category' ? ` untuk kategori tertentu` : 
                                    promo.applyTo === 'product' ? ` untuk produk tertentu` : ''}
                                </p>
                              </div>
                              <div className="bg-green-100 text-green-800 py-1 px-3 rounded-full text-xs font-semibold">
                                {promo.status === 'active' ? 'Aktif' : 'Berakhir'}
                              </div>
                            </div>
                            <div className="flex items-center mt-3 text-xs text-gray-500">
                              <FaCalendarAlt className="mr-1" />
                              <span>Berlaku: {new Date(promo.validFrom).toLocaleDateString('id-ID')} - {new Date(promo.validUntil).toLocaleDateString('id-ID')}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="border-t p-4 flex justify-end">
              <button 
                onClick={() => setShowVoucherModal(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Payment Modal */}
      <PaymentModal 
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        total={cart.reduce((total, item) => total + item.subtotal, 0)}
        onComplete={handlePaymentComplete}
        customer={selectedCustomer}
      />
      
      {/* Customer Select Modal */}
      <CustomerSelectModal 
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSelectCustomer={handleCustomerSelected}
      />
      
      {/* Product Detail Modal */}
      {productDetailModal && (
        <div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden">
            <div className="relative h-64 bg-gray-100">
              <div 
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url(${productDetailModal.image || 'https://via.placeholder.com/800x400'})` }}
              ></div>
              {productDetailModal.discount && (
                <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full font-medium">
                  -{productDetailModal.discount}% OFF
                </div>
              )}
              <button 
                className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-md hover:bg-gray-100"
                onClick={() => setProductDetailModal(null)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="inline-block px-2 py-1 bg-gray-100 text-sm text-gray-600 rounded mb-2">
                    {productDetailModal.category}
                  </span>
                  <h2 className="text-2xl font-bold text-gray-800 mb-1">{productDetailModal.name}</h2>
                  <div className="flex items-center">
                    {productDetailModal.discount ? (
                      <>
                        <span className="text-2xl font-bold text-red-600">
                          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(
                            productDetailModal.price - (productDetailModal.price * productDetailModal.discount / 100)
                          )}
                        </span>
                        <span className="ml-2 text-gray-500 line-through">
                          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(productDetailModal.price)}
                        </span>
                      </>
                    ) : (
                      <span className="text-2xl font-bold text-gray-800">
                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(productDetailModal.price)}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <svg 
                      key={i}
                      xmlns="http://www.w3.org/2000/svg" 
                      className={`h-5 w-5 ${i < (productDetailModal.rating || 0) ? 'text-yellow-400' : 'text-gray-300'}`} 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292z" />
                    </svg>
                  ))}
                  {productDetailModal.rating && (
                    <span className="text-sm text-gray-600 ml-1">{productDetailModal.rating}</span>
                  )}
                </div>
              </div>
              
              <div className="mb-6">
                <p className="text-gray-600">{productDetailModal.description}</p>
              </div>
              
              <div className="flex items-center justify-between mb-6">
                <div className="bg-gray-100 rounded-lg px-3 py-2">
                  <span className="text-sm text-gray-500">Stok Tersedia</span>
                  <div className="font-bold text-gray-800">{productDetailModal.stock} unit</div>
                </div>
                
                <div className="bg-gray-100 rounded-lg px-3 py-2">
                  <span className="text-sm text-gray-500">Kode Produk</span>
                  <div className="font-mono text-gray-800">{productDetailModal.barcode || 'N/A'}</div>
                </div>
              </div>
              
              <button
                className="w-full py-3 rounded-xl font-medium text-white bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 shadow-lg flex items-center justify-center"
                onClick={() => {
                  handleAddToCart(productDetailModal);
                  setProductDetailModal(null);
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Tambahkan ke Keranjang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Access Denied Dialog */}
      <Dialog open={showAccessDenied} onOpenChange={setShowAccessDenied}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <FaLock className="text-xl" />
              Akses Ditolak
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="text-center mb-4">
              <FaExclamationTriangle className="text-6xl text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Anda tidak memiliki akses ke halaman POS
              </h3>
              <p className="text-gray-600">
                Silakan hubungi administrator untuk mendapatkan hak akses yang diperlukan untuk menggunakan sistem Point of Sale.
              </p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>Role Anda:</strong> {user?.role || session?.user?.role || 'Tidak diketahui'}
              </p>
              <p className="text-sm text-yellow-800 mt-1">
                <strong>Diperlukan:</strong> Hak akses POS (view/edit)
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleAccessDeniedClose}>
              Kembali ke Dashboard
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Shift Management Dialog */}
      <Dialog open={showShiftDialog} onOpenChange={setShowShiftDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <FaPlay className="text-xl" />
              Buka Shift
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="text-center mb-4">
              <div className="bg-red-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <FaPlay className="text-2xl text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Mulai Shift Kerja
              </h3>
              <p className="text-gray-600 text-sm">
                Anda harus membuka shift terlebih dahulu sebelum melakukan transaksi POS
              </p>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="startingCash">Kas Awal (Rp)</Label>
                <Input
                  id="startingCash"
                  type="number"
                  placeholder="0"
                  value={shiftData.startingCash}
                  onChange={(e) => setShiftData({...shiftData, startingCash: e.target.value})}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="notes">Catatan (Opsional)</Label>
                <Input
                  id="notes"
                  placeholder="Catatan shift..."
                  value={shiftData.notes}
                  onChange={(e) => setShiftData({...shiftData, notes: e.target.value})}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowShiftDialog(false)}>
              Batal
            </Button>
            <Button onClick={handleOpenShift} className="bg-red-600 hover:bg-red-700">
              <FaPlay className="mr-2" />
              Buka Shift
            </Button>
          </div>
        </DialogContent>
      </Dialog>


      {/* Shift Required Notice */}
      {!shiftActive && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-orange-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3">
            <FaExclamationTriangle className="text-lg" />
            <span className="text-sm font-medium">Buka shift untuk memulai transaksi</span>
            <Button 
              size="sm" 
              variant="secondary"
              onClick={() => setShowShiftDialog(true)}
              className="ml-2"
            >
              Buka Shift
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default KasirPremium;
