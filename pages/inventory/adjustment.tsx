import React, { useState, useRef } from "react";
import { NextPage } from "next";
import InventoryLayout from "@/components/layouts/inventory-layout";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { mockProducts, Product, mockStocks } from "@/modules/inventory/types";
import { formatRupiah } from "@/lib/utils";
import { 
  FaBalanceScale, 
  FaPlus, 
  FaSearch, 
  FaCalendarAlt, 
  FaUserAlt, 
  FaEdit, 
  FaTrash, 
  FaBarcode,
  FaSave,
  FaFile,
  FaTimes,
  FaArrowUp,
  FaArrowDown,
  FaHistory,
  FaExchangeAlt,
  FaFileAlt,
  FaPrint,
  FaClipboardCheck,
  FaList
} from "react-icons/fa";

// Interface for adjustment item
interface AdjustmentItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  currentStock: number;
  newStock: number;
  adjustmentQuantity: number;
  adjustmentType: "increase" | "decrease";
  reason: string;
  fromStocktake?: boolean;
}

// Interface for adjustment history
interface AdjustmentHistory {
  id: string;
  date: Date;
  adjustmentNumber: string;
  adjustmentBy: string;
  approvedBy?: string;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
  totalItems: number;
  items: AdjustmentItem[];
}

// Interface for stocktake item
interface StocktakeItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  systemStock: number;
  actualStock: number;
  difference: number;
  notes?: string;
}

// Interface for stocktake
interface Stocktake {
  id: string;
  stocktakeNumber: string;
  date: Date;
  location: string;
  conductedBy: string;
  verifiedBy?: string;
  status: 'approved' | 'pending' | 'rejected';
  notes?: string;
  items: StocktakeItem[];
}

// Mock data for stocktake
const mockStocktake: Stocktake[] = [
  {
    id: "ST-001",
    stocktakeNumber: "SO/2025/04/001",
    date: new Date("2025-04-05"),
    location: "Rak Obat Utama",
    conductedBy: "Eko Santoso",
    verifiedBy: "Budi Hartono",
    status: "approved",
    notes: "Stock opname bulanan",
    items: [
      {
        id: "ST-001-1",
        productId: "P001",
        productName: "Paracetamol 500mg",
        sku: "MED-PCT-500",
        systemStock: 120,
        actualStock: 112,
        difference: -8,
        notes: "Beberapa kemasan rusak"
      },
      {
        id: "ST-001-2",
        productId: "P002",
        productName: "Amoxicillin 500mg",
        sku: "MED-AMX-500",
        systemStock: 85,
        actualStock: 90,
        difference: 5,
        notes: "Terdapat barang datang yang belum diinput"
      },
      {
        id: "ST-001-3",
        productId: "P003",
        productName: "Vitamin C 1000mg",
        sku: "SUP-VTC-1000",
        systemStock: 200,
        actualStock: 195,
        difference: -5,
        notes: "Ditemukan produk kadaluarsa"
      }
    ]
  },
  {
    id: "ST-002",
    stocktakeNumber: "SO/2025/04/002",
    date: new Date("2025-04-06"),
    location: "Rak Kosmetik",
    conductedBy: "Diana Putri",
    verifiedBy: "Eko Santoso",
    status: "approved",
    notes: "Stock opname pada rak kosmetik",
    items: [
      {
        id: "ST-002-1",
        productId: "P010",
        productName: "Sunscreen SPF 50",
        sku: "COS-SUN-50",
        systemStock: 45,
        actualStock: 42,
        difference: -3,
        notes: "Beberapa produk tester tidak terhitung"
      },
      {
        id: "ST-002-2",
        productId: "P011",
        productName: "Facial Wash",
        sku: "COS-FCW-001",
        systemStock: 60,
        actualStock: 58,
        difference: -2,
        notes: undefined
      }
    ]
  }
];

