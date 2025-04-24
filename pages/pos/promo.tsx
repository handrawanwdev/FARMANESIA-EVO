import React, { useState, useEffect } from 'react';
import PosLayout from "@/components/layouts/pos-layout";
import { 
  FaTags, FaPercent, FaTicketAlt, FaCreditCard, FaChartLine, 
  FaCalendarAlt, FaUsers, FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaFileExport
} from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import usePosVoucher from '@/hooks/use-pos-voucher';
// Implementasi edit handler langsung di dalam file ini, bukan dari hook eksternal
import { Promotion, PromoStatistics, posApiService } from '@/modules/pos/services/pos-api-service';

// Sample data for vouchers
const sampleVouchers = [
  {
    id: 'v1',
    code: 'WELCOME20',
    discountType: 'percentage',
    discountValue: 20,
    minPurchase: 100000,
    maxDiscount: 50000,
    validFrom: '2025-03-01',
    validUntil: '2025-04-30',
    usageCount: 45,
    status: 'active',
    category: 'new-user'
  },
  {
    id: 'v2',
    code: 'FARMASI50',
    discountType: 'fixed',
    discountValue: 50000,
    minPurchase: 200000,
    maxDiscount: 50000,
    validFrom: '2025-03-15',
    validUntil: '2025-05-15',
    usageCount: 32,
    status: 'active',
    category: 'product-specific'
  },
  {
    id: 'v3',
    code: 'MEMBER10',
    discountType: 'percentage',
    discountValue: 10,
    minPurchase: 50000,
    maxDiscount: 25000,
    validFrom: '2025-02-01',
    validUntil: '2025-12-31',
    usageCount: 128,
    status: 'active',
    category: 'member'
  },
  {
    id: 'v4',
    code: 'SEASONAL25',
    discountType: 'percentage',
    discountValue: 25,
    minPurchase: 150000,
    maxDiscount: 100000,
    validFrom: '2025-03-01',
    validUntil: '2025-03-15',
    usageCount: 89,
    status: 'expired',
    category: 'seasonal'
  },
  {
    id: 'v5',
    code: 'BUNDLE15',
    discountType: 'percentage',
    discountValue: 15,
    minPurchase: 75000,
    maxDiscount: 30000,
    validFrom: '2025-03-20',
    validUntil: '2025-06-30',
    usageCount: 56,
    status: 'active',
    category: 'bundle'
  }
];

// Sample data for promotions
const samplePromotions = [
  {
    id: 'p1',
    name: 'Diskon Obat Generik',
    discountType: 'percentage',
    discountValue: 15,
    applyTo: 'category',
    categoryId: 'generik',
    validFrom: '2025-03-01',
    validUntil: '2025-04-30',
    usageCount: 312,
    status: 'active'
  },
  {
    id: 'p2',
    name: 'Beli 2 Gratis 1',
    discountType: 'buy-x-get-y',
    buyQuantity: 2,
    getQuantity: 1,
    applyTo: 'product',
    productId: 'vitamin-c',
    validFrom: '2025-03-15',
    validUntil: '2025-05-15',
    usageCount: 89,
    status: 'active'
  },
  {
    id: 'p3',
    name: 'Diskon Akhir Pekan',
    discountType: 'percentage',
    discountValue: 10,
    applyTo: 'all',
    validDays: ['Friday', 'Saturday', 'Sunday'],
    validFrom: '2025-03-01',
    validUntil: '2025-12-31',
    usageCount: 498,
    status: 'active'
  },
  {
    id: 'p4',
    name: 'Diskon Ulang Tahun',
    discountType: 'percentage',
    discountValue: 20,
    applyTo: 'customer',
    customerType: 'birthday',
    validFrom: '2025-01-01',
    validUntil: '2025-12-31',
    usageCount: 76,
    status: 'active'
  }
];

// Sample statistics data
const statistics = {
  totalDiscountAmount: 12500000,
  totalDiscountCount: 1567,
  averageDiscountValue: 7978,
  topVoucherCode: 'WELCOME20',
  topVoucherUsage: 245,
  topPromotionName: 'Diskon Akhir Pekan',
  topPromotionUsage: 498,
  discountValueByType: {
    percentage: 9870000,
    fixed: 2630000
  }
};

