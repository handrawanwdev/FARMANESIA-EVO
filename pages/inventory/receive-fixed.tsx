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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
  FaInfoCircle,
  FaDatabase,
  FaChartLine,
  FaCheck,
  FaSync,
  FaHome,
  FaChartBar,
  FaClipboardList
} from "react-icons/fa";

// Import service integrasi
import IntegratedReceiptService from "@/modules/inventory/services/integrated-receipt-service";
import { nanoid } from "nanoid";
import { GoodsReceipt, ReceiptItem, PurchaseOrder } from "@/modules/inventory/types/receipt-types";

interface ReceivePageProps {}

interface ProductWithSKU {
  id: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
  unit: string;
  description?: string;
  category?: string;
  expiryDate?: string;
  supplier?: string;
  purchasePrice?: number;
}

const ReceivePage: NextPage<ReceivePageProps> = () => {
  // Service
  const receiptService = new IntegratedReceiptService();
  const { toast } = useToast();

  // State section 
  const [pendingOrders, setPendingOrders] = useState<PurchaseOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredProducts, setFilteredProducts] = useState<ProductWithSKU[]>([]);
  const [searchResult, setSearchResult] = useState<ProductWithSKU | null>(null);
  const [receiptItems, setReceiptItems] = useState<ReceiptItem[]>([]);
  const [receiptNote, setReceiptNote] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [warehouseId, setWarehouseId] = useState("warehouse-001");
  const [selectedWarehouse, setSelectedWarehouse] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentView, setCurrentView] = useState<"main" | "integration-status">("main");
  
  // Integration status tracking
  const [integrationStatus, setIntegrationStatus] = useState([
    { module: "inventory", status: "pending" as const, message: "⏳ Menunggu proses..." },
    { module: "finance", status: "pending" as const, message: "⏳ Menunggu proses..." },
    { module: "purchaseorder", status: "pending" as const, message: "⏳ Menunggu proses..." },
  ]);
  
  // Formulir penerimaan
  const [receiptForm, setReceiptForm] = useState({
    poNumber: "",
    invoiceNumber: "",
    receiptDate: new Date().toISOString().split('T')[0],
    dueDate: (() => {
      const date = new Date();
      date.setDate(date.getDate() + 30);
      return date.toISOString().split('T')[0];
    })(),
    supplierId: "",
    paymentStatus: "unpaid" as const,
    paymentMethod: "transfer" as const,
    taxIncluded: false,
    taxRate: 11,
    subtotal: 0,
    taxAmount: 0,
    discountAmount: 0,
    total: 0,
    notes: ""
  });
  
  // Calculations
  useEffect(() => {
    let subtotal = receiptItems.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    let taxAmount = 0;
    
    if (receiptForm.taxIncluded) {
      taxAmount = subtotal * (receiptForm.taxRate / 100);
    }
    
    const total = subtotal + taxAmount - receiptForm.discountAmount;
    
    setReceiptForm(prev => ({
      ...prev,
      subtotal,
      taxAmount,
      total
    }));
  }, [receiptItems, receiptForm.taxIncluded, receiptForm.taxRate, receiptForm.discountAmount]);
  
  // Load pending orders on mount
  useEffect(() => {
    const loadPendingOrders = async () => {
      try {
        const orders = await receiptService.getPendingPurchaseOrders();
        console.log('Pending orders loaded:', orders);
        setPendingOrders(orders);
      } catch (error) {
        console.error('Error loading pending orders:', error);
        toast({
          title: "Error",
          description: "Tidak dapat memuat daftar pesanan tertunda.",
          variant: "destructive",
        });
      }
    };
    
    loadPendingOrders();
  }, []);
  
  // Product search effect
  useEffect(() => {
    if (searchQuery.length >= 3) {
      const filtered = mockProducts.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku.includes(searchQuery)
      );
      
      setFilteredProducts(filtered.map(product => ({
        id: product.id,
        sku: product.sku,
        name: product.name,
        price: product.price,
        stock: product.stock,
        unit: product.unit,
        description: product.description,
        category: product.category,
        purchasePrice: product.price * 0.7, // Asumsi harga beli 70% dari harga jual
      })));
    } else {
      setFilteredProducts([]);
    }
  }, [searchQuery]);
  
  // Handle selecting an order
  const handleSelectOrder = async (order: PurchaseOrder) => {
    setSelectedOrder(order);
    
    // Set supplier info
    setSupplierName(order.supplierName);
    setReceiptForm(prev => ({
      ...prev,
      poNumber: order.orderNumber,
      supplierId: order.supplierId,
      // Populate other fields as needed
    }));
    
    // Convert order items to receipt items
    const items: ReceiptItem[] = order.items.map(item => ({
      id: nanoid(),
      productId: item.productId,
      productName: item.productName,
      sku: item.sku || 'N/A',
      batch: '', // To be filled manually
      quantity: item.quantity,
      receivedQuantity: item.quantity, // Default to ordered quantity
      unit: item.unit,
      price: item.price,
      discount: 0,
      taxes: 0,
      subtotal: item.price * item.quantity,
      total: item.price * item.quantity,
      expiryDate: null, // To be filled manually
      notes: '',
      poItemId: item.id
    }));
    
    setReceiptItems(items);
  };
  
  // Handle updating a receipt item
  const handleUpdateItem = (index: number, key: keyof ReceiptItem, value: any) => {
    setReceiptItems(prev => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [key]: value
      };
      
      // Recalculate totals if needed
      if (key === 'quantity' || key === 'price' || key === 'discount') {
        const item = updated[index];
        item.subtotal = item.quantity * item.price;
        item.total = item.subtotal - (item.discount || 0) + (item.taxes || 0);
      }
      
      return updated;
    });
  };
  
  // Handle adding a product from search
  const handleAddProduct = (product: ProductWithSKU) => {
    const newItem: ReceiptItem = {
      id: nanoid(),
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      batch: '',
      quantity: 1,
      receivedQuantity: 1,
      unit: product.unit,
      price: product.purchasePrice || 0,
      discount: 0,
      taxes: 0,
      subtotal: product.purchasePrice || 0,
      total: product.purchasePrice || 0,
      expiryDate: null,
      notes: '',
      poItemId: null
    };
    
    setReceiptItems(prev => [...prev, newItem]);
    setSearchQuery('');
    setSearchResult(null);
    setFilteredProducts([]);
  };
  
  // Handle removing an item
  const handleRemoveItem = (index: number) => {
    setReceiptItems(prev => prev.filter((_, i) => i !== index));
  };
  
  // Save receipt
  const handleSaveReceipt = async () => {
    if (receiptItems.length === 0) {
      toast({
        title: "Validasi Gagal",
        description: "Setidaknya tambahkan satu item untuk disimpan.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsProcessing(true);
      
      // Prepare the receipt data
      const receiptData: GoodsReceipt = {
        id: nanoid(),
        receiptNumber: `RCV-${Math.floor(100000 + Math.random() * 900000)}`,
        poNumber: receiptForm.poNumber,
        invoiceNumber: receiptForm.invoiceNumber,
        receiptDate: receiptForm.receiptDate,
        dueDate: receiptForm.dueDate,
        supplierId: receiptForm.supplierId,
        supplierName: supplierName,
        warehouseId: warehouseId,
        status: "completed",
        financeStatus: receiptForm.paymentStatus,
        items: receiptItems,
        subtotal: receiptForm.subtotal,
        taxAmount: receiptForm.taxAmount,
        discountAmount: receiptForm.discountAmount,
        total: receiptForm.total,
        notes: receiptForm.notes,
        createdBy: "user-001",
        createdAt: new Date().toISOString()
      };
      
      // Show integration status view
      setCurrentView("integration-status");
      
      // Step 1: Save the receipt
      const result = await receiptService.saveGoodsReceipt(receiptData);
      
      if (result.success) {
        // Update integration status
        setIntegrationStatus(prev => prev.map(item => 
          item.module === "purchaseorder" 
            ? { ...item, status: "success", message: "✅ PO diperbarui ke status 'received'" }
            : item
        ));
        
        // Step 2: Update inventory stock
        try {
          const adjustments = await receiptService.updateInventoryStock(receiptItems);
          
          if (adjustments.length > 0) {
            setIntegrationStatus(prev => prev.map(item => 
              item.module === "inventory" 
                ? { ...item, status: "success", message: `✅ ${adjustments.length} item diperbarui di inventaris` }
                : item
            ));
            
            // Step 3: Create stock movement history
            const historyCreated = await receiptService.createStockMovementHistory(
              receiptData.id,
              receiptItems,
              "Penerimaan barang"
            );
            
            if (historyCreated) {
              // Step 4: Create purchase invoice
              const invoiceId = await receiptService.createPurchaseInvoice(receiptData);
              
              if (invoiceId) {
                setIntegrationStatus(prev => prev.map(item => 
                  item.module === "finance" 
                    ? { ...item, status: "success", message: `✅ Faktur pembelian dibuat: ${invoiceId}` }
                    : item
                ));
                
                // All steps successful
                toast({
                  title: "Berhasil",
                  description: "Penerimaan barang berhasil disimpan dan terintegrasi.",
                });
              }
            }
          }
        } catch (error) {
          // Handle inventory update error
          setIntegrationStatus(prev => prev.map(item => 
            item.module === "inventory" 
              ? { ...item, status: "error", message: `❌ Error: ${error}` }
              : item
          ));
        }
        
        setIsProcessing(false);
      } else {
        // Update integration status for errors
        setIntegrationStatus(prev => prev.map(item => ({
          ...item,
          status: "error" as const,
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
        status: "error" as const,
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
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              {/* Receipt Form */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="border-red-200 bg-gradient-to-br from-white to-red-50">
                  <CardHeader>
                    <CardTitle className="flex items-center text-red-700">
                      <FaBoxOpen className="mr-2 h-5 w-5" /> Formulir Penerimaan
                    </CardTitle>
                    <CardDescription className="text-red-600/80">
                      Masukkan detail penerimaan barang
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* PO Selection */}
                    <div className="space-y-2">
                      <Label htmlFor="poNumber">No. Purchase Order</Label>
                      <div className="flex gap-2">
                        <Input 
                          id="poNumber"
                          value={receiptForm.poNumber}
                          onChange={(e) => setReceiptForm({...receiptForm, poNumber: e.target.value})}
                          placeholder="Masukkan No. PO"
                          className="flex-1"
                        />
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => document.getElementById('po-select-modal')?.classList.remove('hidden')}
                        >
                          <FaSearch className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Invoice Number */}
                    <div className="space-y-2">
                      <Label htmlFor="invoiceNumber">No. Faktur Supplier</Label>
                      <Input 
                        id="invoiceNumber"
                        value={receiptForm.invoiceNumber}
                        onChange={(e) => setReceiptForm({...receiptForm, invoiceNumber: e.target.value})}
                        placeholder="Masukkan No. Faktur"
                      />
                    </div>
                    
                    {/* Receipt Date */}
                    <div className="space-y-2">
                      <Label htmlFor="receiptDate">Tanggal Penerimaan</Label>
                      <Input 
                        id="receiptDate"
                        type="date"
                        value={receiptForm.receiptDate}
                        onChange={(e) => setReceiptForm({...receiptForm, receiptDate: e.target.value})}
                      />
                    </div>
                    
                    {/* Due Date */}
                    <div className="space-y-2">
                      <Label htmlFor="dueDate">Jatuh Tempo Pembayaran</Label>
                      <Input 
                        id="dueDate"
                        type="date"
                        value={receiptForm.dueDate}
                        onChange={(e) => setReceiptForm({...receiptForm, dueDate: e.target.value})}
                      />
                    </div>
                    
                    {/* Supplier */}
                    <div className="space-y-2">
                      <Label htmlFor="supplierName">Supplier</Label>
                      <Input 
                        id="supplierName"
                        value={supplierName}
                        onChange={(e) => setSupplierName(e.target.value)}
                        placeholder="Nama Supplier"
                        readOnly={!!selectedOrder}
                      />
                    </div>
                    
                    {/* Warehouse */}
                    <div className="space-y-2">
                      <Label htmlFor="warehouse">Gudang Tujuan</Label>
                      <Select 
                        value={warehouseId} 
                        onValueChange={(value) => setWarehouseId(value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih gudang" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="warehouse-001">Gudang Utama</SelectItem>
                          <SelectItem value="warehouse-002">Gudang Cabang</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* Payment Status */}
                    <div className="space-y-2">
                      <Label htmlFor="paymentStatus">Status Pembayaran</Label>
                      <Select 
                        value={receiptForm.paymentStatus} 
                        onValueChange={(value: any) => setReceiptForm({...receiptForm, paymentStatus: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unpaid">Belum Dibayar</SelectItem>
                          <SelectItem value="partial">Dibayar Sebagian</SelectItem>
                          <SelectItem value="paid">Lunas</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* Notes */}
                    <div className="space-y-2">
                      <Label htmlFor="notes">Catatan</Label>
                      <Textarea 
                        id="notes"
                        value={receiptForm.notes}
                        onChange={(e) => setReceiptForm({...receiptForm, notes: e.target.value})}
                        placeholder="Catatan tambahan..."
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
                
                {/* Product Search */}
                <Card className="border-red-200">
                  <CardHeader>
                    <CardTitle className="flex items-center text-red-700">
                      <FaPlus className="mr-2 h-5 w-5" /> Tambah Produk
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="productSearch">Cari Produk</Label>
                      <div className="flex gap-2">
                        <Input 
                          id="productSearch"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Nama produk atau SKU"
                          className="flex-1"
                        />
                        <Button variant="outline" size="icon">
                          <FaBarcode className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      {/* Search Results */}
                      {filteredProducts.length > 0 && (
                        <div className="mt-2 border rounded-md max-h-60 overflow-auto">
                          {filteredProducts.map((product) => (
                            <div 
                              key={product.id}
                              className="p-2 hover:bg-gray-100 cursor-pointer border-b flex justify-between items-center"
                              onClick={() => handleAddProduct(product)}
                            >
                              <div>
                                <p className="font-medium">{product.name}</p>
                                <p className="text-sm text-gray-500">SKU: {product.sku} | Stok: {product.stock} {product.unit}</p>
                              </div>
                              <Button size="sm" variant="ghost" className="text-red-600">
                                <FaPlus className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                {/* Order Summary */}
                <Card className="border-red-200">
                  <CardHeader>
                    <CardTitle className="text-red-700">
                      Ringkasan Penerimaan
                    </CardTitle>
                    <CardDescription className="text-red-600/80">
                      Total nilai penerimaan barang
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal:</span>
                        <span className="font-medium">{formatRupiah(receiptForm.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Pajak ({receiptForm.taxRate}%):</span>
                        <span className="font-medium">{formatRupiah(receiptForm.taxAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Diskon:</span>
                        <span className="font-medium">{formatRupiah(receiptForm.discountAmount)}</span>
                      </div>
                      <div className="h-px bg-gray-200 my-2"></div>
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span className="text-red-600">{formatRupiah(receiptForm.total)}</span>
                      </div>
                      
                      <Button 
                        className="w-full mt-4 bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500"
                        onClick={handleSaveReceipt}
                        disabled={isProcessing || receiptItems.length === 0}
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
