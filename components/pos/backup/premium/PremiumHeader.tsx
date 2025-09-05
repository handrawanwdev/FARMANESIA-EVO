import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { 
  FaSearch, 
  FaBell, 
  FaQuestionCircle, 
  FaCog, 
  FaRegCalendarAlt, 
  FaBarcode,
  FaShoppingCart,
  FaCashRegister
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import Link from 'next/link';

// Import the Product interface and ShiftModal
import { Product } from '../../pos/premium/ProductCard';
import ShiftModal, { ShiftData } from './ShiftModal';

// Extend the User type to include pharmacy related properties
interface ExtendedUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
  businessName?: string;
  branchName?: string;
}

interface PremiumHeaderProps {
  onSearch: (query: string) => void;
  cartItemCount: number;
  onScanBarcode: () => void;
  products: Product[]; // Add products to use for suggestions
}

const PremiumHeader: React.FC<PremiumHeaderProps> = ({ 
  onSearch, 
  cartItemCount,
  onScanBarcode,
  products
}) => {
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const [shiftOpen, setShiftOpen] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [shiftModalType, setShiftModalType] = useState<'open' | 'close'>('open');
  
  // Get pharmacy name from session or use default
  const user = session?.user as ExtendedUser | undefined;
  const pharmacyName = user?.businessName || "APOTEK FARMANESIA";
  const branchName = user?.branchName || "Cabang Utama";
  
  // Handle outside click to close suggestions
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    
    document.addEventListener('mousedown', handleOutsideClick);
    
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);
  
  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Show suggestions only if the query is at least 2 characters long
    if (query.length >= 2) {
      const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description?.toLowerCase().includes(query.toLowerCase()) ||
        product.barcode?.includes(query)
      ).slice(0, 5); // Limit to 5 suggestions
      
      setSuggestions(filteredProducts);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
    setShowSuggestions(false);
  };
  
  const handleSuggestionClick = (product: Product) => {
    setSearchQuery(product.name);
    onSearch(product.name);
    setShowSuggestions(false);
  };
  
  // Get current date in Indonesian format
  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Mock notifications
  const notifications = [
    { id: 1, title: 'Stok Hampir Habis', message: 'Produk "Paracetamol 500mg" hampir habis', time: '5 menit yang lalu', read: false },
    { id: 2, title: 'Pesanan Baru', message: 'Pesanan #12345 telah dibuat', time: '30 menit yang lalu', read: false },
    { id: 3, title: 'Update Sistem', message: 'Sistem POS telah diperbarui ke versi 2.5.0', time: '2 jam yang lalu', read: true },
  ];
  
  // Handle opening shift modal
  const handleShiftButtonClick = () => {
    setShiftModalType(shiftOpen ? 'close' : 'open');
    setShowShiftModal(true);
  };
  
  // Handle shift confirmation
  const handleShiftConfirm = (data: ShiftData) => {
    const newShiftState = !shiftOpen;
    setShiftOpen(newShiftState);
    
    const formattedAmount = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(data.cashAmount);
    
    if (newShiftState) {
      // Opening shift
      toast.success(`Shift dibuka pada ${new Date().toLocaleTimeString('id-ID')} dengan kas awal ${formattedAmount}`);
    } else {
      // Closing shift
      let message = `Shift ditutup pada ${new Date().toLocaleTimeString('id-ID')} dengan kas akhir ${formattedAmount}`;
      
      // Add handover information
      if (data.handoverTo) {
        message += `. Uang diserahkan kepada ${data.handoverTo.name} (${data.handoverTo.role})`;
      }
      
      // Add early close reason if provided
      if (data.reasonForEarlyClose) {
        message += `. Alasan: ${data.reasonForEarlyClose}`;
      }
      
      toast.success(message);
    }
    
    setShowShiftModal(false);
  };
  
  // Close shift modal
  const handleCloseShiftModal = () => {
    setShowShiftModal(false);
  };
  
  return (
    <div className="bg-white shadow-md rounded-xl px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center space-x-6">
          {/* Page Title & Date */}
          <div>
            <div className="flex items-center">
              <FaCashRegister className="h-7 w-7 mr-2 text-red-500" />
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent">
                  {pharmacyName}
                </h1>
                <p className="text-xs text-gray-600">{branchName}</p>
              </div>
            </div>
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <FaRegCalendarAlt className="mr-2 text-orange-500" />
              {currentDate}
            </div>
          </div>
          
          {/* Search Bar */}
          <div ref={searchRef} className="relative">
            <form onSubmit={handleSearch} className="relative">
              <div className="flex items-center">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Cari produk..."
                    className="w-80 pl-10 pr-4 py-2 rounded-xl bg-gray-100 focus:bg-white border border-gray-200 focus:border-orange-300 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    autoComplete="off"
                  />
                  <FaSearch className="absolute left-3 top-3 text-gray-400" />
                </div>
                <button 
                  type="button"
                  onClick={onScanBarcode}
                  className="ml-2 p-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg"
                  title="Scan Barcode"
                >
                  <FaBarcode />
                </button>
              </div>
            </form>
            
            {/* Search Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 mt-1 w-80 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  {suggestions.map((product) => (
                    <div 
                      key={product.id}
                      className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                      onClick={() => handleSuggestionClick(product)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium text-gray-800">{product.name}</div>
                          <div className="text-xs text-gray-500">{product.category}</div>
                        </div>
                        <div className="text-sm">
                          <span className={`${product.stock < 10 ? 'text-red-500' : 'text-green-600'} font-medium`}>
                            {product.stock} tersedia
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Cart Indicator */}
          <div className="relative">
            <FaShoppingCart className="text-xl text-gray-600 hover:text-orange-500 transition-colors cursor-pointer" />
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                {cartItemCount}
              </span>
            )}
          </div>
          
          {/* Notifications */}
          <div className="relative">
            <button 
              className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <FaBell className="text-xl text-gray-600" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
            
            {/* Notification dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl z-20 overflow-hidden">
                <div className="p-3 bg-gradient-to-r from-red-600 to-orange-600 text-white">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">Notifikasi</h3>
                    <span className="text-xs bg-white bg-opacity-20 px-2 py-0.5 rounded-full">
                      {notifications.filter(n => !n.read).length} baru
                    </span>
                  </div>
                </div>
                
                <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map(notification => (
                      <div 
                        key={notification.id} 
                        className={`p-3 hover:bg-gray-50 transition-colors ${!notification.read ? 'bg-orange-50' : ''}`}
                      >
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium text-gray-800">{notification.title}</h4>
                          <span className="text-xs text-gray-500">{notification.time}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-gray-500">
                      Tidak ada notifikasi
                    </div>
                  )}
                </div>
                
                <div className="p-2 bg-gray-50 text-center">
                  <button className="text-sm text-orange-600 hover:text-orange-700 font-medium">
                    Lihat Semua Notifikasi
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Help */}
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <FaQuestionCircle className="text-xl text-gray-600" />
          </button>
          
          {/* Settings */}
          <Link href="/pos/settings" className="p-2 rounded-full hover:bg-gray-100 transition-colors block">
            <FaCog className="text-xl text-gray-600" />
          </Link>
          
          {/* Shift Button */}
          <button
            onClick={handleShiftButtonClick}
            className={`flex items-center space-x-2 ml-4 px-4 py-2 rounded-lg transition-all ${
              shiftOpen 
                ? 'bg-gradient-to-r from-green-600 to-green-500 text-white hover:from-green-700 hover:to-green-600'
                : 'border border-red-600 text-red-600 hover:bg-red-50'
            }`}
          >
            <div className={`w-4 h-4 rounded-full ${shiftOpen ? 'bg-green-400 animate-pulse' : 'bg-red-600'}`}></div>
            <span className="font-medium">{shiftOpen ? 'Aktif Shift' : 'Buka Shift'}</span>
          </button>
        </div>
      </div>
      
      {/* Shift Management Modal */}
      <ShiftModal
        isOpen={showShiftModal}
        onClose={handleCloseShiftModal}
        onConfirm={handleShiftConfirm}
        type={shiftModalType}
      />
    </div>
  );
};

export default PremiumHeader;
