import React, { useState, useEffect, useMemo } from 'react';
import PosLayout from "@/components/layouts/pos-layout";
import { 
  FaTags, FaPercent, FaTicketAlt, FaCreditCard, FaChartLine, 
  FaCalendarAlt, FaUsers, FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaFileExport,
  FaBoxes, FaBox, FaShoppingBasket, FaSearch, FaFilter, FaStore, FaUserAlt, FaMoneyBillWave,
  FaPrint, FaDownload, FaShippingFast, FaClock, FaExclamationTriangle
} from 'react-icons/fa';
// Mengimpor service dari berbagai modul untuk integrasi
import { posApiService, Promotion, PromoUsageHistory, PromoUsageFilter, PromoStatistics } from "@/modules/pos/services/pos-api-service";
import { InventoryApiService } from "@/modules/inventory/services/inventory-api-service";
import { CustomerApiService } from "@/modules/customers/services/customer-api-service";
import { Product, Category, ExtendedProduct } from "@/modules/inventory/types";
// Integrasi dengan shift/employee services
import { ShiftIntegrationService } from "@/modules/pos/services/shift-integration-service";
// Integrasi dengan finance module
import { FinanceApiService } from "@/modules/finance/services/finance-api-service";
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
const sampleStatistics = {
  totalDiscountAmount: 12500000,
  totalDiscountCount: 1567,
  averageDiscountValue: 7978,
  topVoucherCode: 'WELCOME20',
  topVoucherUsage: 245,
  topPromotionName: 'Diskon Akhir Pekan',
  topPromotionUsage: 498,
  monthlyUsageData: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'],
    datasets: [
      {
        name: 'Voucher',
        data: [45, 52, 38, 24, 33, 26, 21, 20, 6, 8, 15, 10]
      },
      {
        name: 'Promosi',
        data: [35, 41, 62, 42, 13, 18, 29, 37, 36, 51, 32, 35]
      }
    ]
  },
  // Add fallback for properties possibly used in UI
  popularVoucher: 'WELCOME20',
  conversionRate: 0.15
}; // Only one statistics state should exist, inside PromoPage.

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

  // State untuk statistik dengan nilai default yang akan diupdate dari API
  const [statistics] = useState(sampleStatistics);
  
  // Instansiasi services untuk integrasi dengan modul lain
  const inventoryService = useMemo(() => new InventoryApiService(), []);
  const customerService = useMemo(() => new CustomerApiService(), []);
  const financeService = useMemo(() => new FinanceApiService(), []);
  // ShiftIntegrationService adalah singleton
  const shiftService = useMemo(() => ShiftIntegrationService, []);
  
  // Mengambil data statistik dari API dengan pendekatan Data Mock First
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await posApiService.getPromoStatistics();
        if (response) {
          // Update statistics state
        }
      } catch (error) {
        console.error("Error fetching promo statistics:", error);
        // Fallback ke data simulasi jika API gagal
        toast({
          variant: "destructive",
          title: "Gagal memuat statistik promo",
          description: "Menampilkan data simulasi sebagai fallback",
        });
      }
    };
    
    fetchStatistics();
  }, [toast]);
  
  // State untuk filter riwayat penggunaan yang lebih lengkap
  const [usageFilter, setUsageFilter] = useState<PromoUsageFilter>({
    startDate: '',
    endDate: '',
    promoType: 'all', // 'all', 'voucher', 'promotion'
    status: 'all',
    customerId: '',
    productId: '',
    storeId: '',
    employeeId: '',
    minAmount: undefined,
    maxAmount: undefined
  });

  // State untuk riwayat penggunaan promo dengan integrasi backend
  const [promoUsageHistory, setPromoUsageHistory] = useState<PromoUsageHistory[]>([]);
  const [isLoadingUsageHistory, setIsLoadingUsageHistory] = useState(false);
  
  // Mengambil riwayat penggunaan promo
  useEffect(() => {
    const fetchUsageHistory = async () => {
      setIsLoadingUsageHistory(true);
      try {
        const response = await posApiService.getPromoUsageHistory(usageFilter);
        setPromoUsageHistory(response || []); // Fallback ke array kosong jika response null
      } catch (error) {
        console.error("Error fetching promo usage history:", error);
        // Fallback ke data simulasi jika API gagal
        toast({
          variant: "destructive",
          title: "Gagal memuat riwayat penggunaan",
          description: "Menampilkan data simulasi sebagai fallback",
        });
      } finally {
        setIsLoadingUsageHistory(false);
      }
    };
    
    fetchUsageHistory();
  }, [usageFilter, toast]);
  
  const [customers, setCustomers] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  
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

  // Products loaded from inventory service rather than mock data
  const [products, setProducts] = useState<ExtendedProduct[]>([
    { id: '1', name: 'Paracetamol 500mg', prices: { 'default': 15000 }, sku: 'PCM-500', stock: 150, category: 'Obat Bebas', categoryId: '1', unit: 'box', dateAdded: new Date() },
    { id: '2', name: 'Amoxicillin 500mg', prices: { 'default': 25000 }, sku: 'AMX-500', stock: 100, category: 'Obat Keras', categoryId: '3', unit: 'box', dateAdded: new Date() },
    { id: '3', name: 'Vitamin C 1000mg', prices: { 'default': 35000 }, sku: 'VTC-1000', stock: 200, category: 'Suplemen', categoryId: '5', unit: 'bottle', dateAdded: new Date() },
    { id: '4', name: 'Mefenamic Acid 500mg', prices: { 'default': 18000 }, sku: 'MFA-500', stock: 80, category: 'Obat Keras', categoryId: '3', unit: 'box', dateAdded: new Date() },
    { id: '5', name: 'Cetirizine 10mg', prices: { 'default': 12000 }, sku: 'CTZ-10', stock: 120, category: 'Obat Bebas Terbatas', categoryId: '2', unit: 'box', dateAdded: new Date() },
    { id: '6', name: 'Masker Medis N95', prices: { 'default': 9000 }, sku: 'MSK-N95', stock: 300, category: 'Alat Kesehatan', categoryId: '4', unit: 'pcs', dateAdded: new Date() },
    { id: '7', name: 'Konidin', prices: { 'default': 3500 }, sku: 'KND-001', stock: 250, category: 'Obat Bebas', categoryId: '1', unit: 'strip', dateAdded: new Date() },
    { id: '8', name: 'Omeprazole 20mg', prices: { 'default': 22000 }, sku: 'OMP-20', stock: 120, category: 'Obat Keras', categoryId: '3', unit: 'box', dateAdded: new Date() },
    { id: '9', name: 'Antasida Doen', prices: { 'default': 8000 }, sku: 'ATD-001', stock: 180, category: 'Obat Bebas', categoryId: '1', unit: 'bottle', dateAdded: new Date() },
    { id: '10', name: 'Betadine Solution', prices: { 'default': 28000 }, sku: 'BTD-SOL', stock: 75, category: 'Obat Luar', categoryId: '6', unit: 'bottle', dateAdded: new Date() },
  ]);
  
  // Categories dengan integrasi API
  const [categories, setCategories] = useState([
    { id: '1', name: 'Obat Bebas', code: 'OB' },
    { id: '2', name: 'Obat Bebas Terbatas', code: 'OBT' },
    { id: '3', name: 'Obat Keras', code: 'OK' },
    { id: '4', name: 'Alat Kesehatan', code: 'AK' },
    { id: '5', name: 'Suplemen', code: 'SUP' },
    { id: '6', name: 'Obat Luar', code: 'OL' },
  ]);
  
  // Mengambil data produk dan kategori dari API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsData = await inventoryService.getProducts();
        if (productsData && productsData.length > 0) {
          setProducts(productsData);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        // Tetap gunakan mock data sebagai fallback
        toast({
          variant: "destructive",
          title: "Gagal memuat data produk",
          description: "Menggunakan data produk simulasi sebagai fallback",
        });
      }
    };
    
    const fetchCategories = async () => {
      try {
        const categoriesData = await inventoryService.getCategories();
        if (categoriesData && categoriesData.length > 0) {
          setCategories(categoriesData);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        // Tetap gunakan mock data kategori sebagai fallback
      }
    };
    
    fetchProducts();
    fetchCategories();
  }, [inventoryService, toast]);
  
  // State for product search in modal
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showProductSelector, setShowProductSelector] = useState(false);

  // Form state untuk promosi
  const [promotionForm, setPromotionForm] = useState({
    name: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed' | 'buy-x-get-y' | 'bundle',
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
    selectedItem: '',
    // Product selection fields
    selectedProducts: [] as {id: string, name: string, sku: string, quantity: number, discount: number}[],
    // Bundle specific fields
    bundleProducts: [] as {id: string, quantity: number, discount: number}[],
    minQtyBundle: 1,
    maxQtyBundle: 999,
    bundleDiscount: 0,
    bundleDiscountType: 'percentage' as 'percentage' | 'fixed'
  });
  
  // Gunakan hook untuk state dan operasi voucher/promosi
  const {
    vouchers,
    promotions,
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
    fetchUsageHistory();
  }, [getAvailableVouchers, getAvailablePromotions, getPromoStatistics]);
  
  // Memuat riwayat penggunaan saat filter berubah
  useEffect(() => {
    if (activeTab === 'usage-history') {
      fetchUsageHistory();
    }
  }, [activeTab, usageFilter]);
  
  // Filter vouchers berdasarkan pencarian
  const filteredVouchers = vouchers.filter(voucher => 
    voucher.code.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Filter promotions berdasarkan pencarian
  const filteredPromotions = promotions.filter(promo => 
    promo.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Fetch usage history dengan filter yang dipilih
  const fetchUsageHistory = async () => {
    setIsLoadingUsageHistory(true);
    try {
      const result = await posApiService.getPromoUsageHistory(usageFilter);
      setPromoUsageHistory(result);
    } catch (error) {
      console.error("Error fetching promo usage history:", error);
      toast({
        title: "Error",
        description: "Gagal memuat data riwayat penggunaan promo",
        variant: "destructive"
      });
      // Gunakan mock data jika API gagal
      const mockData: PromoUsageHistory[] = [
        { id: 'usage1', transactionId: 'TRX-001', transactionDate: '2025-04-24', customerName: 'Budi Santoso', type: 'voucher', code: 'DISC10', name: 'Diskon 10%', discountAmount: 15000, storeName: 'Farmacia Pusat', employeeName: 'Anita Wijaya' },
        { id: 'usage2', transactionId: 'TRX-002', transactionDate: '2025-04-23', customerName: 'Diana Putri', type: 'promotion', name: 'Buy 1 Get 1', discountAmount: 25000, storeName: 'Farmacia Cabang Utara', employeeName: 'Clara Sihotang' },
        { id: 'usage3', transactionId: 'TRX-003', transactionDate: '2025-04-22', customerName: 'Ahmad Fauzi', type: 'voucher', code: 'WELCOME', name: 'Welcome Discount', discountAmount: 50000, storeName: 'Farmacia Pusat', employeeName: 'Bambang Hernowo' }
      ];
      setPromoUsageHistory(mockData);
    } finally {
      setIsLoadingUsageHistory(false);
    }
  };
  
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
      selectedItem: promotion.selectedItem || '',
      // Product selection field
      selectedProducts: promotion.selectedProducts || [],
      // Bundle fields
      bundleProducts: promotion.bundleProducts || [],
      minQtyBundle: promotion.minQtyBundle || 1,
      maxQtyBundle: promotion.maxQtyBundle || 999,
      bundleDiscount: promotion.bundleDiscount || 0,
      bundleDiscountType: promotion.bundleDiscountType || 'percentage'
    });
    setIsEditPromotionOpen(true);
  };
  
  // Handle save promotion
  const handleSavePromotion = async () => {
    try {
      // Validasi untuk promosi bundle
      if (promotionForm.discountType === 'bundle' && promotionForm.bundleProducts.length === 0) {
        toast({
          title: "Validasi Gagal",
          description: "Bundle produk harus memiliki minimal 1 produk",
          variant: "destructive"
        });
        return;
      }
      
      // Validasi untuk promosi produk tertentu
      if (promotionForm.applyTo === 'product' && promotionForm.selectedProducts.length === 0) {
        toast({
          title: "Validasi Gagal",
          description: "Pilih minimal 1 produk untuk promosi produk tertentu",
          variant: "destructive"
        });
        return;
      }
      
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
        // Pastikan data bundle dikirim dengan benar
        ...(promotionForm.discountType === 'bundle' && {
          bundleProducts: promotionForm.bundleProducts,
          minQtyBundle: promotionForm.minQtyBundle,
          maxQtyBundle: promotionForm.maxQtyBundle,
          bundleDiscount: promotionForm.bundleDiscount,
          bundleDiscountType: promotionForm.bundleDiscountType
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
        selectedItem: '',
        selectedProducts: [],
        bundleProducts: [],
        minQtyBundle: 1,
        maxQtyBundle: 999,
        bundleDiscount: 0,
        bundleDiscountType: 'percentage'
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

  // Handler untuk memilih produk
  const handleSelectProduct = (product: {id: string, name: string, sku: string, quantity: number, discount: number}) => {
    setPromotionForm(prev => ({
      ...prev,
      selectedProducts: [...prev.selectedProducts, product]
    }));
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
              <div className="text-2xl font-bold">{formatIDR(statistics.totalDiscountAmount)}</div>
              <div className="text-xs text-gray-500">dari {statistics.totalDiscountCount || 0} transaksi</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
              <CardTitle className="text-sm font-medium">Rata-rata Diskon</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{formatIDR((statistics.totalDiscountAmount || 0) / (statistics.totalDiscountCount || 1))}</div>
              <div className="text-xs text-gray-500">per transaksi</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
              <CardTitle className="text-sm font-medium">Voucher Terpopuler</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{statistics.topVoucherCode?.code || '-'}</div>
              <div className="text-xs text-gray-500">{statistics.topVoucherCode?.usageCount || 0} kali digunakan</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
              <CardTitle className="text-sm font-medium">Konversi</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{statistics?.conversionRate ? `${0.15.toFixed(1)}%` : '0%'}</div>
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
            <TabsList className="grid grid-cols-3 bg-gray-100 rounded-lg p-0.5 w-96">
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
              <TabsTrigger 
                value="usage-history" 
                className="text-xs py-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white"
              >
                <FaChartLine className="mr-1.5 text-xs" /> Riwayat
              </TabsTrigger>
            </TabsList>
            
            <div className="flex items-center gap-2">              
              {/* Add Button that changes based on active tab */}
              {activeTab === 'vouchers' ? (
                <Button 
                  size="sm" 
                  className="text-xs flex items-center gap-1 bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500"
                  onClick={() => setIsAddVoucherOpen(true)}
                >
                  <FaPlus className="w-3 h-3" />
                  <span>Tambah Voucher</span>
                </Button>
              ) : (
                <Button 
                  size="sm" 
                  className="text-xs flex items-center gap-1 bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500"
                  onClick={() => setIsAddPromotionOpen(true)}
                >
                  <FaPlus className="w-3 h-3" />
                  <span>Tambah Promosi</span>
                </Button>
              )}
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
                    status: 'active',
                    buyQuantity: 0,
                    getQuantity: 0,
                    applyTo: 'all',
                    selectedItem: '',
                    selectedProducts: [],
                    bundleProducts: [],
                    minQtyBundle: 1,
                    maxQtyBundle: 999,
                    bundleDiscount: 0,
                    bundleDiscountType: 'percentage'
                  });
                }
              }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="text-xs flex items-center gap-1 bg-gradient-to-r from-red-500 to-orange-400 text-white" onClick={() => setIsAddPromotionOpen(true)} style={{display: 'none'}}>
                    <FaPlus className="w-3 h-3" />
                    <span>Tambah Promosi</span>
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="w-[450px] max-w-[90vw] h-[95vh] max-h-[800px] overflow-hidden rounded-xl border border-gray-200 shadow-xl flex flex-col p-0 mx-auto my-auto">
                  {/* Decorative top header with gradient */}
                  <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-r from-red-500 to-orange-400 z-0">
                    <div className="absolute -bottom-6 -right-6 w-12 h-12 rounded-full bg-white/20"></div>
                    <div className="absolute -bottom-3 -left-3 w-8 h-8 rounded-full bg-white/10"></div>
                  </div>
                  
                  <DialogHeader className="relative z-10 pt-4 pb-2 px-6">
                    <DialogTitle className="text-lg font-semibold text-white">
                      {isEditPromotionOpen ? 'Edit Promosi' : 'Tambah Promosi Baru'}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-white/90">
                      Isi data berikut untuk {isEditPromotionOpen ? 'memperbarui' : 'membuat'} promosi diskon
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="bg-white relative z-10 rounded-t-2xl -mt-2 px-6 pt-4 pb-5 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-1 gap-4">
                      {/* Column 1 */}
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
                            <option value="bundle">Bundling Produk</option>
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
                        
                        {/* Product Selection Type UI - Display when category is selected */}
                        {promotionForm.applyTo === 'category' && (
                          <div className="space-y-3 mt-3 bg-orange-50 p-3 rounded-md border border-orange-100">
                            <h4 className="text-xs font-medium text-orange-700 flex items-center">
                              <FaTags className="h-3 w-3 mr-1" /> Pilih Kategori Produk
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {categories.map((category: any) => (
                                <button
                                  key={category.id}
                                  type="button"
                                  onClick={() => {
                                    const newCategories = [...promotionForm.productCategories];
                                    if (newCategories.includes(category.id)) {
                                      const index = newCategories.indexOf(category.id);
                                      newCategories.splice(index, 1);
                                    } else {
                                      newCategories.push(category.id);
                                    }
                                    setPromotionForm({
                                      ...promotionForm,
                                      productCategories: newCategories
                                    });
                                  }}
                                  className={`px-2 py-1 rounded-full text-xs ${promotionForm.productCategories.includes(category.id) 
                                    ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' 
                                    : 'bg-white text-gray-800 border border-gray-200 hover:bg-gray-50'}`}
                                >
                                  {category.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* Product Selection Type UI - Display when product is selected */}
                        {promotionForm.applyTo === 'product' && (
                          <div className="space-y-3 mt-3 bg-red-50 p-3 rounded-md border border-red-100">
                            <h4 className="text-xs font-medium text-red-700 flex items-center justify-between">
                              <span className="flex items-center">
                                <FaBox className="h-3 w-3 mr-1" /> Pilih Produk Spesifik
                              </span>
                              <button 
                                type="button" 
                                className="text-xs flex items-center gap-1 text-red-600 hover:text-red-700"
                                onClick={() => setShowProductSelector(true)}
                              >
                                <FaPlus className="h-3 w-3" /> Tambah Produk
                              </button>
                            </h4>
                            <div className="border border-gray-200 rounded-md overflow-hidden bg-white">
                              {promotionForm.selectedProducts.length === 0 ? (
                                <div className="p-3 text-center text-xs text-gray-500">
                                  Belum ada produk yang dipilih
                                </div>
                              ) : (
                                <div className="divide-y divide-gray-200">
                                  {promotionForm.selectedProducts.map((product, index) => (
                                    <div key={product.id} className="p-2 flex items-center gap-2 text-xs">
                                      <div className="flex-1">
                                        <div className="font-medium">{product.name}</div>
                                        <div className="text-gray-500 text-[10px]">{product.sku}</div>
                                      </div>
                                      <div className="w-20">
                                        <Input 
                                          type="number" 
                                          className="h-6 text-xs"
                                          min="1"
                                          value={product.quantity}
                                          onChange={(e) => {
                                            const newValue = parseInt(e.target.value) || 1;
                                            const updatedProducts = [...promotionForm.selectedProducts];
                                            updatedProducts[index].quantity = newValue;
                                            setPromotionForm({
                                              ...promotionForm,
                                              selectedProducts: updatedProducts
                                            });
                                          }}
                                          placeholder="Min. Qty"
                                        />
                                      </div>
                                      <button 
                                        type="button"
                                        className="text-gray-400 hover:text-red-500"
                                        onClick={() => {
                                          const updatedProducts = promotionForm.selectedProducts.filter((_, i) => i !== index);
                                          setPromotionForm({
                                            ...promotionForm,
                                            selectedProducts: updatedProducts
                                          });
                                        }}
                                      >
                                        <FaTrash className="h-3 w-3" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        
                        {/* Product Bundling fields */}
                        {promotionForm.discountType === 'bundle' && (
                          <div className="space-y-3 mt-3 bg-red-50 p-3 rounded-md border border-red-100">
                            <h4 className="text-xs font-medium text-red-700 flex items-center">
                              <FaBoxes className="h-3 w-3 mr-1" /> Pengaturan Bundling Produk
                            </h4>
                            
                            {/* Bundle limits */}
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label htmlFor="minQtyBundle" className="text-xs font-medium text-gray-700">Min. Quantity</label>
                                <Input 
                                  id="minQtyBundle"
                                  type="number" 
                                  value={promotionForm.minQtyBundle} 
                                  onChange={handlePromotionFormChange}
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <label htmlFor="maxQtyBundle" className="text-xs font-medium text-gray-700">Maks. Quantity</label>
                                <Input 
                                  id="maxQtyBundle"
                                  type="number" 
                                  value={promotionForm.maxQtyBundle} 
                                  onChange={handlePromotionFormChange}
                                  className="h-8 text-xs"
                                />
                              </div>
                            </div>
                            
                            {/* Bundle discount */}
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label htmlFor="bundleDiscountType" className="text-xs font-medium text-gray-700">Tipe Diskon Bundle</label>
                                <select 
                                  id="bundleDiscountType"
                                  className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 px-2"
                                  value={promotionForm.bundleDiscountType}
                                  onChange={handlePromotionFormChange}
                                >
                                  <option value="percentage">Persentase (%)</option>
                                  <option value="fixed">Nominal Tetap (Rp)</option>
                                </select>
                              </div>
                              <div className="space-y-1">
                                <label htmlFor="bundleDiscount" className="text-xs font-medium text-gray-700">Nilai Diskon Bundle</label>
                                <Input 
                                  id="bundleDiscount"
                                  type="number" 
                                  value={promotionForm.bundleDiscount} 
                                  onChange={handlePromotionFormChange}
                                  className="h-8 text-xs"
                                />
                              </div>
                            </div>
                            
                            {/* Product selection */}
                            <div className="space-y-1 mt-2">
                              <label className="text-xs font-medium text-gray-700 flex items-center justify-between">
                                <span>Produk dalam Bundle</span>
                                <button 
                                  type="button" 
                                  className="text-xs flex items-center gap-1 text-red-600 hover:text-red-700"
                                  onClick={() => {
                                    // Open product selector modal or dropdown here
                                    // For simplicity, we'll just add a sample product to the bundle
                                    if (products.length > 0) {
                                      const newBundleProducts = [...promotionForm.bundleProducts];
                                      const randomProduct = products[Math.floor(Math.random() * products.length)];
                                      
                                      // Check if product already exists in bundle
                                      if (!newBundleProducts.some(p => p.id === randomProduct.id)) {
                                        newBundleProducts.push({
                                          id: randomProduct.id,
                                          quantity: 1,
                                          discount: 0
                                        });
                                        
                                        setPromotionForm({
                                          ...promotionForm,
                                          bundleProducts: newBundleProducts
                                        });
                                      }
                                    }
                                  }}
                                >
                                  <FaPlus className="h-3 w-3" /> Tambah Produk
                                </button>
                              </label>
                              
                              {/* Product list in bundle */}
                              <div className="mt-2 border border-gray-200 rounded-md overflow-hidden">
                                {promotionForm.bundleProducts.length === 0 ? (
                                  <div className="p-3 text-center text-xs text-gray-500">
                                    Belum ada produk dalam bundle
                                  </div>
                                ) : (
                                  <div className="divide-y divide-gray-200">
                                    {promotionForm.bundleProducts.map((bundleProduct, index) => {
                                      const product = products.find(p => p.id === bundleProduct.id);
                                      return (
                                        <div key={bundleProduct.id} className="p-2 flex items-center gap-2 text-xs">
                                          <div className="flex-1">
                                            <div className="font-medium">{product?.name || 'Produk tidak ditemukan'}</div>
                                            <div className="text-gray-500 text-[10px]">{product?.sku} · Stock: {product?.stock || 0}</div>
                                          </div>
                                          <div className="w-20">
                                            <Input 
                                              type="number" 
                                              className="h-6 text-xs"
                                              min="1"
                                              value={bundleProduct.quantity}
                                              onChange={(e) => {
                                                const newValue = parseInt(e.target.value) || 1;
                                                const updatedProducts = [...promotionForm.bundleProducts];
                                                updatedProducts[index].quantity = newValue;
                                                setPromotionForm({
                                                  ...promotionForm,
                                                  bundleProducts: updatedProducts
                                                });
                                              }}
                                            />
                                          </div>
                                          <button 
                                            type="button"
                                            className="text-gray-400 hover:text-red-500"
                                            onClick={() => {
                                              const updatedProducts = promotionForm.bundleProducts.filter((_, i) => i !== index);
                                              setPromotionForm({
                                                ...promotionForm,
                                                bundleProducts: updatedProducts
                                              });
                                            }}
                                          >
                                            <FaTrash className="h-3 w-3" />
                                          </button>
                                        </div>
                                      );
                                    })}
                    <TableRow className="bg-gray-50">
                      <TableCell colSpan={4} className="font-semibold">Total</TableCell>
                      <TableCell className="font-semibold">
                        {usageFilter.promoType === 'all' ? 'Semua Tipe' : 
                          usageFilter.promoType === 'voucher' ? 'Voucher' : 'Promosi'}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatIDR(promoUsageHistory
                          .filter(usage => {
                            // Filter berdasarkan tipe
                            if (usageFilter.promoType !== 'all' && usage.type !== usageFilter.promoType) {
                              return false;
                            }
                            
                            // Filter berdasarkan tanggal
                            if (usageFilter.startDate && new Date(usage.transactionDate) < new Date(usageFilter.startDate)) {
                              return false;
                            }
                            
                            if (usageFilter.endDate && new Date(usage.transactionDate) > new Date(usageFilter.endDate)) {
                              return false;
                            }
                            
                            return true;
                          })
                          .reduce((total, item) => total + item.discountAmount, 0))}
                      </TableCell>
                    </TableRow>
                                  </div>
                                )}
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
                      
                      {/* Column 2 - First part */}
                      {/* Column 2 */}
                      <div className="space-y-3">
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
                            status: 'active',
                            buyQuantity: 0,
                            getQuantity: 0,
                            applyTo: 'all',
                            selectedItem: '',
                            selectedProducts: [],
                            bundleProducts: [],
                            minQtyBundle: 1,
                            maxQtyBundle: 999,
                            bundleDiscount: 0,
                            bundleDiscountType: 'percentage'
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
                        className="text-xs h-9 px-6 bg-gradient-to-r from-red-500 to-orange-400"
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
          
          {/* Tab Riwayat Penggunaan Promo */}
          <TabsContent value="usage-history" className="px-4 py-3">
            <div className="space-y-4">
              {/* Ringkasan Total */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <Card className="border border-gray-200 shadow-sm">
                  <CardHeader className="pb-2 pt-3 px-4 bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
                    <CardTitle className="text-sm font-medium">Total Penggunaan</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-3 pb-3 px-4">
                    <div className="text-2xl font-bold">{formatIDR(promoUsageHistory.reduce((acc, curr) => acc + curr.discountAmount, 0))}</div>
                    <div className="text-xs text-gray-500">{promoUsageHistory.length} transaksi</div>
                  </CardContent>
                </Card>
                
                <Card className="border border-gray-200 shadow-sm">
                  <CardHeader className="pb-2 pt-3 px-4 bg-blue-600 text-white rounded-t-lg">
                    <CardTitle className="text-sm font-medium">Total Voucher</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-3 pb-3 px-4">
                    <div className="text-2xl font-bold">
                      {formatIDR(promoUsageHistory
                        .filter(usage => usage.type === 'voucher')
                        .reduce((acc, curr) => acc + curr.discountAmount, 0))}
                    </div>
                    <div className="text-xs text-gray-500">
                      {promoUsageHistory.filter(usage => usage.type === 'voucher').length} transaksi
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border border-gray-200 shadow-sm">
                  <CardHeader className="pb-2 pt-3 px-4 bg-green-600 text-white rounded-t-lg">
                    <CardTitle className="text-sm font-medium">Total Promosi</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-3 pb-3 px-4">
                    <div className="text-2xl font-bold">
                      {formatIDR(promoUsageHistory
                        .filter(usage => usage.type === 'promotion')
                        .reduce((acc, curr) => acc + curr.discountAmount, 0))}
                    </div>
                    <div className="text-xs text-gray-500">
                      {promoUsageHistory.filter(usage => usage.type === 'promotion').length} transaksi
                    </div>
                  </CardContent>
                </Card>
              </div>
              {/* Filter Section */}
              <div className="bg-white rounded-lg border border-gray-200 p-3 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">Tipe Promo</label>
                    <select
                      className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                      value={usageFilter.promoType as string}
                      onChange={(e) => setUsageFilter(prev => ({ ...prev, promoType: e.target.value as any }))}
                    >
                      <option value="all">Semua Tipe</option>
                      <option value="voucher">Voucher</option>
                      <option value="promotion">Promosi</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">Tanggal Mulai</label>
                    <Input
                      type="date"
                      className="text-xs h-8"
                      value={usageFilter.startDate}
                      onChange={(e) => setUsageFilter(prev => ({ ...prev, startDate: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">Tanggal Akhir</label>
                    <Input
                      type="date"
                      className="text-xs h-8"
                      value={usageFilter.endDate}
                      onChange={(e) => setUsageFilter(prev => ({ ...prev, endDate: e.target.value }))}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">Pelanggan</label>
                    <select
                      className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                      value={usageFilter.customerId || ''}
                      onChange={(e) => setUsageFilter(prev => ({ ...prev, customerId: e.target.value || undefined }))}
                    >
                      <option value="">Semua Pelanggan</option>
                      {customers.map(cust => (
                        <option key={cust.id} value={cust.id}>{cust.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">Kasir/Karyawan</label>
                    <select
                      className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                      value={usageFilter.employeeId || ''}
                      onChange={(e) => setUsageFilter(prev => ({ ...prev, employeeId: e.target.value || undefined }))}
                    >
                      <option value="">Semua Karyawan</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">Cabang/Toko</label>
                    <select
                      className="w-full text-xs h-8 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent px-2"
                      value={usageFilter.storeId || ''}
                      onChange={(e) => setUsageFilter(prev => ({ ...prev, storeId: e.target.value || undefined }))}
                    >
                      <option value="">Semua Toko</option>
                      {stores.map(store => (
                        <option key={store.id} value={store.id}>{store.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <Button 
                      type="button" 
                      size="sm"
                      className="w-full h-8 text-xs bg-gradient-to-r from-red-500 to-orange-400"
                      onClick={fetchUsageHistory}
                      disabled={isLoadingUsageHistory}
                    >
                      {isLoadingUsageHistory ? (
                        <FaClock className="mr-1 animate-spin" size={12} />
                      ) : (
                        <FaFilter className="mr-1" size={12} />
                      )}
                      {isLoadingUsageHistory ? 'Loading...' : 'Filter'}
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Table Riwayat Penggunaan */}
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead>Transaksi</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Pelanggan</TableHead>
                      <TableHead>Tipe</TableHead>
                      <TableHead>Kode/Nama Promo</TableHead>
                      <TableHead className="text-right">Nilai Diskon</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoadingUsageHistory ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-sm text-gray-500">
                          <FaClock className="animate-spin inline-block mr-2" size={14} />
                          Memuat data riwayat penggunaan...
                        </TableCell>
                      </TableRow>
                    ) : promoUsageHistory.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-sm text-gray-500">
                          <FaExclamationTriangle className="text-amber-500 inline-block mr-2" size={14} />
                          Tidak ada riwayat penggunaan promo sesuai filter yang dipilih
                        </TableCell>
                      </TableRow>
                    ) : promoUsageHistory
                      .map(usage => (
                        <TableRow 
                          key={usage.id}
                          className="hover:bg-orange-50 cursor-pointer"
                          onClick={() => {
                            // Show transaction details in a modal
                            toast({
                              title: `Detail Transaksi ${usage.transactionId}`,
                              description: `Menampilkan detail transaksi dengan ${usage.type === 'voucher' ? 'voucher' : 'promosi'}: ${usage.name}`,
                            });
                          }}
                        >
                          <TableCell className="font-medium">{usage.transactionId}</TableCell>
                          <TableCell>{new Date(usage.transactionDate).toLocaleDateString('id-ID')}</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <FaUserAlt className="mr-2 text-gray-400" size={12} />
                              <span>{usage.customerName}</span>
                            </div>
                            {usage.storeName && (
                              <div className="text-xs text-gray-500 flex items-center mt-1">
                                <FaStore className="mr-1" size={10} />
                                {usage.storeName}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge className={usage.type === 'voucher' ? 'bg-blue-100 text-blue-800 hover:bg-blue-100' : 'bg-green-100 text-green-800 hover:bg-green-100'} variant="outline">
                              {usage.type === 'voucher' ? 'Voucher' : 'Promosi'}
                            </Badge>
                            {usage.employeeName && (
                              <div className="text-xs text-gray-500 mt-1">Kasir: {usage.employeeName}</div>
                            )}
                          </TableCell>
                          <TableCell>
                            {usage.type === 'voucher' ? (
                              <div>
                                <span className="font-medium">{usage.code}</span>
                                <span className="text-gray-500 text-xs block">{usage.name}</span>
                              </div>
                            ) : (
                              <span>{usage.name}</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="font-medium text-green-700">{formatIDR(usage.discountAmount)}</div>
                            <div className="text-xs text-gray-500 flex items-center justify-end mt-1">
                              <FaMoneyBillWave className="mr-1" size={10} />
                              Transaksi
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      {/* Product Selector Modal */}
      <ProductSelectorModal 
        isOpen={showProductSelector}
        onClose={() => setShowProductSelector(false)}
        products={products}
        categories={categories}
        onProductSelect={handleSelectProduct}
        selectedProducts={promotionForm.selectedProducts}
      />
    </PosLayout>
  );
};

// Type for product selector props
interface ProductSelectorModalProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  products: Array<any>;
  categories: Array<{id: string, name: string, code: string}>;
  onProductSelect: (product: {id: string, name: string, sku: string, quantity: number, discount: number}) => void;
  selectedProducts: Array<{id: string, name: string, sku: string, quantity: number, discount: number}>;
}

// Component for product selection modal
interface ProductSelectorModalProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  products: Array<ExtendedProduct>;
  categories: Array<{id: string, name: string, code: string}>;
  onProductSelect: (product: {id: string, name: string, sku: string, quantity: number, discount: number}) => void;
  selectedProducts: Array<{id: string, name: string, sku: string, quantity: number, discount: number}>;
}

const ProductSelectorModal = ({ isOpen, onClose, products, categories, onProductSelect, selectedProducts }: ProductSelectorModalProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState<{[key: string]: boolean}>({});
  
  // Initialize selected items from props
  useEffect(() => {
    const initialSelected: {[key: string]: boolean} = {};
    selectedProducts.forEach(prod => {
      initialSelected[prod.id] = true;
    });
    setSelectedItems(initialSelected);
  }, [selectedProducts]);
  
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.categoryId === categoryFilter;
    return matchesSearch && matchesCategory;
  });
  
  const handleCheckboxChange = (product: any) => {
    // If product is already in selected products, do nothing
    if (selectedProducts.some(p => p.id === product.id)) return;
    
    // Add the product to selected products
    onProductSelect({
      id: product.id,
      name: product.name,
      sku: product.sku,
      quantity: 1,
      discount: 0
    });
    
    // Update local state
    setSelectedItems(prev => ({
      ...prev,
      [product.id]: true
    }));
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[450px] max-w-[90vw] h-[95vh] max-h-[800px] overflow-hidden rounded-xl border border-gray-200 shadow-xl flex flex-col p-0 mx-auto my-auto">
        {/* Decorative top header with gradient */}
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-r from-red-500 to-orange-400 z-0">
          <div className="absolute -bottom-6 -right-6 w-12 h-12 rounded-full bg-white/20"></div>
          <div className="absolute -bottom-3 -left-3 w-8 h-8 rounded-full bg-white/10"></div>
        </div>
        
        <DialogHeader className="relative z-10 pt-4 pb-2 px-6">
          <DialogTitle className="text-lg font-semibold text-white">
            Pilih Produk untuk Promosi
          </DialogTitle>
          <DialogDescription className="text-sm text-white/90">
            Cari dan centang produk yang akan ditambahkan ke promosi.
          </DialogDescription>
        </DialogHeader>
        
        <div className="bg-white relative z-10 rounded-t-2xl -mt-2 px-6 pt-4 pb-5 flex-1 flex flex-col overflow-hidden">
          {/* Search and filter */}
          <div className="grid grid-cols-1 gap-3 mb-3">
            <div className="w-full">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Cari produk berdasarkan nama atau SKU..."
                  className="pl-9 h-9 text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div>
              <select
                className="w-full rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent px-2 h-9 text-sm"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">Semua Kategori</option>
                {categories.map((category: any) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Products list with checkbox selection */}
          <div className="flex-1 overflow-auto border rounded-lg">
            <Table>
              <TableHeader className="sticky top-0 bg-white z-10">
                <TableRow className="bg-gray-50 border-b">
                  <TableHead className="w-16 text-center">Pilih</TableHead>
                  <TableHead>Nama Produk</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Stok</TableHead>
                  <TableHead className="text-right">Harga</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4 text-sm text-gray-500">
                      Tidak ada produk yang sesuai dengan pencarian
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product: any) => {
                    const isSelected = selectedProducts.some((p: any) => p.id === product.id);
                    const category = categories.find((c: any) => c.id === product.categoryId);
                    
                    return (
                      <TableRow key={product.id} className={isSelected ? 'bg-orange-50 hover:bg-orange-100' : 'hover:bg-gray-50'} 
                        onClick={() => !isSelected && handleCheckboxChange(product)}>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleCheckboxChange(product)}
                              disabled={isSelected}
                              className="h-5 w-5 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                            />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-sm">{product.name}</TableCell>
                        <TableCell className="text-sm">{product.sku}</TableCell>
                        <TableCell className="text-sm">{category?.name || '-'}</TableCell>
                        <TableCell className="text-right text-sm">{product.stock || 0}</TableCell>
                        <TableCell className="text-right text-sm">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.prices?.['default'] || 0)}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
        
        <DialogFooter className="sticky bottom-0 bg-white border-t border-gray-100 px-4 py-3 mt-0">
          <div className="flex w-full justify-between items-center">
            <div className="text-sm font-medium text-gray-700">
              {selectedProducts.length} produk dipilih
            </div>
            <Button
              type="button"
              className="bg-gradient-to-r from-red-500 to-orange-400 px-6 h-9"
              onClick={() => onClose(false)}
            >
              Selesai
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PromoPage;
