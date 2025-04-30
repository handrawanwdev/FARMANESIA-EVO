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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/utils";
import { 
  FaUndo, 
  FaPlus, 
  FaSearch, 
  FaCalendarAlt, 
  FaUserTie,
  FaEdit, 
  FaTrash, 
  FaBoxOpen,
  FaSave,
  FaTimes,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaSync,
  FaRegFileAlt
} from "react-icons/fa";

// Import service dan types
import { inventoryReturnService } from "@/modules/inventory/services/return-service";
import { 
  InventoryReturn, 
  ReturnItem, 
  ReturnStatus, 
  ReturnType 
} from "@/modules/inventory/types/return-types";
// Mock products data
const mockProducts = [
  { id: "1", name: "Paracetamol 500mg", sku: "PCM500", prices: [{ price: 5000 }], barcode: "123456789" },
  { id: "2", name: "Amoxicillin 500mg", sku: "AMX500", prices: [{ price: 15000 }], barcode: "987654321" },
  { id: "3", name: "Vitamin C 1000mg", sku: "VTC1000", prices: [{ price: 25000 }], barcode: "456789123" }
];

// Basic Product interface
interface Product {
  id: string;
  name: string;
  sku?: string;
  prices?: { price: number }[];
  barcode?: string;
}

// Mock suppliers
const mockSuppliers = [
  { id: "1", name: "PT Pharma Utama" },
  { id: "2", name: "CV Medika Jaya" },
  { id: "3", name: "PT Buana Farma" }
];

// Extend Product type to ensure SKU exists
interface ProductWithSKU extends Product {
  sku: string;
  prices: { price: number }[];
  barcode?: string;
}

// Return Item interface (local)
interface ReturnItemForm {
  id: string;
  productId: string;
  productName: string;
  batch: string;
  expiryDate?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  reason: string;
  condition: 'damaged' | 'expired' | 'wrong_item' | 'excess' | 'recall' | 'other';
}

