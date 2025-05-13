import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  FaHome, 
  FaShoppingCart, 
  FaBoxes, 
  FaUsers, 
  FaChartLine, 
  FaCog, 
  FaSignOutAlt,
  FaMoneyBillWave,
  FaTruck,
  FaBell,
  FaBars,
  FaCalendarAlt,
  FaStethoscope,
  FaHandshake,
  FaUserPlus,
  FaPlusCircle
} from 'react-icons/fa';
import useSidebar from '@/hooks/use-sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const CollapsedSidebar = () => {
  const router = useRouter();
  const { isOpen, toggle } = useSidebar();
  const { toast } = useToast();
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    businessType: ''
  });
  
  const handlePartnerFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPartnerForm(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulasi pengiriman data
    console.log('Partner data:', partnerForm);
    toast({
      title: "Permintaan Terkirim",
      description: "Data partner baru telah berhasil dikirim untuk diproses.",
      variant: "default",
    });
    setPartnerForm({
      name: '',
      email: '',
      phone: '',
      address: '',
      businessType: ''
    });
    setShowPartnerForm(false);
  };
  
  const menuItems = [
    { icon: FaHome, label: 'Dashboard', path: '/dashboard' },
    { icon: FaShoppingCart, label: 'POS', path: '/pos' },
    { icon: FaBoxes, label: 'Inventory', path: '/inventory' },
    { icon: FaTruck, label: 'Purchasing', path: '/purchasing' },
    { icon: FaMoneyBillWave, label: 'Finance', path: '/finance' },
    { icon: FaUsers, label: 'Customers', path: '/customers' },
    { icon: FaStethoscope, label: 'Klinik', path: '/klinik' },
    { icon: FaChartLine, label: 'Reports', path: '/reports' },
    { icon: FaCalendarAlt, label: 'Schedule', path: '/schedule' },
    { icon: FaBell, label: 'Notifications', path: '/notifications' },
    { icon: FaCog, label: 'Settings', path: '/settings' },
  ];

  return (
    <div 
      className={`fixed left-0 top-0 h-screen z-40 bg-white shadow-lg transition-all duration-300 ${isOpen ? 'w-56' : 'w-16'}`}
    >
      <div className="flex flex-col h-full">
        {/* Logo and toggle button */}
        <div className="flex items-center p-4 border-b">
          {isOpen && (
            <div className="font-bold text-lg text-orange-600 mr-2">
              FARMAX
            </div>
          )}
          <button 
            onClick={toggle} 
            className={`rounded-full p-2 bg-orange-100 hover:bg-orange-200 text-orange-600 transition-all ${isOpen ? 'ml-auto' : 'mx-auto'}`}
          >
            <FaBars size={16} />
          </button>
        </div>
        
        {/* Menu Items */}
        <div className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-2 px-2">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = router.pathname === item.path || router.pathname.startsWith(`${item.path}/`);
              
              return (
                <li key={index} className="relative group">
                  <Link href={item.path}>
                    <div
                      className={`flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                          : 'text-gray-700 hover:bg-orange-50'
                      }`}
                    >
                      <div className="flex items-center justify-center">
                        <Icon className={`${isOpen ? 'mr-3' : ''} text-xl`} />
                      </div>
                      
                      {isOpen && (
                        <span className="whitespace-nowrap">{item.label}</span>
                      )}
                      
                      {/* Tooltip on hover when collapsed */}
                      {!isOpen && (
                        <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                          <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">
                            {item.label}
                          </div>
                          <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                        </div>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        
        {/* Partner Registration Button */}
        <div className="px-2 pt-2 border-t border-gray-200">
          <button
            onClick={() => setShowPartnerForm(true)}
            className={`w-full flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 
              bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600 shadow-sm
              ${isOpen ? '' : 'justify-center'}
            `}
          >
            <FaHandshake className={`${isOpen ? 'mr-3' : ''} text-xl`} />
            {isOpen && <span>Daftar Partner</span>}
            
            {/* Tooltip for collapsed mode */}
            {!isOpen && (
              <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">
                  Daftar Partner
                </div>
                <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
              </div>
            )}
          </button>
        </div>
        
        {/* Partner Registration Dialog */}
        <Dialog open={showPartnerForm} onOpenChange={setShowPartnerForm}>
          <DialogContent className="bg-white border border-red-100 shadow-md max-w-md mx-auto">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-600 to-orange-500"></div>
            <DialogHeader>
              <DialogTitle className="flex items-center justify-center text-red-600">
                <FaUserPlus className="mr-2" />
                Pendaftaran Partner
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handlePartnerSubmit} className="space-y-3 mt-2">
              <div>
                <Label htmlFor="name" className="text-sm text-gray-600">Nama</Label>
                <Input 
                  id="name" 
                  name="name" 
                  value={partnerForm.name} 
                  onChange={handlePartnerFormChange} 
                  className="mt-1" 
                  required
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-sm text-gray-600">Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  value={partnerForm.email} 
                  onChange={handlePartnerFormChange} 
                  className="mt-1" 
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-sm text-gray-600">Telepon</Label>
                <Input 
                  id="phone" 
                  name="phone" 
                  value={partnerForm.phone} 
                  onChange={handlePartnerFormChange} 
                  className="mt-1" 
                  required
                />
              </div>
              <div>
                <Label htmlFor="address" className="text-sm text-gray-600">Alamat</Label>
                <Input 
                  id="address" 
                  name="address" 
                  value={partnerForm.address} 
                  onChange={handlePartnerFormChange} 
                  className="mt-1" 
                  required
                />
              </div>
              <div>
                <Label htmlFor="businessType" className="text-sm text-gray-600">Jenis Usaha</Label>
                <Input 
                  id="businessType" 
                  name="businessType" 
                  value={partnerForm.businessType} 
                  onChange={handlePartnerFormChange} 
                  className="mt-1" 
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              >
                <FaPlusCircle className="mr-2 h-4 w-4" /> Kirim Pendaftaran
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        
        {/* Logout Button */}
        <div className="p-4 border-t">
          <button 
            className={`flex items-center rounded-lg p-3 w-full cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50 group`}
          >
            <div className="flex items-center justify-center">
              <FaSignOutAlt className={`${isOpen ? 'mr-3' : ''} text-xl`} />
            </div>
            
            {isOpen && (
              <span className="whitespace-nowrap">Logout</span>
            )}
            
            {/* Tooltip for logout when collapsed */}
            {!isOpen && (
              <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">
                  Logout
                </div>
                <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CollapsedSidebar;
