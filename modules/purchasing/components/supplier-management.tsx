import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter 
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion'
import { 
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { 
  Tabs, TabsContent, TabsList, TabsTrigger 
} from '@/components/ui/tabs'
import { 
  FaHandshake, FaPlus, FaEdit, FaTrash, FaPhone, FaMapMarkerAlt, 
  FaFileContract, FaExclamationCircle, FaChartLine, FaHistory, 
  FaInfoCircle, FaListAlt, FaBoxOpen, FaArrowUp, FaArrowDown, 
  FaPercent, FaBoxes, FaCalendarAlt, FaGlobeAsia, FaIndustry, 
  FaTag, FaExchangeAlt, FaShippingFast 
} from 'react-icons/fa';
import { useToast } from '@/components/ui/use-toast'
import axios from 'axios'
import { format, subDays } from 'date-fns'

// Define supplier type
interface Supplier {
  id: string;
  name: string;
  address?: string;
  contact?: string;
  email?: string;
  terms?: string;
  status?: 'active' | 'inactive';
  lastOrder?: string;
  creditLimit?: number;
  remainingCredit?: number;
  products?: SupplierProduct[];
}

// Define supplier product type
interface SupplierProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  currentPrice: number;
  lastUpdated: string;
  priceHistory: PriceHistoryItem[];
  inStock?: boolean;
  minOrder?: number;
  leadTime?: number; // in days
}

// Define price history item
interface PriceHistoryItem {
  price: number;
  date: string;
  changePercentage?: number;
  reason?: string;
}

// Mock data for suppliers - will be replaced with API data when available
const mockSuppliers: Supplier[] = [
  { 
    id: "sup001", 
    name: "PT Kimia Farma", 
    address: "Jl. Veteran No. 45, Jakarta", 
    contact: "021-5555-1234", 
    email: "order@kimiafarma.co.id",
    terms: "Net 30", 
    status: "active" as const, 
    lastOrder: "2025-05-01",
    creditLimit: 50000000,
    remainingCredit: 35000000,
    products: [
      {
        id: "prod001",
        name: "Paracetamol 500mg",
        sku: "PCM-500-100",
        category: "Analgesik",
        currentPrice: 150000,
        lastUpdated: "2025-04-15",
        priceHistory: [
          { price: 150000, date: "2025-04-15", changePercentage: 0, reason: "Harga awal" },
          { price: 145000, date: "2025-03-10", changePercentage: -3.33, reason: "Promo kuartal pertama" },
          { price: 140000, date: "2025-02-05", changePercentage: -3.45, reason: "Diskon volume besar" },
          { price: 135000, date: "2025-01-20", changePercentage: -3.57, reason: "Harga kompetitif awal tahun" },
          { price: 130000, date: "2024-12-10", changePercentage: -3.70, reason: "Promo akhir tahun" }
        ],
        inStock: true,
        minOrder: 50,
        leadTime: 3
      },
      {
        id: "prod002",
        name: "Amoxicillin 500mg",
        sku: "AMX-500-100",
        category: "Antibiotik",
        currentPrice: 250000,
        lastUpdated: "2025-05-01",
        priceHistory: [
          { price: 250000, date: "2025-05-01", changePercentage: 4.17, reason: "Kenaikan bahan baku" },
          { price: 240000, date: "2025-03-20", changePercentage: 0, reason: "Penyesuaian harga supplier" },
          { price: 235000, date: "2025-02-15", changePercentage: -2.08, reason: "Diskon untuk pelanggan tetap" },
          { price: 230000, date: "2025-01-10", changePercentage: 0, reason: "Harga standar awal tahun" }
        ],
        inStock: true,
        minOrder: 30,
        leadTime: 5
      },
      {
        id: "prod003",
        name: "Cetirizine 10mg",
        sku: "CTZ-10-100",
        category: "Antihistamin",
        currentPrice: 180000,
        lastUpdated: "2025-04-25",
        priceHistory: [
          { price: 180000, date: "2025-04-25", changePercentage: 5.88, reason: "Penyesuaian harga pasar" },
          { price: 170000, date: "2025-03-15", changePercentage: 0, reason: "Harga stabil" },
          { price: 165000, date: "2025-02-01", changePercentage: -2.94, reason: "Promo musim hujan" },
          { price: 160000, date: "2025-01-05", changePercentage: 0, reason: "Harga awal tahun" }
        ],
        inStock: true,
        minOrder: 40,
        leadTime: 4
      }
    ]
  },

  { 
    id: "sup002", 
    name: "PT Indofarma Global", 
    address: "Jl. Mangga Dua Raya No. 12, Jakarta", 
    contact: "021-5555-5678", 
    email: "sales@indofarmaglobal.co.id",
    terms: "Net 15", 
    status: "active" as const, 
    lastOrder: "2025-05-10",
    creditLimit: 75000000,
    remainingCredit: 25000000
  },
  { 
    id: "sup003", 
    name: "PT Kalbe Farma", 
    address: "Jl. Jenderal Sudirman Kav. 25, Jakarta", 
    contact: "021-5555-9012", 
    email: "procurement@kalbefarma.co.id",
    terms: "Net 45", 
    status: "active" as const, 
    lastOrder: "2025-04-25",
    creditLimit: 100000000,
    remainingCredit: 60000000
  },
  { 
    id: "sup005", 
    name: "PT Dexa Medica", 
    address: "Jl. Jenderal Ahmad Yani No. 7, Palembang", 
    contact: "0711-5555-7890", 
    email: "purchase@dexamedica.co.id",
    terms: "Net 60", 
    status: "inactive" as const, 
    lastOrder: "2025-03-15",
    creditLimit: 60000000,
    remainingCredit: 10000000
  },
  { 
    id: "sup004", 
    name: "PT Sanbe Farma", 
    address: "Jl. Imam Bonjol No. 31, Bandung", 
    contact: "022-5555-3456", 
    email: "order@sanbefarma.co.id",
    terms: "Net 30", 
    status: "active" as const, 
    lastOrder: "2025-05-05",
    creditLimit: 80000000,
    remainingCredit: 45000000
  },
];

