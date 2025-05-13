import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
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
  FaHandshake,
  FaPlusCircle,
  FaUserPlus
} from 'react-icons/fa'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Separator } from '@/components/ui/separator'

const Sidebar = () => {
  const router = useRouter()
  const { toast } = useToast()
  const [showPartnerForm, setShowPartnerForm] = useState(false)
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    businessType: ''
  })
  
  const handlePartnerFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setPartnerForm(prev => ({
      ...prev,
      [name]: value
    }))
  }
  
  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Simulasi pengiriman data
    console.log('Partner data:', partnerForm)
    toast({
      title: "Permintaan Terkirim",
      description: "Data partner baru telah berhasil dikirim untuk diproses.",
      variant: "default",
    })
    setPartnerForm({
      name: '',
      email: '',
      phone: '',
      address: '',
      businessType: ''
    })
    setShowPartnerForm(false)
  }
  
  const menuItems = [
    { icon: FaHome, label: 'Dashboard', path: '/dashboard' },
    { icon: FaShoppingCart, label: 'POS', path: '/pos' },
    { icon: FaBoxes, label: 'Inventory', path: '/inventory' },
    { icon: FaTruck, label: 'Pemesanan', path: '/purchasing' },
    { icon: FaMoneyBillWave, label: 'Finance', path: '/finance' },
    { icon: FaUsers, label: 'Customers', path: '/customers' },
    { icon: FaChartLine, label: 'Reports', path: '/reports' },
    { icon: FaCog, label: 'Settings', path: '/settings' },
  ]

  return (
    <div className="w-64 bg-gradient-to-b from-orange-600 to-amber-700 text-white flex flex-col">
      <div className="p-4 border-b border-amber-800">
        <h1 className="text-2xl font-bold">FARMAX</h1>
        <p className="text-sm opacity-75">Pharmacy Management System</p>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = router.pathname === item.path || router.pathname.startsWith(`${item.path}/`)
            
            return (
              <li key={index}>
                <Link href={item.path}>
                  <div className={`flex items-center p-2 rounded-md transition-colors cursor-pointer ${
                    isActive ? 'bg-gradient-to-r from-orange-500 to-amber-500' : 'hover:bg-orange-700'
                  }`}>
                    <Icon className="mr-3 text-lg" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      
      {/* Partner Registration Form */}
      <div className="px-4 pb-2 pt-4 border-t border-amber-800">
        <button 
          onClick={() => setShowPartnerForm(!showPartnerForm)}
          className="flex items-center w-full p-2 rounded-md bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 transition-colors"
        >
          <FaHandshake className="mr-3 text-lg" />
          <span>{showPartnerForm ? 'Tutup Form Partner' : 'Daftar Partner'}</span>
        </button>
        
        {showPartnerForm && (
          <div className="mt-3 bg-white rounded-md p-3 text-gray-800 border border-red-100 shadow-sm">
            <h3 className="font-medium text-center text-red-600 mb-2 flex items-center justify-center">
              <FaUserPlus className="mr-2" />
              Pendaftaran Partner
            </h3>
            <Separator className="bg-red-100 my-2" />
            <form onSubmit={handlePartnerSubmit} className="space-y-2">
              <div>
                <Label htmlFor="name" className="text-xs text-gray-600">Nama</Label>
                <Input 
                  id="name" 
                  name="name" 
                  value={partnerForm.name} 
                  onChange={handlePartnerFormChange} 
                  className="h-8 text-sm" 
                  required
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-xs text-gray-600">Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  value={partnerForm.email} 
                  onChange={handlePartnerFormChange} 
                  className="h-8 text-sm" 
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-xs text-gray-600">Telepon</Label>
                <Input 
                  id="phone" 
                  name="phone" 
                  value={partnerForm.phone} 
                  onChange={handlePartnerFormChange} 
                  className="h-8 text-sm" 
                  required
                />
              </div>
              <div>
                <Label htmlFor="address" className="text-xs text-gray-600">Alamat</Label>
                <Input 
                  id="address" 
                  name="address" 
                  value={partnerForm.address} 
                  onChange={handlePartnerFormChange} 
                  className="h-8 text-sm" 
                  required
                />
              </div>
              <div>
                <Label htmlFor="businessType" className="text-xs text-gray-600">Jenis Usaha</Label>
                <Input 
                  id="businessType" 
                  name="businessType" 
                  value={partnerForm.businessType} 
                  onChange={handlePartnerFormChange} 
                  className="h-8 text-sm" 
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-8 text-sm bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              >
                <FaPlusCircle className="mr-1 h-3 w-3" /> Kirim
              </Button>
            </form>
          </div>
        )}
      </div>
      
      <div className="p-4 border-t border-amber-800">
        <button className="flex items-center w-full p-2 rounded-md hover:bg-orange-700 transition-colors">
          <FaSignOutAlt className="mr-3 text-lg" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}

export default Sidebar
