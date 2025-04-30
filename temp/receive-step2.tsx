import React, { useState, useEffect } from "react";
import { NextPage } from "next";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import Link from "next/link";
import { useRouter } from "next/router";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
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
import { useToast } from "@/components/ui/use-toast";
import { mockProducts, Product } from "@/modules/inventory/types";
import { formatRupiah } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FaWarehouse, 
  FaPlus, 
  FaSearch, 
  FaCalendarAlt, 
  FaUserTie, 
  FaEdit, 
  FaTrash, 
  FaBarcode,
  FaBoxOpen,
  FaSave,
  FaFile,
  FaTimes,
  FaTruck,
  FaMoneyBillWave,
  FaShoppingCart,
  FaExchangeAlt,
  FaClipboardCheck,
  FaInfoCircle,
  FaDatabase,
  FaChartLine,
  FaCheck,
  FaSync,
  FaTasks,
  FaCloudDownloadAlt,
  FaListAlt,
  FaClipboardList,
  FaBox,
  FaHourglassHalf,
  FaHome,
  FaChartBar
} from "react-icons/fa";

// Import service integrasi
import { integratedReceiptService } from "@/modules/inventory/services/integrated-receipt-service";
import {
  GoodsReceipt,
  ReceiptItem as TypedReceiptItem,
  ReceiptStatus,
  FinanceStatus,
  PurchaseOrder
} from "@/modules/inventory/types/receipt-types";
import { receiptDatabase } from "@/modules/inventory/data/receipt-database";

// Mock suppliers
const mockSuppliers = [
  { id: "1", name: "PT Pharma Utama" },
  { id: "2", name: "CV Medika Jaya" },
  { id: "3", name: "PT Buana Farma" }
];

// Extend Product type to ensure SKU exists
interface ProductWithSKU extends Product {
  sku: string;
  barcode?: string;
}

// Interface for receipt item
interface ReceiptItem {
  id: string;
  productId: string;
  productName: string;
  batch: string;
  expiryDate: string;
  quantity: number;
  purchasePrice: number;
  subtotal: number;
  taxPercentage?: number;
  taxAmount?: number;
  discountPercentage?: number;
  discountAmount?: number;
  total?: number;
}