export function SupplierManagement() {
  const { toast } = useToast();
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>(suppliers);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  // Load mock data first, then try to fetch from API (Data Mock First pattern)
  useEffect(() => {
    // Initialize with mock data immediately for better UX
    setSuppliers(mockSuppliers);
    setIsLoading(false);
    
    // Then try to fetch real data from API
    const fetchSuppliers = async () => {
      try {
        const response = await axios.get('/api/inventory/suppliers');
        
        if (response.data && response.data.success && Array.isArray(response.data.data)) {
          setSuppliers(response.data.data);
          setIsError(false);
        } else if (response.data && Array.isArray(response.data)) {
          setSuppliers(response.data);
          setIsError(false);
        } else {
          // If response format is unexpected, use mock data
          console.warn('Unexpected API response format, using mock data');
          // We're already using mock data, so no need to set it again
        }
      } catch (error) {
        // Properly log error with details
        console.error('Error fetching suppliers:', error);
        setIsError(true);
      } finally {
        setIsLoading(false);
      }
    };
    
    // Fetch with slight delay to allow UI to render with mock data first
    const timeoutId = setTimeout(fetchSuppliers, 300);
    return () => clearTimeout(timeoutId);
  }, [toast]);
  
  // Filter suppliers when search query changes
  useEffect(() => {
    if (!searchQuery) {
      setFilteredSuppliers(suppliers);
      return;
    }
    
    const lowercaseQuery = searchQuery.toLowerCase();
    const filtered = suppliers.filter((supplier) =>
      supplier.name.toLowerCase().includes(lowercaseQuery) ||
      (supplier.address && supplier.address.toLowerCase().includes(lowercaseQuery)) ||
      (supplier.contact && supplier.contact.toLowerCase().includes(lowercaseQuery)) ||
      (supplier.email && supplier.email.toLowerCase().includes(lowercaseQuery))
    );
    
    setFilteredSuppliers(filtered);
  }, [searchQuery, suppliers]);

  // Function to format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  // Function to analyze the reason text and categorize it
  interface ReasonAnalysis {
    category: string;
    icon: React.ReactNode;
    color: string;
    severity: 'low' | 'medium' | 'high';
    tags: string[];
    actionable: boolean;
    suggestion?: string;
  }
  
  const analyzeReason = (reason: string): ReasonAnalysis => {
    const reasonLower = reason.toLowerCase();
    
    // Define key phrase patterns to look for
    const patterns = {
      supplierIncrease: /(supplier|pemasok).*(naik|tingkat|tambah)/i,
      rawMaterial: /(bahan baku|raw material|komponen).*(naik|mahal|langka)/i,
      seasonal: /(musim|seasonal|periode|tahunan)/i,
      promotion: /(promosi|diskon|cashback|potongan)/i,
      exchange: /(kurs|mata uang|exchange rate|dollar|usd|euro)/i,
      shipping: /(ongkos kirim|shipping|freight|biaya pengiriman)/i,
      tax: /(pajak|tax|pph|ppn|bea masuk|cukai)/i,
      bulk: /(volume|kuantitas|jumlah|pesanan besar|bulk)/i,
      competition: /(kompetitor|kompetisi|persaingan|market|pasar)/i,
      quality: /(kualitas|mutu|grade|spesifikasi)/i,
    };
    
    // Determine which category this reason falls into
    if (patterns.supplierIncrease.test(reasonLower)) {
      return {
        category: "Kenaikan Harga Supplier",
        icon: <FaIndustry className="text-red-500" />,
        color: "text-red-600 bg-red-50",
        severity: "high",
        tags: ["supplier", "kenaikan"],
        actionable: true,
        suggestion: "Pertimbangkan untuk mencari alternatif supplier atau negosiasi ulang kontrak."
      };
    } else if (patterns.rawMaterial.test(reasonLower)) {
      return {
        category: "Fluktuasi Bahan Baku",
        icon: <FaBoxes className="text-amber-500" />,
        color: "text-amber-600 bg-amber-50",
        severity: "high",
        tags: ["bahan baku", "harga"],
        actionable: true,
        suggestion: "Pantau tren harga bahan baku dan pertimbangkan penyimpanan stok lebih banyak jika prediksi kenaikan terus."
      };
    } else if (patterns.seasonal.test(reasonLower)) {
      return {
        category: "Faktor Musiman",
        icon: <FaCalendarAlt className="text-blue-500" />,
        color: "text-blue-600 bg-blue-50",
        severity: "medium",
        tags: ["musiman", "periodik"],
        actionable: false
      };
    } else if (patterns.promotion.test(reasonLower)) {
      return {
        category: "Promosi/Diskon",
        icon: <FaTag className="text-green-500" />,
        color: "text-green-600 bg-green-50",
        severity: "low",
        tags: ["promosi", "diskon", "penawaran"],
        actionable: true,
        suggestion: "Manfaatkan periode promosi ini untuk meningkatkan stok."
      };
    } else if (patterns.exchange.test(reasonLower)) {
      return {
        category: "Fluktuasi Nilai Tukar",
        icon: <FaExchangeAlt className="text-purple-500" />,
        color: "text-purple-600 bg-purple-50",
        severity: "medium",
        tags: ["kurs", "nilai tukar"],
        actionable: false
      };
    } else if (patterns.shipping.test(reasonLower)) {
      return {
        category: "Biaya Pengiriman",
        icon: <FaShippingFast className="text-indigo-500" />,
        color: "text-indigo-600 bg-indigo-50",
        severity: "low",
        tags: ["pengiriman", "logistik"],
        actionable: true,
        suggestion: "Evaluasi opsi pengiriman yang lebih ekonomis atau konsolidasi pemesanan."
      };
    } else if (patterns.tax.test(reasonLower)) {
      return {
        category: "Perubahan Pajak/Regulasi",
        icon: <FaGlobeAsia className="text-gray-500" />,
        color: "text-gray-600 bg-gray-50",
        severity: "medium",
        tags: ["pajak", "regulasi"],
        actionable: false
      };
    } else if (patterns.bulk.test(reasonLower)) {
      return {
        category: "Diskon Volume",
        icon: <FaPercent className="text-green-500" />,
        color: "text-green-600 bg-green-50",
        severity: "low",
        tags: ["volume", "kuantitas"],
        actionable: true,
        suggestion: "Pertimbangkan untuk meningkatkan kuantitas pemesanan untuk memperoleh harga yang lebih baik."
      };
    } else if (patterns.competition.test(reasonLower)) {
      return {
        category: "Faktor Kompetisi Pasar",
        icon: <FaGlobeAsia className="text-blue-500" />,
        color: "text-blue-600 bg-blue-50",
        severity: "medium",
        tags: ["kompetisi", "pasar"],
        actionable: false
      };
    } else if (patterns.quality.test(reasonLower)) {
      return {
        category: "Perubahan Kualitas/Spesifikasi",
        icon: <FaArrowUp className="text-amber-500" />,
        color: "text-amber-600 bg-amber-50",
        severity: "medium",
        tags: ["kualitas", "spesifikasi"],
        actionable: false
      };
    } else {
      // Default category if none of the patterns match
      return {
        category: "Lainnya",
        icon: <FaInfoCircle className="text-gray-500" />,
        color: "text-gray-600 bg-gray-100",
        severity: "low",
        tags: ["umum"],
        actionable: false
      };
    }
  };
  
  // Function to show reason analysis tooltip
  const renderReasonWithAnalysis = (reason: string) => {
    const analysis = analyzeReason(reason);
    
    return (
      <div className="flex items-start">
        <span className="mr-2 mt-1">{analysis.icon}</span>
        <div>
          <div className="flex items-center">
            <span className="font-medium">{reason}</span>
          </div>
          <div className="mt-1">
            <span className={`text-xs px-2 py-0.5 rounded-full ${analysis.color}`}>
              {analysis.category}
            </span>
            {analysis.actionable && (
              <span className="ml-2 text-xs text-gray-500 italic">
                <span className="cursor-help underline dotted" title={analysis.suggestion}>Lihat saran</span>
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleViewProducts = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setProductDialogOpen(true);
    setActiveTab('products');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center text-gray-800">
            <FaHandshake className="mr-2 h-6 w-6 text-red-600" />
            Manajemen Supplier
          </h2>
          <p className="text-gray-500 mt-1">
            Kelola data dan informasi supplier untuk memudahkan transaksi pemesanan
          </p>
        </div>
        <Link href="/inventory/master/suppliers" passHref>
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <FaPlus className="mr-2 h-4 w-4" /> Tambah Supplier
          </Button>
        </Link>
      </div>

      {/* Search and filter */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Cari Supplier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-3">
            <Input
              placeholder="Cari berdasarkan nama, id, atau alamat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <div className="flex gap-2">
              <Button variant="outline" className="border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50">
                Semua
              </Button>
              <Button variant="outline" className="border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50">
                Aktif
              </Button>
              <Button variant="outline" className="border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50">
                Tidak Aktif
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Suppliers Table */}
      <Card className="border-red-100 shadow-sm overflow-hidden">
        <CardHeader className="pb-0">
          <CardTitle className="text-lg">Daftar Supplier</CardTitle>
          <CardDescription>
            Total {filteredSuppliers.length} supplier
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-red-100 overflow-hidden">
            <Table>
              <TableHeader className="bg-red-50">
                <TableRow>
                  <TableHead className="w-[300px]">Nama Supplier</TableHead>
                  <TableHead>Kontak</TableHead>
                  <TableHead>Term Pembayaran</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Limit Kredit</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id} className="hover:bg-red-50/30">
                    <TableCell className="font-medium">
                      <div>
                        {supplier.name}
                        <div className="text-xs text-gray-500 flex items-center mt-1">
                          <FaMapMarkerAlt className="mr-1 h-3 w-3" /> {supplier.address || 'Tidak ada alamat'}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="flex items-center">
                          <FaPhone className="mr-1 h-3 w-3 text-gray-500" /> {supplier.contact}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {supplier.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <FaFileContract className="mr-1.5 h-3 w-3 text-orange-500" />{' '}
                        <span>{supplier.terms}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {supplier.status === 'active' ? (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Aktif</Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Tidak Aktif</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div>
                        {formatCurrency(supplier.creditLimit || 0)}
                        <div className="text-xs text-gray-500 mt-1">
                          Sisa: {formatCurrency(supplier.remainingCredit || 0)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-green-500 hover:text-green-600 hover:bg-green-50"
                          onClick={() => handleViewProducts(supplier)}
                        >
                          <FaChartLine className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-500 hover:text-orange-600 hover:bg-orange-50">
                          <FaEdit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50">
                          <FaTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredSuppliers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10">
                      <div className="flex flex-col items-center">
                        <FaExclamationCircle className="h-8 w-8 text-gray-300 mb-2" />
                        <span className="text-gray-500">Tidak ada supplier yang ditemukan</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <div className="text-sm text-gray-500">
            Menampilkan {filteredSuppliers.length} dari {suppliers.length} supplier
          </div>

          {/* Pagination would go here */}
          <div className="flex gap-1">
            <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50 hover:text-red-600">Sebelumnya</Button>
            <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50 hover:text-red-600">Selanjutnya</Button>
          </div>
        </CardFooter>
      </Card>

      {/* Supplier Products and Price History Dialog */}
      <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold flex items-center">
              <FaBoxOpen className="mr-2 text-red-500" />
              {selectedSupplier?.name} - Produk & Riwayat Harga
            </DialogTitle>
            <DialogDescription>
              Informasi produk, harga, dan riwayat perubahan harga dari supplier ini
            </DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white border border-red-100 rounded-lg mb-4">
              <TabsTrigger
                value="products"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md py-2"
              >
                <FaListAlt className="mr-2 h-4 w-4" />
                Daftar Produk
              </TabsTrigger>
              <TabsTrigger
                value="price-history"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md py-2"
              >
                <FaHistory className="mr-2 h-4 w-4" />
                Riwayat Perubahan Harga
              </TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="space-y-4">
              <Card className="border-red-100 shadow-sm">
                <CardContent className="pt-6">
                  <div className="rounded-md border border-red-100 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-red-50">
                        <TableRow>
                          <TableHead>Nama Produk</TableHead>
                          <TableHead>SKU</TableHead>
                          <TableHead>Kategori</TableHead>
                          <TableHead className="text-right">Harga Terkini</TableHead>
                          <TableHead>Update Terakhir</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedSupplier?.products?.map((product) => (
                          <TableRow key={product.id} className="hover:bg-red-50/30">
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>{product.sku}</TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell className="text-right">{formatCurrency(product.currentPrice)}</TableCell>
                            <TableCell>{formatDate(product.lastUpdated)}</TableCell>
                            <TableCell>
                              {product.inStock ? (
                                <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Tersedia</Badge>
                              ) : (
                                <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Tidak Tersedia</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                        {(!selectedSupplier?.products || selectedSupplier.products.length === 0) && (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-10">
                              <div className="flex flex-col items-center">
                                <FaExclamationCircle className="h-8 w-8 text-gray-300 mb-2" />
                                <span className="text-gray-500">Tidak ada produk yang tersedia dari supplier ini</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="price-history" className="space-y-4">
              <Accordion type="single" collapsible className="w-full">
                {selectedSupplier?.products?.map((product) => (
                  <AccordionItem 
                    key={product.id} 
                    value={product.id}
                    className="border border-red-100 rounded-md mb-3 overflow-hidden shadow-sm">
                    <AccordionTrigger className="px-4 py-3 bg-white hover:bg-red-50 group">
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center">
                          <FaInfoCircle className="mr-2 text-orange-500" />
                          <div className="text-left">
                            <div className="font-medium">{product.name} ({product.sku})</div>
                            <div className="text-sm text-gray-500">Kategori: {product.category}</div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end mr-4">
                          <div className="font-medium">{formatCurrency(product.currentPrice)}</div>
                          <div className="text-xs text-gray-500">Update: {formatDate(product.lastUpdated)}</div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="px-4 pb-4 pt-0">
                        <div className="rounded-md border border-red-100 overflow-hidden mt-2">
                          <Table>
                            <TableHeader className="bg-red-50">
                              <TableRow>
                                <TableHead className="w-[180px]">Tanggal Perubahan</TableHead>
                                <TableHead className="text-right">Harga</TableHead>
                                <TableHead className="text-right">Perubahan</TableHead>
                                <TableHead>Keterangan</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {product.priceHistory.map((historyItem, index) => (
                                <TableRow key={index} className="hover:bg-red-50/30">
                                  <TableCell>{formatDate(historyItem.date)}</TableCell>
                                  <TableCell className="text-right">{formatCurrency(historyItem.price)}</TableCell>
                                  <TableCell className="text-right">
                                    {historyItem.changePercentage > 0 ? (
                                      <span className="text-red-600">+{historyItem.changePercentage.toFixed(2)}%</span>
                                    ) : historyItem.changePercentage < 0 ? (
                                      <span className="text-green-600">{historyItem.changePercentage.toFixed(2)}%</span>
                                    ) : (
                                      <span className="text-gray-500">0%</span>
                                    )}
                                  </TableCell>
                                  <TableCell>{renderReasonWithAnalysis(historyItem.reason)}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              {(!selectedSupplier?.products || selectedSupplier.products.length === 0) && (
                <div className="flex flex-col items-center py-10 text-gray-500">
                  <FaExclamationCircle className="h-8 w-8 text-gray-300 mb-2" />
                  <span>Tidak ada data produk yang tersedia dari supplier ini</span>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
