import React from 'react';
import { useSession } from 'next-auth/react';
import { 
  FaSearch, 
  FaBell, 
  FaQuestionCircle, 
  FaCog, 
  FaRegCalendarAlt, 
  FaBarcode,
  FaShoppingCart
} from 'react-icons/fa';

interface PremiumHeaderProps {
  onSearch: (query: string) => void;
  cartItemCount: number;
  onScanBarcode: () => void;
}

const PremiumHeader: React.FC<PremiumHeaderProps> = ({ 
  onSearch, 
  cartItemCount,
  onScanBarcode
}) => {
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showNotifications, setShowNotifications] = React.useState(false);
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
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
  
  return (
    <div className="bg-white shadow-md rounded-xl px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center space-x-6">
          {/* Page Title & Date */}
          <div>
            <h1 className="text-xl font-bold text-gray-800">POS Kasir Premium</h1>
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <FaRegCalendarAlt className="mr-2 text-orange-500" />
              {currentDate}
            </div>
          </div>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative">
            <div className="flex items-center">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari produk..."
                  className="w-64 pl-10 pr-4 py-2 rounded-xl bg-gray-100 focus:bg-white border border-gray-200 focus:border-orange-300 focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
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
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <FaCog className="text-xl text-gray-600" />
          </button>
          
          {/* User Profile */}
          <div className="flex items-center ml-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-md text-white font-bold">
              {session?.user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="ml-3 hidden md:block">
              <p className="text-sm font-medium text-gray-700">{session?.user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">
                {session?.user?.role === 'ADMIN' 
                  ? 'Super Admin' 
                  : session?.user?.role === 'CASHIER' 
                  ? 'Kasir' 
                  : session?.user?.role === 'MANAGER'
                  ? 'Manager'
                  : session?.user?.role === 'PHARMACIST'
                  ? 'Apoteker'
                  : 'Staff'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumHeader;
