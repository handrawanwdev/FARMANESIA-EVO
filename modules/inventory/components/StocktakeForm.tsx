import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent 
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
  TableRow 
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
  FaMinus,
  FaTrash,
  FaExclamationTriangle,
  FaSave,
  FaArrowUp,
  FaArrowDown,
  FaMapMarkerAlt,
  FaCheck,
  FaInfoCircle,
  FaBoxes,
  FaTags,
  FaCalendarAlt
} from "react-icons/fa";
import { Product, mockProducts, mockStocks, mockCategories } from '../types';

// Interface untuk item stock opname
interface StocktakeItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  batchNumber?: string;
  expiryDate?: Date;
  locationId: string;
  systemStock: number;
  physicalStock: number;
  variance: number;
  hasVariance: boolean;
  reason?: string;
  notes?: string;
  categoryId?: string;
  drugClassification?: string;
}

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

// Data alasan selisih stok
const stockVarianceReasons = [
  { id: "damage", name: "Rusak/Hancur" },
  { id: "expired", name: "Kadaluarsa" },
  { id: "theft", name: "Kehilangan/Pencurian" },
  { id: "admin_error", name: "Kesalahan Administrasi" },
  { id: "not_received", name: "Belum Diterima" },
  { id: "return", name: "Retur ke Supplier" },
  { id: "miscounted", name: "Kesalahan Hitung" },
  { id: "incorrect_entry", name: "Kesalahan Input Data" },
  { id: "other", name: "Lainnya" },
];

// Props untuk komponen StocktakeForm
interface StocktakeFormProps {
  onSave: (items: StocktakeItem[]) => void;
  initialItems?: StocktakeItem[];
  stocktakeDate?: string;
  stocktakeBy?: string;
  stocktakeLocation?: string;
}

