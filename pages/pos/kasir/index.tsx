import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import PosLayout from "@/components/layouts/pos-layout";
import { 
  FaShoppingCart, 
  FaUserClock, 
  FaReceipt, 
  FaMoneyBillWave, 
  FaSearch, 
  FaPlus, 
  FaBarcode
} from 'react-icons/fa';
import { ShiftIntegrationService } from '@/modules/pos/services/shift-integration-service';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
}

interface CartItem extends Product {
  quantity: number;
  subtotal: number;
}

const PosKasirPage = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [shiftStatus, setShiftStatus] = useState<{ active: boolean; started: Date | null }>({ active: false, started: null });
  const [isLoading, setIsLoading] = useState(true);
  
  // Categories
  const categories = [
    { id: 'all', name: 'Semua' },
    { id: 'medicine', name: 'Obat' },
    { id: 'otc', name: 'OTC' },
    { id: 'supplement', name: 'Suplemen' },
    { id: 'equipment', name: 'Alat Kesehatan' }
  ];
  
  // Fetch mock products - would be a real API call in production
  useEffect(() => {
    // Check user role authorization
    if (!loading && user && user.role !== 'CASHIER') {
      router.push('/dashboard');
    }
    
    // Mock products data
    const mockProducts: Product[] = [
      { id: 'P001', name: 'Paracetamol 500mg', price: 5000, stock: 100, category: 'medicine' },
      { id: 'P002', name: 'Vitamin C 1000mg', price: 25000, stock: 50, category: 'supplement' },
      { id: 'P003', name: 'Tensimeter Digital', price: 350000, stock: 10, category: 'equipment' },
      { id: 'P004', name: 'Minyak Kayu Putih 60ml', price: 35000, stock: 25, category: 'otc' },
      { id: 'P005', name: 'Antasida Tablet', price: 12000, stock: 75, category: 'medicine' },
      { id: 'P006', name: 'Masker Medis (Box)', price: 50000, stock: 30, category: 'equipment' },
      { id: 'P007', name: 'Madu Royal Jelly', price: 85000, stock: 15, category: 'supplement' },
      { id: 'P008', name: 'Salep Kulit Anti Gatal', price: 18000, stock: 40, category: 'medicine' },
    ];
    
    setProducts(mockProducts);
    setFilteredProducts(mockProducts);
    
    // Check shift status - this integrates with the shift-integration-service
    const checkShiftStatus = async () => {
      if (user?.id) {
        try {
          const shiftResult = await ShiftIntegrationService.verifyActiveShift(user.id);
          // Type assertion to ensure we can access the properties
          const result = shiftResult as { hasActiveShift: boolean; shift: { startedAt?: Date | null } | null };
          
          setShiftStatus({ 
            active: result.hasActiveShift, 
            started: result.shift?.startedAt || null 
          });
        } catch (error) {
          console.error('Error checking shift status:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };
    
    checkShiftStatus();
  }, [user, loading, router]);
  
  // Filter products based on search query and active category
  useEffect(() => {
    let filtered = products;
    
    // Filter by category
    if (activeCategory !== 'all') {
      filtered = filtered.filter(product => product.category === activeCategory);
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(query) || 
        product.id.toLowerCase().includes(query)
      );
    }
    
    setFilteredProducts(filtered);
  }, [searchQuery, activeCategory, products]);
  
  // Update total amount when cart changes
  useEffect(() => {
    const total = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
    setTotalAmount(total);
  }, [cartItems]);
  
  // Add product to cart
  const addToCart = (product: Product) => {
    setCartItems(prev => {
      // Check if product already in cart
      const existingItem = prev.find(item => item.id === product.id);
      
      if (existingItem) {
        // Update quantity if already in cart
        return prev.map(item => 
          item.id === product.id
            ? { 
                ...item, 
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.price
              }
            : item
        );
      } else {
        // Add new item to cart
        return [...prev, { 
          ...product,
          quantity: 1,
          subtotal: product.price
        }];
      }
    });
  };
  
  // Remove item from cart
  const removeFromCart = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };
  
  // Update item quantity
  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setCartItems(prev => 
      prev.map(item => 
        item.id === productId
          ? { 
              ...item, 
              quantity: newQuantity,
              subtotal: newQuantity * item.price
            }
          : item
      )
    );
  };
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };
  
  if (isLoading) {
    return (
      <PosLayout>
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
        </div>
      </PosLayout>
    );
  }
  
  return (
    <PosLayout>
      <div className="container mx-auto max-w-7xl px-4 py-4">
        {/* POS Title Bar with Shift Status */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 mb-6">
          <div className="relative h-1 w-full bg-gradient-to-r from-red-500 via-orange-500 to-red-500"></div>
          <div className="p-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">POS Kasir</h1>
              <p className="text-sm text-gray-500">Terminal Penjualan Farmasi</p>
            </div>
            <div className="flex items-center">
              <div className={`px-3 py-1 rounded-full text-sm font-medium flex items-center mr-4 ${
                shiftStatus.active 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                <FaUserClock className="mr-2" />
                {shiftStatus.active ? 'Shift Aktif' : 'Shift Tidak Aktif'}
              </div>
              <button 
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg flex items-center shadow-sm hover:shadow-md transition-shadow"
                onClick={() => router.push('/scheduler')}
              >
                <FaUserClock className="mr-2" />
                Kelola Shift
              </button>
            </div>
          </div>
        </div>
        
        {/* POS Content - Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Products Section - Takes 2/3 of the screen on large displays */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 h-full">
              <div className="p-4 border-b border-gray-100">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Search Bar */}
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaSearch className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="Cari produk..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  
                  {/* Barcode Scanner */}
                  <div>
                    <button className="w-full md:w-auto flex items-center justify-center px-4 py-2 bg-orange-50 text-orange-700 rounded-lg border border-orange-200 hover:bg-orange-100 transition-colors">
                      <FaBarcode className="mr-2" />
                      Scan Barcode
                    </button>
                  </div>
                </div>
                
                {/* Categories */}
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                        activeCategory === category.id
                          ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                      onClick={() => setActiveCategory(category.id)}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Products Grid */}
              <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 320px)' }}>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map(product => (
                    <div 
                      key={product.id}
                      className="border border-gray-100 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden cursor-pointer"
                      onClick={() => addToCart(product)}
                    >
                      <div className="h-2 bg-gradient-to-r from-red-400 to-orange-400"></div>
                      <div className="p-3">
                        <p className="text-xs text-gray-500 mb-1">{product.id}</p>
                        <h3 className="font-medium text-gray-800 mb-1 line-clamp-2 h-10">{product.name}</h3>
                        <p className="text-lg font-bold text-red-600">{formatCurrency(product.price)}</p>
                        <p className="text-xs text-gray-500 mt-1">Stok: {product.stock}</p>
                        <button className="w-full mt-2 bg-orange-50 hover:bg-orange-100 text-orange-700 text-sm py-1 rounded-md flex items-center justify-center">
                          <FaPlus className="mr-1" size={10} />
                          Tambahkan
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-10 text-gray-500">
                    <FaSearch className="text-4xl mb-4" />
                    <p>Tidak ada produk ditemukan</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Cart Section - Takes 1/3 of the screen on large displays */}
          <div>
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 h-full flex flex-col">
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                  <FaShoppingCart className="mr-2 text-red-500" />
                  Keranjang Belanja
                </h2>
              </div>
              
              {/* Cart Items */}
              <div className="p-4 overflow-y-auto flex-grow" style={{ maxHeight: 'calc(100vh - 450px)' }}>
                {cartItems.length > 0 ? (
                  <div className="space-y-3">
                    {cartItems.map(item => (
                      <div key={item.id} className="flex border-b border-gray-100 pb-3">
                        <div className="flex-grow">
                          <h3 className="text-sm font-medium text-gray-800">{item.name}</h3>
                          <p className="text-xs text-gray-500">{item.id}</p>
                          <p className="text-red-600 font-medium">{formatCurrency(item.price)}</p>
                          <div className="flex items-center mt-1">
                            <button
                              className="w-7 h-7 rounded-full bg-red-50 text-red-600 flex items-center justify-center"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              -
                            </button>
                            <span className="mx-2 text-sm min-w-[30px] text-center">{item.quantity}</span>
                            <button
                              className="w-7 h-7 rounded-full bg-red-50 text-red-600 flex items-center justify-center"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="font-semibold mb-2">{formatCurrency(item.subtotal)}</p>
                          <button
                            className="text-xs text-red-500 hover:text-red-700"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                    <FaShoppingCart className="text-4xl mb-3" />
                    <p>Keranjang kosong</p>
                  </div>
                )}
              </div>
              
              {/* Summary and Checkout */}
              <div className="mt-auto border-t border-gray-100">
                <div className="p-4 bg-gray-50">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">{formatCurrency(totalAmount)}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Pajak (11%):</span>
                    <span className="font-medium">{formatCurrency(totalAmount * 0.11)}</span>
                  </div>
                  <div className="flex justify-between mb-4 text-lg font-bold">
                    <span className="text-gray-800">Total:</span>
                    <span className="text-red-600">{formatCurrency(totalAmount * 1.11)}</span>
                  </div>
                  
                  <button 
                    className="w-full py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg font-medium flex items-center justify-center shadow-md hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={cartItems.length === 0 || !shiftStatus.active}
                  >
                    <FaMoneyBillWave className="mr-2" />
                    Proses Pembayaran
                  </button>
                  
                  {!shiftStatus.active && (
                    <div className="mt-3 text-center text-sm text-red-500">
                      Aktifkan shift terlebih dahulu untuk memproses transaksi
                    </div>
                  )}
                </div>
                
                <div className="p-4 flex justify-between border-t border-gray-100">
                  <button className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50">
                    Kosongkan
                  </button>
                  <button className="px-4 py-2 border border-orange-200 text-orange-600 bg-orange-50 rounded-lg hover:bg-orange-100">
                    <FaReceipt className="mr-2 inline-block" />
                    Tahan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PosLayout>
  );
};

export default PosKasirPage;