// Utility function untuk format mata uang
const formatIDR = (value: number | undefined) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value || 0);
};

const PromoPage = () => {
  const [activeTab, setActiveTab] = useState<string>('vouchers');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();
  
  // State untuk dialog
  const [isAddVoucherOpen, setIsAddVoucherOpen] = useState(false);
  const [isEditVoucherOpen, setIsEditVoucherOpen] = useState(false);
  const [isAddPromotionOpen, setIsAddPromotionOpen] = useState(false);
  const [isEditPromotionOpen, setIsEditPromotionOpen] = useState(false);
  
  // State untuk item yang dipilih
  const [selectedVoucher, setSelectedVoucher] = useState<any>(null);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  
  // Form state untuk voucher
  const [voucherForm, setVoucherForm] = useState({
    code: '',
    discount: 0,
    discountType: 'percentage' as 'percentage' | 'fixed',
    minPurchase: 0,
    maxDiscount: 0,
    validUntil: '',
    status: 'active' as 'active' | 'inactive' | 'expired'
  });

  // Form state untuk promosi
  const [promotionForm, setPromotionForm] = useState({
    name: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed' | 'buy-x-get-y',
    discountValue: 0,
    productCategories: [] as string[],
    minPurchase: 0,
    maxDiscount: 0,
    startDate: '',
    endDate: '',
    status: 'active' as 'active' | 'inactive' | 'expired',
    buyQuantity: 0,
    getQuantity: 0,
    applyTo: 'all' as 'all' | 'category' | 'product',
    selectedItem: ''
  });
  
  // Gunakan hook untuk state dan operasi voucher/promosi
  const {
    vouchers,
    promotions,
    statistics,
    isLoading,
    getAvailableVouchers,
    getAvailablePromotions,
    getPromoStatistics,
    saveVoucher,
    savePromotion,
    deleteVoucher,
    deletePromotion
  } = usePosVoucher();
  
  // Muat data saat komponen mount
  useEffect(() => {
    getAvailableVouchers();
    getAvailablePromotions();
    getPromoStatistics();
  }, [getAvailableVouchers, getAvailablePromotions, getPromoStatistics]);
  
  // Filter vouchers berdasarkan pencarian
  const filteredVouchers = vouchers.filter(voucher => 
    voucher.code.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Filter promotions berdasarkan pencarian
  const filteredPromotions = promotions.filter(promo => 
    promo.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Handle hapus voucher
  const handleDeleteVoucher = async (voucherId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus voucher ini?')) {
      try {
        await deleteVoucher(voucherId);
        toast({
          title: "Voucher dihapus",
          description: "Voucher berhasil dihapus"
        });
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Gagal menghapus voucher",
          variant: "destructive"
        });
      }
    }
  };
  
  // Handle hapus promosi
  const handleDeletePromotion = async (promotionId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus promosi ini?')) {
      try {
        await deletePromotion(promotionId);
        toast({
          title: "Promosi dihapus",
          description: "Promosi berhasil dihapus"
        });
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Gagal menghapus promosi",
          variant: "destructive"
        });
      }
    }
  };
  
  // Handler untuk perubahan form voucher
  const handleVoucherFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    setVoucherForm(prev => ({
      ...prev,
      [id]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };
  
  // Handler untuk perubahan form promosi
  const handlePromotionFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    setPromotionForm(prev => ({
      ...prev,
      [id]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };
  
  // Handle edit voucher
  const handleEditVoucher = (voucher: any) => {
    console.log('Editing voucher:', voucher);
    setSelectedVoucher(voucher);
    setVoucherForm({
      code: voucher.code || '',
      discount: voucher.discountValue || 0, // Menggunakan discountValue sebagai discount di form
      discountType: voucher.discountType || 'percentage',
      minPurchase: voucher.minPurchase || 0,
      maxDiscount: voucher.maxDiscount || 0,
      validUntil: voucher.validUntil || '',
      status: voucher.status || 'active'
    });
    setIsEditVoucherOpen(true);
  };
  
  // Handle save voucher
  const handleSaveVoucher = async () => {
    try {
      const voucherData = selectedVoucher ? 
        { 
          ...voucherForm, 
          id: selectedVoucher.id,
          discountValue: voucherForm.discount, // Konversi discount ke discountValue
          validFrom: voucherForm.validUntil ? new Date().toISOString() : ''
        } : 
        { 
          ...voucherForm,
          discountValue: voucherForm.discount, // Konversi discount ke discountValue
          validFrom: voucherForm.validUntil ? new Date().toISOString() : ''
        };
      
      console.log('Saving voucher data:', voucherData);
      await saveVoucher(voucherData);
      
      // Reset form dan tutup dialog
      setVoucherForm({
        code: '',
        discount: 0,
        discountType: 'percentage',
        minPurchase: 0,
        maxDiscount: 0,
        validUntil: '',
        status: 'active'
      });
      setSelectedVoucher(null);
      setIsAddVoucherOpen(false);
      setIsEditVoucherOpen(false);
      
      // Refresh data
      getAvailableVouchers();
      getPromoStatistics();
      
      toast({
        title: selectedVoucher ? "Voucher diperbarui" : "Voucher ditambahkan",
        description: `Voucher ${voucherForm.code} berhasil ${selectedVoucher ? 'diperbarui' : 'ditambahkan'}`
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Gagal menyimpan voucher",
        variant: "destructive"
      });
    }
  };
  
  // Handle edit promosi
  const handleEditPromotion = (promotion: Promotion) => {
    console.log('Editing promotion:', promotion);
    setSelectedPromotion(promotion);
    setPromotionForm({
      name: promotion.name || '',
      description: promotion.description || '',
      discountType: promotion.discountType || 'percentage',
      discountValue: promotion.discountValue || 0,
      productCategories: promotion.productCategories || [],
      minPurchase: promotion.minPurchase || 0,
      maxDiscount: promotion.maxDiscount || 0,
      // Map appropriate date fields
      startDate: promotion.startDate || promotion.validFrom || '',
      endDate: promotion.endDate || promotion.validUntil || '',
      status: promotion.status || 'active',
      // Support for buy-x-get-y promotion type
      buyQuantity: promotion.buyQuantity || 0,
      getQuantity: promotion.getQuantity || 0,
      // Additional fields
      applyTo: promotion.applyTo || 'all',
      selectedItem: promotion.selectedItem || ''
    });
    setIsEditPromotionOpen(true);
  };
  
  // Handle save promotion
  const handleSavePromotion = async () => {
    try {
      // Persiapkan data lengkap untuk dikirim ke backend
      const currentDate = new Date().toISOString();
      const promotionData = {
        ...promotionForm,
        // Jika edit mode, gunakan ID yang ada
        ...(selectedPromotion && { id: selectedPromotion.id }),
        // Map startDate/endDate ke validFrom/validUntil untuk kompatibilitas
        validFrom: promotionForm.startDate || currentDate,
        validUntil: promotionForm.endDate || '',
        // Gunakan code yang sudah ada atau buat baru jika tidak ada
        code: selectedPromotion?.code || `PROMO-${Date.now().toString(36).substring(2, 8).toUpperCase()}`,
        // Pastikan data tipe promosi buy-x-get-y dikirim dengan benar
        ...(promotionForm.discountType === 'buy-x-get-y' && {
          buyQuantity: promotionForm.buyQuantity,
          getQuantity: promotionForm.getQuantity
        }),
        // Tambahkan field tenantId jika diperlukan oleh backend
        ...(selectedPromotion?.tenantId && { tenantId: selectedPromotion.tenantId })
      };
      
      console.log('Saving promotion data:', promotionData);
      await savePromotion(promotionData);
      
      // Reset form dan tutup dialog
      setPromotionForm({
        name: '',
        description: '',
        discountType: 'percentage',
        discountValue: 0,
        productCategories: [],
        minPurchase: 0,
        maxDiscount: 0,
        startDate: '',
        endDate: '',
        status: 'active',
        buyQuantity: 0,
        getQuantity: 0,
        applyTo: 'all',
        selectedItem: ''
      });
      setSelectedPromotion(null);
      setIsAddPromotionOpen(false);
      setIsEditPromotionOpen(false);
      
      // Refresh data
      getAvailablePromotions();
      getPromoStatistics();
      
      toast({
        title: selectedPromotion ? "Promosi diperbarui" : "Promosi ditambahkan",
        description: `Promosi ${promotionForm.name} berhasil ${selectedPromotion ? 'diperbarui' : 'ditambahkan'}`
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Gagal menyimpan promosi",
        variant: "destructive"
      });
    }
  };

  return (
    <PosLayout>
      <div className="max-w-[1280px] mx-auto">
        {/* Breadcrumbs */}
        <div className="mb-4">
          <Breadcrumbs
            items={[
              { title: "Dashboard", href: "/dashboard" },
              { title: "Point of Sale", href: "/pos" },
              { title: "Promo", href: "/pos/promo" },
            ]}
          />
        </div>

        {/* Decorative header with gradient - sesuai dengan skema warna yang diminta */}
        <div className="relative rounded-xl bg-gradient-to-r from-red-500 to-orange-400 p-4 mb-4 shadow-md overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 rounded-full bg-white/10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 rounded-full bg-white/10 blur-xl"></div>
          
          <div className="relative flex items-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 mr-4 backdrop-blur-sm">
              <FaTags className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">Manajemen Diskon & Promosi</h1>
              <p className="text-sm text-white/80">Kelola voucher, promo, dan pantau efektivitas program diskon</p>
            </div>
          </div>
        </div>
        
        {/* Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
              <CardTitle className="text-sm font-medium">Total Diskon</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{formatIDR(statistics?.totalDiscountAmount)}</div>
              <div className="text-xs text-gray-500">dari {statistics?.totalDiscountCount || 0} transaksi</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
              <CardTitle className="text-sm font-medium">Rata-rata Diskon</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{formatIDR((statistics?.totalDiscountAmount || 0) / (statistics?.totalDiscountCount || 1))}</div>
              <div className="text-xs text-gray-500">per transaksi</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
              <CardTitle className="text-sm font-medium">Voucher Terpopuler</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{statistics?.popularVoucher?.code || '-'}</div>
              <div className="text-xs text-gray-500">{statistics?.popularVoucher?.usageCount || 0} kali digunakan</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
              <CardTitle className="text-sm font-medium">Konversi</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{statistics?.conversionRate ? `${statistics.conversionRate.toFixed(1)}%` : '0%'}</div>
              <div className="text-xs text-gray-500">Tingkat penggunaan voucher</div>
            </CardContent>
          </Card>
        </div>
        
        {/* Main content tabs */}
        <Tabs 
          defaultValue="vouchers" 
          value={activeTab}
          onValueChange={setActiveTab}
          className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100"
        >
          <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100">
            <TabsList className="grid grid-cols-2 bg-gray-100 rounded-lg p-0.5 w-64">
              <TabsTrigger 
                value="vouchers" 
                className="text-xs py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white"
              >
                <FaTicketAlt className="mr-1.5 text-xs" /> Voucher
              </TabsTrigger>
              <TabsTrigger 
                value="promotions" 
                className="text-xs py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white"
              >
                <FaPercent className="mr-1.5 text-xs" /> Promosi
              </TabsTrigger>
            </TabsList>
            
            <div>
              {/* Dialog tambah/edit voucher */}
              <Dialog open={isAddVoucherOpen || isEditVoucherOpen} onOpenChange={(open) => {
                if (!open) {
                  setIsAddVoucherOpen(false);
                  setIsEditVoucherOpen(false);
                  setSelectedVoucher(null);
                  setVoucherForm({
                    code: '',
                    discount: 0,
                    discountType: 'percentage',
                    minPurchase: 0,
                    maxDiscount: 0,
                    validUntil: '',
                    status: 'active'
                  });
                }
              }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="text-xs flex items-center gap-1 bg-gradient-to-r from-red-500 to-orange-400 text-white" onClick={() => setIsAddVoucherOpen(true)} style={{display: 'none'}}>
                    <FaPlus className="w-3 h-3" />
                    <span>Tambah Voucher</span>
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="max-w-md overflow-hidden rounded-lg border-0">
                  {/* Decorative top header with gradient */}
                  <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-r from-red-500 to-orange-400 z-0">
                    <div className="absolute -bottom-6 -right-6 w-12 h-12 rounded-full bg-white/20"></div>
                    <div className="absolute -bottom-3 -left-3 w-8 h-8 rounded-full bg-white/10"></div>
                  </div>
                  
                  <DialogHeader className="relative z-10 pt-4 pb-2 px-4">
                    <DialogTitle className="text-lg font-semibold text-white">
                      {activeTab === 'vouchers' ? 'Tambah Voucher Baru' : 'Tambah Promosi Baru'}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-white/90">
                      {activeTab === 'vouchers' 
                        ? 'Isi data berikut untuk membuat voucher diskon baru'
                        : 'Isi data berikut untuk membuat promosi diskon baru'
                      }
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="bg-white relative z-10 rounded-t-2xl -mt-2 px-4 pt-4 pb-3">
                    {activeTab === 'vouchers' ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="code" className="text-xs font-medium text-gray-700">Kode Voucher</label>
                            <Input 
                              id="code"
                              placeholder="WELCOME20" 
                              className="text-xs h-8"
                              value={voucherForm.code}
                              onChange={handleVoucherFormChange}
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="category" className="text-xs font-medium text-gray-700">Kategori</label>
                            <Input 
                              id="category"
                              placeholder="new-user, seasonal, etc" 
                              className="text-xs h-8"
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="discountType" className="text-xs font-medium text-gray-700">Jenis Diskon</label>
                            <select 
                              id="discountType"
                              className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                              value={voucherForm.discountType}
                              onChange={handleVoucherFormChange}
                            >
                              <option value="percentage">Persentase (%)</option>
                              <option value="fixed">Nominal Tetap (Rp)</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="discountValue" className="text-xs font-medium text-gray-700">Nilai Diskon</label>
                            <Input 
                              id="discountValue"
                              type="number" 
                              placeholder="20" 
                              className="text-xs h-8"
                              value={voucherForm.discount}
                              onChange={handleVoucherFormChange}
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="minPurchase" className="text-xs font-medium text-gray-700">Min. Pembelian (Rp)</label>
                            <Input 
                              id="minPurchase"
                              type="number" 
                              placeholder="100000" 
                              className="text-xs h-8"
                              value={voucherForm.minPurchase}
                              onChange={handleVoucherFormChange}
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="maxDiscount" className="text-xs font-medium text-gray-700">Maks. Diskon (Rp)</label>
                            <Input 
                              id="maxDiscount"
                              type="number" 
                              placeholder="50000" 
                              className="text-xs h-8"
                              value={voucherForm.maxDiscount}
                              onChange={handleVoucherFormChange}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label htmlFor="name" className="text-xs font-medium text-gray-700">Nama Promosi</label>
                          <Input 
                            id="name"
                            placeholder="Diskon Obat Generik" 
                            className="text-xs h-8"
                            value={promotionForm.name}
                            onChange={handlePromotionFormChange}
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label htmlFor="promoDiscountType" className="text-xs font-medium text-gray-700">Jenis Diskon</label>
                            <select 
                              id="discountType"
                              className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                              value={promotionForm.discountType}
                              onChange={handlePromotionFormChange}
                            >
                              <option value="percentage">Persentase (%)</option>
                              <option value="fixed">Nominal Tetap (Rp)</option>
                              <option value="buy-x-get-y">Beli X Gratis Y</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label htmlFor="promoDiscountValue" className="text-xs font-medium text-gray-700">Nilai Diskon</label>
                            <Input 
                              id="discountValue"
                              type="number" 
                              placeholder="15" 
                              className="text-xs h-8"
                              value={promotionForm.discountValue}
                              onChange={handlePromotionFormChange}
                            />
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <label htmlFor="applyTo" className="text-xs font-medium text-gray-700">Berlaku Untuk</label>
                          <select 
                            id="applyTo"
                            className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                            value={promotionForm.applyTo}
                            onChange={handlePromotionFormChange}
                          >
                            <option value="all">Semua Produk</option>
                            <option value="category">Kategori Tertentu</option>
                            <option value="product">Produk Tertentu</option>
                            <option value="customer">Tipe Pelanggan</option>
                          </select>
                        </div>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      <div className="space-y-1">
                        <label htmlFor="validUntil" className="text-xs font-medium text-gray-700">Berlaku Sampai</label>
                        <Input 
                          id="validUntil"
                          type="date" 
                          className="text-xs h-8"
                          value={activeTab === 'vouchers' ? voucherForm.validUntil : promotionForm.endDate}
                          onChange={activeTab === 'vouchers' ? handleVoucherFormChange : handlePromotionFormChange}
                        />
                      </div>
                    </div>
                    
                    <DialogFooter className="mt-4 pt-3 border-t border-gray-100">
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        className="text-xs h-8 border-gray-300"
                        onClick={() => {
                          setVoucherForm({
                            code: '',
                            discount: 0,
                            discountType: 'percentage',
                            minPurchase: 0,
                            maxDiscount: 0,
                            validUntil: '',
                            status: 'active'
                          });
                          setSelectedVoucher(null);
                          setIsAddVoucherOpen(false);
                          setIsEditVoucherOpen(false);
                        }}
                      >
                        Batal
                      </Button>
                      <Button 
                        type="button"
                        size="sm" 
                        className="text-xs h-8 bg-gradient-to-r from-red-500 to-orange-400"
                        onClick={activeTab === 'vouchers' ? handleSaveVoucher : handleSavePromotion}
                      >
                        Simpan
                      </Button>
                    </DialogFooter>
                  </div>
                </DialogContent>
              </Dialog>
              
              {/* Dialog tambah/edit promosi */}
              <Dialog open={isAddPromotionOpen || isEditPromotionOpen} onOpenChange={(open) => {
                if (!open) {
                  setIsAddPromotionOpen(false);
                  setIsEditPromotionOpen(false);
                  setSelectedPromotion(null);
                  setPromotionForm({
                    name: '',
                    description: '',
                    discountType: 'percentage',
                    discountValue: 0,
                    productCategories: [],
                    minPurchase: 0,
                    maxDiscount: 0,
                    startDate: '',
                    endDate: '',
                    status: 'active'
                  });
                }
              }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="text-xs flex items-center gap-1 bg-gradient-to-r from-red-500 to-orange-400 text-white" onClick={() => setIsAddPromotionOpen(true)} style={{display: 'none'}}>
                    <FaPlus className="w-3 h-3" />
                    <span>Tambah Promosi</span>
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="max-w-md overflow-hidden rounded-lg border-0">
                  {/* Decorative top header with gradient */}
                  <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-r from-red-500 to-orange-400 z-0">
                    <div className="absolute -bottom-6 -right-6 w-12 h-12 rounded-full bg-white/20"></div>
                    <div className="absolute -bottom-3 -left-3 w-8 h-8 rounded-full bg-white/10"></div>
                  </div>
                  
                  <DialogHeader className="relative z-10 pt-4 pb-2 px-4">
                    <DialogTitle className="text-lg font-semibold text-white">
                      {isEditPromotionOpen ? 'Edit Promosi' : 'Tambah Promosi Baru'}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-white/90">
                      Isi data berikut untuk {isEditPromotionOpen ? 'memperbarui' : 'membuat'} promosi diskon
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="bg-white relative z-10 rounded-t-2xl -mt-2 px-4 pt-4 pb-3">
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label htmlFor="name" className="text-xs font-medium text-gray-700">Nama Promosi</label>
                        <Input 
                          id="name"
                          placeholder="Diskon Obat Generik" 
                          className="text-xs h-8"
                          value={promotionForm.name}
                          onChange={handlePromotionFormChange}
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label htmlFor="description" className="text-xs font-medium text-gray-700">Deskripsi</label>
                        <Input 
                          id="description"
                          placeholder="Deskripsi promosi" 
                          className="text-xs h-8"
                          value={promotionForm.description}
                          onChange={handlePromotionFormChange}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label htmlFor="discountType" className="text-xs font-medium text-gray-700">Jenis Diskon</label>
                          <select 
                            id="discountType"
                            className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                            value={promotionForm.discountType}
                            onChange={handlePromotionFormChange}
                          >
                            <option value="percentage">Persentase (%)</option>
                            <option value="fixed">Nominal Tetap (Rp)</option>
                            <option value="buy-x-get-y">Beli X Gratis Y</option>
                          </select>
                        </div>
                        
                        {/* Buy X Get Y fields */}
                        {promotionForm.discountType === 'buy-x-get-y' && (
                          <div className="space-y-3 mt-3 bg-orange-50 p-3 rounded-md border border-orange-100">
                            <h4 className="text-xs font-medium text-orange-700">Pengaturan Beli X Gratis Y</h4>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label htmlFor="buyQuantity" className="text-xs font-medium text-gray-700">Beli (X) Jumlah</label>
                                <Input 
                                  id="buyQuantity"
                                  type="number" 
                                  value={promotionForm.buyQuantity} 
                                  onChange={handlePromotionFormChange}
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <label htmlFor="getQuantity" className="text-xs font-medium text-gray-700">Gratis (Y) Jumlah</label>
                                <Input 
                                  id="getQuantity"
                                  type="number" 
                                  value={promotionForm.getQuantity} 
                                  onChange={handlePromotionFormChange}
                                  className="h-8 text-xs"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                        <div className="space-y-1">
                          <label htmlFor="discountValue" className="text-xs font-medium text-gray-700">Nilai Diskon</label>
                          <Input 
                            id="discountValue"
                            type="number" 
                            placeholder="15" 
                            className="text-xs h-8"
                            value={promotionForm.discountValue}
                            onChange={handlePromotionFormChange}
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label htmlFor="minPurchase" className="text-xs font-medium text-gray-700">Min. Pembelian (Rp)</label>
                          <Input 
                            id="minPurchase"
                            type="number" 
                            placeholder="100000" 
                            className="text-xs h-8"
                            value={promotionForm.minPurchase}
                            onChange={handlePromotionFormChange}
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="maxDiscount" className="text-xs font-medium text-gray-700">Maks. Diskon (Rp)</label>
                          <Input 
                            id="maxDiscount"
                            type="number" 
                            placeholder="50000" 
                            className="text-xs h-8"
                            value={promotionForm.maxDiscount}
                            onChange={handlePromotionFormChange}
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label htmlFor="startDate" className="text-xs font-medium text-gray-700">Berlaku Dari</label>
                          <Input 
                            id="startDate"
                            type="date" 
                            className="text-xs h-8"
                            value={promotionForm.startDate}
                            onChange={handlePromotionFormChange}
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="endDate" className="text-xs font-medium text-gray-700">Berlaku Sampai</label>
                          <Input 
                            id="endDate"
                            type="date" 
                            className="text-xs h-8"
                            value={promotionForm.endDate}
                            onChange={handlePromotionFormChange}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <label htmlFor="status" className="text-xs font-medium text-gray-700">Status</label>
                        <select 
                          id="status"
                          className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                          value={promotionForm.status}
                          onChange={handlePromotionFormChange}
                        >
                          <option value="active">Aktif</option>
                          <option value="inactive">Tidak Aktif</option>
                        </select>
                      </div>
                    </div>
                    
                    <DialogFooter className="mt-4 pt-3 border-t border-gray-100">
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        className="text-xs h-8 border-gray-300"
                        onClick={() => {
                          setPromotionForm({
                            name: '',
                            description: '',
                            discountType: 'percentage',
                            discountValue: 0,
                            productCategories: [],
                            minPurchase: 0,
                            maxDiscount: 0,
                            startDate: '',
                            endDate: '',
                            status: 'active'
                          });
                          setSelectedPromotion(null);
                          setIsAddPromotionOpen(false);
                          setIsEditPromotionOpen(false);
                        }}
                      >
                        Batal
                      </Button>
                      <Button 
                        type="button"
                        size="sm" 
                        className="text-xs h-8 bg-gradient-to-r from-red-500 to-orange-400"
                        onClick={handleSavePromotion}
                      >
                        Simpan
                      </Button>
                    </DialogFooter>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold">Promo & Diskon</h2>
              <p className="text-gray-500 text-sm">Kelola semua voucher dan promosi diskon</p>
            </div>

            {/* Tombol aksi tambahan bisa ditambahkan di sini jika diperlukan */}
          </div>
          {/* Konten tab voucher */}
          <TabsContent value="vouchers" className="p-4">
            <div className="mb-4">
              <Input 
                placeholder="Cari voucher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
              />
            </div>
            
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">Kode</TableHead>
                    <TableHead>Jenis</TableHead>
                    <TableHead>Nilai</TableHead>
                    <TableHead>Min. Pembelian</TableHead>
                    <TableHead>Masa Berlaku</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVouchers.map((voucher) => (
                    <TableRow key={voucher.id}>
                      <TableCell className="font-medium">{voucher.code}</TableCell>
                      <TableCell>{voucher.discountType === 'percentage' ? 'Persentase' : 'Nominal'}</TableCell>
                      <TableCell>
                        {voucher.discountType === 'percentage' 
                          ? `${voucher.discount}%` 
                          : formatIDR(voucher.discount)
                        }
                      </TableCell>
                      <TableCell>{formatIDR(voucher.minPurchase)}</TableCell>
                      <TableCell>
                        {new Date(voucher.validUntil).toLocaleDateString('id-ID')}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          className={
                            voucher.status === 'active' 
                              ? 'bg-green-100 text-green-800 hover:bg-green-100' 
                              : 'bg-red-100 text-red-800 hover:bg-red-100'
                          }
                        >
                          {voucher.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-1">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0"
                            onClick={() => handleEditVoucher(voucher)}
                          >
                            <FaEdit className="h-4 w-4 text-gray-500" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0 text-red-500"
                            onClick={() => handleDeleteVoucher(voucher.id)}
                          >
                            <FaTrash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  
                  {filteredVouchers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        Tidak ada voucher yang ditemukan
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          {/* Konten tab promosi */}
          <TabsContent value="promotions" className="p-4">
            <div className="mb-4">
              <Input 
                placeholder="Cari promosi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
              />
            </div>
            
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Nama Promosi</TableHead>
                    <TableHead>Jenis</TableHead>
                    <TableHead>Nilai</TableHead>
                    <TableHead>Berlaku Untuk</TableHead>
                    <TableHead>Periode</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPromotions.map((promo) => (
                    <TableRow key={promo.id}>
                      <TableCell className="font-medium">{promo.name}</TableCell>
                      <TableCell>
                        {promo.discountType === 'percentage' ? 'Persentase' : 
                         promo.discountType === 'fixed' ? 'Nominal' : 'Beli X Gratis Y'}
                      </TableCell>
                      <TableCell>
                        {promo.discountType === 'percentage' 
                          ? `${promo.discountValue}%` 
                          : promo.discountType === 'fixed' 
                            ? formatIDR(promo.discountValue)
                            : `Beli ${promo.buyQuantity || 'X'} Gratis ${promo.getQuantity || 'Y'}`
                        }
                      </TableCell>
                      <TableCell>
                        {promo.productCategories?.length ? 'Kategori' : 'Semua Produk'}
                      </TableCell>
                      <TableCell>
                        {new Date(promo.startDate).toLocaleDateString('id-ID')} - {new Date(promo.endDate).toLocaleDateString('id-ID')}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          className={
                            promo.status === 'active' 
                              ? 'bg-green-100 text-green-800 hover:bg-green-100' 
                              : 'bg-red-100 text-red-800 hover:bg-red-100'
                          }
                        >
                          {promo.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-1">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0"
                            onClick={() => handleEditPromotion(promo)}
                          >
                            <FaEdit className="h-4 w-4 text-gray-500" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0 text-red-500"
                            onClick={() => handleDeletePromotion(promo.id)}
                          >
                            <FaTrash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  
                  {filteredPromotions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        Tidak ada promosi yang ditemukan
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PosLayout>
  );
};

export default PromoPage;
