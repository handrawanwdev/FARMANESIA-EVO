import React, { useState, useEffect } from 'react';
import { 
  ArrowDownUp, 
  ArrowUpDown, 
  Download, 
  Filter, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart 
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

// Types for product data
interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  sold: number;
  revenue: number;
  profit: number;
  stock: number;
  movementSpeed: 'fast' | 'moderate' | 'slow';
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
}

interface ProductAnalysisProps {
  dateRange: string;
}

const ProductAnalysis: React.FC<ProductAnalysisProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [productTab, setProductTab] = useState('all');
  const [sortField, setSortField] = useState('sold');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  
  // Mock data for product categories
  const categories = [
    { id: 'all', name: 'Semua Kategori' },
    { id: 'analgesic', name: 'Analgesik' },
    { id: 'antibiotic', name: 'Antibiotik' },
    { id: 'cardiovascular', name: 'Kardiovaskular' },
    { id: 'vitamin', name: 'Vitamin & Suplemen' },
    { id: 'gastrointestinal', name: 'Gastrointestinal' },
    { id: 'diabetic', name: 'Diabetes' },
    { id: 'skincare', name: 'Perawatan Kulit' },
    { id: 'baby', name: 'Bayi & Anak' },
  ];

  // Filter and sort products
  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           product.sku.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
      
      const matchesMovement = productTab === 'all' || 
                             (productTab === 'fast' && product.movementSpeed === 'fast') ||
                             (productTab === 'moderate' && product.movementSpeed === 'moderate') ||
                             (productTab === 'slow' && product.movementSpeed === 'slow');
      
      return matchesSearch && matchesCategory && matchesMovement;
    })
    .sort((a, b) => {
      const fieldA = a[sortField as keyof Product];
      const fieldB = b[sortField as keyof Product];
      
      if (typeof fieldA === 'number' && typeof fieldB === 'number') {
        return sortDirection === 'asc' ? fieldA - fieldB : fieldB - fieldA;
      }
      
      if (typeof fieldA === 'string' && typeof fieldB === 'string') {
        return sortDirection === 'asc' 
          ? fieldA.localeCompare(fieldB) 
          : fieldB.localeCompare(fieldA);
      }
      
      return 0;
    });

  // Generate mock data based on date range
  useEffect(() => {
    setIsLoading(true);
    
    // Simulate API call with loading delay
    setTimeout(() => {
      // Mock data generator function - in real app this would be replaced with API call
      const generateMockProducts = (): Product[] => {
        const productNames = [
          'Paracetamol 500mg', 'Amoxicillin 500mg', 'Simvastatin 20mg', 
          'Acarbose 50mg', 'Cetirizine 10mg', 'Omeprazole 20mg', 
          'Metformin 500mg', 'Vitamin C 1000mg', 'Calcium + D3 Tablet', 
          'Ibuprofen 400mg', 'Diclofenac 50mg', 'Amlodipine 10mg', 
          'Lansoprazole 30mg', 'Panadol Extra', 'Aspirin 81mg', 
          'Loratadine 10mg', 'Captopril 25mg', 'Fluticasone Nasal Spray', 
          'Salbutamol Inhaler', 'Losartan 50mg', 'Glimepiride 2mg', 
          'Atorvastatin 10mg', 'Ranitidine 150mg', 'Dexamethasone 0.5mg',
          'Cefadroxil 500mg', 'Vitamin B Complex', 'Folic Acid 1mg',
          'Paratusin', 'OBH Combi', 'Promag Tablet', 'Enervon-C',
          'Sangobion', 'Imboost Force', 'Neurobion Forte', 'Blackmores Omega',
          'Entrostop', 'Bodrex Tablet', 'Fitkom Tablet', 'Scott Emulsion',
          'Redoxon Double Action'];
          
        const categories = ['analgesic', 'antibiotic', 'cardiovascular', 'diabetic', 
                           'vitamin', 'gastrointestinal', 'skincare', 'baby'];
                           
        // Generate 40 products with varying data based on date range
        return Array(40).fill(null).map((_, idx) => {
          const multiplier = 
            dateRange === '7d' ? 1 : 
            dateRange === '30d' ? 4 : 
            dateRange === '90d' ? 12 : 
            dateRange === '1y' ? 52 : 1;
            
          const sold = Math.floor(Math.random() * 1000 * multiplier) + 10;
          const price = Math.floor(Math.random() * 200000) + 5000;
          const revenue = sold * price;
          const profit = revenue * (Math.random() * 0.3 + 0.2); // 20-50% profit margin
          const stock = Math.floor(Math.random() * 500) + 10;
          
          let movementSpeed: 'fast' | 'moderate' | 'slow';
          if (sold > 500 * multiplier) movementSpeed = 'fast';
          else if (sold > 200 * multiplier) movementSpeed = 'moderate';
          else movementSpeed = 'slow';
          
          return {
            id: `PRD${(idx + 1).toString().padStart(3, '0')}`,
            name: productNames[idx % productNames.length],
            sku: `SKU${(idx + 1).toString().padStart(5, '0')}`,
            category: categories[idx % categories.length],
            price,
            sold,
            revenue,
            profit,
            stock,
            movementSpeed,
            trend: Math.random() > 0.7 ? 'up' : Math.random() > 0.4 ? 'stable' : 'down',
            trendPercentage: Math.floor(Math.random() * 25) + 1
          };
        });
      };
      
      setProducts(generateMockProducts());
      setIsLoading(false);
    }, 1000);
  }, [dateRange]);

  // Function to format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Toggle sort direction and field
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Movement speed badge color
  const getMovementBadgeColor = (speed: string) => {
    switch (speed) {
      case 'fast':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'moderate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'slow':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Trend arrow icon
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <ArrowUpDown className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analisis Produk</h2>
          <p className="text-gray-600">Analisis pergerakan produk cepat dan lambat</p>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="Cari produk atau SKU..."
              className="pl-9 border-red-200 focus:ring-red-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-48 border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Semua Kategori" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
            <Filter className="mr-2 h-4 w-4" />
            Filter Lanjutan
          </Button>
          
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Produk Fast-Moving</h4>
                <p className="text-2xl font-bold mt-1">
                  {products.filter(p => p.movementSpeed === 'fast').length}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {Math.round((products.filter(p => p.movementSpeed === 'fast').length / products.length) * 100)}% dari total produk
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
                <div className="text-green-500 h-8 w-8 flex items-center justify-center">
                  <TrendingUp size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Produk Medium-Moving</h4>
                <p className="text-2xl font-bold mt-1">
                  {products.filter(p => p.movementSpeed === 'moderate').length}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {Math.round((products.filter(p => p.movementSpeed === 'moderate').length / products.length) * 100)}% dari total produk
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
                <div className="text-yellow-500 h-8 w-8 flex items-center justify-center">
                  <ArrowUpDown size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Produk Slow-Moving</h4>
                <p className="text-2xl font-bold mt-1">
                  {products.filter(p => p.movementSpeed === 'slow').length}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {Math.round((products.filter(p => p.movementSpeed === 'slow').length / products.length) * 100)}% dari total produk
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-red-50 to-red-100">
                <div className="text-red-500 h-8 w-8 flex items-center justify-center">
                  <TrendingDown size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-red-100 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Total Nilai Inventori</h4>
                <p className="text-2xl font-bold mt-1">
                  {formatCurrency(products.reduce((sum, product) => sum + (product.price * product.stock), 0))}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Total {products.length} produk
                </p>
              </div>
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="text-blue-500 h-8 w-8 flex items-center justify-center">
                  <BarChart3 size={24} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card className="border border-red-100 bg-white shadow-sm mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Distribusi Produk Berdasarkan Pergerakan</CardTitle>
              <CardDescription>Perbandingan jumlah produk fast-moving, medium-moving, dan slow-moving</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="w-full md:w-1/2 h-64 border border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <PieChart size={48} className="mx-auto mb-2 text-red-300" />
                <p>Grafik Distribusi Produk</p>
                <p className="text-sm mt-1">Pie Chart: Product Movement Categories</p>
              </div>
            </div>
            
            <div className="w-full md:w-1/2 h-64 border border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 size={48} className="mx-auto mb-2 text-orange-300" />
                <p>Grafik Nilai Inventori per Kategori</p>
                <p className="text-sm mt-1">Bar Chart: Inventory Value by Category</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-0">
          <div className="flex justify-between items-center">
            <CardTitle>Daftar Produk</CardTitle>
            
            <Tabs 
              value={productTab} 
              onValueChange={setProductTab}
              className="w-full max-w-md"
            >
              <TabsList className="grid grid-cols-4">
                <TabsTrigger 
                  value="all"
                  className={`${
                    productTab === "all" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Semua
                </TabsTrigger>
                <TabsTrigger 
                  value="fast"
                  className={`${
                    productTab === "fast" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Fast
                </TabsTrigger>
                <TabsTrigger 
                  value="moderate"
                  className={`${
                    productTab === "moderate" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Medium
                </TabsTrigger>
                <TabsTrigger 
                  value="slow"
                  className={`${
                    productTab === "slow" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  Slow
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <Search className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Tidak Ada Produk</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada produk yang cocok dengan filter Anda.
              </p>
            </div>
          ) : (
            <div className="rounded-md border border-gray-200">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[250px]">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('name')}
                        className="font-semibold -ml-3"
                      >
                        Nama Produk
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'name' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('category')}
                        className="font-semibold -ml-3"
                      >
                        Kategori
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'category' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('price')}
                        className="font-semibold -ml-3"
                      >
                        Harga
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'price' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('sold')}
                        className="font-semibold -ml-3"
                      >
                        Terjual
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'sold' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('revenue')}
                        className="font-semibold -ml-3"
                      >
                        Pendapatan
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'revenue' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">Pergerakan</TableHead>
                    <TableHead className="text-center">Tren</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.slice(0, 10).map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">
                        <div>
                          {product.name}
                          <div className="text-xs text-gray-500">SKU: {product.sku}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {categories.find(c => c.id === product.category)?.name || product.category}
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(product.price)}</TableCell>
                      <TableCell className="text-right">{product.sold.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{formatCurrency(product.revenue)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={`${getMovementBadgeColor(product.movementSpeed)}`}>
                          {product.movementSpeed === 'fast' ? 'Fast' : 
                            product.movementSpeed === 'moderate' ? 'Medium' : 'Slow'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          {getTrendIcon(product.trend)}
                          <span className={`ml-1 text-sm ${
                            product.trend === 'up' ? 'text-green-600' : 
                            product.trend === 'down' ? 'text-red-600' : 
                            'text-gray-600'
                          }`}>
                            {product.trendPercentage}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredProducts.length > 10 && (
                <div className="px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
                  Menampilkan 10 dari {filteredProducts.length} produk
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductAnalysis;
