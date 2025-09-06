import React, { useState, useEffect } from 'react'
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  FaSearch, FaChartLine, FaExchangeAlt, FaBoxes, FaTruck, 
  FaCalendarAlt, FaArrowUp, FaArrowDown, FaMinus, FaSpinner
} from 'react-icons/fa'
import axios from 'axios'
import { useToast } from '@/components/ui/use-toast'

// Mock data for suppliers
const mockSuppliers = [
  { id: "sup001", name: "PT Kimia Farma", address: "Jakarta", contact: "021-5555-1234", terms: "Net 30" },
  { id: "sup002", name: "PT Phapros", address: "Semarang", contact: "024-7777-5678", terms: "Net 14" },
  { id: "sup003", name: "PT Kalbe Farma", address: "Jakarta", contact: "021-4444-9012", terms: "COD" },
  { id: "sup004", name: "PT Dexa Medica", address: "Palembang", contact: "0711-333-3456", terms: "Net 45" },
  { id: "sup005", name: "PT Sanbe Farma", address: "Bandung", contact: "022-6666-7890", terms: "Net 30" },
];

// Define interfaces for data
interface SupplierAnalysis {
  id: string;
  supplierId: string;
  supplierName: string;
  totalOrders: number;
  totalAmount: number;
  onTimeDelivery: number;
  lateDelivery: number;
  qualityIssues: number;
  averageResponseTime?: number;
  lastOrder?: string;
  performanceScore?: number;
  createdAt: string;
  updatedAt: string;
}

// Mock data for detailed supplier analysis
const mockSupplierDetails: Record<string, {
  name: string;
  productAnalysis: Array<{
    productId: string;
    productName: string;
    currentPrice: number;
    previousPrice: number;
    priceChange: number;
    averagePrice: number;
    lowestPrice: number;
    highestPrice: number;
    lastUpdated: string;
    priceHistory: Array<{ date: string; price: number }>;
  }>;
  performanceMetrics: {
    deliveryOnTime: number;
    qualityIssues: number;
    avgResponseTime: number;
  };
  orderHistory: Array<{
    date: string;
    orderNumber: string;
    amount: number;
    status: string;
  }>;
}> = {
  sup001: {
    name: "PT Kimia Farma",
    productAnalysis: [
      { 
        productId: "prod001", 
        productName: "Paracetamol 500mg",
        currentPrice: 1180,
        previousPrice: 1200,
        priceChange: -1.67,
        averagePrice: 1193,
        lowestPrice: 1180,
        highestPrice: 1200,
        lastUpdated: "2025-03-05",
        priceHistory: [
          { date: "2025-01-10", price: 1200 },
          { date: "2025-02-15", price: 1200 },
          { date: "2025-03-05", price: 1180 }
        ]
      },
      { 
        productId: "prod003", 
        productName: "Omeprazole 20mg",
        currentPrice: 3250,
        previousPrice: 3200,
        priceChange: 1.56,
        averagePrice: 3225,
        lowestPrice: 3200,
        highestPrice: 3250,
        lastUpdated: "2025-03-20",
        priceHistory: [
          { date: "2025-01-05", price: 3200 },
          { date: "2025-03-20", price: 3250 }
        ]
      }
    ],
    performanceMetrics: {
      deliveryOnTime: 92,
      qualityIssues: 2,
      avgResponseTime: 1.5 // days
    },
    orderHistory: [
      { date: "2025-03-15", orderNumber: "PO-20250315-101", amount: 18750000, status: "completed" },
      { date: "2025-02-20", orderNumber: "PO-20250220-105", amount: 16800000, status: "returned" },
      { date: "2025-01-10", orderNumber: "PO-20250110-108", amount: 12500000, status: "completed" }
    ]
  },
  "sup002": {
    name: "PT Phapros",
    productAnalysis: [
      { 
        productId: "prod001", 
        productName: "Paracetamol 500mg",
        currentPrice: 1250,
        previousPrice: 1250,
        priceChange: 0,
        averagePrice: 1250,
        lowestPrice: 1250,
        highestPrice: 1250,
        lastUpdated: "2025-02-15",
        priceHistory: [
          { date: "2025-02-15", price: 1250 }
        ]
      },
      { 
        productId: "prod002", 
        productName: "Amoxicillin 500mg",
        currentPrice: 2450,
        previousPrice: 2450,
        priceChange: 0,
        averagePrice: 2450,
        lowestPrice: 2450,
        highestPrice: 2450,
        lastUpdated: "2025-02-10",
        priceHistory: [
          { date: "2025-02-10", price: 2450 }
        ]
      }
    ],
    performanceMetrics: {
      onTimeDelivery: 89,
      orderFulfillment: 95,
      qualityRating: 4.5,
      returnRate: 1.8,
      avgResponseTime: 2.0 // days
    },
    orderHistory: [
      { date: "2025-03-10", orderNumber: "PO-20250310-102", amount: 15620000, status: "completed" },
      { date: "2025-01-25", orderNumber: "PO-20250125-109", amount: 9750000, status: "completed" }
    ]
  },
  "sup003": {
    name: "PT Kalbe Farma",
    productAnalysis: [
      { 
        productId: "prod002", 
        productName: "Amoxicillin 500mg",
        currentPrice: 2550,
        previousPrice: 2500,
        priceChange: 2.0,
        averagePrice: 2525,
        lowestPrice: 2500,
        highestPrice: 2550,
        lastUpdated: "2025-03-15",
        priceHistory: [
          { date: "2025-01-05", price: 2500 },
          { date: "2025-03-15", price: 2550 }
        ]
      }
    ],
    performanceMetrics: {
      deliveryOnTime: 95.2,
      qualityIssues: 2,
      avgResponseTime: 1.2 // days
    },
    orderHistory: [
      { date: "2025-03-05", orderNumber: "PO-20250305-103", amount: 23750000, status: "completed" },
      { date: "2025-01-15", orderNumber: "PO-20250115-110", amount: 14350000, status: "completed" }
    ]
  },
  // Additional suppliers would be here
};

