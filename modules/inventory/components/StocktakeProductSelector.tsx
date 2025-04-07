import React, { useState, useRef, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  FaBoxOpen,
  FaPlus,
  FaSearch,
  FaBarcode,
  FaTimes,
  FaMapMarkerAlt,
  FaCalendarAlt
} from "react-icons/fa";
import AutocompleteDropdown from './AutocompleteDropdown';
import { Product } from './AutocompleteDropdown';

// Interface untuk lokasi penyimpanan
interface StorageLocation {
  id: string;
  name: string;
  type: 'main_warehouse' | 'pharmacy_shelf' | 'display' | 'other';
  description?: string;
}

// Data lokasi penyimpanan (mock)
const mockLocations: StorageLocation[] = [
  { id: 'loc1', name: 'Rak Utama Apotek', type: 'pharmacy_shelf', description: 'Rak display utama di area apotek' },
  { id: 'loc2', name: 'Gudang Utama', type: 'main_warehouse', description: 'Gudang penyimpanan utama' },
  { id: 'loc3', name: 'Rak Obat Bebas', type: 'display', description: 'Rak display obat bebas' },
  { id: 'loc4', name: 'Rak Obat Keras', type: 'pharmacy_shelf', description: 'Rak khusus obat keras' },
  { id: 'loc5', name: 'Lemari Pendingin', type: 'other', description: 'Penyimpanan obat dengan suhu dingin' },
];

interface StocktakeProductSelectorProps {
  onAddProduct: (product: {
    productId: string;
    productName: string;
    sku: string;
    unit: string;
    locationId: string;
    systemStock: number;
    physicalStock: number;
    batchNumber?: string;
    expiryDate?: Date;
  }) => void;
  searchProducts: (query: string) => Promise<Product[]>;
  getProductStock: (productId: string) => number;
}