const StocktakeForm: React.FC<StocktakeFormProps> = ({ 
  onSave, 
  initialItems = [], 
  stocktakeDate = new Date().toISOString().substring(0, 10),
  stocktakeBy = "",
  stocktakeLocation = ""
}) => {
  const { toast } = useToast();

  // State untuk daftar produk dalam stock opname
  const [stocktakeItems, setStocktakeItems] = useState<StocktakeItem[]>(initialItems);
  
  // State untuk pencarian produk
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // State untuk filter
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  
  // State untuk produk yang dipilih
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [selectedExpiryDate, setSelectedExpiryDate] = useState<string>("");
  const [selectedSystemStock, setSelectedSystemStock] = useState<number>(0);
  const [physicalStock, setPhysicalStock] = useState<number>(0);
  const [selectedLocationId, setSelectedLocationId] = useState<string>("");
  const [varReason, setVarReason] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  
  // State untuk tampilkan yang selisih saja
  const [showOnlyVariance, setShowOnlyVariance] = useState(false);
  
  // Filter item untuk tampilan
  const filteredItems = showOnlyVariance 
    ? stocktakeItems.filter(item => item.hasVariance) 
    : stocktakeItems;

  // Handler untuk pencarian produk
  const handleSearch = () => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    
    // Filter produk berdasarkan query
    const results = mockProducts.filter(
      product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.sku && product.sku.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    
    setSearchResults(results);
    setIsSearching(false);
  };

  // Handler saat memilih produk
  const handleSelectProduct = (product: Product) => {
    // Cek apakah produk sudah ada dalam stocktake items
    const existingItem = stocktakeItems.find(item => item.productId === product.id);
    if (existingItem) {
      toast({
        title: "Produk Sudah Ditambahkan",
        description: "Produk ini sudah ada dalam daftar Stock Opname.",
        variant: "destructive"
      });
      setSearchResults([]);
      setSearchQuery("");
      return;
    }
    
    setSelectedProduct(product);
    
    // Cari stok saat ini untuk produk ini
    const stockInfo = mockStocks.find(s => s.productId === product.id);
    const systemStock = stockInfo ? stockInfo.currentStock : 0;
    
    setSelectedSystemStock(systemStock);
    setPhysicalStock(systemStock); // Default physical stock sama dengan system stock
    setSelectedLocationId(mockLocations[0].id); // Default lokasi pertama
    setSelectedBatch(""); // Reset batch
    setSelectedExpiryDate(""); // Reset tanggal kadaluarsa
    setVarReason(""); // Reset alasan
    setNotes(""); // Reset catatan
    
    setSearchResults([]);
    setSearchQuery("");
  };

  // Fungsi untuk menghitung selisih
  const calculateVariance = (physical: number, system: number) => {
    return physical - system;
  };

  // Function placeholder untuk menambahkan produk ke dalam stock opname
  const handleAddProduct = () => {
    if (!selectedProduct || !selectedLocationId) return;
    
    const variance = calculateVariance(physicalStock, selectedSystemStock);
    const hasVariance = variance !== 0;
    
    const newItem: StocktakeItem = {
      id: Date.now().toString(),
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      sku: selectedProduct.sku || 'N/A',
      unit: selectedProduct.unit,
      batchNumber: selectedBatch || undefined,
      expiryDate: selectedExpiryDate ? new Date(selectedExpiryDate) : undefined,
      locationId: selectedLocationId,
      systemStock: selectedSystemStock,
      physicalStock,
      variance,
      hasVariance,
      reason: hasVariance ? varReason : undefined,
      notes: notes || undefined,
      categoryId: selectedProduct.categoryId,
      drugClassification: selectedProduct.drugClassification
    };
    
    setStocktakeItems([...stocktakeItems, newItem]);
    
    // Reset form
    setSelectedProduct(null);
    setSelectedSystemStock(0);
    setPhysicalStock(0);
    setSelectedBatch("");
    setSelectedExpiryDate("");
    setVarReason("");
    setNotes("");
    
    toast({
      title: "Produk Ditambahkan",
      description: `${selectedProduct.name} telah ditambahkan ke Stock Opname.`,
    });
  };

  // Placeholder untuk menghapus item
  const handleRemoveItem = (itemId: string) => {
    setStocktakeItems(stocktakeItems.filter(item => item.id !== itemId));
    toast({
      title: "Produk Dihapus",
      description: "Produk telah dihapus dari Stock Opname.",
    });
  };

  // Handler untuk update physical stock dan alasan
  const handleUpdateItem = (itemId: string, physicalStock: number, reason?: string) => {
    setStocktakeItems(
      stocktakeItems.map(item => {
        if (item.id === itemId) {
          const variance = calculateVariance(physicalStock, item.systemStock);
          return {
            ...item,
            physicalStock,
            variance,
            hasVariance: variance !== 0,
            reason: variance !== 0 ? reason : undefined
          };
        }
        return item;
      })
    );
  };

  // Function untuk mendapatkan nama lokasi
  const getLocationName = (locationId: string) => {
    const location = mockLocations.find(loc => loc.id === locationId);
    return location ? location.name : "Tidak Ada";
  };

  // Function untuk mendapatkan nama kategori
  const getCategoryName = (categoryId?: string) => {
    if (!categoryId) return "Tidak Dikategorikan";
    const category = mockCategories.find(cat => cat.id === categoryId);
    return category ? category.name : "Tidak Dikategorikan";
  };

  // Simpan stock opname
  const handleSaveStocktake = () => {
    if (stocktakeItems.length === 0) {
      toast({
        title: "Tidak Ada Item",
        description: "Tidak ada produk yang ditambahkan ke Stock Opname.",
        variant: "destructive"
      });
      return;
    }
    
    onSave(stocktakeItems);
    
    toast({
      title: "Stock Opname Tersimpan",
      description: `${stocktakeItems.length} produk berhasil disimpan.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header section akan ditambahkan di bagian 2 */}
    </div>
  );
};

export default StocktakeForm;
