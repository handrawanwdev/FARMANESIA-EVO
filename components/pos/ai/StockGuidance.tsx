import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import axios from 'axios';
import {
  Search,
  MapPin,
  ArrowRight,
  Package,
  Layers,
  BarChart,
  AlertTriangle,
  Truck
} from 'lucide-react';
import { FaBoxes, FaMap, FaWarehouse, FaSortAmountDown, FaExclamationTriangle } from 'react-icons/fa';

interface StockItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  location: string;
  expiryDate?: string;
  boxQuantity?: number;
  minStockLevel: number;
  reorderPoint: number;
  isLowStock: boolean;
  isOutOfStock: boolean;
  isNearExpiry: boolean;
  alternativeLocations?: string[];
}

interface StockGuidanceProps {
  productId?: string;
  productName?: string;
  onClose?: () => void;
}

const StockGuidance: React.FC<StockGuidanceProps> = ({ 
  productId, 
  productName,
  onClose 
}) => {
  const [searchTerm, setSearchTerm] = useState<string>(productName || '');
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('location');
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  
  // Effect to load data when component mounts or productId changes
  useEffect(() => {
    if (productId) {
      fetchStockData(productId);
    } else if (productName) {
      setSearchTerm(productName);
      searchStock(productName);
    }
  }, [productId, productName]);
  
  // Format price to IDR
  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('id-ID').format(num);
  };
  
  // Fetch stock data for a specific product
  const fetchStockData = async (id: string) => {
    setIsLoading(true);
    
    try {
      const response = await axios.get(`/api/inventory/stock/${id}`, {
        timeout: 3000
      });
      
      if (response.data && response.data.item) {
        setStockItems([response.data.item]);
        setSelectedItem(response.data.item);
      }
    } catch (error) {
      console.error('Error fetching stock data:', error);
      
      // Fallback to mock data
      const mockItem = getMockStockData().find(item => item.id === id);
      if (mockItem) {
        setStockItems([mockItem]);
        setSelectedItem(mockItem);
      } else {
        toast({
          title: "Data tidak ditemukan",
          description: "Informasi stok untuk produk ini tidak dapat ditemukan",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  // Search stock items by name
  const searchStock = async (term: string) => {
    if (!term.trim()) return;
    
    setIsLoading(true);
    
    try {
      const response = await axios.get(`/api/inventory/stock/search?term=${encodeURIComponent(term)}`, {
        timeout: 3000
      });
      
      if (response.data && response.data.items) {
        setStockItems(response.data.items);
        if (response.data.items.length === 1) {
          setSelectedItem(response.data.items[0]);
        } else {
          setSelectedItem(null);
        }
      }
    } catch (error) {
      console.error('Error searching stock:', error);
      
      // Fallback to mock data
      const mockItems = getMockStockData().filter(
        item => item.name.toLowerCase().includes(term.toLowerCase())
      );
      
      setStockItems(mockItems);
      if (mockItems.length === 1) {
        setSelectedItem(mockItems[0]);
      } else {
        setSelectedItem(null);
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle search submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchStock(searchTerm);
  };
  
  // Select an item to view details
  const handleSelectItem = (item: StockItem) => {
    setSelectedItem(item);
  };
  
  // Get mock stock data
  const getMockStockData = (): StockItem[] => {
    return [
      {
        id: 'p001',
        name: 'Paracetamol 500mg',
        category: 'Analgesik & Antipiretik',
        currentStock: 45,
        location: 'Rak A3-02',
        expiryDate: '2026-05-20',
        boxQuantity: 3,
        minStockLevel: 10,
        reorderPoint: 15,
        isLowStock: false,
        isOutOfStock: false,
        isNearExpiry: false
      },
      {
        id: 'p002',
        name: 'Pseudoephedrine HCl',
        category: 'Dekongestan',
        currentStock: 8,
        location: 'Rak B2-04',
        expiryDate: '2025-12-15',
        boxQuantity: 1,
        minStockLevel: 10,
        reorderPoint: 15,
        isLowStock: true,
        isOutOfStock: false,
        isNearExpiry: false,
        alternativeLocations: ['Gudang Utama C2-08']
      },
      {
        id: 'p003',
        name: 'Cetirizine 10mg',
        category: 'Antihistamin',
        currentStock: 30,
        location: 'Rak A5-01',
        expiryDate: '2026-08-10',
        boxQuantity: 2,
        minStockLevel: 15,
        reorderPoint: 20,
        isLowStock: false,
        isOutOfStock: false,
        isNearExpiry: false
      },
      {
        id: 'p004',
        name: 'Loratadine 10mg',
        category: 'Antihistamin',
        currentStock: 25,
        location: 'Rak A5-03',
        expiryDate: '2026-04-30',
        boxQuantity: 2,
        minStockLevel: 15,
        reorderPoint: 20,
        isLowStock: false,
        isOutOfStock: false,
        isNearExpiry: false
      },
      {
        id: 'p005',
        name: 'Ibuprofen 400mg',
        category: 'NSAID',
        currentStock: 0,
        location: 'Rak A4-02',
        expiryDate: '2026-02-28',
        boxQuantity: 0,
        minStockLevel: 15,
        reorderPoint: 20,
        isLowStock: false,
        isOutOfStock: true,
        isNearExpiry: false,
        alternativeLocations: []
      },
      {
        id: 'p006',
        name: 'Ambroxol Sirup',
        category: 'Ekspektoran',
        currentStock: 12,
        location: 'Rak B4-03',
        expiryDate: '2025-08-15',
        boxQuantity: 1,
        minStockLevel: 10,
        reorderPoint: 15,
        isLowStock: false,
        isOutOfStock: false,
        isNearExpiry: true,
        alternativeLocations: []
      }
    ];
  };
  
  // Get stock status badge
  const getStockStatusBadge = (item: StockItem) => {
    if (item.isOutOfStock) {
      return <Badge className="bg-red-100 text-red-800">Habis</Badge>;
    } else if (item.isLowStock) {
      return <Badge className="bg-orange-100 text-orange-800">Stok Menipis</Badge>;
    } else if (item.isNearExpiry) {
      return <Badge className="bg-yellow-100 text-yellow-800">Mendekati Kadaluarsa</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-800">Tersedia</Badge>;
    }
  };
  
  // Render location map for guidance
  const renderLocationMap = (item: StockItem) => {
    // This would show a visual map/grid of the store layout with the item location highlighted
    // For now, we'll just show a simple text-based representation
    const location = item.location.split('-');
    const rack = location[0];
    const position = location[1];
    
    return (
      <div className="py-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Lokasi Produk: {item.location}</h3>
        
        <div className="bg-gray-50 p-4 rounded-md border border-gray-200 mb-4">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center">
              <FaMap className="h-5 w-5 text-red-500 mr-2" />
              <span className="font-medium text-gray-800">Area Toko</span>
            </div>
            <Badge className="bg-blue-100 text-blue-800">Apotek Utama</Badge>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div className="p-3 bg-white border border-gray-200 rounded-md">
              <p className="text-xs text-gray-600 mb-1">Area</p>
              <p className="font-medium text-gray-800">
                {rack.includes('A') ? 'Area Depan' : rack.includes('B') ? 'Area Tengah' : 'Area Belakang'}
              </p>
            </div>
            <div className="p-3 bg-white border border-gray-200 rounded-md">
              <p className="text-xs text-gray-600 mb-1">Bagian</p>
              <p className="font-medium text-gray-800">
                {rack.includes('1') || rack.includes('2') ? 'Obat Bebas' : 
                 rack.includes('3') || rack.includes('4') ? 'Obat Bebas Terbatas' : 'Obat Keras'}
              </p>
            </div>
          </div>
          
          <div className="bg-white rounded-md p-4 border border-orange-200">
            <div className="flex items-center mb-3">
              <FaWarehouse className="h-4 w-4 text-orange-600 mr-2" />
              <h4 className="font-medium text-gray-800">{rack}</h4>
            </div>
            
            <div className="grid grid-cols-5 gap-2 mb-2">
              {Array(5).fill(0).map((_, idx) => {
                const pos = `0${idx + 1}`;
                const isTarget = pos === position;
                
                return (
                  <div 
                    key={pos} 
                    className={`h-12 border ${isTarget ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white'} rounded-sm flex items-center justify-center transition-colors`}
                  >
                    <div className="text-center">
                      <span className={`text-xs font-medium ${isTarget ? 'text-red-600' : 'text-gray-500'}`}>
                        {pos}
                      </span>
                      {isTarget && (
                        <div className="mt-1">
                          <MapPin className="h-4 w-4 text-red-500 mx-auto" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <p className="text-xs text-gray-600 mt-3">
              {rack} adalah rak {rack.includes('A') ? 'di bagian depan' : 
                               rack.includes('B') ? 'di bagian tengah' : 
                               'di bagian belakang'} toko dengan posisi 
              {position} di bagian {parseInt(position) <= 3 ? 'atas' : 'bawah'} rak.
            </p>
          </div>
        </div>
        
        {item.alternativeLocations && item.alternativeLocations.length > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Lokasi Alternatif:</h4>
            <ul className="space-y-1">
              {item.alternativeLocations.map((loc, idx) => (
                <li key={idx} className="flex items-center">
                  <MapPin className="h-3 w-3 text-gray-400 mr-1" />
                  <span className="text-sm text-gray-600">{loc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };
  
  // Render stock information tab
  const renderStockInfo = (item: StockItem) => {
    return (
      <div className="py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 flex items-center">
                <Layers className="h-4 w-4 mr-1.5 text-red-500" />
                Stok Saat Ini
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div className="text-2xl font-bold text-gray-800">{formatNumber(item.currentStock)}</div>
                {getStockStatusBadge(item)}
              </div>
              
              {item.boxQuantity !== undefined && (
                <p className="text-xs text-gray-500 mt-1">
                  {item.boxQuantity} kotak / {item.currentStock} pcs
                </p>
              )}
            </CardContent>
          </Card>
          
          <Card className="border-orange-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 flex items-center">
                <FaSortAmountDown className="h-4 w-4 mr-1.5 text-orange-500" />
                Status Persediaan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Minimum Stok</span>
                  <span className="text-sm font-medium text-gray-800">{item.minStockLevel}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Titik Pemesanan Ulang</span>
                  <span className="text-sm font-medium text-gray-800">{item.reorderPoint}</span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className={`h-2 rounded-full ${
                      item.isOutOfStock 
                        ? 'bg-red-500' 
                        : item.isLowStock 
                        ? 'bg-orange-500' 
                        : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(100, (item.currentStock / item.reorderPoint * 100))}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center">
              <BarChart className="h-4 w-4 mr-1.5 text-gray-500" />
              Informasi Tambahan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Kategori</p>
                  <p className="text-sm font-medium text-gray-800">{item.category}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Tanggal Kadaluarsa</p>
                  <p className="text-sm font-medium text-gray-800">
                    {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString('id-ID') : 'Tidak tersedia'}
                  </p>
                </div>
              </div>
              
              {item.isLowStock && !item.isOutOfStock && (
                <div className="flex items-start space-x-3 p-3 bg-orange-50 border border-orange-100 rounded-md">
                  <AlertTriangle className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="font-medium text-orange-800 text-sm">Stok Menipis</h4>
                    <p className="text-xs text-orange-700">
                      Stok produk ini di bawah titik minimum. Pertimbangkan untuk melakukan pemesanan ulang.
                    </p>
                  </div>
                </div>
              )}
              
              {item.isOutOfStock && (
                <div className="flex items-start space-x-3 p-3 bg-red-50 border border-red-100 rounded-md">
                  <FaExclamationTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="font-medium text-red-800 text-sm">Stok Habis</h4>
                    <p className="text-xs text-red-700">
                      Produk ini saat ini tidak tersedia. Segera lakukan pemesanan untuk mengisi kembali stok.
                    </p>
                  </div>
                </div>
              )}
              
              {item.isNearExpiry && (
                <div className="flex items-start space-x-3 p-3 bg-yellow-50 border border-yellow-100 rounded-md">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="font-medium text-yellow-800 text-sm">Mendekati Kadaluarsa</h4>
                    <p className="text-xs text-yellow-700">
                      Produk ini akan kadaluarsa dalam waktu dekat. Prioritaskan untuk dijual terlebih dahulu.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };
  
  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="relative">
          <Input
            placeholder="Cari produk berdasarkan nama..."
            className="pr-10 border-red-100 focus:border-red-300 focus:ring-red-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Button 
            type="submit"
            className="absolute right-0 top-0 h-full aspect-square p-0 bg-transparent hover:bg-transparent"
            disabled={isLoading}
          >
            <Search className="h-4 w-4 text-gray-400" />
          </Button>
        </div>
      </form>
      
      {/* Loading State */}
      {isLoading && (
        <div className="py-8 flex flex-col items-center justify-center">
          <div className="h-8 w-8 border-4 border-t-red-500 border-r-red-300 border-b-red-200 border-l-red-400 rounded-full animate-spin" />
          <p className="mt-4 text-gray-600">Memuat informasi stok...</p>
        </div>
      )}
      
      {/* Search Results */}
      {!isLoading && stockItems.length > 0 && !selectedItem && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-700">Hasil Pencarian ({stockItems.length} produk)</h3>
          
          <div className="space-y-2">
            {stockItems.map((item) => (
              <div 
                key={item.id}
                className="border border-gray-200 rounded-md p-3 hover:shadow-sm cursor-pointer transition-shadow"
                onClick={() => handleSelectItem(item)}
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h4 className="font-medium text-gray-800">{item.name}</h4>
                    <p className="text-xs text-gray-500">{item.category}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStockStatusBadge(item)}
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center text-xs text-gray-500">
                    <MapPin className="h-3 w-3 mr-1" />
                    {item.location}
                  </div>
                  <div className="flex items-center text-xs text-gray-900 font-medium">
                    Stok: {formatNumber(item.currentStock)}
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Selected Item Detail */}
      {!isLoading && selectedItem && (
        <Card className="border-red-100 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg font-bold text-gray-800">{selectedItem.name}</CardTitle>
                <CardDescription className="text-sm text-gray-500">
                  {selectedItem.category} • ID: {selectedItem.id}
                </CardDescription>
              </div>
              {getStockStatusBadge(selectedItem)}
            </div>
          </CardHeader>
          
          <Tabs defaultValue={activeTab} value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="px-6">
              <TabsList className="grid grid-cols-2 h-9 mb-0 bg-red-50 rounded-lg">
                <TabsTrigger 
                  value="location" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md transition-all text-sm"
                >
                  <FaMap className="h-4 w-4 mr-1.5" />
                  Lokasi
                </TabsTrigger>
                <TabsTrigger 
                  value="stock" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md transition-all text-sm"
                >
                  <FaBoxes className="h-4 w-4 mr-1.5" />
                  Informasi Stok
                </TabsTrigger>
              </TabsList>
            </div>
            
            <CardContent className="pt-0">
              <TabsContent value="location" className="mt-0">
                {renderLocationMap(selectedItem)}
              </TabsContent>
              
              <TabsContent value="stock" className="mt-0">
                {renderStockInfo(selectedItem)}
              </TabsContent>
            </CardContent>
          </Tabs>
          
          <div className="px-6 pb-4 flex justify-between">
            {stockItems.length > 1 && (
              <Button 
                variant="outline" 
                className="border-gray-200"
                onClick={() => setSelectedItem(null)}
              >
                Kembali ke Hasil
              </Button>
            )}
            
            {onClose && (
              <Button 
                variant="outline" 
                className="border-gray-200 ml-auto"
                onClick={onClose}
              >
                Tutup
              </Button>
            )}
          </div>
        </Card>
      )}
      
      {/* Empty State */}
      {!isLoading && stockItems.length === 0 && searchTerm && (
        <div className="py-8 flex flex-col items-center justify-center text-center">
          <Package className="h-12 w-12 text-gray-300" />
          <h3 className="mt-4 text-gray-700 font-medium">Produk Tidak Ditemukan</h3>
          <p className="mt-1 text-gray-500 text-sm max-w-md">
            Tidak ada produk yang cocok dengan kata kunci "{searchTerm}". Coba kata kunci lain atau periksa ejaan.
          </p>
        </div>
      )}
    </div>
  );
};

export default StockGuidance;
