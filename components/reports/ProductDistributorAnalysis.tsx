import React, { useState, useEffect } from 'react';
import { 
  ArrowDownUp,
  Search,
  Package,
  Truck,
  Download,
  Filter,
  BarChart3,
  AlertTriangle,
  CheckCircle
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// Types for product distributor relationships
interface ProductDistributor {
  id: string;
  productId: string;
  productName: string;
  distributorId: string;
  distributorName: string;
  price: number;
  leadTime: number;
  availability: 'high' | 'medium' | 'low';
  qualityScore: number;
  reliabilityScore: number;
  lastOrderDate: string;
  lastOrderQuantity: number;
}

interface ProductDistributorAnalysisProps {
  dateRange: string;
}

const ProductDistributorAnalysis: React.FC<ProductDistributorAnalysisProps> = ({ dateRange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [productFilter, setProductFilter] = useState('all');
  const [distributorFilter, setDistributorFilter] = useState('all');
  const [sortField, setSortField] = useState('price');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [relationships, setRelationships] = useState<ProductDistributor[]>([]);
  const [products, setProducts] = useState<{ id: string; name: string }[]>([]);
  const [distributors, setDistributors] = useState<{ id: string; name: string }[]>([]);
  
  // Filtered data based on search and filters
  const filteredRelationships = relationships
    .filter(rel => {
      const matchesSearch = 
        rel.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        rel.distributorName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesProduct = productFilter === 'all' || rel.productId === productFilter;
      const matchesDistributor = distributorFilter === 'all' || rel.distributorId === distributorFilter;
      
      return matchesSearch && matchesProduct && matchesDistributor;
    })
    .sort((a, b) => {
      const fieldA = a[sortField as keyof ProductDistributor];
      const fieldB = b[sortField as keyof ProductDistributor];
      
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

  // Generate unique products from relationships
  const uniqueProducts = Array.from(new Set(
    filteredRelationships.map(rel => rel.productId)
  )).map(id => {
    const product = filteredRelationships.find(rel => rel.productId === id);
    return {
      id,
      name: product?.productName || ''
    };
  });

  // Get matrix data by product 
  const getMatrixData = () => {
    const matrix: Record<string, Record<string, ProductDistributor>> = {};
    
    // Initialize matrix with empty cells for all products and distributors
    uniqueProducts.forEach(product => {
      matrix[product.id] = {};
      distributors.forEach(distributor => {
        matrix[product.id][distributor.id] = {} as ProductDistributor;
      });
    });
    
    // Fill matrix with actual data
    filteredRelationships.forEach(rel => {
      if (matrix[rel.productId]) {
        matrix[rel.productId][rel.distributorId] = rel;
      }
    });
    
    return matrix;
  };

  // Generate mock data
  useEffect(() => {
    setIsLoading(true);
    
    // Sample product names
    const productNames = [
      'Paracetamol 500mg',
      'Amoxicillin 500mg',
      'Omeprazole 20mg',
      'Simvastatin 20mg',
      'Metformin 500mg',
      'Cetirizine 10mg',
      'Amlodipine 10mg',
      'Ibuprofen 400mg',
      'Captopril 25mg',
      'Glimepiride 2mg',
      'Lansoprazole 30mg',
      'Losartan 50mg',
      'Atorvastatin 10mg'
    ];
    
    // Sample distributor data
    const distributorData = [
      { id: 'DST001', name: 'PT Kimia Farma Trading & Distribution' },
      { id: 'DST002', name: 'PT Bina San Prima' },
      { id: 'DST003', name: 'PT Anugrah Pharmindo Lestari' },
      { id: 'DST004', name: 'PT Enseval Putera Megatrading' },
      { id: 'DST005', name: 'PT Parit Padang Global' }
    ];
    
    // Generate products
    const generatedProducts = productNames.map((name, index) => ({
      id: `PRD${(index + 1).toString().padStart(3, '0')}`,
      name
    }));
    
    // Generate relationships
    const generatedRelationships: ProductDistributor[] = [];
    
    generatedProducts.forEach(product => {
      distributorData.forEach(distributor => {
        // Not all distributors carry all products (randomize)
        if (Math.random() > 0.3) {
          // Random price variation - basic price with distributor variation
          const basePrice = 50000 + (product.id.charCodeAt(3) * 5000);
          const priceVariation = Math.random() * 0.3 - 0.15; // -15% to +15%
          const price = basePrice * (1 + priceVariation);
          
          // Lead time - different per distributor
          const leadTime = Math.floor(Math.random() * 4) + 2; // 2-5 days
          
          // Availability - varies per distributor
          const availabilityRoll = Math.random();
          const availability = availabilityRoll > 0.7 ? 'high' : 
                             availabilityRoll > 0.4 ? 'medium' : 'low';
          
          // Quality and reliability scores
          const qualityScore = Math.floor(Math.random() * 20) + 80; // 80-99
          const reliabilityScore = Math.floor(Math.random() * 25) + 75; // 75-99
          
          // Last order date (within the date range)
          const startDate = new Date();
          startDate.setDate(startDate.getDate() - parseInt(dateRange === '7d' ? '7' : 
                                                         dateRange === '30d' ? '30' : 
                                                         dateRange === '90d' ? '90' : '365'));
          const orderDate = new Date(startDate);
          orderDate.setDate(orderDate.getDate() + Math.floor(Math.random() * parseInt(dateRange === '7d' ? '7' : 
                                                                                   dateRange === '30d' ? '30' : 
                                                                                   dateRange === '90d' ? '90' : '365')));
          
          // Order quantity
          const orderQuantity = Math.floor(Math.random() * 500) + 50;
          
          generatedRelationships.push({
            id: `REL${product.id.substring(3)}${distributor.id.substring(3)}`,
            productId: product.id,
            productName: product.name,
            distributorId: distributor.id,
            distributorName: distributor.name,
            price: Math.round(price / 100) * 100, // Round to nearest 100
            leadTime,
            availability,
            qualityScore,
            reliabilityScore,
            lastOrderDate: orderDate.toISOString(),
            lastOrderQuantity: orderQuantity
          });
        }
      });
    });
    
    setProducts(generatedProducts);
    setDistributors(distributorData);
    setRelationships(generatedRelationships);
    setIsLoading(false);
  }, [dateRange]);

  // Toggle sort
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  };

  // Get availability badge color
  const getAvailabilityBadgeColor = (availability: string) => {
    switch (availability) {
      case 'high':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Find best distributor for a product
  const findBestDistributorFor = (productId: string) => {
    const productRelationships = relationships.filter(rel => rel.productId === productId);
    
    if (productRelationships.length === 0) return null;
    
    // Weight factors: price (30%), lead time (25%), availability (25%), quality (10%), reliability (10%)
    return productRelationships.reduce((best, current) => {
      const currentScore = 
        (100 - (current.price / 100000 * 100)) * 0.3 + // Lower price is better
        (6 - current.leadTime) * 5 * 0.25 + // Lower lead time is better
        (current.availability === 'high' ? 100 : current.availability === 'medium' ? 50 : 0) * 0.25 +
        current.qualityScore * 0.1 +
        current.reliabilityScore * 0.1;
      
      const bestScore = 
        (100 - (best.price / 100000 * 100)) * 0.3 +
        (6 - best.leadTime) * 5 * 0.25 +
        (best.availability === 'high' ? 100 : best.availability === 'medium' ? 50 : 0) * 0.25 +
        best.qualityScore * 0.1 +
        best.reliabilityScore * 0.1;
      
      return currentScore > bestScore ? current : best;
    }, productRelationships[0]);
  };

  return (
    <div className="p-4">
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center md:space-y-0 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Analisis Produk-Distributor</h2>
          <p className="text-gray-600">Hubungan produk dan distributor beserta perbandingan ketersediaan</p>
        </div>
        
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="Cari produk atau distributor..."
              className="pl-9 border-red-200 focus:ring-red-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Select value={productFilter} onValueChange={setProductFilter}>
            <SelectTrigger className="w-full md:w-48 border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Semua Produk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Produk</SelectItem>
              {products.map(product => (
                <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={distributorFilter} onValueChange={setDistributorFilter}>
            <SelectTrigger className="w-full md:w-48 border-red-200 focus:ring-red-400">
              <SelectValue placeholder="Semua Distributor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Distributor</SelectItem>
              {distributors.map(dist => (
                <SelectItem key={dist.id} value={dist.id}>{dist.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <Card className="border border-red-100 bg-white shadow-sm mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Perbandingan Harga Produk antar Distributor</CardTitle>
              <CardDescription>Analisis harga untuk produk yang sama dari berbagai distributor</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <div className="w-full lg:min-w-[800px] h-64 border border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 size={48} className="mx-auto mb-2 text-red-300" />
                <p>Grafik Perbandingan Harga Produk antar Distributor</p>
                <p className="text-sm mt-1">Bar Chart: Price Comparison Across Distributors</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm mb-6">
        <CardHeader>
          <CardTitle>Matriks Ketersediaan Produk-Distributor</CardTitle>
          <CardDescription>Ketersediaan produk pada berbagai distributor dengan indikator harga dan lead time</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : uniqueProducts.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <Search className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Tidak Ada Data</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada data produk-distributor yang cocok dengan filter Anda.
              </p>
            </div>
          ) : (
            <div className="rounded-md border border-gray-200 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold">Produk</TableHead>
                    {distributors.map(distributor => (
                      <TableHead key={distributor.id} className="font-semibold text-center">
                        {distributor.name.length > 20 ? 
                          distributor.name.substring(0, 17) + '...' : 
                          distributor.name}
                      </TableHead>
                    ))}
                    <TableHead className="font-semibold text-center">Rekomendasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {uniqueProducts.map(product => {
                    const matrix = getMatrixData();
                    const bestDistributor = findBestDistributorFor(product.id);
                    
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        {distributors.map(distributor => {
                          const relationship = matrix[product.id][distributor.id];
                          
                          if (!relationship || !relationship.id) {
                            return (
                              <TableCell key={distributor.id} className="text-center">
                                <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">
                                  Tidak Tersedia
                                </Badge>
                              </TableCell>
                            );
                          }
                          
                          return (
                            <TableCell key={distributor.id} className="text-center">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="cursor-help">
                                      <Badge variant="outline" className={getAvailabilityBadgeColor(relationship.availability)}>
                                        {relationship.availability === 'high' ? 'Tinggi' : 
                                         relationship.availability === 'medium' ? 'Medium' : 'Rendah'}
                                      </Badge>
                                      <div className="mt-1 text-xs font-medium">
                                        {formatCurrency(relationship.price)}
                                      </div>
                                      <div className="text-xs text-gray-500">
                                        {relationship.leadTime} hari
                                      </div>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <div className="space-y-1 p-1">
                                      <div className="text-xs font-semibold">Detail Produk-Distributor</div>
                                      <div className="text-xs">Harga: {formatCurrency(relationship.price)}</div>
                                      <div className="text-xs">Lead Time: {relationship.leadTime} hari</div>
                                      <div className="text-xs">Kualitas: {relationship.qualityScore}/100</div>
                                      <div className="text-xs">Reliabilitas: {relationship.reliabilityScore}/100</div>
                                      <div className="text-xs">Order Terakhir: {formatDate(relationship.lastOrderDate)}</div>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-center">
                          {bestDistributor ? (
                            <div className="flex items-center justify-center">
                              <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0">
                                {bestDistributor.distributorName.length > 15 ? 
                                  bestDistributor.distributorName.substring(0, 12) + '...' : 
                                  bestDistributor.distributorName}
                              </Badge>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-500">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white shadow-sm">
        <CardHeader className="pb-0">
          <CardTitle>Daftar Ketersediaan Produk-Distributor</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-10 bg-gray-200 rounded mb-4"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded mb-2"></div>
              ))}
            </div>
          ) : filteredRelationships.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg bg-gray-50">
              <Search className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Tidak Ada Data</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada data produk-distributor yang cocok dengan filter Anda.
              </p>
            </div>
          ) : (
            <div className="rounded-md border border-gray-200 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('productName')}
                        className="font-semibold -ml-3"
                      >
                        Produk
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'productName' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('distributorName')}
                        className="font-semibold -ml-3"
                      >
                        Distributor
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'distributorName' ? 'opacity-100' : 'opacity-40'}`} />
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
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('leadTime')}
                        className="font-semibold -ml-3"
                      >
                        Lead Time
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'leadTime' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleSort('availability')}
                        className="font-semibold -ml-3"
                      >
                        Ketersediaan
                        <ArrowDownUp className={`ml-2 h-4 w-4 ${sortField === 'availability' ? 'opacity-100' : 'opacity-40'}`} />
                      </Button>
                    </TableHead>
                    <TableHead className="text-center">Kualitas</TableHead>
                    <TableHead className="text-center">Reliabilitas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRelationships.slice(0, 10).map((relationship) => (
                    <TableRow key={relationship.id}>
                      <TableCell className="font-medium">{relationship.productName}</TableCell>
                      <TableCell>{relationship.distributorName}</TableCell>
                      <TableCell className="text-right">{formatCurrency(relationship.price)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={relationship.leadTime <= 3 ? 'bg-green-100 text-green-800 border-green-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}>
                          {relationship.leadTime} Hari
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={getAvailabilityBadgeColor(relationship.availability)}>
                          {relationship.availability === 'high' ? 'Tinggi' : 
                           relationship.availability === 'medium' ? 'Medium' : 'Rendah'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`font-medium ${getScoreColor(relationship.qualityScore)}`}>
                          {relationship.qualityScore}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`font-medium ${getScoreColor(relationship.reliabilityScore)}`}>
                          {relationship.reliabilityScore}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredRelationships.length > 10 && (
                <div className="px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
                  Menampilkan 10 dari {filteredRelationships.length} hubungan produk-distributor
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductDistributorAnalysis;