const ReturnPage: NextPage = () => {
  const { toast } = useToast();
  
  // Return form state
  const [returnNumber, setReturnNumber] = useState("");
  const [useAutoNumber, setUseAutoNumber] = useState(true);
  const [returnDate, setReturnDate] = useState(
    new Date().toISOString().substring(0, 10)
  );
  const [referenceNumber, setReferenceNumber] = useState("");
  const [supplier, setSupplier] = useState("");
  const [returnType, setReturnType] = useState<ReturnType>("supplier");
  const [notes, setNotes] = useState("");
  
  // Generate auto return number
  const generateReturnNumber = () => {
    return inventoryReturnService.generateReturnNumber();
  };
  
  // Set auto return number on initial load and when toggled
  useEffect(() => {
    if (useAutoNumber) {
      setReturnNumber(generateReturnNumber());
    }
  }, [useAutoNumber]);
  
  // Return items state
  const [returnItems, setReturnItems] = useState<ReturnItemForm[]>([]);
  
  // Product search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ProductWithSKU[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Selected product for adding to return
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [batch, setBatch] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [unitPrice, setUnitPrice] = useState(0);
  const [returnReason, setReturnReason] = useState("");
  const [returnCondition, setReturnCondition] = useState<'damaged' | 'expired' | 'wrong_item' | 'excess' | 'recall' | 'other'>('damaged');
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [returnHistory, setReturnHistory] = useState<InventoryReturn[]>([]);
  
  // Tab state
  const [activeTab, setActiveTab] = useState("create");

  // Load returns history on component mount
  useEffect(() => {
    async function loadReturnHistory() {
      try {
        const returnsData = await inventoryReturnService.getReturns(1, 10);
        setReturnHistory(returnsData.data);
      } catch (error: any) {
        console.error("Error loading return history:", error);
        toast({
          title: "Error",
          description: "Gagal memuat riwayat retur barang",
          variant: "destructive",
        });
      }
    }
    
    loadReturnHistory();
  }, [toast]);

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
    // Menggunakan harga dari properti yang benar, gunakan harga default jika tidak ada
    setUnitPrice(product.prices?.[0]?.price || 0);
    setSearchResults([]);
    setSearchQuery("");
  };
  
  // Add product to return items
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
    
    if (!returnReason) {
      toast({
        title: "Alasan Retur Diperlukan",
        description: "Harap masukkan alasan retur produk.",
        variant: "destructive",
      });
      return;
    }
    
    const newItem: ReturnItemForm = {
      id: Date.now().toString(),
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      batch,
      expiryDate,
      quantity,
      unitPrice,
      subtotal: quantity * unitPrice,
      reason: returnReason,
      condition: returnCondition
    };
    
    setReturnItems([...returnItems, newItem]);
    
    // Reset form
    setSelectedProduct(null);
    setQuantity(1);
    setBatch("");
    setExpiryDate("");
    setUnitPrice(0);
    setReturnReason("");
    setReturnCondition('damaged');
  };
  
  // Remove item from return
  const handleRemoveItem = (itemId: string) => {
    setReturnItems(returnItems.filter(item => item.id !== itemId));
  };
  
  // Calculate total
  const calculateTotal = () => {
    return returnItems.reduce((total, item) => total + item.subtotal, 0);
  };
  
  // Handle save return
  const handleSaveReturn = async () => {
    // Validate form
    if (!returnNumber) {
      toast({
        title: "Nomor Retur Diperlukan",
        description: "Harap masukkan nomor retur.",
        variant: "destructive",
      });
      return;
    }
    
    if (returnType === 'supplier' && !supplier) {
      toast({
        title: "Supplier Diperlukan",
        description: "Harap pilih supplier untuk retur ke supplier.",
        variant: "destructive",
      });
      return;
    }
    
    if (returnItems.length === 0) {
      toast({
        title: "Produk Diperlukan",
        description: "Harap tambahkan minimal satu produk.",
        variant: "destructive",
      });
      return;
    }
    
    // Create return object
    const returnData: Omit<InventoryReturn, 'id' | 'createdAt' | 'updatedAt'> = {
      returnNumber,
      date: returnDate,
      returnType,
      supplierId: supplier || undefined,
      supplierName: supplier ? mockSuppliers.find(s => s.id === supplier)?.name : undefined,
      referenceNumber: referenceNumber || undefined,
      notes: notes || undefined,
      status: 'pending' as ReturnStatus,
      items: returnItems.map(item => ({
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        batch: item.batch,
        expiryDate: item.expiryDate,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
        reason: item.reason,
        condition: item.condition
      })),
      subtotal: calculateTotal(),
      tax: 0,
      discount: 0,
      total: calculateTotal(),
      createdBy: "admin" // Should come from user context
    };
    
    setIsProcessing(true);
    
    try {
      // Process return through service
      const result = await inventoryReturnService.createReturn(returnData);
      
      toast({
        title: "Retur Barang Berhasil Dibuat",
        description: `Nomor retur: ${returnNumber} telah berhasil disimpan.`,
        variant: "default",
      });
      
      // Reset form
      setTimeout(() => {
        setReturnNumber("");
        setUseAutoNumber(true);
        setReturnDate(new Date().toISOString().substring(0, 10));
        setReferenceNumber("");
        setSupplier("");
        setReturnType("supplier");
        setNotes("");
        setReturnItems([]);
        
        // Refresh return history
        inventoryReturnService.getReturns(1, 10).then(data => {
          setReturnHistory(data.data);
        });
        
        setIsProcessing(false);
        
        // Switch to history tab
        setActiveTab("history");
      }, 1000);
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Terjadi kesalahan: ${error?.message || 'Terjadi kesalahan tidak diketahui'}`,
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  // Handle approve return
  const handleApproveReturn = async (returnId: string) => {
    try {
      const result = await inventoryReturnService.approveReturn(returnId, "admin");
      
      if (result.success) {
        toast({
          title: "Retur Berhasil Disetujui",
          description: result.message,
          variant: "default",
        });
        
        // Refresh return history
        const returnsData = await inventoryReturnService.getReturns(1, 10);
        setReturnHistory(returnsData.data);
      } else {
        toast({
          title: "Gagal Menyetujui Retur",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Terjadi kesalahan: ${error?.message || 'Terjadi kesalahan tidak diketahui'}`,
        variant: "destructive",
      });
    }
  };

  // Handle reject return
  const handleRejectReturn = async (returnId: string) => {
    try {
      const result = await inventoryReturnService.rejectReturn(returnId, "Ditolak oleh admin");
      
      if (result.success) {
        toast({
          title: "Retur Berhasil Ditolak",
          description: result.message,
          variant: "default",
        });
        
        // Refresh return history
        const returnsData = await inventoryReturnService.getReturns(1, 10);
        setReturnHistory(returnsData.data);
      } else {
        toast({
          title: "Gagal Menolak Retur",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Terjadi kesalahan: ${error?.message || 'Terjadi kesalahan tidak diketahui'}`,
        variant: "destructive",
      });
    }
  };

  // Handle process return
  const handleProcessReturn = async (returnId: string) => {
    try {
      const result = await inventoryReturnService.processReturn(returnId);
      
      if (result.success) {
        toast({
          title: "Retur Berhasil Diproses",
          description: result.message,
          variant: "default",
        });
        
        // Refresh return history
        const returnsData = await inventoryReturnService.getReturns(1, 10);
        setReturnHistory(returnsData.data);
      } else {
        toast({
          title: "Gagal Memproses Retur",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Terjadi kesalahan: ${error?.message || 'Terjadi kesalahan tidak diketahui'}`,
        variant: "destructive",
      });
    }
  };

  // Get status badge color
  const getStatusBadge = (status: ReturnStatus) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">Draft</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Menunggu</Badge>;
      case 'approved':
        return <Badge className="bg-gradient-to-r from-red-600 to-orange-500">Disetujui</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Ditolak</Badge>;
      case 'complete':
        return <Badge className="bg-green-600 hover:bg-green-700">Selesai</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  // Format return type
  const formatReturnType = (type: ReturnType) => {
    switch (type) {
      case 'supplier':
        return 'Retur ke Supplier';
      case 'damaged':
        return 'Barang Rusak';
      case 'expired':
        return 'Barang Kadaluarsa';
      case 'other':
        return 'Alasan Lain';
      default:
        return type;
    }
  };

  return (
    <DashboardLayout sidebarComponent={<VerticalSidebar />}>
      <div className="flex flex-col gap-6">
        <div>
          <Breadcrumbs
            items={[
              { label: "Inventory", href: "/inventory" },
              { label: "Retur Barang", href: "/inventory/return" },
            ]}
          />
          <h2 className="mt-2 scroll-m-20 text-2xl font-semibold tracking-tight text-gray-800">
            Retur Barang
          </h2>
        </div>

        <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
          <a className="
                        flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                        bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm
                      " href="/inventory"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 576 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16 16.05L464 480a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z"></path></svg></span><span>Beranda</span></a>
          <a className="
                        flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                        hover:bg-red-50 text-gray-700 hover:text-red-600
                      " href="/inventory/products"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M425.7 256c-16.9 0-32.8-9-41.4-23.4L320 126l-64.2 106.6c-8.7 14.5-24.6 23.5-41.5 23.5-4.5 0-9-.6-13.3-1.9L64 215v178c0 14.7 10 27.5 24.2 31l216.2 54.1c10.2 2.5 20.9 2.5 31 0L551.8 424c14.2-3.6 24.2-16.4 24.2-31V215l-137 39.1c-4.3 1.3-8.8 1.9-13.3 1.9zm212.6-112.2L586.8 41c-3.1-6.2-9.8-9.8-16.7-8.9L320 64l91.7 152.1c3.8 6.3 11.4 9.3 18.5 7.3l197.9-56.5c9.9-2.9 14.7-13.9 10.2-23.1zM53.2 41L1.7 143.8c-4.6 9.2.3 20.2 10.1 23l197.9 56.5c7.1 2 14.7-1 18.5-7.3L320 64 69.8 32.1c-6.9-.8-13.5 2.7-16.6 8.9z"></path></svg></span><span>Produk</span></a>
          <a className="
                        flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                        hover:bg-red-50 text-gray-700 hover:text-red-600
                      " href="/inventory/stocktake"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 384 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M336 64h-80c0-35.3-28.7-64-64-64s-64 28.7-64 64H48C21.5 64 0 85.5 0 112v352c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V112c0-26.5-21.5-48-48-48zM96 424c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm0-96c-13.3 0-24-10.7-24-24s10.7-24 24-24 24 10.7 24 24-10.7 24-24 24zm96-192c13.3 0 24 10.7 24 24s-10.7 24-24 24-24-10.7-24-24 10.7-24 24-24zm128 368c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zm0-96c0 4.4-3.6 8-8 8H168c-4.4 0-8-3.6-8-8v-16c0-4.4 3.6-8 8-8h144c4.4 0 8 3.6 8 8v16zM400 64h-48V16c0-8.84-7.16-16-16-16h-32c-8.84 0-16 7.16-16 16v48H160V16c0-8.84-7.16-16-16-16h-32c-8.84 0-16 7.16-16 16v48H48C21.5 64 0 85.5 0 112v48h448v-48c0-26.5-21.5-48-48-48z"></path></svg></span><span>Stock Opname</span></a>
          <a className="
                        flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                        hover:bg-red-50 text-gray-700 hover:text-red-600
                      " href="/inventory/expiry"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 448 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M0 464c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V192H0v272zm320-196c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12h-40c-6.6 0-12-5.4-12-12v-40zm0 128c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12h-40c-6.6 0-12-5.4-12-12v-40zM192 268c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12h-40c-6.6 0-12-5.4-12-12v-40zm0 128c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12h-40c-6.6 0-12-5.4-12-12v-40zM64 268c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H76c-6.6 0-12-5.4-12-12v-40zm0 128c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H76c-6.6 0-12-5.4-12-12v-40zM400 64h-48V16c0-8.84-7.16-16-16-16h-32c-8.84 0-16 7.16-16 16v48H160V16c0-8.84-7.16-16-16-16h-32c-8.84 0-16 7.16-16 16v48H48C21.5 64 0 85.5 0 112v48h448v-48c0-26.5-21.5-48-48-48z"></path></svg></span><span>Kadaluarsa</span></a>
          <a className="
                        flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                        hover:bg-red-50 text-gray-700 hover:text-red-600
                      " href="/inventory/reports"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M332.8 320h38.4c6.4 0 12.8-6.4 12.8-12.8V172.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v134.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V76.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v230.4c0 6.4 6.4 12.8 12.8 12.8zm-288 0h38.4c6.4 0 12.8-6.4 12.8-12.8v-70.4c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v70.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V108.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v198.4c0 6.4 6.4 12.8 12.8 12.8zM496 384H64V80c0-8.84-7.16-16-16-16H16C7.16 64 0 71.16 0 80v336c0 17.67 14.33 32 32 32h464c8.84 0 16-7.16 16-16v-32c0-8.84-7.16-16-16-16z"></path></svg></span><span>Laporan</span></a>
          <a className="
                        flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                        hover:bg-red-50 text-gray-700 hover:text-red-600
                      " href="/inventory/receive"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H48C21.5 0 0 21.5 0 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"></path></svg></span><span>Penerimaan Barang</span></a>
          <a className="
                        flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                        hover:bg-red-50 text-gray-700 hover:text-red-600
                      " href="/inventory/return"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M212.333 224.333H12c-6.627 0-12-5.373-12-12V12C0 5.373 5.373 0 12 0h48c6.627 0 12 5.373 12 12v78.112C117.773 39.279 184.26 7.47 258.175 8.007c136.906.994 246.448 111.623 246.157 248.532C504.041 393.258 393.12 504 256.333 504c-64.089 0-122.496-24.313-166.51-64.215-5.099-4.622-5.334-12.554-.467-17.42l33.967-33.967c4.474-4.474 11.662-4.717 16.401-.525C170.76 415.336 211.58 432 256.333 432c97.268 0 176-78.716 176-176 0-97.267-78.716-176-176-176-58.496 0-110.28 28.476-142.274 72.333h98.274c6.627 0 12 5.373 12 12v48c0 6.627-5.373 12-12 12z"></path></svg></span><span>Retur Barang</span></a>
          <a className="
                        flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                        hover:bg-red-50 text-gray-700 hover:text-red-600
                      " href="/inventory/adjustment"><span className="mr-1.5"><svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M0 168v-16c0-13.255 10.745-24 24-24h360V80c0-21.367 25.899-32.042 40.971-16.971l80 80c9.372 9.373 9.372 24.569 0 33.941l-80 80C409.956 271.982 384 261.456 384 240v-48H24c-13.255 0-24-10.745-24-24zm488 152H128v-48c0-21.314-25.862-32.08-40.971-16.971l-80 80c-9.372 9.373-9.372 24.569 0 33.941l80 80C102.057 463.997 128 453.437 128 432v-48h360c13.255 0 24-10.745 24-24v-16c0-13.255-10.745-24-24-24z"></path></svg></span><span>Penyesuaian</span></a>
        </div>
        <h2 className="mt-2 scroll-m-20 text-2xl font-semibold tracking-tight text-gray-800">
          Retur Barang
        </h2>
        
        <Tabs 
          defaultValue="create" 
          value={activeTab} 
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="mb-4 border-b w-full justify-start rounded-none">
            <TabsTrigger value="create" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 data-[state=active]:text-red-600 rounded-none">
              Buat Retur Baru
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 data-[state=active]:text-red-600 rounded-none">
              Riwayat Retur
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="create">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Return Form */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="border-red-200">
                  <CardHeader className="border-b bg-gradient-to-r from-white to-red-50">
                    <CardTitle className="flex items-center text-gray-800">
                      <FaUndo className="mr-2 text-red-600" /> Form Retur
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      Isi data retur barang
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="returnNumber">Nomor Retur <span className="text-red-500">*</span></Label>
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs ${useAutoNumber ? 'text-red-600' : 'text-gray-500'}`}>
                            Otomatis
                          </span>
                          <div 
                            className={`w-10 h-5 rounded-full cursor-pointer ${useAutoNumber ? 'bg-gradient-to-r from-red-600 to-orange-500' : 'bg-gray-300'}`}
                            onClick={() => setUseAutoNumber(!useAutoNumber)}
                          >
            value={activeTab} 
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="mb-4 border-b w-full justify-start rounded-none">
              <TabsTrigger value="create" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 data-[state=active]:text-red-600 rounded-none">
                Buat Retur Baru
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:border-b-2 data-[state=active]:border-red-600 data-[state=active]:text-red-600 rounded-none">
                Riwayat Retur
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="create">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Return Form */}
                <div className="lg:col-span-1 space-y-6">
                  <Card className="border-red-200">
                    <CardHeader className="border-b bg-gradient-to-r from-white to-red-50">
                      <CardTitle className="flex items-center text-gray-800">
                        <FaUndo className="mr-2 text-red-600" /> Form Retur
                      </CardTitle>
                      <CardDescription className="text-gray-600">
                        Isi data retur barang
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label htmlFor="returnNumber">Nomor Retur <span className="text-red-500">*</span></Label>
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
                            id="returnNumber"
                            value={returnNumber}
                            onChange={(e) => {
                              setReturnNumber(e.target.value);
                              if (e.target.value !== '') {
                                setUseAutoNumber(false);
                              }
                            }}
                            placeholder="RET/2025/04/12345"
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
                                setReturnNumber(generateReturnNumber());
                                setUseAutoNumber(true);
                              }}
                            >
                              <FaSync className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="returnDate">Tanggal Retur <span className="text-red-500">*</span></Label>
                        <div className="relative">
                          <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <Input
                            id="returnDate"
                            type="date"
                            value={returnDate}
                            onChange={(e) => setReturnDate(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="returnType">Tipe Retur <span className="text-red-500">*</span></Label>
                        <Select value={returnType} onValueChange={(value) => setReturnType(value as ReturnType)}>
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Pilih tipe retur" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="supplier">Retur ke Supplier</SelectItem>
                            <SelectItem value="damaged">Barang Rusak</SelectItem>
                            <SelectItem value="expired">Barang Kadaluarsa</SelectItem>
                            <SelectItem value="other">Alasan Lain</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {returnType === 'supplier' && (
                        <div className="space-y-2">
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
                      )}
                      
                      <div className="space-y-2">
                        <Label htmlFor="referenceNumber">Nomor Referensi</Label>
                        <Input
                          id="referenceNumber"
                          value={referenceNumber}
                          onChange={(e) => setReferenceNumber(e.target.value)}
                          placeholder="GR/2025/04/12345"
                        />
                        <p className="text-sm text-gray-500">Nomor penerimaan atau faktur yang dirujuk</p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="notes">Catatan</Label>
                        <Textarea
                          id="notes"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Tambahkan catatan tentang retur ini..."
                          rows={3}
                        />
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Product Search */}
                  <Card className="border-red-200">
                    <CardHeader className="border-b bg-gradient-to-r from-white to-red-50">
                      <CardTitle className="flex items-center text-gray-800">
                        <FaBoxOpen className="mr-2 text-red-600" /> Tambah Produk
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                      <div className="flex space-x-2">
                        <div className="flex-1">
                          <Input
                            placeholder="Cari produk berdasarkan nama, SKU, atau barcode"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                          />
                        </div>
                        <Button 
                          type="button" 
                          onClick={handleSearch}
                          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                        >
                          <FaSearch className="mr-2 h-4 w-4" /> Cari
                        </Button>
                      </div>
                      
                      {isSearching ? (
                        <div className="text-center py-4">
                          <FaSync className="h-8 w-8 mx-auto animate-spin text-red-600" />
                          <p className="mt-2 text-gray-600">Sedang mencari...</p>
                        </div>
                      ) : searchResults.length > 0 ? (
                        <div className="border rounded-lg overflow-hidden">
                          <Table>
                            <TableHeader>
                              <TableRow className="bg-red-50">
                                <TableHead>Produk</TableHead>
                                <TableHead>SKU</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {searchResults.map((product) => (
                                <TableRow key={product.id} className="hover:bg-gray-50">
                                  <TableCell className="font-medium">{product.name}</TableCell>
                                  <TableCell>{product.sku}</TableCell>
                                  <TableCell className="text-right">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleSelectProduct(product)}
                                      className="text-red-600 hover:bg-red-50 hover:text-red-800"
                                    >
                                      <FaPlus className="mr-1 h-3 w-3" /> Pilih
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ) : searchQuery ? (
                        <div className="text-center py-4">
                          <FaExclamationTriangle className="h-8 w-8 mx-auto text-yellow-400" />
                          <p className="mt-2 text-gray-600">Tidak ada produk yang ditemukan</p>
                        </div>
                      ) : null}
                      
                      {selectedProduct && (
                        <div className="border rounded-lg p-4 space-y-4 bg-gray-50">
                          <div className="font-medium flex justify-between">
                            <span>{selectedProduct.name}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedProduct(null)}
                              className="h-6 text-red-600 hover:bg-red-50 hover:text-red-800 -mt-1"
                            >
                              <FaTimes className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="batch">Batch <span className="text-red-500">*</span></Label>
                              <Input
                                id="batch"
                                value={batch}
                                onChange={(e) => setBatch(e.target.value)}
                                placeholder="BATCH-001"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="expiryDate">Tanggal Kadaluarsa</Label>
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
                              <Label htmlFor="unitPrice">Harga Satuan (Rp) <span className="text-red-500">*</span></Label>
                              <Input
                                id="unitPrice"
                                type="number"
                                min="0"
                                value={unitPrice}
                                onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
                              />
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="returnCondition">Kondisi <span className="text-red-500">*</span></Label>
                            <Select value={returnCondition} onValueChange={(value) => setReturnCondition(value as any)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Pilih kondisi" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="damaged">Rusak</SelectItem>
                                <SelectItem value="expired">Kadaluarsa</SelectItem>
                                <SelectItem value="wrong_item">Barang Salah</SelectItem>
                                <SelectItem value="excess">Kelebihan</SelectItem>
                                <SelectItem value="recall">Penarikan Produk</SelectItem>
                                <SelectItem value="other">Lainnya</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="returnReason">Alasan Retur <span className="text-red-500">*</span></Label>
                            <Textarea
                              id="returnReason"
                              value={returnReason}
                              onChange={(e) => setReturnReason(e.target.value)}
                              placeholder="Jelaskan alasan retur..."
                              rows={2}
                            />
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
                
                {/* Return Items Table */}
                <div className="lg:col-span-2">
                  <Card className="border-red-200">
                    <CardHeader className="border-b">
                      <CardTitle className="flex items-center">
                        <div className="bg-red-100 p-2 rounded-full mr-3">
                          <FaUndo className="h-4 w-4 text-red-600" />
                        </div>
                        Daftar Produk yang Diretur
                      </CardTitle>
                      <CardDescription>
                        Produk yang akan dikembalikan/diretur
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50">
                              <TableHead>Produk</TableHead>
                              <TableHead>Batch</TableHead>
                              <TableHead className="text-center">Qty</TableHead>
                              <TableHead className="text-right">Harga Satuan</TableHead>
                              <TableHead className="text-right">Subtotal</TableHead>
                              <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {returnItems.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={6} className="text-center py-6 text-gray-500">
                                  Belum ada produk yang ditambahkan
                                </TableCell>
                              </TableRow>
                            ) : (
                              returnItems.map((item) => (
                                <TableRow key={item.id} className="hover:bg-gray-50">
                                  <TableCell className="font-medium">
                                    <div>{item.productName}</div>
                                    <div className="text-xs text-gray-500">{item.reason}</div>
                                  </TableCell>
                                  <TableCell>{item.batch}</TableCell>
                                  <TableCell className="text-center">{item.quantity}</TableCell>
                                  <TableCell className="text-right">{formatRupiah(item.unitPrice)}</TableCell>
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
                      
                      {returnItems.length > 0 && (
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
                      
                      <div className="mt-6 pt-4 border-t flex justify-end space-x-3">
                        <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                          <FaTimes className="mr-2 h-4 w-4" /> Batal
                        </Button>
                        <Button 
                          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                          onClick={handleSaveReturn}
                          disabled={isProcessing}
                        >
                          {isProcessing ? (
                            <>
                              <FaSync className="mr-2 h-4 w-4 animate-spin" /> Memproses...
                            </>
                          ) : (
                            <>
                              <FaSave className="mr-2 h-4 w-4" /> Simpan Retur
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="history">
              <Card className="border-red-200">
                <CardHeader className="border-b bg-gradient-to-r from-white to-red-50">
                  <CardTitle className="flex items-center text-gray-800">
                    <FaUndo className="mr-2 text-red-600" /> Riwayat Retur Barang
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    Daftar semua retur barang yang telah dibuat
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead>Nomor Retur</TableHead>
                          <TableHead>Tanggal</TableHead>
                          <TableHead>Tipe</TableHead>
                          <TableHead>Supplier</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {returnHistory.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-6 text-gray-500">
                              Belum ada data retur barang
                            </TableCell>
                          </TableRow>
                        ) : (
                          returnHistory.map((ret) => (
                            <TableRow key={ret.id} className="hover:bg-gray-50">
                              <TableCell className="font-medium">{ret.returnNumber}</TableCell>
                              <TableCell>{new Date(ret.date).toLocaleDateString()}</TableCell>
                              <TableCell>{formatReturnType(ret.returnType)}</TableCell>
                              <TableCell>{ret.supplierName || '-'}</TableCell>
                              <TableCell className="text-right">{formatRupiah(ret.total)}</TableCell>
                              <TableCell>{getStatusBadge(ret.status)}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end space-x-1">
                                  {ret.status === 'pending' && (
                                    <>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleApproveReturn(ret.id)}
                                        className="text-green-600 hover:bg-green-50 hover:text-green-800"
                                      >
                                        <FaCheckCircle className="mr-1 h-3 w-3" /> Setujui
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleRejectReturn(ret.id)}
                                        className="text-red-600 hover:bg-red-50 hover:text-red-800"
                                      >
                                        <FaTimesCircle className="mr-1 h-3 w-3" /> Tolak
                                      </Button>
                                    </>
                                  )}
                                  {ret.status === 'approved' && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleProcessReturn(ret.id)}
                                      className="text-blue-600 hover:bg-blue-50 hover:text-blue-800"
                                    >
                                      <FaSync className="mr-1 h-3 w-3" /> Proses
                                    </Button>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                                  >
                                    <FaRegFileAlt className="mr-1 h-3 w-3" /> Detail
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReturnPage;