// Mock data for adjustment history
const mockAdjustmentHistory: AdjustmentHistory[] = [
  {
    id: "ADJ-H-001",
    date: new Date("2025-03-25"),
    adjustmentNumber: "ADJ/2025/03/001",
    adjustmentBy: "Ahmad Rizky",
    approvedBy: "David Miller",
    status: 'approved',
    notes: "Penyesuaian bulanan",
    totalItems: 3,
    items: [
      { id: "ADJ-I-001-1", productId: "P001", productName: "Paracetamol 500mg", sku: "MED-PCT-500", currentStock: 120, newStock: 112, adjustmentQuantity: 8, adjustmentType: "decrease", reason: "damaged" },
      { id: "ADJ-I-001-2", productId: "P002", productName: "Amoxicillin 500mg", sku: "MED-AMX-500", currentStock: 85, newStock: 90, adjustmentQuantity: 5, adjustmentType: "increase", reason: "count error" },
      { id: "ADJ-I-001-3", productId: "P003", productName: "Vitamin C 1000mg", sku: "SUP-VTC-1000", currentStock: 200, newStock: 195, adjustmentQuantity: 5, adjustmentType: "decrease", reason: "expired" }
    ]
  },
  {
    id: "ADJ-H-002",
    date: new Date("2025-03-28"),
    adjustmentNumber: "ADJ/2025/03/002",
    adjustmentBy: "Budi Santoso",
    status: 'pending',
    notes: "Penyesuaian setelah stock opname",
    totalItems: 2,
    items: [
      { id: "ADJ-I-002-1", productId: "P004", productName: "Ibuprofen 400mg", sku: "MED-IBP-400", currentStock: 75, newStock: 70, adjustmentQuantity: 5, adjustmentType: "decrease", reason: "damaged", fromStocktake: true },
      { id: "ADJ-I-002-2", productId: "P005", productName: "Loratadine 10mg", sku: "MED-LRT-10", currentStock: 60, newStock: 65, adjustmentQuantity: 5, adjustmentType: "increase", reason: "count error", fromStocktake: true }
    ]
  },
  {
    id: "ADJ-H-003",
    date: new Date("2025-04-01"),
    adjustmentNumber: "ADJ/2025/04/001",
    adjustmentBy: "Cindy Wijaya",
    approvedBy: "Eko Prasetyo",
    status: 'approved',
    totalItems: 1,
    items: [
      { id: "ADJ-I-003-1", productId: "P006", productName: "Cetirizine 10mg", sku: "MED-CTR-10", currentStock: 45, newStock: 40, adjustmentQuantity: 5, adjustmentType: "decrease", reason: "damaged" }
    ]
  },
  {
    id: "ADJ-H-004",
    date: new Date("2025-04-03"),
    adjustmentNumber: "ADJ/2025/04/002",
    adjustmentBy: "Diana Purnama",
    approvedBy: "Farhan Ahmad",
    status: 'rejected',
    notes: "Format nomor penyesuaian tidak sesuai",
    totalItems: 2,
    items: [
      { id: "ADJ-I-004-1", productId: "P007", productName: "Omeprazole 20mg", sku: "MED-OMP-20", currentStock: 55, newStock: 50, adjustmentQuantity: 5, adjustmentType: "decrease", reason: "damaged" },
      { id: "ADJ-I-004-2", productId: "P008", productName: "Metformin 500mg", sku: "MED-MTF-500", currentStock: 100, newStock: 90, adjustmentQuantity: 10, adjustmentType: "decrease", reason: "expired" }
    ]
  }
];

// Adjustment reasons
const adjustmentReasons = [
  { id: "damaged", label: "Produk Rusak" },
  { id: "expired", label: "Produk Kadaluarsa" },
  { id: "counting", label: "Hasil Stock Opname" },
  { id: "lost", label: "Kehilangan" },
  { id: "admin", label: "Kesalahan Admin" },
  { id: "other", label: "Lainnya" }
];