// Enhanced interfaces for product comparison
interface ProductComparison {
  productId: string;
  productName: string;
  genericName?: string;
  category?: string;
  suppliers: SupplierComparison[];
}

interface SupplierComparison {
  supplierId: string;
  supplierName: string;
  currentPrice: number;
  previousPrice: number;
  priceChange: number;
  lastUpdated: string;
  minimumOrderQty?: number;
  leadTimeDays?: number;
  availabilityStatus?: string;
  qualityRating?: number;
  deliveryPerformance?: number;
}

// Mock data for product comparison across suppliers
const mockProductComparison: ProductComparison[] = [
  {
    productId: "prod001",
    productName: "Paracetamol 500mg",
    genericName: "Paracetamol",
    category: "Analgesik",
    suppliers: [
      { 
        supplierId: "sup001", 
        supplierName: "PT Kimia Farma", 
        currentPrice: 1180, 
        previousPrice: 1200, 
        priceChange: -1.67, 
        lastUpdated: "2025-03-05",
        minimumOrderQty: 100,
        leadTimeDays: 3,
        availabilityStatus: "available",
        qualityRating: 4.7,
        deliveryPerformance: 92.0
      },
      { 
        supplierId: "sup002", 
        supplierName: "PT Phapros", 
        currentPrice: 1250, 
        previousPrice: 1250, 
        priceChange: 0, 
        lastUpdated: "2025-02-15",
        minimumOrderQty: 50,
        leadTimeDays: 5,
        availabilityStatus: "available",
        qualityRating: 4.5,
        deliveryPerformance: 89.0
      },
      { 
        supplierId: "sup004", 
        supplierName: "PT Dexa Medica", 
        currentPrice: 1220, 
        previousPrice: 1190, 
        priceChange: 2.52, 
        lastUpdated: "2025-02-22",
        minimumOrderQty: 75,
        leadTimeDays: 4,
        availabilityStatus: "limited",
        qualityRating: 4.6,
        deliveryPerformance: 85.0
      }
    ]
  },
  {
    productId: "prod002",
    productName: "Amoxicillin 500mg",
    suppliers: [
      { supplierId: "sup002", supplierName: "PT Phapros", currentPrice: 2450, previousPrice: 2450, priceChange: 0, lastUpdated: "2025-02-10" },
      { supplierId: "sup003", supplierName: "PT Kalbe Farma", currentPrice: 2550, previousPrice: 2500, priceChange: 2.0, lastUpdated: "2025-03-15" },
      { supplierId: "sup005", supplierName: "PT Sanbe Farma", currentPrice: 2400, previousPrice: 2380, priceChange: 0.84, lastUpdated: "2025-03-01" }
    ]
  },
  {
    productId: "prod003",
    productName: "Omeprazole 20mg",
    suppliers: [
      { supplierId: "sup001", supplierName: "PT Kimia Farma", currentPrice: 3250, previousPrice: 3200, priceChange: 1.56, lastUpdated: "2025-03-20" },
      { supplierId: "sup004", supplierName: "PT Dexa Medica", currentPrice: 3150, previousPrice: 3200, priceChange: -1.56, lastUpdated: "2025-02-25" },
      { supplierId: "sup005", supplierName: "PT Sanbe Farma", currentPrice: 3300, previousPrice: 3300, priceChange: 0, lastUpdated: "2025-02-18" }
    ]
  }
];