const StocktakeProductSelector: React.FC<StocktakeProductSelectorProps> = ({
  onAddProduct,
  searchProducts,
  getProductStock
}) => {
  const { toast } = useToast();

  // State untuk pencarian produk
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  // Ref untuk input search
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

  // State untuk produk yang dipilih
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [selectedExpiryDate, setSelectedExpiryDate] = useState<string>("");
  const [selectedSystemStock, setSelectedSystemStock] = useState<number>(0);
  const [physicalStock, setPhysicalStock] = useState<number>(0);
  const [selectedLocationId, setSelectedLocationId] = useState<string>(mockLocations[0].id);
  const [notes, setNotes] = useState<string>("");

  // Handler untuk pencarian produk dengan debounce
  const handleSearch = async (query: string) => {
    if (query.trim() === "") {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    
    setIsSearching(true);
    
    try {
      // Gunakan fungsi pencarian yang diberikan melalui props
      const results = await searchProducts(query);
      setSearchResults(results);
      setShowDropdown(results.length > 0);
      updateDropdownPosition();
    } catch (error) {
      console.error("Error searching products:", error);
      toast({
        title: "Gagal mencari produk",
        description: "Terjadi kesalahan saat mencari produk",
        variant: "destructive",
      });
      setSearchResults([]);
      setShowDropdown(false);
    } finally {
      setIsSearching(false);
    }
  };
  
  // Update posisi dropdown berdasarkan posisi input
  const updateDropdownPosition = () => {
    if (searchInputRef.current) {
      const rect = searchInputRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 5,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }
  };
  
  // Debounce search untuk meningkatkan performa
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        handleSearch(searchQuery);
      } else {
        setShowDropdown(false);
        setSearchResults([]);
      }
    }, 300);
    
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);
  
  // Click outside handler untuk menutup dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchInputRef.current && !searchInputRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Handler untuk scan barcode (placeholder)
  const handleScanBarcode = () => {
    toast({
      title: "Scan Barcode",
      description: "Fitur scan barcode akan segera tersedia",
    });
  };

  // Handler saat memilih produk
  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    
    // Dapatkan stok saat ini
    const systemStock = getProductStock(product.id);
    
    setSelectedSystemStock(systemStock);
    setPhysicalStock(systemStock); // Default physical stock = system stock
    
    // Reset field lainnya
    setSelectedBatch("");
    setSelectedExpiryDate("");
    setNotes("");
    
    // Bersihkan hasil pencarian
    setSearchResults([]);
    setSearchQuery("");
    setShowDropdown(false);
  };

  // Handler untuk menambahkan produk
  const handleAddProduct = () => {
    if (!selectedProduct) {
      toast({
        title: "Pilih Produk",
        description: "Silakan pilih produk terlebih dahulu",
        variant: "destructive",
      });
      return;
    }
    
    onAddProduct({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      sku: selectedProduct.sku || 'N/A',
      unit: selectedProduct.unit,
      locationId: selectedLocationId,
      systemStock: selectedSystemStock,
      physicalStock: physicalStock,
      batchNumber: selectedBatch || undefined,
      expiryDate: selectedExpiryDate ? new Date(selectedExpiryDate) : undefined,
    });
    
    // Reset form
    setSelectedProduct(null);
    setSelectedBatch("");
    setSelectedExpiryDate("");
    setSelectedSystemStock(0);
    setPhysicalStock(0);
    setNotes("");
    setSearchQuery("");
  };

  // Function untuk mengatur warna berdasarkan perbedaan stok
  const getStockVarianceColor = () => {
    if (!selectedProduct) return "bg-gray-100 text-gray-500";
    
    const variance = physicalStock - selectedSystemStock;
    
    if (variance === 0) return "bg-blue-100 text-blue-700";
    if (variance > 0) return "bg-green-100 text-green-700";
    return "bg-red-100 text-red-700";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Autocomplete Dropdown */}
      <AutocompleteDropdown
        products={searchResults}
        isOpen={showDropdown && searchQuery.length >= 2 && !selectedProduct}
        position={dropdownPosition}
        onSelectProduct={handleSelectProduct}
      />
      
      {/* Form Detail Stock Opname */}
      <Card className="md:col-span-1 overflow-hidden border-0 shadow-sm">
        <div className="h-1.5 bg-gradient-to-r from-orange-500 to-red-500"></div>
        <CardHeader className="pb-2">
          <div className="flex items-center">
            <FaBoxOpen className="text-orange-500 mr-2" />
            <CardTitle className="text-lg">Tambah Produk</CardTitle>
          </div>
          <CardDescription>Detail stok opname produk</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Product */}
          {!selectedProduct ? (
            <div className="space-y-3">
              <div className="font-medium text-sm">Cari Produk</div>
              <div className="flex flex-col space-y-2">
                <div className="relative">
                  <div className="flex space-x-2">
                    <div className="flex-1 relative">
                      <div className="relative">
                        <Input
                          ref={searchInputRef}
                          placeholder="Cari produk berdasarkan nama atau SKU (min. 2 karakter)"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onClick={() => {
                            if (searchResults.length > 0) {
                              setShowDropdown(true);
                              updateDropdownPosition();
                            }
                          }}
                          className="w-full pl-10"
                          autoComplete="off"
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                          <FaSearch className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="outline"
                      onClick={handleScanBarcode}
                      className="border-orange-500 text-orange-500 hover:bg-orange-50"
                    >
                      <FaBarcode className="mr-2 h-4 w-4" />
                      Scan
                    </Button>
                  </div>
                  
                  {/* Loading indicator */}
                  {isSearching && (
                    <div className="absolute right-14 top-2.5 text-orange-500">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-solid border-current border-r-transparent"></div>
                    </div>
                  )}
                </div>
                
                {/* Search Results Summary */}
                {searchQuery.length >= 2 && !isSearching && searchResults.length > 0 && selectedProduct === null && searchQuery !== '' && (
                  <div className="mt-4 flex items-center justify-between border-t border-dashed border-orange-200 pt-3">
                    <div className="text-sm text-gray-500">
                      Ditemukan {searchResults.length} produk
                    </div>
                    <Button 
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearchQuery('');
                        setShowDropdown(false);
                      }}
                      className="text-orange-500 hover:text-orange-600 hover:bg-orange-50"
                    >
                      <FaTimes className="mr-2 h-3 w-3" />
                      Bersihkan
                    </Button>
                  </div>
                )}
                
                {/* Not Found Message */}
                {searchQuery.trim() !== "" && !isSearching && searchResults.length === 0 && (
                  <div className="text-center py-6 border rounded-md">
                    <p className="text-gray-500">Tidak ada produk ditemukan</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Selected Product Info */}
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div className="font-medium text-sm">Produk Terpilih</div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedProduct(null)}
                    className="text-orange-500 hover:text-orange-600 h-7 px-2"
                  >
                    <FaTimes className="h-3 w-3" />
                  </Button>
                </div>
                <div className="border rounded-md p-4 bg-orange-50">
                  <div className="font-medium text-lg">{selectedProduct.name}</div>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <Badge variant="outline" className="bg-white">{selectedProduct.sku || 'SKU: N/A'}</Badge>
                    <Badge variant="outline" className="bg-white">Unit: {selectedProduct.unit}</Badge>
                    {selectedProduct.categoryName && (
                      <Badge variant="outline" className="bg-white">Kategori: {selectedProduct.categoryName}</Badge>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Stock Info */}
              <div className="space-y-2">
                <div className="font-medium text-sm">Informasi Stok</div>
                <div className="grid grid-cols-2 gap-3">
                  {/* System Stock */}
                  <div className="border rounded-md p-3 bg-gray-50">
                    <div className="text-xs text-gray-500 mb-1">Stok Sistem</div>
                    <div className="font-medium text-xl">{selectedSystemStock}</div>
                  </div>
                  
                  {/* Physical Count */}
                  <div className={`border rounded-md p-3 ${getStockVarianceColor()}`}>
                    <div className="text-xs opacity-75 mb-1">Stok Fisik</div>
                    <div className="font-medium text-xl">{physicalStock}</div>
                  </div>
                </div>
                
                {/* Physical Count Input */}
                <div className="pt-2">
                  <Label htmlFor="physical-count">Jumlah Stok Fisik</Label>
                  <Input
                    id="physical-count"
                    type="number"
                    value={physicalStock}
                    onChange={(e) => setPhysicalStock(Number(e.target.value))}
                    className="mt-1"
                    min={0}
                  />
                </div>
              </div>
              
              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">Lokasi Penyimpanan</Label>
                <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
                  <SelectTrigger id="location" className="w-full">
                    <div className="flex items-center">
                      <FaMapMarkerAlt className="h-3.5 w-3.5 mr-2 text-orange-500" />
                      <SelectValue placeholder="Pilih lokasi" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {mockLocations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* Batch & Expiry */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="batch">No. Batch</Label>
                  <Input
                    id="batch"
                    placeholder="Optional"
                    value={selectedBatch}
                    onChange={(e) => setSelectedBatch(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry-date">Tgl. Kedaluwarsa</Label>
                  <div className="relative">
                    <Input
                      id="expiry-date"
                      type="date"
                      placeholder="Optional"
                      value={selectedExpiryDate}
                      onChange={(e) => setSelectedExpiryDate(e.target.value)}
                      className="pl-9"
                    />
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <FaCalendarAlt className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Catatan</Label>
                <Input
                  id="notes"
                  placeholder="Optional"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              
              {/* Add Button */}
              <Button 
                onClick={handleAddProduct}
                className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700"
              >
                <FaPlus className="mr-2 h-4 w-4" />
                Tambahkan Produk
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Tampilan Statistik & Preview Produk */}
      <div className="col-span-1 md:col-span-2 space-y-4">
        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-orange-500 to-red-500"></div>
          <CardHeader className="pb-2">
            <div className="flex items-center">
              <FaBoxOpen className="text-orange-500 mr-2" />
              <CardTitle className="text-lg">Statistik Stocktake</CardTitle>
            </div>
            <CardDescription>Informasi statistik stock opname</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Cards Placeholder */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-md shadow-sm p-4 bg-gradient-to-br from-orange-50 to-amber-50">
                <div className="text-sm text-gray-500 mb-1">Total Produk</div>
                <div className="font-semibold text-2xl">0</div>
              </div>
              <div className="border rounded-md shadow-sm p-4 bg-gradient-to-br from-orange-50 to-amber-50">
                <div className="text-sm text-gray-500 mb-1">Produk dengan Selisih</div>
                <div className="font-semibold text-2xl">0</div>
              </div>
              <div className="border rounded-md shadow-sm p-4 bg-gradient-to-br from-orange-50 to-amber-50">
                <div className="text-sm text-gray-500 mb-1">Total Selisih</div>
                <div className="font-semibold text-2xl">0</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Tabel Produk */}
        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-orange-500 to-red-500"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center">
              <FaBoxOpen className="text-orange-500 mr-2" />
              <CardTitle className="text-lg">Daftar Produk</CardTitle>
            </div>
            <CardDescription>Produk yang sudah ditambahkan</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Table Placeholder */}
            <div className="border rounded-md overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px]">Produk</TableHead>
                    <TableHead>Sistem</TableHead>
                    <TableHead>Fisik</TableHead>
                    <TableHead>Selisih</TableHead>
                    <TableHead className="w-[200px]">Lokasi</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      Belum ada produk ditambahkan
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StocktakeProductSelector;