const ReceivePage: NextPage = () => {
  const { toast } = useToast();
  
  // Receipt form state
  const [receiptNumber, setReceiptNumber] = useState("");
  const [useAutoNumber, setUseAutoNumber] = useState(true);
  const [receiptDate, setReceiptDate] = useState(
    new Date().toISOString().substring(0, 10)
  );
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [supplier, setSupplier] = useState("");
  const [notes, setNotes] = useState("");
  
  // Generate auto receipt number
  const generateReceiptNumber = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(10000 + Math.random() * 90000);
    return `GR/${year}/${month}/${random}`;
  };
  
  // Set auto receipt number on initial load and when toggled
  useEffect(() => {
    if (useAutoNumber) {
      setReceiptNumber(generateReceiptNumber());
    }
  }, [useAutoNumber]);
  
  // Receipt items state
  const [receiptItems, setReceiptItems] = useState<ReceiptItem[]>([]);
  
  // Product search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ProductWithSKU[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Integration state
  const [integrationStatus, setIntegrationStatus] = useState<{module: string, status: 'pending' | 'success' | 'error', message?: string}[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [selectedPO, setSelectedPO] = useState<string>("");
  
  // Selected product for adding to receipt
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [batch, setBatch] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [purchasePrice, setPurchasePrice] = useState(0);
  
  // Handle product search
  const handleSearch = () => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    
    // Filter products based on search query
    const results = mockProducts.filter(
      product => {
        const productName = product.name.toLowerCase();
        const searchLower = searchQuery.toLowerCase();
        
        // Using optional chaining for sku and barcode
        const skuMatch = product.sku?.toLowerCase().includes(searchLower) || false;
        const barcodeMatch = product.barcode?.includes(searchQuery) || false;
        
        return productName.includes(searchLower) || skuMatch || barcodeMatch;
      }
    ) as ProductWithSKU[];
    
    setSearchResults(results);
    setIsSearching(false);
  };
  
  // Handle selecting a product
  const handleSelectProduct = (product: ProductWithSKU) => {
    setSelectedProduct(product);
    setPurchasePrice(product.purchasePrice || 0); // Use 0 as fallback if purchasePrice is undefined
    setSearchResults([]);
    setSearchQuery("");
  };
  
  // Add product to receipt items
  const handleAddProduct = () => {
    if (!selectedProduct) return;
    
    if (!batch) {
      toast({
        title: "Nomor Batch Diperlukan",
        description: "Harap masukkan nomor batch produk.",
        variant: "destructive",
      });
      return;
    }
    
    if (!expiryDate) {
      toast({
        title: "Tanggal Kadaluarsa Diperlukan",
        description: "Harap masukkan tanggal kadaluarsa produk.",
        variant: "destructive",
      });
      return;
    }
    
    const newItem: ReceiptItem = {
      id: Date.now().toString(),
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      batch,
      expiryDate,
      quantity,
      purchasePrice,
      subtotal: quantity * purchasePrice,
    };
    
    setReceiptItems([...receiptItems, newItem]);
    
    // Reset form
    setSelectedProduct(null);
    setQuantity(1);
    setBatch("");
    setExpiryDate("");
    setPurchasePrice(0);
    
    toast({
      title: "Produk Ditambahkan",
      description: `${selectedProduct.name} telah ditambahkan ke penerimaan.`,
    });
  };
  
  // Remove item from receipt
  const handleRemoveItem = (itemId: string) => {
    setReceiptItems(receiptItems.filter(item => item.id !== itemId));
  };
  
  // Calculate total
  const calculateTotal = () => {
    return receiptItems.reduce((total, item) => total + item.subtotal, 0);
  };
  
  // State for integration status
  const [isProcessing, setIsProcessing] = useState(false);
  const [receiptsHistory, setReceiptsHistory] = useState<GoodsReceipt[]>([]);
  
  // Load receipts history on component mount
  useEffect(() => {
    // Load receipts history logic here
    async function loadReceiptHistory() {
      try {
        // Fetch receipts history using the new service
        const receiptsData = await integratedReceiptService.getAllGoodsReceipts(1, 10);
        setReceiptsHistory(receiptsData.data);
      } catch (error) {
        console.error("Error loading receipt history:", error);
        toast({
          title: "Error",
          description: "Gagal memuat riwayat penerimaan barang",
          variant: "destructive",
        });
      }
    }
    
    // Call the function
    loadReceiptHistory();
  }, [toast]);

  useEffect(() => {
    const fetchPurchaseOrders = async () => {
      try {
        const orders = await integratedReceiptService.getPendingPurchaseOrders();
        setPurchaseOrders(orders);
      } catch (error: any) {
        console.error('Error fetching purchase orders:', error);
        toast({
          title: "Error",
          description: "Gagal memuat riwayat penerimaan barang",
          variant: "destructive",
        });
      }
    };
    fetchPurchaseOrders();
  }, [toast]);

  // Handle PO selection
  const handleSelectPO = async (poId: string) => {
    try {
      setSelectedPO(poId);
      if (!poId || poId === 'none') return;
      
      const po = await integratedReceiptService.getPurchaseOrderById(poId);
      // Populate form with PO data
      setSupplier(po.supplierId);
      setInvoiceNumber(`INV-${po.poNumber}`);
      setNotes(`Penerimaan dari PO: ${po.poNumber}`);
      
      // Clear existing items
      setReceiptItems([]);
      
      // Add PO items as receipt items
      const poItems = po.items.map(item => ({
        id: Date.now().toString() + Math.random().toString().slice(2, 6),
        productId: item.productId,
        productName: item.productName,
        batch: "", // Require manual input
        expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().split('T')[0],
        quantity: item.quantity,
        purchasePrice: item.unitPrice,
        subtotal: item.quantity * item.unitPrice
      }));
      
      setReceiptItems(poItems);
    } catch (error: any) {
      console.error('Error selecting purchase order:', error);
      toast({
        title: "Error",
        description: `Terjadi kesalahan mengambil data PO: ${error?.message || 'Error tidak diketahui'}`,
        variant: "destructive",
      });
    }
  };
  
  const handleSaveReceipt = async () => {
    // Validate form
    if (!receiptNumber) {
      toast({
        title: "Nomor Penerimaan Diperlukan",
        description: "Harap masukkan nomor penerimaan.",
        variant: "destructive",
      });
      return;
    }
    
    if (!supplier) {
      toast({
        title: "Supplier Diperlukan",
        description: "Harap pilih supplier.",
        variant: "destructive",
      });
      return;
    }
    
    if (receiptItems.length === 0) {
      toast({
        title: "Produk Diperlukan",
        description: "Harap tambahkan minimal satu produk.",
        variant: "destructive",
      });
      return;
    }
    
    // Create receipt object for service
    const receipt: GoodsReceipt = {
      id: Date.now().toString(), // Temporary ID, will be replaced by DB
      receiptNumber,
      purchaseOrderId: selectedPO || undefined,
      supplierId: supplier,
      supplierName: mockSuppliers.find(s => s.id === supplier)?.name || "",
      invoiceNumber: invoiceNumber || undefined,
      date: receiptDate,
      dueDate: new Date(new Date(receiptDate).setDate(new Date(receiptDate).getDate() + 30)).toISOString(),
      notes: notes || undefined,
      status: 'approved' as ReceiptStatus,
      items: receiptItems.map(item => ({
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        batch: item.batch,
        expiryDate: item.expiryDate,
        quantity: item.quantity,
        unitPrice: item.purchasePrice,
        subtotal: item.quantity * item.purchasePrice,
        total: item.quantity * item.purchasePrice
      })),
      subtotal: calculateTotal(),
      tax: 0, // Could be calculated if needed
      discount: 0, // Could be calculated if needed
      total: calculateTotal(),
      createdBy: "admin", // Should be dynamic from user context
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      financeStatus: 'pending' as FinanceStatus
    };
    
    setIsProcessing(true);
    setIntegrationStatus([
      {module: 'inventory', status: 'pending', message: 'Memproses data inventory...'},
      {module: 'finance', status: 'pending', message: 'Membuat faktur pembelian...'},
      {module: 'pos', status: 'pending', message: 'Memperbarui harga produk...'},
      {module: 'purchasing', status: 'pending', message: 'Memperbarui status PO...'}
    ]);
    
    try {
      // Process receipt through integrated service
      const result = await integratedReceiptService.processCompleteGoodsReceipt(receipt);
      
      // Update status based on result
      if (result.success) {
        // Update integration status
        setIntegrationStatus(prev => prev.map(item => ({
          ...item,
          status: 'success' as const,
          message: item.module === 'inventory' ? '✅ Stok produk berhasil diperbarui' :
                    item.module === 'finance' ? `✅ Faktur pembelian berhasil dibuat: ${result.invoiceId}` :
                    item.module === 'pos' ? '✅ Harga produk berhasil diperbarui' :
                    item.module === 'purchasing' ? '✅ Status PO berhasil diperbarui' : item.message
        })));
        
        toast({
          title: "Penerimaan Berhasil Disimpan",
          description: `Nomor penerimaan: ${receiptNumber} telah berhasil disimpan dan diintegrasikan dengan semua modul terkait.`,
          variant: "default",
        });
        
        // Reset form after success
        setTimeout(() => {
          setReceiptNumber("");
          setUseAutoNumber(true);
          setReceiptDate(new Date().toISOString().substring(0, 10));
          setInvoiceNumber("");
          setSupplier("");
          setNotes("");
          setReceiptItems([]);
          setSelectedPO("");
          setIsProcessing(false);
          setIntegrationStatus([]);
        }, 2000); // Show success status for 2 seconds before resetting
      } else {
        // Update integration status for errors
        setIntegrationStatus(prev => prev.map(item => ({
          ...item,
          status: 'error' as const,
          message: `❌ Error: ${result.messages.find(msg => msg.includes(item.module)) || 'Gagal memproses'}`
        })));
        
        toast({
          title: "Gagal Menyimpan Penerimaan",
          description: result.messages.join("\n"),
          variant: "destructive",
        });
        setIsProcessing(false);
      }
    } catch (error: any) {
      // Handle errors
      setIntegrationStatus(prev => prev.map(item => ({
        ...item,
        status: 'error' as const,
        message: `❌ Error: ${error?.message || 'Terjadi kesalahan tidak diketahui'}`
      })));
      
      toast({
        title: "Error",
        description: `Terjadi kesalahan: ${error?.message || 'Terjadi kesalahan tidak diketahui'}`,
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };
  
  const router = useRouter();
  const currentPath = router.pathname;

  // Navigation items for the inventory sidebar
  const navItems = [
    { name: 'Beranda', path: '/inventory', icon: <FaHome className="w-4 h-4" /> },
    { name: 'Produk', path: '/inventory/products', icon: <FaBoxOpen className="w-4 h-4" /> },
    { name: 'Stock Opname', path: '/inventory/stocktake', icon: <FaClipboardList className="w-4 h-4" /> },
    { name: 'Kadaluarsa', path: '/inventory/expiry', icon: <FaCalendarAlt className="w-4 h-4" /> },
    { name: 'Laporan', path: '/inventory/reports', icon: <FaChartBar className="w-4 h-4" /> },
    { name: 'Penerimaan Barang', path: '/inventory/receive', icon: <FaTruck className="w-4 h-4" /> },
    { name: 'Penyesuaian', path: '/inventory/adjustment', icon: <FaExchangeAlt className="w-4 h-4" /> },
    { name: 'Grafik Stok', path: '/inventory/stock-graph', icon: <FaChartBar className="w-4 h-4" /> },
  ];

  return (
    <DashboardLayout>
      <div className="flex h-full">
        {/* Custom Inventory Sidebar */}
        <div className="w-64 h-full bg-white border-r border-gray-200 flex-shrink-0 hidden md:block">
          <div className="p-4">
            <h2 className="text-lg font-bold text-gray-800">Inventori</h2>
          </div>
          <nav className="mt-2">
            {navItems.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <Link 
                  href={item.path} 
                  key={item.path} 
                  className={`flex items-center px-4 py-3 text-sm ${isActive 
                    ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' 
                    : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <span className="mr-3">{item.icon}</span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          {/* Red-Orange Gradient Border */}
          <div className="w-full h-1 bg-gradient-to-r from-red-500 to-orange-400"></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <Breadcrumbs
          items={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Inventori", href: "/inventory" },
            { title: "Penerimaan Barang", href: "/inventory/receive" },
          ]}
          className="p-6 pb-0"
        />
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <FaTruck className="mr-3 text-red-600" /> Penerimaan Barang
            </h1>
            <p className="text-gray-600 mt-1">
              Catat dan kelola penerimaan barang ke gudang
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
              <FaFile className="mr-2 h-4 w-4" /> Riwayat Penerimaan
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Receipt Form */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-red-200 bg-gradient-to-br from-white to-red-50">
                <CardHeader className="bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-t-lg">
                  <CardTitle className="flex items-center text-lg">
                    <FaBoxOpen className="mr-2" /> Form Penerimaan
                  </CardTitle>
                  <CardDescription className="text-red-50">
                    Isi data penerimaan barang
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="receiptNumber">Nomor Penerimaan <span className="text-red-500">*</span></Label>
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs ${useAutoNumber ? 'text-red-600' : 'text-gray-500'}`}>
                          Otomatis
                        </span>
                        <div 
                          className={`w-10 h-5 rounded-full cursor-pointer ${useAutoNumber ? 'bg-gradient-to-r from-red-600 to-orange-500' : 'bg-gray-300'}`}
                          onClick={() => setUseAutoNumber(!useAutoNumber)}
                        >
                          <div 
                            className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-200 ${useAutoNumber ? 'translate-x-5' : 'translate-x-1'} mt-0.5`}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Input
                        id="receiptNumber"
                        value={receiptNumber}
                        onChange={(e) => {
                          setReceiptNumber(e.target.value);
                          if (e.target.value !== '') {
                            setUseAutoNumber(false);
                          }
                        }}
                        placeholder="GR/2025/03/0001"
                        disabled={useAutoNumber}
                        className={useAutoNumber ? 'bg-red-50' : ''}
                      />
                      {!useAutoNumber && (
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="icon"
                          className="border-red-200 text-red-600 hover:bg-red-50"
                          onClick={() => {
                            setReceiptNumber(generateReceiptNumber());
                            setUseAutoNumber(true);
                          }}
                        >
                          <FaSync className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="receiptDate">Tanggal Penerimaan <span className="text-red-500">*</span></Label>
                    <div className="relative">
                      <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input
                        id="receiptDate"
                        type="date"
                        value={receiptDate}
                        onChange={(e) => setReceiptDate(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="invoiceNumber">Nomor Faktur / Invoice</Label>
                    <Input
                      id="invoiceNumber"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      placeholder="INV/2025/0012"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex flex-col space-y-2">
                      <Label>Purchase Order</Label>
                      <Select value={selectedPO} onValueChange={(value) => handleSelectPO(value)}>
                        <SelectTrigger className="bg-white">
                          <SelectValue placeholder="Pilih Purchase Order (opsional)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Tanpa PO</SelectItem>
                          {purchaseOrders.map((po) => (
                            <SelectItem key={po.id} value={po.id}>
                              {po.poNumber} - {po.supplierName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <Label htmlFor="supplier">Supplier <span className="text-red-500">*</span></Label>
                    <Select value={supplier} onValueChange={setSupplier}>
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Pilih supplier" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockSuppliers.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="notes">Catatan</Label>
                    <Textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Catatan tambahan (opsional)"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
              
              {/* Product Search & Add */}
            <Card className="border-red-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <div className="bg-red-100 p-1.5 rounded-full mr-2">
                      <FaPlus className="h-3.5 w-3.5 text-red-600" />
                    </div>
                    Tambah Produk
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="searchProduct">Cari Produk</Label>
                    <div className="flex space-x-2">
                      <div className="relative flex-1">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input
                          id="searchProduct"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Nama produk atau barcode"
                          className="pl-10"
                        />
                      </div>
                      <Button 
                        type="button" 
                        variant="secondary"
                        onClick={handleSearch}
                      >
                        Cari
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline"
                        className="px-3"
                      >
                        <FaBarcode size={16} />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Search Results */}
                  {isSearching && <p className="text-gray-500 text-center py-2">Mencari...</p>}
                  
                  {!isSearching && searchResults.length > 0 && (
                    <div className="border rounded-md overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-50">
                            <TableHead>SKU</TableHead>
                            <TableHead>Nama</TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {searchResults.map((product) => (
                            <TableRow key={product.id} className="hover:bg-gray-50">
                              <TableCell className="font-medium">{product.sku}</TableCell>
                              <TableCell>{product.name}</TableCell>
                              <TableCell className="text-right">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleSelectProduct(product)}
                                  className="h-8 text-red-600 hover:text-red-800 hover:bg-red-50"
                                >
                                  Pilih
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                  
                  {!isSearching && searchQuery && searchResults.length === 0 && (
                    <p className="text-gray-500 text-center py-2">Tidak ada produk yang ditemukan</p>
                  )}
                  
                  {/* Selected Product Form */}
                  {selectedProduct && (
                    <div className="space-y-4 mt-4 border-t pt-4">
                      <h4 className="font-medium text-gray-800">Detail Produk: {selectedProduct.name}</h4>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="batch">Nomor Batch <span className="text-red-500">*</span></Label>
                          <Input
                            id="batch"
                            value={batch}
                            onChange={(e) => setBatch(e.target.value)}
                            placeholder="B12345"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="expiryDate">Tanggal Kadaluarsa <span className="text-red-500">*</span></Label>
                          <Input
                            id="expiryDate"
                            type="date"
                            value={expiryDate}
                            onChange={(e) => setExpiryDate(e.target.value)}
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="quantity">Jumlah <span className="text-red-500">*</span></Label>
                          <Input
                            id="quantity"
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="purchasePrice">Harga Beli (Rp) <span className="text-red-500">*</span></Label>
                          <Input
                            id="purchasePrice"
                            type="number"
                            min="0"
                            value={purchasePrice}
                            onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          onClick={handleAddProduct}
                          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                        >
                          <FaPlus className="mr-2 h-4 w-4" /> Tambahkan
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            {/* Receipt Items Table */}
            <Card className="lg:col-span-2 border-red-200">
              <CardHeader className="border-b">
                <CardTitle className="flex items-center">
                  <div className="bg-red-100 p-2 rounded-full mr-3">
                    <FaBoxOpen className="h-4 w-4 text-red-600" />
                  </div>
                  Daftar Produk yang Diterima
                </CardTitle>
                <CardDescription>
                  Produk yang akan ditambahkan ke stok
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead>Produk</TableHead>
                        <TableHead>Batch</TableHead>
                        <TableHead>Kadaluarsa</TableHead>
                        <TableHead className="text-center">Qty</TableHead>
                        <TableHead className="text-right">Harga Beli</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {receiptItems.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-6 text-gray-500">
                            Belum ada produk yang ditambahkan
                          </TableCell>
                        </TableRow>
                      ) : (
                        receiptItems.map((item) => (
                          <TableRow key={item.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">{item.productName}</TableCell>
                            <TableCell>{item.batch}</TableCell>
                            <TableCell>{new Date(item.expiryDate).toLocaleDateString()}</TableCell>
                            <TableCell className="text-center">{item.quantity}</TableCell>
                            <TableCell className="text-right">{formatRupiah(item.purchasePrice)}</TableCell>
                            <TableCell className="text-right">{formatRupiah(item.subtotal)}</TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemoveItem(item.id)}
                                className="h-8 w-8 text-red-600 hover:text-red-800 hover:bg-red-50"
                              >
                                <FaTrash className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                
                {receiptItems.length > 0 && (
                  <div className="mt-6 border-t pt-4">
                    <div className="flex justify-between items-center">
                      <div></div>
                      <div className="text-right">
                        <div className="flex items-center justify-end space-x-4">
                          <span className="text-gray-600">Total:</span>
                          <span className="text-xl font-bold text-red-600">
                            {formatRupiah(calculateTotal())}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Integration Status */}
                {integrationStatus.length > 0 && (
                  <div className="mt-6 pt-4 border-t">
                    <h3 className="font-medium mb-2">Status Integrasi:</h3>
                    <div className="space-y-2">
                      {integrationStatus.map((status, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${status.status === 'pending' ? 'bg-yellow-500' : status.status === 'success' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <span className="text-sm">{status.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="mt-6 pt-4 border-t flex justify-end space-x-3">
                  <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                    <FaTimes className="mr-2 h-4 w-4" /> Batal
                  </Button>
                  <Button 
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                    onClick={handleSaveReceipt}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <FaSync className="mr-2 h-4 w-4 animate-spin" /> Memproses...
                      </>
                    ) : (
                      <>
                        <FaSave className="mr-2 h-4 w-4" /> Simpan Penerimaan
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReceivePage;
