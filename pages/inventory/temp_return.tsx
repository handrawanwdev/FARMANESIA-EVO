import React, { useState, useEffect } from "react";
import { NextPage } from "next";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { VerticalSidebar } from "@/components/layouts/vertical-sidebar";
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
  FaSync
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
  
  return (
    <DashboardLayout>
      <VerticalSidebar />
      <div className="flex flex-col min-h-screen">
        <Breadcrumbs
          items={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Inventori", href: "/inventory" },
            { title: "Penerimaan Barang", href: "/inventory/receive" },
          ]}
          className="p-6 pb-0"
        />
        
        <div className="px-6 pt-2 space-y-4">
          <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm" href="/inventory"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 576 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16 16.05L464 480a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z"></path></svg></span><span>Beranda</span></a>
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/products"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M425.7 256c-16.9 0-32.8-9-41.4-23.4L320 126l-64.2 106.6c-8.7 14.5-24.6 23.5-41.5 23.5-4.5 0-9-.6-13.3-1.9L64 215v178c0 14.7 10 27.5 24.2 31l216.2 54.1c10.2 2.5 20.9 2.5 31 0L551.8 424c14.2-3.6 24.2-16.4 24.2-31V215l-137 39.1c-4.3 1.3-8.8 1.9-13.3 1.9zm212.6-112.2L586.8 41c-3.1-6.2-9.8-9.8-16.7-8.9L320 64l91.7 152.1c3.8 6.3 11.4 9.3 18.5 7.3l197.9-56.5c9.9-2.9 14.7-13.9 10.2-23.1zM53.2 41L1.7 143.8c-4.6 9.2.3 20.2 10.1 23l197.9 56.5c7.1 2 14.7-1 18.5-7.3L320 64 69.8 32.1c-6.9-.8-13.5 2.7-16.6 8.9z"></path></svg></span><span>Produk</span></a>
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/stocktake"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 384 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M336 64h-80c0-35.3-28.7-64-64-64s-64 28.7-64 64H48C21.5 64 0 85.5 0 112v352c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V112c0-26.5-21.5-48-48-48zM96 424c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm96-192c13.3 0 24 10.7 24 24s-10.7 24-24 24-24-10.7-24-24 10.7-24 24-24zm128 368c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zM400 64h-48V16c0-8.84-7.16-16-16-16h-32c-8.84 0-16 7.16-16 16v48H160V16c0-8.84-7.16-16-16-16h-32c-8.84 0-16 7.16-16 16v48H48C21.5 64 0 85.5 0 112v48h448v-48c0-26.5-21.5-48-48-48z"></path></svg></span><span>Stock Opname</span></a>
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/expiry"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 448 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M336 64h-80c0-35.3-28.7-64-64-64s-64 28.7-64 64H48C21.5 64 0 85.5 0 112v352c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V112c0-26.5-21.5-48-48-48zM96 424c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm96-192c13.3 0 24 10.7 24 24s-10.7 24-24 24-24-10.7-24-24 10.7-24 24-24zm128 368c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zM400 64h-48V16c0-8.84-7.16-16-16-16h-32c-8.84 0-16 7.16-16 16v48H160V16c0-8.84-7.16-16-16-16h-32c-8.84 0-16 7.16-16 16v48H48C21.5 64 0 85.5 0 112v48h448v-48c0-26.5-21.5-48-48-48z"></path></svg></span><span>Kadaluarsa</span></a>
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/reports"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M332.8 320h38.4c6.4 0 12.8-6.4 12.8-12.8V172.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v134.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V76.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v230.4c0 6.4 6.4 12.8 12.8 12.8zm-288 0h38.4c6.4 0 12.8-6.4 12.8-12.8v-70.4c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v70.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V108.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v198.4c0 6.4 6.4 12.8 12.8 12.8zM496 384H64V80c0-8.84-7.16-16-16-16H16C7.16 64 0 71.16 0 80v336c0 17.67 14.33 32 32 32h464c8.84 0 16-7.16 16-16v-32c0-8.84-7.16-16-16-16z"></path></svg></span><span>Laporan</span></a>
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/receive"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H48C21.5 0 0 21.5 0 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"></path></svg></span><span>Penerimaan Barang</span></a>
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/return"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M212.333 224.333H12c-6.627 0-12-5.373-12-12V12C0 5.373 5.373 0 12 0h48c6.627 0 12 5.373 12 12v78.112C117.773 39.279 184.26 7.47 258.175 8.007c136.906.994 246.448 111.623 246.157 248.532C504.041 393.258 393.12 504 256.333 504c-64.089 0-122.496-24.313-166.51-64.215-5.099-4.622-5.334-12.554-.467-17.42l33.967-33.967c4.474-4.474 11.662-4.717 16.401-.525C170.76 415.336 211.58 432 256.333 432c97.268 0 176-78.716 176-176 0-97.267-78.716-176-176-176-58.496 0-110.28 28.476-142.274 72.333h98.274c6.627 0 12 5.373 12 12v48c0 6.627-5.373 12-12 12z"></path></svg></span><span>Retur Barang</span></a>
            <a className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600" href="/inventory/adjustment"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M0 168v-16c0-13.255 10.745-24 24-24h360V80c0-21.367 25.899-32.042 40.971-16.971l80 80c9.372 9.373 9.372 24.569 0 33.941l-80 80C409.956 271.982 384 261.456 384 240v-48H24c-13.255 0-24-10.745-24-24zm488 152H128v-48c0-21.314-25.862-32.08-40.971-16.971l-80 80c-9.372 9.373-9.372 24.569 0 33.941l80 80C102.057 463.997 128 453.437 128 432v-48h360c13.255 0 24-10.745 24-24v-16c0-13.255-10.745-24-24-24z"></path></svg></span><span>Penyesuaian</span></a>
          </div>

        {/* Header */}
        <div className="flex justify-between items-center mt-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <FaTruck className="mr-3 text-red-600" /> Penerimaan Barang
            </h1>
            <p className="text-gray-600 mt-1">
              Catat dan kelola penerimaan barang ke gudang
            </p>
          </div>
        </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Receipt Form */}
            <div className="lg:col-span-1 space-y-4">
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
    </DashboardLayout>
  );
};

export default ReceivePage;