const AdjustmentPage: NextPage = () => {
  const { toast } = useToast();
  
  // Adjustment form state
  const [adjustmentNumber, setAdjustmentNumber] = useState("");
  const [adjustmentDate, setAdjustmentDate] = useState(
    new Date().toISOString().substring(0, 10)
  );
  const [adjustmentBy, setAdjustmentBy] = useState("");
  const [notes, setNotes] = useState("");
  
  // Adjustment items state
  const [adjustmentItems, setAdjustmentItems] = useState<AdjustmentItem[]>([]);
  
  // Product search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Selected product for adding to adjustment
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedStock, setSelectedStock] = useState<number>(0);
  const [newStock, setNewStock] = useState<number>(0);
  const [adjustmentType, setAdjustmentType] = useState<"increase" | "decrease">("increase");
  const [reason, setReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  
  // Tab and history state
  const [activeTab, setActiveTab] = useState<"manual" | "stockopname" | "history">("manual");
  const [adjustmentHistory, setAdjustmentHistory] = useState<AdjustmentHistory[]>(mockAdjustmentHistory);
  const [selectedHistory, setSelectedHistory] = useState<AdjustmentHistory | null>(null);
  const [showAdjustmentDoc, setShowAdjustmentDoc] = useState<boolean>(false);
  const documentRef = useRef<HTMLDivElement>(null);
  
  // Stocktake state
  const [stocktakes, setStocktakes] = useState<Stocktake[]>(mockStocktake);
  const [selectedStocktake, setSelectedStocktake] = useState<Stocktake | null>(null);
  const [stocktakeItems, setStocktakeItems] = useState<StocktakeItem[]>([]);
  const [showStocktakeDetails, setShowStocktakeDetails] = useState<boolean>(false);
  
  // Format date for display
  const formatDate = (date: Date | undefined): string => {
    if (!date) return "";
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  // Handle product search
  const handleSearch = () => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    
    // Simulate API call with timeout
    setTimeout(() => {
      const results = mockProducts.filter(
        product =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (product.sku ? product.sku.toLowerCase().includes(searchQuery.toLowerCase()) : false) ||
          (product.barcode && product.barcode.includes(searchQuery))
      );
      
      setSearchResults(results);
      setIsSearching(false);
    }, 500);
  };
  
  // Handle product selection
  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setSearchResults([]);
    setSearchQuery("");
    
    // Get current stock for selected product
    const stock = mockStocks.find(s => s.productId === product.id);
    const currentStock = stock ? stock.inStock : 0;
    
    setSelectedStock(currentStock);
    setNewStock(currentStock);
  };
  
  // Handle adjustment type change and update new stock calculation
  const handleAdjustmentTypeChange = (type: "increase" | "decrease") => {
    setAdjustmentType(type);
    
    // Reset new stock to current stock when changing type
    setNewStock(selectedStock);
  };
  
  // Calculate adjustment quantity based on current and new stock
  const calculateAdjustmentQuantity = (currentStock: number, newStock: number, type: "increase" | "decrease"): number => {
    return type === "increase" 
      ? newStock - currentStock 
      : currentStock - newStock;
  };
  
  // Add product to adjustment items
  const handleAddProduct = () => {
    if (!selectedProduct) return;
    
    const adjustmentQuantity = calculateAdjustmentQuantity(
      selectedStock,
      newStock,
      adjustmentType
    );
    
    // Determine reason text
    const type = adjustmentType;
    const reasonObj = adjustmentReasons.find(r => r.id === reason);
    const reasonText = reason === "other" ? customReason : reasonObj?.label || "";
    
    const newItem: AdjustmentItem = {
      id: Date.now().toString(),
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      sku: selectedProduct.sku || '', // Maneja el caso donde sku podría ser undefined
      currentStock: selectedStock,
      newStock,
      adjustmentQuantity,
      adjustmentType: type,
      reason: reasonText,
    };
    
    setAdjustmentItems([...adjustmentItems, newItem]);
    
    // Reset product selection
    setSelectedProduct(null);
    setSelectedStock(0);
    setNewStock(0);
    setReason("");
    setCustomReason("");
    
    toast({
      title: "Produk ditambahkan",
      description: `${newItem.productName} telah ditambahkan ke penyesuaian`,
    });
  };
  
  // Remove item from adjustment
  const handleRemoveItem = (id: string) => {
    setAdjustmentItems(adjustmentItems.filter(item => item.id !== id));
    
    toast({
      title: "Produk dihapus",
      description: "Produk telah dihapus dari penyesuaian",
      variant: "destructive",
    });
  };
  
  // View stocktake details
  const handleViewStocktake = (stocktake: Stocktake) => {
    setSelectedStocktake(stocktake);
    setStocktakeItems(stocktake.items);
    setShowStocktakeDetails(true);
  };
  
  // Add stocktake items to adjustment
  const handleAddStocktakeToAdjustment = () => {
    if (!selectedStocktake) return;
    
    // Create adjustment items from stocktake items
    const newItems = selectedStocktake.items.map(item => {
      const adjustmentType: "increase" | "decrease" = item.difference < 0 ? "decrease" : "increase";
      return {
        id: Date.now().toString() + item.id,
        productId: item.productId,
        productName: item.productName,
        sku: item.sku,
        currentStock: item.systemStock,
        newStock: item.actualStock,
        adjustmentQuantity: Math.abs(item.difference),
        adjustmentType: adjustmentType,
        reason: "Hasil Stock Opname",
        fromStocktake: true
      } as AdjustmentItem;
    });
    
    // Set adjustment form data
    setAdjustmentNumber(`ADJ/SO/${selectedStocktake.stocktakeNumber.split("/").slice(-2).join("/")}`);
    setAdjustmentDate(new Date().toISOString().substring(0, 10));
    setAdjustmentBy(selectedStocktake.conductedBy);
    setNotes(`Penyesuaian dari Stock Opname ${selectedStocktake.stocktakeNumber}`);
    
    // Add items to adjustment
    setAdjustmentItems([...adjustmentItems, ...newItems]);
    
    // Change to manual tab to show the created adjustment
    setActiveTab("manual");
    setShowStocktakeDetails(false);
    
    toast({
      title: "Stock Opname ditambahkan",
      description: `${newItems.length} item dari Stock Opname ${selectedStocktake.stocktakeNumber} telah ditambahkan ke penyesuaian`,
    });
  };
  
  // Save adjustment
  const handleSaveAdjustment = () => {
    if (!adjustmentNumber || !adjustmentDate || !adjustmentBy) {
      toast({
        title: "Data tidak lengkap",
        description: "Mohon lengkapi data penyesuaian",
        variant: "destructive",
      });
      return;
    }
    
    if (adjustmentItems.length === 0) {
      toast({
        title: "Tidak ada item",
        description: "Tambahkan minimal 1 item untuk penyesuaian",
        variant: "destructive",
      });
      return;
    }
    
    // Simulate saving adjustment
    toast({
      title: "Penyesuaian disimpan",
      description: `Penyesuaian ${adjustmentNumber} berhasil disimpan`,
    });
    
    // Reset form
    setAdjustmentNumber("");
    setAdjustmentDate(new Date().toISOString().substring(0, 10));
    setAdjustmentBy("");
    setNotes("");
    setAdjustmentItems([]);
  };

  // View document handler
  const handleViewDocument = (history: AdjustmentHistory) => {
    setSelectedHistory(history);
    setShowAdjustmentDoc(true);
  };
  
  // Print document handler
  const handlePrintDocument = () => {
    if (!documentRef.current) return;
    
    const printContent = documentRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    // Create print window
    document.body.innerHTML = `
      <html>
        <head>
          <title>Dokumen Penyesuaian</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .header h1 { margin: 0; color: #f97316; }
            .header p { margin: 5px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #fff8eb; }
            .signature-area { margin-top: 50px; display: flex; justify-content: space-between; }
            .signature-box { width: 45%; text-align: center; }
            .signature-line { margin-top: 60px; border-top: 1px solid #000; }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `;
    
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload(); // Reload to restore all event handlers
  };
  
  return (
    <InventoryLayout>
      <div className="flex flex-col">
        <Breadcrumbs
          items={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Inventori", href: "/inventory" },
            { title: "Penyesuaian Stok", href: "/inventory/adjustment" },
          ]}
          className="mb-6"
        />
        
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                <FaBalanceScale className="mr-3 text-orange-500" /> Penyesuaian Stok
              </h1>
              <p className="text-gray-600 mt-1">
                Sesuaikan stok fisik dengan stok di sistem
              </p>
            </div>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex space-x-2 border-b border-orange-100">
            <button
              onClick={() => setActiveTab("manual")}
              className={`px-4 py-2 font-medium rounded-t-lg transition-all ${activeTab === "manual" 
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white" 
                : "text-gray-600 hover:text-orange-500 hover:bg-orange-50"}`}
            >
              <FaExchangeAlt className="inline-block mr-2" /> Penyesuaian Manual
            </button>
            <button
              onClick={() => setActiveTab("stockopname")}
              className={`px-4 py-2 font-medium rounded-t-lg transition-all ${activeTab === "stockopname" 
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white" 
                : "text-gray-600 hover:text-orange-500 hover:bg-orange-50"}`}
            >
              <FaClipboardCheck className="inline-block mr-2" /> Dari Stock Opname
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-4 py-2 font-medium rounded-t-lg transition-all ${activeTab === "history" 
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white" 
                : "text-gray-600 hover:text-orange-500 hover:bg-orange-50"}`}
            >
              <FaHistory className="inline-block mr-2" /> Riwayat Penyesuaian
            </button>
          </div>
          
          {/* Tab Content */}
          <div className="mt-4">
            {/* Manual Adjustment Tab */}
            {activeTab === "manual" && (
              <div className="space-y-6">
                <Card className="overflow-hidden">
                  <div className="h-2 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                  <CardHeader>
                    <CardTitle className="text-xl font-semibold flex items-center">
                      <FaExchangeAlt className="mr-2 text-orange-500" /> Form Penyesuaian Manual
                    </CardTitle>
                    <CardDescription>
                      Isi data untuk penyesuaian manual stok produk
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div>
                        <Label htmlFor="adjustment-number">Nomor Penyesuaian</Label>
                        <Input
                          id="adjustment-number"
                          value={adjustmentNumber}
                          onChange={(e) => setAdjustmentNumber(e.target.value)}
                          placeholder="ADJ/YYYY/MM/001"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="adjustment-date">Tanggal</Label>
                        <Input
                          id="adjustment-date"
                          type="date"
                          value={adjustmentDate}
                          onChange={(e) => setAdjustmentDate(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="adjustment-by">Disesuaikan Oleh</Label>
                        <Input
                          id="adjustment-by"
                          value={adjustmentBy}
                          onChange={(e) => setAdjustmentBy(e.target.value)}
                          placeholder="Nama petugas"
                          className="mt-1"
                        />
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <Label htmlFor="notes">Catatan</Label>
                      <Textarea
                        id="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Tambahkan catatan penyesuaian di sini"
                        className="mt-1"
                        rows={3}
                      />
                    </div>
                    
                    <div className="bg-orange-50 p-4 rounded-lg mb-6">
                      <h3 className="font-medium text-orange-800 mb-3">Cari Produk</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="col-span-2">
                          <div className="relative">
                            <Input
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="Cari nama produk, SKU, atau scan barcode"
                              className="pr-10"
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                              <FaSearch className="text-gray-400" />
                            </div>
                          </div>
                          {isSearching && <p className="text-sm text-gray-500 mt-1">Mencari...</p>}
                          {searchResults.length > 0 && (
                            <div className="mt-2 bg-white shadow-lg rounded-md border border-gray-200 absolute z-10 max-h-60 overflow-y-auto w-full md:w-1/2">
                              {searchResults.map((product) => (
                                <div
                                  key={product.id}
                                  className="p-2 hover:bg-orange-50 cursor-pointer border-b last:border-b-0"
                                  onClick={() => handleSelectProduct(product)}
                                >
                                  <div className="font-medium">{product.name}</div>
                                  <div className="text-sm text-gray-500">
                                    {product.sku && <span className="mr-2">SKU: {product.sku}</span>}
                                    {product.barcode && <span>Barcode: {product.barcode}</span>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <Button
                            onClick={handleSearch}
                            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                          >
                            <FaSearch className="mr-2" /> Cari Produk
                          </Button>
                        </div>
                      </div>
                    </div>
                  
                    {/* Product Adjustment Form */}
                    {selectedProduct && (
                      <div className="bg-white border border-orange-200 rounded-lg p-4 mb-6">
                        <h3 className="font-medium text-orange-800 mb-3">Informasi Penyesuaian</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-500">Produk</p>
                            <p className="font-medium">{selectedProduct.name}</p>
                            {selectedProduct.sku && <p className="text-sm">SKU: {selectedProduct.sku}</p>}
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Stok Saat Ini</p>
                            <p className="font-medium">{selectedStock}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <Label htmlFor="adjustment-type">Tipe Penyesuaian</Label>
                            <div className="flex space-x-2 mt-1">
                              <Button
                                type="button"
                                onClick={() => handleAdjustmentTypeChange("increase")}
                                className={`flex-1 ${adjustmentType === "increase" 
                                  ? "bg-gradient-to-r from-green-500 to-emerald-500" 
                                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                              >
                                <FaArrowUp className="mr-1" /> Tambah
                              </Button>
                              <Button
                                type="button"
                                onClick={() => handleAdjustmentTypeChange("decrease")}
                                className={`flex-1 ${adjustmentType === "decrease" 
                                  ? "bg-gradient-to-r from-red-500 to-rose-500" 
                                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                              >
                                <FaArrowDown className="mr-1" /> Kurang
                              </Button>
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="new-stock">Stok Baru</Label>
                            <Input
                              id="new-stock"
                              type="number"
                              value={newStock}
                              onChange={(e) => setNewStock(parseInt(e.target.value) || 0)}
                              min={adjustmentType === "decrease" ? 0 : selectedStock}
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label htmlFor="adjustment-quantity">Jumlah Penyesuaian</Label>
                            <Input
                              id="adjustment-quantity"
                              type="number"
                              value={calculateAdjustmentQuantity(selectedStock, newStock, adjustmentType)}
                              disabled
                              className="mt-1 bg-gray-100"
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <Label htmlFor="reason">Alasan Penyesuaian</Label>
                            <Select 
                              value={reason} 
                              onValueChange={setReason}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Pilih alasan penyesuaian" />
                              </SelectTrigger>
                              <SelectContent>
                                {adjustmentReasons.map((r) => (
                                  <SelectItem key={r.id} value={r.id}>
                                    {r.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          {reason === "other" && (
                            <div>
                              <Label htmlFor="custom-reason">Alasan Lainnya</Label>
                              <Input
                                id="custom-reason"
                                value={customReason}
                                onChange={(e) => setCustomReason(e.target.value)}
                                placeholder="Masukkan alasan penyesuaian"
                                className="mt-1"
                              />
                            </div>
                          )}
                        </div>
                        
                        <div className="flex justify-end mt-4">
                          <Button 
                            variant="outline" 
                            onClick={() => setSelectedProduct(null)} 
                            className="mr-2 border-orange-200 text-orange-600 hover:bg-orange-50"
                          >
                            <FaTimes className="mr-1" /> Batal
                          </Button>
                          <Button 
                            onClick={handleAddProduct}
                            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                            disabled={!reason || (reason === "other" && !customReason)}
                          >
                            <FaPlus className="mr-1" /> Tambah Produk
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    {/* Items Table */}
                    {adjustmentItems.length > 0 && (
                      <div className="mt-6">
                        <h3 className="font-medium text-gray-800 mb-3">Daftar Item Penyesuaian</h3>
                        <div className="border rounded-lg overflow-hidden">
                          <Table>
                            <TableHeader>
                              <TableRow className="bg-orange-50">
                                <TableHead className="w-[50px]">No</TableHead>
                                <TableHead>Produk</TableHead>
                                <TableHead>Stok Saat Ini</TableHead>
                                <TableHead>Stok Baru</TableHead>
                                <TableHead>Penyesuaian</TableHead>
                                <TableHead>Alasan</TableHead>
                                <TableHead className="w-[100px]">Aksi</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {adjustmentItems.map((item, index) => (
                                <TableRow key={item.id}>
                                  <TableCell>{index + 1}</TableCell>
                                  <TableCell>
                                    <div className="font-medium">{item.productName}</div>
                                    <div className="text-sm text-gray-500">SKU: {item.sku}</div>
                                  </TableCell>
                                  <TableCell>{item.currentStock}</TableCell>
                                  <TableCell>{item.newStock}</TableCell>
                                  <TableCell>
                                    <Badge className={item.adjustmentType === "increase" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                                      {item.adjustmentType === "increase" ? "+" : "-"}{item.adjustmentQuantity}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>{item.reason}</TableCell>
                                  <TableCell>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleRemoveItem(item.id)}
                                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                    >
                                      <FaTrash />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        
                        <div className="mt-4 flex justify-end">
                          <Button 
                            onClick={handleSaveAdjustment}
                            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                          >
                            <FaSave className="mr-2" /> Simpan Penyesuaian
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
            
            {/* Stockopname Adjustment Tab */}
            {activeTab === "stockopname" && (
              <div className="space-y-6">
                <Card className="overflow-hidden">
                  <div className="h-2 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                  <CardHeader>
                    <CardTitle className="text-xl font-semibold flex items-center">
                      <FaClipboardCheck className="mr-2 text-orange-500" /> Penyesuaian dari Stock Opname
                    </CardTitle>
                    <CardDescription>
                      Penyesuaian stok berdasarkan hasil stock opname
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stocktakes.length === 0 ? (
                      <div className="p-6 text-center">
                        <FaList className="mx-auto text-5xl text-orange-300 mb-4" />
                        <h3 className="text-xl font-medium text-gray-700 mb-2">Tidak ada hasil stock opname yang menunggu penyesuaian</h3>
                        <p className="text-gray-500 mb-4">Saat ini tidak ada data stock opname yang perlu disesuaikan</p>
                        <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600">
                          <FaClipboardCheck className="mr-2" /> Mulai Stock Opname Baru
                        </Button>
                      </div>
                    ) : (
                      <div className="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-orange-50">
                              <TableHead>Nomor Stock Opname</TableHead>
                              <TableHead>Tanggal</TableHead>
                              <TableHead>Lokasi</TableHead>
                              <TableHead>Dilakukan Oleh</TableHead>
                              <TableHead>Diverifikasi Oleh</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {stocktakes.map((stocktake) => (
                              <TableRow key={stocktake.id}>
                                <TableCell className="font-medium">{stocktake.stocktakeNumber}</TableCell>
                                <TableCell>{formatDate(stocktake.date)}</TableCell>
                                <TableCell>{stocktake.location}</TableCell>
                                <TableCell>{stocktake.conductedBy}</TableCell>
                                <TableCell>{stocktake.verifiedBy || "-"}</TableCell>
                                <TableCell>
                                  <Badge className={
                                    stocktake.status === "approved" 
                                      ? "bg-green-100 text-green-800" 
                                      : stocktake.status === "rejected"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-yellow-100 text-yellow-800"
                                  }>
                                    {stocktake.status === "approved" 
                                      ? "Disetujui" 
                                      : stocktake.status === "rejected"
                                        ? "Ditolak"
                                        : "Menunggu"}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => handleViewStocktake(stocktake)}
                                    className="text-orange-500 hover:text-orange-700 hover:bg-orange-50"
                                  >
                                    <FaFileAlt />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
            
            {/* Adjustment History Tab */}
            {activeTab === "history" && (
              <div className="space-y-6">
                <Card className="overflow-hidden">
                  <div className="h-2 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                  <CardHeader>
                    <CardTitle className="text-xl font-semibold flex items-center">
                      <FaHistory className="mr-2 text-orange-500" /> Riwayat Penyesuaian
                    </CardTitle>
                    <CardDescription>
                      Daftar penyesuaian stok yang telah dilakukan
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-orange-50">
                            <TableHead>Nomor Penyesuaian</TableHead>
                            <TableHead>Tanggal</TableHead>
                            <TableHead>Disesuaikan Oleh</TableHead>
                            <TableHead>Disetujui Oleh</TableHead>
                            <TableHead>Jumlah Item</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {adjustmentHistory.map((history) => (
                            <TableRow key={history.id}>
                              <TableCell className="font-medium">{history.adjustmentNumber}</TableCell>
                              <TableCell>{formatDate(history.date)}</TableCell>
                              <TableCell>{history.adjustmentBy}</TableCell>
                              <TableCell>{history.approvedBy || "-"}</TableCell>
                              <TableCell>{history.totalItems}</TableCell>
                              <TableCell>
                                <Badge className={
                                  history.status === "approved" 
                                    ? "bg-green-100 text-green-800" 
                                    : history.status === "rejected"
                                      ? "bg-red-100 text-red-800"
                                      : "bg-yellow-100 text-yellow-800"
                                }>
                                  {history.status === "approved" 
                                    ? "Disetujui" 
                                    : history.status === "rejected"
                                      ? "Ditolak"
                                      : "Menunggu"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => handleViewDocument(history)}
                                  className="text-orange-500 hover:text-orange-700 hover:bg-orange-50 mr-1"
                                >
                                  <FaFileAlt />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                  onClick={() => {
                                    setSelectedHistory(history);
                                    setShowAdjustmentDoc(true);
                                    setTimeout(() => handlePrintDocument(), 500);
                                  }}
                                >
                                  <FaPrint />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
            
            {/* Stocktake Details Modal */}
            {showStocktakeDetails && selectedStocktake && (
              <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800">Detail Stock Opname</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowStocktakeDetails(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <FaTimes />
                    </Button>
                  </div>
                  
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <p><span className="font-medium">Nomor Stock Opname:</span> {selectedStocktake.stocktakeNumber}</p>
                        <p><span className="font-medium">Tanggal:</span> {formatDate(selectedStocktake.date)}</p>
                        <p><span className="font-medium">Lokasi:</span> {selectedStocktake.location}</p>
                      </div>
                      <div>
                        <p><span className="font-medium">Dilakukan Oleh:</span> {selectedStocktake.conductedBy}</p>
                        <p><span className="font-medium">Diverifikasi Oleh:</span> {selectedStocktake.verifiedBy || "-"}</p>
                        <p>
                          <span className="font-medium">Status:</span> 
                          <Badge className={
                            selectedStocktake.status === "approved" 
                              ? "bg-green-100 text-green-800 ml-2" 
                              : selectedStocktake.status === "rejected"
                                ? "bg-red-100 text-red-800 ml-2"
                                : "bg-yellow-100 text-yellow-800 ml-2"
                          }>
                            {selectedStocktake.status === "approved" 
                              ? "Disetujui" 
                              : selectedStocktake.status === "rejected"
                                ? "Ditolak"
                                : "Menunggu"}
                          </Badge>
                        </p>
                      </div>
                    </div>
                    
                    {selectedStocktake.notes && (
                      <div className="mb-6">
                        <p className="font-medium">Catatan:</p>
                        <p className="bg-gray-50 p-3 rounded-md">{selectedStocktake.notes}</p>
                      </div>
                    )}
                    
                    <h3 className="font-semibold text-lg mb-3">Item Stock Opname</h3>
                    <div className="border rounded-lg overflow-hidden mb-6">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-orange-50">
                            <TableHead className="w-[50px]">No</TableHead>
                            <TableHead>Produk</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Stok Sistem</TableHead>
                            <TableHead>Stok Aktual</TableHead>
                            <TableHead>Perbedaan</TableHead>
                            <TableHead>Catatan</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {stocktakeItems.map((item, index) => (
                            <TableRow key={item.id}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell>
                                <div className="font-medium">{item.productName}</div>
                              </TableCell>
                              <TableCell>{item.sku}</TableCell>
                              <TableCell>{item.systemStock}</TableCell>
                              <TableCell>{item.actualStock}</TableCell>
                              <TableCell>
                                <Badge className={
                                  item.difference === 0 
                                    ? "bg-gray-100 text-gray-800" 
                                    : item.difference > 0
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                }>
                                  {item.difference > 0 ? "+" : ""}{item.difference}
                                </Badge>
                              </TableCell>
                              <TableCell>{item.notes || "-"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                  
                  <div className="sticky bottom-0 bg-white border-t p-4 flex justify-end space-x-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowStocktakeDetails(false)}
                      className="border-orange-200 text-orange-600 hover:bg-orange-50"
                    >
                      <FaTimes className="mr-2" /> Tutup
                    </Button>
                    <Button 
                      onClick={handleAddStocktakeToAdjustment}
                      className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                    >
                      <FaExchangeAlt className="mr-2" /> Buat Penyesuaian
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Adjustment Document Modal */}
            {showAdjustmentDoc && selectedHistory && (
              <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800">Dokumen Penyesuaian Stok</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAdjustmentDoc(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <FaTimes />
                    </Button>
                  </div>
                  
                  <div className="p-6" ref={documentRef}>
                    <div className="header">
                      <h1 className="text-2xl font-bold text-center mb-1 text-orange-500">Dokumen Penyesuaian Stok</h1>
                      <p className="text-center text-gray-600 border-b pb-4 mb-4">{selectedHistory.adjustmentNumber}</p>
                      
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                          <p><span className="font-medium">Tanggal:</span> {formatDate(selectedHistory.date)}</p>
                          <p><span className="font-medium">Disesuaikan Oleh:</span> {selectedHistory.adjustmentBy}</p>
                          {selectedHistory.approvedBy && (
                            <p><span className="font-medium">Disetujui Oleh:</span> {selectedHistory.approvedBy}</p>
                          )}
                        </div>
                        <div>
                          <p>
                            <span className="font-medium">Status:</span> 
                            <span className={
                              selectedHistory.status === "approved" 
                                ? "text-green-600" 
                                : selectedHistory.status === "rejected"
                                  ? "text-red-600"
                                  : "text-yellow-600"
                            }>
                              {selectedHistory.status === "approved" 
                                ? "Disetujui" 
                                : selectedHistory.status === "rejected"
                                  ? "Ditolak"
                                  : "Menunggu"}
                            </span>
                          </p>
                          <p><span className="font-medium">Jumlah Item:</span> {selectedHistory.totalItems}</p>
                          {selectedHistory.notes && (
                            <p><span className="font-medium">Catatan:</span> {selectedHistory.notes}</p>
                          )}
                        </div>
                      </div>
                      
                      <table className="w-full border-collapse border border-gray-300">
                        <thead>
                          <tr className="bg-orange-50">
                            <th className="border border-gray-300 p-2 text-left">No</th>
                            <th className="border border-gray-300 p-2 text-left">Produk</th>
                            <th className="border border-gray-300 p-2 text-left">SKU</th>
                            <th className="border border-gray-300 p-2 text-left">Stok Awal</th>
                            <th className="border border-gray-300 p-2 text-left">Stok Baru</th>
                            <th className="border border-gray-300 p-2 text-left">Penyesuaian</th>
                            <th className="border border-gray-300 p-2 text-left">Alasan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedHistory.items.map((item, index) => (
                            <tr key={item.id}>
                              <td className="border border-gray-300 p-2">{index + 1}</td>
                              <td className="border border-gray-300 p-2">{item.productName}</td>
                              <td className="border border-gray-300 p-2">{item.sku}</td>
                              <td className="border border-gray-300 p-2">{item.currentStock}</td>
                              <td className="border border-gray-300 p-2">{item.newStock}</td>
                              <td className="border border-gray-300 p-2">
                                <span className={item.adjustmentType === "increase" ? "text-green-600" : "text-red-600"}>
                                  {item.adjustmentType === "increase" ? "+" : "-"}{item.adjustmentQuantity}
                                </span>
                              </td>
                              <td className="border border-gray-300 p-2">{item.reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      
                      <div className="signature-area mt-12">
                        <div className="signature-box">
                          <p className="text-center mb-1">Dibuat Oleh:</p>
                          <div className="signature-line"></div>
                          <p className="text-center mt-1">{selectedHistory.adjustmentBy}</p>
                        </div>
                        <div className="signature-box">
                          <p className="text-center mb-1">{selectedHistory.status === "approved" ? "Disetujui" : "Disetujui"} Oleh:</p>
                          <div className="signature-line"></div>
                          <p className="text-center mt-1">{selectedHistory.approvedBy || "_____________"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="sticky bottom-0 bg-white border-t p-4 flex justify-end space-x-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowAdjustmentDoc(false)}
                      className="border-orange-200 text-orange-600 hover:bg-orange-50"
                    >
                      <FaTimes className="mr-2" /> Tutup
                    </Button>
                    <Button 
                      onClick={handlePrintDocument}
                      className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                    >
                      <FaPrint className="mr-2" /> Cetak Dokumen
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </InventoryLayout>
  );
};

export default AdjustmentPage;
