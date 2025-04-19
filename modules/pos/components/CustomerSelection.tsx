import React, { useState, useMemo } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { 
  FaUser, 
  FaSearch, 
  FaUserPlus, 
  FaPhoneAlt, 
  FaEnvelope, 
  FaMapMarkerAlt,
  FaUserCircle,
  FaCheck
} from 'react-icons/fa';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  type: string;
  createdAt: string;
}

interface CustomerSelectionProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCustomer: (customer: Customer) => void;
  onRegisterCustomer: (customerData: {
    name: string;
    email: string;
    phone: string;
    address: string;
  }) => void;
  onWalkInCustomer: () => void;
  customers: Customer[];
}

const CustomerSelection: React.FC<CustomerSelectionProps> = ({
  isOpen,
  onClose,
  onSelectCustomer,
  onRegisterCustomer,
  onWalkInCustomer,
  customers
}) => {
  const [activeTab, setActiveTab] = useState<'search' | 'register'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  // Filter customers based on search query
  const filteredCustomers = useMemo(() => {
    return customers.filter(customer => 
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone.includes(searchQuery) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [customers, searchQuery]);

  // Handle input change for new customer
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewCustomer(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle reset form
  const resetForm = () => {
    setSearchQuery('');
    setNewCustomer({
      name: '',
      email: '',
      phone: '',
      address: ''
    });
    setActiveTab('search');
  };

  // Handle close dialog
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Handle register new customer
  const handleRegister = () => {
    onRegisterCustomer(newCustomer);
    resetForm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 to-orange-500"></div>
        
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-800">Pilih Pelanggan</DialogTitle>
          <DialogDescription className="text-gray-600">
            Pilih pelanggan untuk transaksi ini atau buat pelanggan baru
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'search' | 'register')}>
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger 
              value="search"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              <FaSearch className="mr-2" size={14} />
              Cari Pelanggan
            </TabsTrigger>
            <TabsTrigger 
              value="register"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              <FaUserPlus className="mr-2" size={14} />
              Pelanggan Baru
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="search">
            <div className="space-y-4">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Cari nama atau nomor telepon..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-red-200 focus:border-red-400 focus:ring-red-400"
                />
              </div>
              
              <div className="max-h-60 overflow-y-auto border border-red-100 rounded-lg">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer) => (
                    <div
                      key={customer.id}
                      onClick={() => onSelectCustomer(customer)}
                      className="p-3 hover:bg-red-50 cursor-pointer border-b border-red-100 last:border-b-0"
                    >
                      <div className="flex items-start">
                        <div className="bg-red-100 rounded-full p-2 mr-3">
                          <FaUserCircle className="text-red-500" size={16} />
                        </div>
                        <div>
                          <div className="flex items-center">
                            <h4 className="font-medium text-gray-800">{customer.name}</h4>
                            {customer.type === 'VIP' && (
                              <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                                VIP
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-600">{customer.phone}</div>
                          {customer.email && <div className="text-xs text-gray-500">{customer.email}</div>}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center">
                    <p className="text-gray-500">Tidak ada pelanggan yang ditemukan</p>
                  </div>
                )}
              </div>
              
              <div className="text-center">
                <Button 
                  onClick={onWalkInCustomer}
                  variant="outline"
                  className="w-full border-red-200 text-red-600 hover:bg-red-50"
                >
                  <FaUser className="mr-2" size={14} />
                  Lanjutkan sebagai Tamu
                </Button>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="register">
            <div className="space-y-3">
              <div>
                <Label htmlFor="name" className="text-gray-700">
                  Nama Lengkap <span className="text-red-500">*</span>
                </Label>
                <div className="relative mt-1">
                  <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Masukkan nama lengkap"
                    value={newCustomer.name}
                    onChange={handleInputChange}
                    className="pl-10 border-red-200 focus:border-red-400 focus:ring-red-400"
                    required
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="phone" className="text-gray-700">
                  Nomor Telepon <span className="text-red-500">*</span>
                </Label>
                <div className="relative mt-1">
                  <FaPhoneAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Masukkan nomor telepon"
                    value={newCustomer.phone}
                    onChange={handleInputChange}
                    className="pl-10 border-red-200 focus:border-red-400 focus:ring-red-400"
                    required
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="email" className="text-gray-700">
                  Email
                </Label>
                <div className="relative mt-1">
                  <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Masukkan email"
                    value={newCustomer.email}
                    onChange={handleInputChange}
                    className="pl-10 border-red-200 focus:border-red-400 focus:ring-red-400"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="address" className="text-gray-700">
                  Alamat
                </Label>
                <div className="relative mt-1">
                  <FaMapMarkerAlt className="absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="address"
                    name="address"
                    placeholder="Masukkan alamat"
                    value={newCustomer.address}
                    onChange={handleInputChange}
                    className="pl-10 border-red-200 focus:border-red-400 focus:ring-red-400"
                  />
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
        
        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            className="border-red-200 text-red-600 hover:bg-red-50"
          >
            Batal
          </Button>
          
          {activeTab === 'register' && (
            <Button
              onClick={handleRegister}
              disabled={!newCustomer.name || !newCustomer.phone}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              <FaCheck className="mr-2" size={12} />
              Daftarkan Pelanggan
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CustomerSelection;