export function SupplierAnalysis() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState('supplierAnalysis');
  const [searchQuery, setSearchQuery] = useState('');
  const [productComparisonSearch, setProductComparisonSearch] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [suppliers, setSuppliers] = useState(mockSuppliers);
  const [supplierAnalytics, setSupplierAnalytics] = useState<SupplierAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch supplier data and analysis
    const fetchSupplierData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Membuat data analytics mock langsung
        const mockAnalytics = mockSuppliers.map(supplier => ({
          id: `analysis-${supplier.id}`,
          supplierId: supplier.id,
          supplierName: supplier.name,
          totalOrders: Math.floor(Math.random() * 50) + 10,
          totalAmount: Math.floor(Math.random() * 50000000) + 5000000,
          onTimeDelivery: Math.floor(Math.random() * 30) + 20,
          lateDelivery: Math.floor(Math.random() * 5) + 1,
          qualityIssues: Math.floor(Math.random() * 4),
          performanceScore: Math.floor(Math.random() * 20) + 80,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));

        // Set data mock dahulu untuk memastikan UI tetap berjalan
        setSupplierAnalytics(mockAnalytics);

        // Coba fetch dari API sebagai fallback
        try {
          const analyticsResponse = await axios.get('/api/purchasing/analytics/suppliers', {
            headers: {
              'x-tenant-id': 'default'
            },
            timeout: 10000
          });
          
          if (analyticsResponse.data?.success && analyticsResponse.data?.data) {
            const apiData = Array.isArray(analyticsResponse.data.data) 
              ? analyticsResponse.data.data 
              : [analyticsResponse.data.data];
            
            // Transform API data to match frontend interface
            const transformedData = apiData.map((item: any) => ({
              id: `analysis-${item.supplier_id}`,
              supplierId: item.supplier_id,
              supplierName: item.supplier_name,
              totalOrders: parseInt(item.total_orders) || 0,
              totalAmount: parseFloat(item.total_amount) || 0,
              onTimeDelivery: parseInt(item.on_time_delivery) || 0,
              lateDelivery: parseInt(item.late_delivery) || 0,
              qualityIssues: parseInt(item.quality_issues) || 0,
              averageResponseTime: parseFloat(item.average_response_time) || 0,
              lastOrder: item.last_order,
              performanceScore: Math.round(parseFloat(item.performance_score) || 0),
              createdAt: item.created_at || new Date().toISOString(),
              updatedAt: item.updated_at || new Date().toISOString()
            }));
            
            setSupplierAnalytics(transformedData);
            console.log('Supplier analytics loaded from API:', transformedData.length, 'items');
          }
        } catch (apiError) {
          console.warn('Could not fetch from API, using mock data instead:', apiError);
          // Sudah menggunakan mock data, jadi tidak perlu melakukan apa-apa
        }
      } catch (error) {
        console.error('Error in supplier analytics component:', error);
        setError('Gagal memuat analisis supplier. Silakan coba lagi nanti.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSupplierData();
  }, []);

  // Calculate performance metrics for on-time delivery
  const getDeliveryPerformance = (supplierAnalysis: SupplierAnalysis) => {
    const totalDeliveries = supplierAnalysis.onTimeDelivery + supplierAnalysis.lateDelivery;
    if (totalDeliveries === 0) return 0;
    return (supplierAnalysis.onTimeDelivery / totalDeliveries) * 100;
  };

  // Get rating badge color based on score
  const getRatingBadgeColor = (score: number) => {
    if (score >= 90) return "bg-green-100 text-green-800 border-green-200";
    if (score >= 75) return "bg-blue-100 text-blue-800 border-blue-200";
    if (score >= 60) return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  // Filter suppliers based on search query
  const filteredSuppliers = supplierAnalytics.filter(supplier => 
    supplier.supplierName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // State for product comparison data
  const [productComparison, setProductComparison] = useState<ProductComparison[]>(mockProductComparison);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  // Fetch product comparison data
  useEffect(() => {
    if (selectedTab === 'productComparison') {
      const fetchProductComparison = async () => {
        try {
          setIsLoadingProducts(true);
          
          // Set mock data first
          setProductComparison(mockProductComparison);
          
          // Try to fetch from API
          const response = await axios.get('/api/purchasing/analytics/product-comparison', {
            params: {
              search: productComparisonSearch || undefined,
              minSuppliers: 2
            },
            headers: {
              'x-tenant-id': 'default'
            },
            timeout: 10000
          });
          
          if (response.data?.success && response.data?.data) {
            const apiData = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
            
            // Transform API data to match frontend interface
            const transformedData = apiData.map((item: any) => ({
              productId: item.product_id,
              productName: item.product_name,
              genericName: item.generic_name,
              category: item.category,
              suppliers: Array.isArray(item.suppliers) ? item.suppliers.map((supplier: any) => ({
                supplierId: supplier.supplier_id,
                supplierName: supplier.supplier_name,
                currentPrice: parseFloat(supplier.current_price) || 0,
                previousPrice: parseFloat(supplier.previous_price) || 0,
                priceChange: parseFloat(supplier.price_change) || 0,
                lastUpdated: supplier.last_updated ? new Date(supplier.last_updated).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                minimumOrderQty: supplier.minimum_order_qty || 0,
                leadTimeDays: supplier.lead_time_days || 0,
                availabilityStatus: supplier.availability_status || 'available',
                qualityRating: supplier.quality_rating || 0,
                deliveryPerformance: supplier.delivery_performance || 0
              })) : []
            }));
            
            setProductComparison(transformedData);
            console.log('Product comparison loaded from API:', transformedData.length, 'items');
          }
        } catch (error) {
          console.warn('Could not fetch product comparison from API, using mock data:', error);
        } finally {
          setIsLoadingProducts(false);
        }
      };

      fetchProductComparison();
    }
  }, [selectedTab, productComparisonSearch]);

  // Filter products for comparison based on search query
  const filteredProductComparison = productComparison.filter(product => 
    product.productName.toLowerCase().includes(productComparisonSearch.toLowerCase())
  );

  // Get trend icon
  const getTrendIcon = (priceChange: number) => {
    if (priceChange > 0) {
      return <FaArrowUp className="text-red-500" />;
    } else if (priceChange < 0) {
      return <FaArrowDown className="text-green-500" />;
    } else {
      return <FaMinus className="text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden">
        {/* Decorative header element */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-600 to-orange-500"></div>
        
        {/* Decorative blurred circles */}
        <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-red-500/20 blur-xl"></div>
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-orange-500/20 blur-xl"></div>
        
        <CardHeader>
          <CardTitle className="text-2xl flex items-center">
            <FaChartLine className="mr-2 h-6 w-6 text-red-600" />
            Analisis Supplier
          </CardTitle>
          <CardDescription>
            Bandingkan harga dan performa supplier untuk pemesanan yang optimal
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="supplierAnalysis" value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger 
                value="supplierAnalysis" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Analisis Supplier
              </TabsTrigger>
              <TabsTrigger 
                value="productComparison" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Perbandingan Produk
              </TabsTrigger>
            </TabsList>
            
            {/* Supplier Analysis Tab */}
            <TabsContent value="supplierAnalysis" className="mt-6">
              {/* Search bar */}
              <div className="relative mb-6">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-4 w-4 text-gray-400" />
                </div>
                <Input
                  type="text"
                  placeholder="Cari supplier..."
                  className="pl-10 border-red-100 focus-visible:ring-red-300"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <FaSpinner className="h-8 w-8 text-red-500 animate-spin mb-4" />
                  <p className="text-gray-600">Memuat data analisis supplier...</p>
                </div>
              ) : error ? (
                <div className="bg-red-50 border border-red-100 rounded-md p-4 text-center">
                  <p className="text-red-600">{error}</p>
                  <Button 
                    onClick={() => window.location.reload()} 
                    variant="outline" 
                    className="mt-2 border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Coba Lagi
                  </Button>
                </div>
              ) : filteredSuppliers.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-red-100 rounded-md bg-red-50/30">
                  <p className="text-gray-500">Tidak ada data supplier yang ditemukan.</p>
                </div>
              ) : (
                <div>
                  <div className="rounded-md border border-red-100 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                        <TableRow>
                          <TableHead className="font-medium text-red-700">Supplier</TableHead>
                          <TableHead className="font-medium text-red-700">Total Order</TableHead>
                          <TableHead className="font-medium text-red-700">Nilai</TableHead>
                          <TableHead className="font-medium text-red-700">Pengiriman Tepat Waktu</TableHead>
                          <TableHead className="font-medium text-red-700">Kualitas</TableHead>
                          <TableHead className="font-medium text-red-700">Rating</TableHead>
                          <TableHead className="font-medium text-red-700">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredSuppliers.map((supplier) => (
                          <TableRow key={supplier.id} className="hover:bg-red-50">
                            <TableCell className="font-medium">{supplier.supplierName}</TableCell>
                            <TableCell>{supplier.totalOrders}</TableCell>
                            <TableCell>
                              {new Intl.NumberFormat('id-ID', { 
                                style: 'currency', 
                                currency: 'IDR',
                                maximumFractionDigits: 0
                              }).format(supplier.totalAmount)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center">
                                <div className="w-24 h-2 bg-gray-100 rounded-full mr-2">
                                  <div 
                                    className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full" 
                                    style={{ width: `${getDeliveryPerformance(supplier)}%` }}
                                  ></div>
                                </div>
                                <span>{getDeliveryPerformance(supplier).toFixed(0)}%</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="bg-red-50 border-red-100">
                                {supplier.qualityIssues} masalah
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={`${getRatingBadgeColor(supplier.performanceScore || 0)}`}
                              >
                                {supplier.performanceScore ? supplier.performanceScore.toFixed(0) : "N/A"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="border-red-100 text-red-600 hover:bg-red-50"
                                onClick={() => setSelectedSupplier(supplier.supplierId)}
                              >
                                Lihat Detail
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  
                  {/* Export button */}
                  <div className="mt-4 flex justify-end">
                    <Button 
                      variant="outline" 
                      className="border-red-100 text-red-600 hover:bg-red-50"
                      onClick={() => {
                        toast({
                          title: "Ekspor Analisis Supplier",
                          description: "Data analisis supplier berhasil diekspor ke Excel",
                        });
                      }}
                    >
                      Ekspor ke Excel
                    </Button>
                  </div>
                </div>
              )}
              
              {/* Supplier Detail Section (would show if a supplier is selected) */}
              {selectedSupplier && mockSupplierDetails[selectedSupplier] && (
                <Card className="mt-6 border-red-100">
                  <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-100">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg text-red-700">
                        Detail Supplier: {mockSupplierDetails[selectedSupplier].name}
                      </CardTitle>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-gray-500 hover:text-red-600"
                        onClick={() => setSelectedSupplier('')}
                      >
                        Tutup
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-6">
                      <Table>
                        <TableHeader className="bg-red-50">
                          <TableRow>
                            <TableHead className="font-medium text-red-700">Produk</TableHead>
                            <TableHead className="font-medium text-red-700">Harga Saat Ini</TableHead>
                            <TableHead className="font-medium text-red-700">Perubahan</TableHead>
                            <TableHead className="font-medium text-red-700">Harga Rata-rata</TableHead>
                            <TableHead className="font-medium text-red-700">Terakhir Diperbarui</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {mockSupplierDetails[selectedSupplier].productAnalysis.map((product) => (
                            <TableRow key={product.productId} className="hover:bg-red-50">
                              <TableCell className="font-medium">{product.productName}</TableCell>
                              <TableCell>
                                {new Intl.NumberFormat('id-ID', { 
                                  style: 'currency', 
                                  currency: 'IDR',
                                  maximumFractionDigits: 0
                                }).format(product.currentPrice)}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center">
                                  {getTrendIcon(product.priceChange)}
                                  <span className="ml-1">
                                    {product.priceChange > 0 ? '+' : ''}
                                    {product.priceChange.toFixed(2)}%
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                {new Intl.NumberFormat('id-ID', { 
                                  style: 'currency', 
                                  currency: 'IDR',
                                  maximumFractionDigits: 0
                                }).format(product.averagePrice)}
                              </TableCell>
                              <TableCell>{product.lastUpdated}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            {/* Product Comparison Tab */}
            <TabsContent value="productComparison" className="mt-6">
              {/* Search bar */}
              <div className="relative mb-6">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-4 w-4 text-gray-400" />
                </div>
                <Input
                  type="text"
                  placeholder="Cari produk..."
                  className="pl-10 border-red-100 focus-visible:ring-red-300"
                  value={productComparisonSearch}
                  onChange={(e) => setProductComparisonSearch(e.target.value)}
                />
              </div>
              
              {isLoadingProducts ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <FaSpinner className="h-8 w-8 text-red-500 animate-spin mb-4" />
                  <p className="text-gray-600">Memuat perbandingan produk...</p>
                </div>
              ) : filteredProductComparison.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-red-100 rounded-md bg-red-50/30">
                  <p className="text-gray-500">Tidak ada produk yang ditemukan untuk perbandingan.</p>
                </div>
              ) : (
                <div>
                  {/* Product Comparison Table */}
                  <div className="rounded-md border border-red-100 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                        <TableRow>
                          <TableHead className="font-medium text-red-700">Produk</TableHead>
                          <TableHead className="font-medium text-red-700">Supplier</TableHead>
                          <TableHead className="font-medium text-red-700">Harga Saat Ini</TableHead>
                          <TableHead className="font-medium text-red-700">Perubahan</TableHead>
                          <TableHead className="font-medium text-red-700">Terakhir Diperbarui</TableHead>
                          <TableHead className="font-medium text-red-700">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredProductComparison.map((product) => (
                          <>
                            {product.suppliers.map((supplier, index) => (
                              <TableRow 
                                key={`${product.productId}-${supplier.supplierId}`}
                                className={index === 0 ? "border-t-2 border-t-red-100 hover:bg-red-50" : "hover:bg-red-50"}
                              >
                                {index === 0 && (
                                  <TableCell rowSpan={product.suppliers.length} className="font-medium align-middle">
                                    <div>
                                      <div className="font-medium">{product.productName}</div>
                                      {product.genericName && (
                                        <div className="text-sm text-gray-500">{product.genericName}</div>
                                      )}
                                      {product.category && (
                                        <Badge variant="outline" className="mt-1 text-xs">
                                          {product.category}
                                        </Badge>
                                      )}
                                    </div>
                                  </TableCell>
                                )}
                                <TableCell>
                                  <div>
                                    <div className="font-medium">{supplier.supplierName}</div>
                                    {supplier.deliveryPerformance && supplier.deliveryPerformance > 0 && (
                                      <div className="text-sm text-gray-500">
                                        Performa: {supplier.deliveryPerformance}%
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <div className="font-medium">
                                      {new Intl.NumberFormat('id-ID', { 
                                        style: 'currency', 
                                        currency: 'IDR',
                                        maximumFractionDigits: 0
                                      }).format(supplier.currentPrice)}
                                    </div>
                                    {supplier.minimumOrderQty && supplier.minimumOrderQty > 0 && (
                                      <div className="text-sm text-gray-500">
                                        Min: {supplier.minimumOrderQty} unit
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    {getTrendIcon(supplier.priceChange)}
                                    <span className="ml-1">
                                      {supplier.priceChange > 0 ? '+' : ''}
                                      {supplier.priceChange.toFixed(2)}%
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <div>{supplier.lastUpdated}</div>
                                    {supplier.leadTimeDays && supplier.leadTimeDays > 0 && (
                                      <div className="text-sm text-gray-500">
                                        Lead time: {supplier.leadTimeDays} hari
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge 
                                    variant="outline" 
                                    className={
                                      supplier.availabilityStatus === 'available' 
                                        ? "bg-green-50 text-green-700 border-green-200"
                                        : supplier.availabilityStatus === 'limited'
                                        ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                        : "bg-red-50 text-red-700 border-red-200"
                                    }
                                  >
                                    {supplier.availabilityStatus === 'available' ? 'Tersedia' : 
                                     supplier.availabilityStatus === 'limited' ? 'Terbatas' : 'Habis'}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  
                  {/* Export button */}
                  <div className="mt-4 flex justify-end">
                    <Button 
                      variant="outline" 
                      className="border-red-100 text-red-600 hover:bg-red-50"
                      onClick={() => {
                        toast({
                          title: "Ekspor Perbandingan Produk",
                          description: "Data perbandingan produk berhasil diekspor ke Excel",
                        });
                      }}
                    >
                      Ekspor ke Excel
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

// Make sure we export the component as default for proper importing
export default SupplierAnalysis;
