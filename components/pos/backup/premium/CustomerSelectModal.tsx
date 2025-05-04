import React, { useState, useEffect } from 'react';
import { FaTimes, FaSearch, FaUserPlus, FaUser, FaUserCheck } from 'react-icons/fa';

// Mock customers data
const mockCustomers = [
  { id: 'C001', name: 'Budi Santoso', phone: '081234567890', email: 'budi@example.com', address: 'Jl. Pahlawan No. 10, Jakarta', points: 120 },
  { id: 'C002', name: 'Anisa Wijaya', phone: '085678901234', email: 'anisa@example.com', address: 'Jl. Merdeka No. 5, Bandung', points: 75 },
  { id: 'C003', name: 'Hendro Gunawan', phone: '089012345678', email: 'hendro@example.com', address: 'Jl. Ahmad Yani No. 45, Surabaya', points: 210 },
  { id: 'C004', name: 'Dewi Kusumawardani', phone: '082345678901', email: 'dewi@example.com', address: 'Jl. Mangga Dua No. 8, Jakarta', points: 50 },
  { id: 'C005', name: 'Rudi Hariyanto', phone: '087890123456', email: 'rudi@example.com', address: 'Jl. Sudirman No. 12, Semarang', points: 95 },
];

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  points?: number;
}

interface CustomerSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCustomer: (customer: Customer | null) => void;
}

const CustomerSelectModal: React.FC<CustomerSelectModalProps> = ({
  isOpen,
  onClose,
  onSelectCustomer
}) => {
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [filteredCustomers, setFilteredCustomers] = useState(mockCustomers);
  const [activeTab, setActiveTab] = useState<'select' | 'create'>('select');

  // Form state for new customer
  const [newCustomer, setNewCustomer] = useState<Omit<Customer, 'id'>>({
    name: '',
    phone: '',
    email: '',
    address: '',
  });

  // Handle search input
  useEffect(() => {
    if (search) {
      const filtered = mockCustomers.filter(customer => 
        customer.name.toLowerCase().includes(search.toLowerCase()) || 
        customer.phone.includes(search)
      );
      setFilteredCustomers(filtered);
    } else {
      setFilteredCustomers(mockCustomers);
    }
  }, [search]);

  // Handle customer selection
  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  // Handle walk-in customer selection
  const handleWalkInCustomer = () => {
    onSelectCustomer(null);
    onClose();
  };

  // Handle continue with selected customer
  const handleContinue = () => {
    if (selectedCustomer) {
      onSelectCustomer(selectedCustomer);
      onClose();
    }
  };

  // Handle new customer form input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewCustomer(prev => ({ ...prev, [name]: value }));
  };

  // Handle creating a new customer
  const handleCreateCustomer = () => {
    // Validate required fields
    if (!newCustomer.name || !newCustomer.phone) {
      alert('Nama dan nomor telepon wajib diisi!');
      return;
    }

    // Generate a new customer ID
    const newId = `C${Math.floor(Math.random() * 10000).toString().padStart(3, '0')}`;
    
    // Create new customer object
    const customer: Customer = {
      id: newId,
      ...newCustomer,
      points: 0
    };

    // In a real app, this would be an API call to save the customer
    // For now, we just return the new customer
    onSelectCustomer(customer);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-red-600 to-orange-600 p-4 text-white relative">
          <button 
            className="absolute right-4 top-4 text-white hover:text-gray-200 transition-colors"
            onClick={onClose}
          >
            <FaTimes size={20} />
          </button>
          <h2 className="text-xl font-bold">Pilih Pelanggan</h2>
          <p className="text-sm text-white text-opacity-90">
            Pilih pelanggan untuk transaksi ini atau lanjutkan sebagai pelanggan walk-in
          </p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button 
            className={`flex-1 py-3 font-medium ${activeTab === 'select' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}
            onClick={() => setActiveTab('select')}
          >
            <FaUserCheck className="inline-block mr-2" /> Pilih Pelanggan
          </button>
          <button 
            className={`flex-1 py-3 font-medium ${activeTab === 'create' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <FaUserPlus className="inline-block mr-2" /> Pelanggan Baru
          </button>
        </div>

        {/* Modal Content */}
        {activeTab === 'select' ? (
          <div className="p-6">
            {/* Search bar */}
            <div className="relative mb-6">
              <input
                type="text"
                className="w-full py-3 pl-10 pr-4 text-gray-700 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white"
                placeholder="Cari nama atau nomor telepon..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
            </div>

            {/* Walk-in option */}
            <div 
              className="flex items-center p-4 mb-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50"
              onClick={handleWalkInCustomer}
            >
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 mr-3">
                <FaUser size={18} />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Pelanggan Walk-In</h3>
                <p className="text-sm text-gray-500">Lanjutkan transaksi tanpa memilih pelanggan</p>
              </div>
            </div>

            {/* Customers list */}
            <div className="max-h-80 overflow-y-auto">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <div 
                    key={customer.id}
                    className={`flex items-center p-4 mb-2 border rounded-xl cursor-pointer ${
                      selectedCustomer?.id === customer.id 
                        ? 'border-red-300 bg-red-50' 
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                    onClick={() => handleSelectCustomer(customer)}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center text-white mr-3">
                      {customer.name.substring(0, 1).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-800">{customer.name}</h3>
                      <p className="text-sm text-gray-500">{customer.phone}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Poin</p>
                      <p className="font-medium text-red-600">{customer.points}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Tidak ada pelanggan yang sesuai dengan pencarian
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end">
              <button 
                className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 mr-3 hover:bg-gray-50"
                onClick={onClose}
              >
                Batal
              </button>
              <button 
                className={`px-6 py-2 rounded-lg text-white bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 ${
                  !selectedCustomer ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={handleContinue}
                disabled={!selectedCustomer}
              >
                Lanjutkan dengan Pelanggan Ini
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap*</label>
                <input
                  type="text"
                  name="name"
                  value={newCustomer.name}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="Masukkan nama lengkap"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon*</label>
                <input
                  type="tel"
                  name="phone"
                  value={newCustomer.phone}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="Contoh: 08123456789"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={newCustomer.email}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="contoh@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                <input
                  type="text"
                  name="address"
                  value={newCustomer.address}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="Masukkan alamat"
                />
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <span className="font-medium">Catatan:</span> Pelanggan baru akan otomatis mendapatkan 0 poin. 
                Poin akan bertambah setelah transaksi selesai.
              </p>
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end">
              <button 
                className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 mr-3 hover:bg-gray-50"
                onClick={onClose}
              >
                Batal
              </button>
              <button 
                className="px-6 py-2 rounded-lg text-white bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
                onClick={handleCreateCustomer}
              >
                Simpan & Lanjutkan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerSelectModal;
