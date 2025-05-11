import React, { useState, useEffect, useMemo } from "react";
import { NextPage } from "next";
import Head from 'next/head';
import InventoryLayout from "@/components/layouts/inventory-layout";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger, 
} from '@/components/ui/tabs';
import { Badge } from "@/components/ui/badge";
// Import the export functions
import { exportToExcel, exportToPDF, exportToWord } from "@/lib/export";
import { 
  FaFilter,
  FaArrowDown,
  FaArrowUp,
  FaSearch,
  FaCalendarTimes,
  FaTags,
  FaBell,
  FaEye,
  FaPrint,
  FaTag,
  FaFileExport,
  FaCheck,
  FaExclamationTriangle,
  FaExclamationCircle,
  FaDownload,
  FaCheckCircle,
  FaTimesCircle,
  FaUserAlt,
  FaCalendarAlt,
  FaBoxOpen,
  FaWarehouse,
  FaHistory,
  FaThList,
  FaInfoCircle,
  FaClipboardList,
  FaHome,
  FaTruck,
  FaExchangeAlt,
  FaChartBar,
  FaArrowRight,
  FaFileAlt,
  FaCapsules,
  FaFlask,
  FaMicroscope
} from "react-icons/fa";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast"; 
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/toaster"; 
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

// Helper function to format currency
const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Helper function to calculate days between dates
const getDaysBetween = (date1: Date, date2: Date) => {
  const timeDiff = Math.abs(date2.getTime() - date1.getTime());
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
};

// Interface for expiry item
export interface ExpiryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber: string;
  expiryDate: Date;
  daysRemaining: number;
  currentStock: number;
  value: number;
  status: "expired" | "critical" | "warning" | "good";
  // Additional fields for export functionality
  category: string;
  quantity: number;
  location: string;
  supplier: string;
  costPrice: number;
}

// Expiry status thresholds in days
const EXPIRED = 0;
const CRITICAL = 30;  // Less than 30 days
const WARNING = 90;   // Less than 90 days

// Generate mock expiry data
const generateMockExpiryData = (): ExpiryItem[] => {
  const today = new Date();
  
  return [
    {
      id: "1",
      productId: "1",
      productName: "Paracetamol 500mg",
      sku: "MED001",
      batchNumber: "B12345",
      expiryDate: new Date(today.getFullYear(), today.getMonth() + 1, 15),
      daysRemaining: getDaysBetween(today, new Date(today.getFullYear(), today.getMonth() + 1, 15)),
      currentStock: 150,
      value: 1125000, // 150 * 7500
      status: "warning",
      // Additional properties for export
      category: "Analgesik",
      quantity: 150,
      location: "Rak A1",
      supplier: "PT Kimia Farma",
      costPrice: 7500
    },
    {
      id: "2",
      productId: "2",
      productName: "Amoxicillin 500mg",
      sku: "MED002",
      batchNumber: "B22456",
      expiryDate: new Date(today.getFullYear(), today.getMonth() - 1, 5),
      daysRemaining: -getDaysBetween(today, new Date(today.getFullYear(), today.getMonth() - 1, 5)),
      currentStock: 50,
      value: 600000, // 50 * 12000
      status: "expired",
      // Additional properties for export
      category: "Antibiotik",
      quantity: 50,
      location: "Rak B2",
      supplier: "PT Kalbe Farma",
      costPrice: 12000
    },
    {
      id: "3",
      productId: "3",
      productName: "Vitamin C 1000mg",
      sku: "VIT001",
      batchNumber: "B38765",
      expiryDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 20),
      daysRemaining: 20,
      currentStock: 75,
      value: 525000, // 75 * 7000
      status: "critical",
      // Additional properties for export
      category: "Vitamin & Supplement",
      quantity: 75,
      location: "Rak C3",
      supplier: "PT Darya-Varia",
      costPrice: 7000
    },
    {
      id: "4",
      productId: "4",
      productName: "Omeprazole 20mg",
      sku: "MED025",
      batchNumber: "B45678",
      expiryDate: new Date(today.getFullYear(), today.getMonth() + 8, 1),
      daysRemaining: getDaysBetween(today, new Date(today.getFullYear(), today.getMonth() + 8, 1)),
      currentStock: 100,
      value: 1300000, // 100 * 13000
      status: "good",
      // Additional properties for export
      category: "Antasida",
      quantity: 100,
      location: "Rak D4",
      supplier: "PT Dexa Medica",
      costPrice: 13000
    },
    {
      id: "5",
      productId: "5", 
      productName: "Simvastatin 10mg",
      sku: "MED043",
      batchNumber: "B51289",
      expiryDate: new Date(today.getFullYear(), today.getMonth() + 3, 10),
      daysRemaining: getDaysBetween(today, new Date(today.getFullYear(), today.getMonth() + 3, 10)),
      currentStock: 80,
      value: 640000, // 80 * 8000
      status: "warning",
      // Additional properties for export
      category: "Kardiovaskular",
      quantity: 80,
      location: "Rak E5",
      supplier: "PT Phapros",
      costPrice: 8000
    },
  ];
};

const mockExpiryData = generateMockExpiryData();

// Interface for order history
interface OrderHistory {
  id: string;
  orderDate: Date;
  orderNumber: string;
  quantity: number;
  staff: {
    id: string;
    name: string;
    avatar: string;
    position: string;
  };
}

// Generate mock order history
const generateOrderHistory = (productId: string): OrderHistory[] => {
  const staffMembers = [
    { id: "staff1", name: "Budi Santoso", avatar: "", position: "Senior Apoteker" },
    { id: "staff2", name: "Ani Wijaya", avatar: "", position: "Apoteker" },
    { id: "staff3", name: "Dedi Kurniawan", avatar: "", position: "Asisten Apoteker" },
    { id: "staff4", name: "Siti Rahayu", avatar: "", position: "Staff Gudang" },
  ];

  const numberOfOrders = Math.floor(Math.random() * 5) + 1;
  const orders: OrderHistory[] = [];

  for (let i = 0; i < numberOfOrders; i++) {
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - Math.floor(Math.random() * 60) - 5);
    
    const randomStaff = staffMembers[Math.floor(Math.random() * staffMembers.length)];
    
    orders.push({
      id: `order-${productId}-${i}`,
      orderDate,
      orderNumber: `PO-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      quantity: Math.floor(Math.random() * 50) + 5,
      staff: randomStaff
    });
  }

  return orders.sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime());
};

const ExpiryPage: NextPage = () => {
  // Filter states
  const [filterStatus, setFilterStatus] = useState<string>("all"); // all, expired, critical, warning, good
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("expiry-asc"); // expiry-asc, expiry-desc, name, value-desc
  const [filteredItems, setFilteredItems] = useState<ExpiryItem[]>(mockExpiryData)
  
  // Modal states
  const [selectedProduct, setSelectedProduct] = useState<ExpiryItem | null>(null);
  const [productDetailOpen, setProductDetailOpen] = useState(false);
  const [defectaDialogOpen, setDefectaDialogOpen] = useState(false);
  const [orderHistory, setOrderHistory] = useState<OrderHistory[]>([]);
  
  // Toast hooks
  const { toast } = useToast();

  // Pagination state
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Filter function
  const filteredData = useMemo(() => {
    let filtered = [...mockExpiryData];

    // Filter by status
    if (filterStatus !== "all") {
      filtered = filtered.filter(item => item.status === filterStatus);
    }

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.productName.toLowerCase().includes(query) || 
        item.sku.toLowerCase().includes(query) ||
        item.batchNumber.toLowerCase().includes(query)
      );
    }

    // Set data for export
    setFilteredItems(filtered);

    return filtered;
  }, [mockExpiryData, filterStatus, searchQuery]);

  // Calculate pagination
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  // Get current page data
  const currentPageData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, itemsPerPage]);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle items per page change
  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  // Function to handle showing product detail
  const handleShowProductDetail = (product: ExpiryItem) => {
    setSelectedProduct(product);
    // Generate order history for this product
    setOrderHistory(generateOrderHistory(product.id));
    setProductDetailOpen(true);
  };

  // Function to handle defecta confirmation
  const handleDefectaConfirm = (product: ExpiryItem) => {
    setSelectedProduct(product);
    setDefectaDialogOpen(true);
  };

  // Function to handle defecta submission
  const handleDefectaSubmit = () => {
    if (selectedProduct) {
      setDefectaDialogOpen(false);
      
      // Show success toast notification
      toast({
        title: "Permintaan Berhasil!",
        description: "Produk telah ditambahkan ke daftar defecta.",
        variant: "default",
      });
    }
  };
  
  // Calculate summary statistics
  const getSummaryStats = () => {
    const total = mockExpiryData.length;
    const expired = mockExpiryData.filter(item => item.status === "expired").length;
    const critical = mockExpiryData.filter(item => item.status === "critical").length;
    const warning = mockExpiryData.filter(item => item.status === "warning").length;
    
    const totalValue = mockExpiryData.reduce((sum, item) => sum + item.value, 0);
    const expiredValue = mockExpiryData
      .filter(item => item.status === "expired")
      .reduce((sum, item) => sum + item.value, 0);
    
    return { total, expired, critical, warning, totalValue, expiredValue };
  };
  
  const stats = getSummaryStats();
  
  // Format date for display
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };
  
  // Get badge for status
  const getStatusBadge = (status: string, daysRemaining: number) => {
    switch (status) {
      case "expired":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 px-2 py-1 font-medium">
            <FaExclamationCircle className="mr-1 inline-block" size={12} /> Kadaluarsa
          </Badge>
        );
      case "critical":
        return (
          <Badge variant="outline" className="bg-orange-50 text-orange-600 border-orange-200 px-2 py-1 font-medium">
            <FaExclamationTriangle className="mr-1 inline-block" size={12} /> Kritis ({daysRemaining} hari)
          </Badge>
        );
      case "warning":
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200 px-2 py-1 font-medium">
            <FaBell className="mr-1 inline-block" size={12} /> Perhatian ({daysRemaining} hari)
          </Badge>
        );
      case "good":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 px-2 py-1 font-medium">
            <FaCheckCircle className="mr-1 inline-block" size={12} /> Aman ({daysRemaining} hari)
          </Badge>
        );
      default:
        return null;
    }
  };
  
  return (
    <InventoryLayout>
      <Head>
        <title>Pelacakan Kadaluarsa</title>
      </Head>
      <div className="flex flex-col min-h-screen">
        {/* Decorative header dengan gradien red-orange sesuai tema */}
        <div className="relative rounded-xl bg-gradient-to-r from-red-600 to-orange-500 p-5 mx-6 mt-6 mb-4 shadow-md overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 rounded-full bg-white/10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 rounded-full bg-white/10 blur-xl"></div>
          
          {/* Pharmacy ornaments */}
          <div className="absolute top-3 right-12 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <FaCapsules className="text-white text-lg" />
          </div>
          
          <div className="absolute bottom-3 right-28 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <FaFlask className="text-white text-sm" />
          </div>
          
          <div className="absolute top-10 right-32 w-9 h-9 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 4v16m8-8H4" />
            </svg>
          </div>
          
          <div className="relative flex items-center">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-white/20 mr-4 backdrop-blur-sm shadow-inner">
              <FaCalendarTimes className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">Pelacakan Kadaluarsa</h1>
              <p className="text-sm text-white/90">Pantau produk yang akan kadaluarsa dan atur notifikasi pengingat</p>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center p-6 pb-0">
          {/* Navigation horizontal yang konsisten */}
          <div className="w-full max-w-5xl mx-auto mb-6">
            <Card className="border-red-100 bg-white shadow-sm">
              <CardContent className="p-1">
                <div className="flex space-x-1 overflow-x-auto">
                  <a 
                    href="/inventory" 
                    className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600"
                  >
                    <FaHome className="mr-1.5 w-4 h-4" />
                    <span>Beranda</span>
                  </a>
                  <a 
                    href="/inventory/products" 
                    className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600"
                  >
                    <FaBoxOpen className="mr-1.5 w-4 h-4" />
                    <span>Produk</span>
                  </a>
                  <a 
                    href="/inventory/stocktake" 
                    className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600"
                  >
                    <FaClipboardList className="mr-1.5 w-4 h-4" />
                    <span>Stock Opname</span>
                  </a>
                  <a 
                    href="/inventory/expiry" 
                    className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm"
                  >
                    <FaCalendarTimes className="mr-1.5 w-4 h-4" />
                    <span>Kadaluarsa</span>
                  </a>
                  <a 
                    href="/inventory/reports" 
                    className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600"
                  >
                    <FaFileAlt className="mr-1.5 w-4 h-4" />
                    <span>Laporan</span>
                  </a>
                  <a 
                    href="/inventory/receive" 
                    className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600"
                  >
                    <FaTruck className="mr-1.5 w-4 h-4" />
                    <span>Penerimaan dan Retur</span>
                  </a>
                  <a 
                    href="/inventory/adjustment" 
                    className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600"
                  >
                    <FaExchangeAlt className="mr-1.5 w-4 h-4" />
                    <span>Penyesuaian</span>
                  </a>
                  <a 
                    href="/inventory/stock-graph" 
                    className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600"
                  >
                    <FaChartBar className="mr-1.5 w-4 h-4" />
                    <span>Grafik Stok</span>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-between items-center px-6 mb-4">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center">
            <FaCalendarTimes className="mr-3 text-red-500" /> Pelacakan Kadaluarsa
          </h1>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-400 font-medium"
            >
              <FaBell className="mr-2 h-4 w-4" /> Atur Notifikasi
            </Button>
            <div className="relative">
              <Tabs defaultValue="excel" className="w-[180px]">
                <TabsList className="grid w-full grid-cols-1">
                  <TabsTrigger
                    value="dropdown"
                    className="flex items-center justify-center rounded-md bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500 border-none hover:shadow-md transition-all duration-200 gap-1.5 px-3 py-2"
                  >
                    <FaFileExport className="h-4 w-4" />
                    <span>Export</span>
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="dropdown" className="absolute top-full left-0 mt-1 w-full z-10">
                  <Card className="border border-red-100 bg-white shadow-md rounded-md overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex flex-col">
                        <Button 
                          variant="ghost" 
                          className="justify-start p-2 text-sm hover:bg-red-50 hover:text-red-700 border-b border-orange-100"
                          onClick={() => {
                            try {
                              exportToExcel(filteredItems || mockExpiryData, "laporan-kadaluarsa");
                              toast({
                                title: "Export Berhasil",
                                description: "Data kadaluarsa telah diekspor ke Excel",
                              });
                            } catch (error) {
                              console.error("Error exporting to Excel:", error);
                              toast({
                                title: "Export Gagal",
                                description: "Terjadi kesalahan saat mengekspor ke Excel",
                                variant: "destructive",
                              });
                            }
                          }}
                        >
                          <FaFileExport className="mr-2 h-4 w-4 text-red-700" /> Excel (.xlsx)
                        </Button>
                        <Button 
                          variant="ghost" 
                          className="justify-start p-2 text-sm hover:bg-red-50 hover:text-red-700 border-b border-orange-100"
                          onClick={() => {
                            try {
                              exportToPDF(filteredItems || mockExpiryData, "laporan-kadaluarsa");
                              toast({
                                title: "Export Berhasil",
                                description: "Data kadaluarsa telah diekspor ke PDF",
                              });
                            } catch (error) {
                              console.error("Error exporting to PDF:", error);
                              toast({
                                title: "Export Gagal",
                                description: "Terjadi kesalahan saat mengekspor ke PDF",
                                variant: "destructive",
                              });
                            }
                          }}
                        >
                          <FaFileExport className="mr-2 h-4 w-4 text-red-700" /> PDF (.pdf)
                        </Button>
                        <Button 
                          variant="ghost" 
                          className="justify-start p-2 text-sm hover:bg-red-50 hover:text-red-700"
                          onClick={async () => {
                            try {
                              await exportToWord(filteredItems || mockExpiryData, "laporan-kadaluarsa");
                              toast({
                                title: "Export Berhasil",
                                description: "Data kadaluarsa telah diekspor ke Word",
                              });
                            } catch (error) {
                              console.error("Error exporting to Word:", error);
                              toast({
                                title: "Export Gagal",
                                description: "Terjadi kesalahan saat mengekspor ke Word",
                                variant: "destructive",
                              });
                            }
                          }}
                        >
                          <FaFileExport className="mr-2 h-4 w-4 text-red-600" /> Word (.docx)
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 p-6">
          <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-red-600 text-sm font-medium">Produk Kadaluarsa</p>
                  <p className="text-3xl font-bold text-red-600 mt-1">{stats.expired}</p>
                </div>
                <div className="bg-red-100 p-3 rounded-full shadow-inner">
                  <FaCalendarTimes className="h-6 w-6 text-red-600" />
                </div>
              </div>
              <p className="text-red-700 text-sm mt-4">
                Nilai: {formatRupiah(stats.expiredValue)}
              </p>
            </CardHeader>
          </Card>
          
          <Card className="bg-gradient-to-br from-red-100 to-orange-50 border-red-200 shadow-md hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-red-700 text-sm font-medium">Kritis (&lt;30 hari)</p>
                  <p className="text-3xl font-bold text-red-700 mt-1">{stats.critical}</p>
                </div>
                <div className="bg-red-200 p-3 rounded-full">
                  <FaExclamationTriangle className="h-6 w-6 text-red-700" />
                </div>
              </div>
              <p className="text-red-700 text-sm mt-4">
                Perlu tindakan segera
              </p>
            </CardHeader>
          </Card>
          
          <Card className="bg-gradient-to-br from-red-100 to-orange-50 border-red-200 shadow-md hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-red-700 text-sm font-medium">Perhatian (&lt;90 hari)</p>
                  <p className="text-3xl font-bold text-red-700 mt-1">{stats.warning}</p>
                </div>
                <div className="bg-red-200 p-3 rounded-full">
                  <FaExclamationCircle className="h-6 w-6 text-red-700" />
                </div>
              </div>
              <p className="text-red-700 text-sm mt-4">
                Pantau secara berkala
              </p>
            </CardHeader>
          </Card>
          
          <Card className="bg-gradient-to-br from-red-100 to-orange-50 border-red-200 shadow-md hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-red-600 text-sm font-medium">Total Produk</p>
                  <p className="text-3xl font-bold text-red-600 mt-1">{stats.total}</p>
                </div>
                <div className="bg-red-100 p-3 rounded-full shadow-inner">
                  <FaFileAlt className="h-6 w-6 text-red-600" />
                </div>
              </div>
              <p className="text-red-600 text-sm mt-4">
                Nilai: {formatRupiah(stats.totalValue)}
              </p>
            </CardHeader>
          </Card>
        </div>
        
        {/* Filter Section */}
        <Card className="border-red-100 bg-white shadow-sm mx-6 mb-5">
          <CardHeader className="pb-4 border-b border-red-100 bg-gradient-to-r from-red-50 to-orange-50">
            <CardTitle className="text-lg flex items-center">
              <FaFilter className="mr-2 text-red-600" /> Filter & Pencarian
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-red-600">Status Kadaluarsa</p>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="expired">Kadaluarsa</SelectItem>
                    <SelectItem value="critical">Kritis (&lt;30 hari)</SelectItem>
                    <SelectItem value="warning">Perhatian (&lt;90 hari)</SelectItem>
                    <SelectItem value="good">Aman (&gt;90 hari)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-medium text-red-600">Urutkan Berdasarkan</p>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue placeholder="Urutan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expiry-asc">Tanggal Kadaluarsa (Terdekat)</SelectItem>
                    <SelectItem value="expiry-desc">Tanggal Kadaluarsa (Terjauh)</SelectItem>
                    <SelectItem value="name">Nama Produk</SelectItem>
                    <SelectItem value="value-desc">Nilai Tertinggi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-medium text-red-600">Cari Produk</p>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Nama, SKU, atau batch"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Data Table */}
        <Card className="border-red-100 bg-white shadow-sm mx-6 mb-5">
          <CardHeader className="pb-4 border-b border-red-100 bg-gradient-to-r from-red-50 to-orange-50">
            <div className="flex justify-between items-center">
              <CardTitle className="text-red-600">Daftar Produk</CardTitle>
              <div className="flex space-x-2">
                <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 px-2 py-1">
                  <FaExclamationCircle className="mr-1 inline-block" size={10} /> Kadaluarsa
                </Badge>
                <Badge variant="outline" className="bg-orange-50 text-orange-600 border-orange-200 px-2 py-1">
                  <FaExclamationTriangle className="mr-1 inline-block" size={10} /> Kritis
                </Badge>
                <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200 px-2 py-1">
                  <FaBell className="mr-1 inline-block" size={10} /> Perhatian
                </Badge>
                <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 px-2 py-1">
                  <FaCheckCircle className="mr-1 inline-block" size={10} /> Aman
                </Badge>
              </div>
            </div>
            <CardDescription>
              Menampilkan {currentPageData.length} dari {totalItems} produk
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-red-200 to-orange-100">
                    <TableHead>Produk</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Tanggal Kadaluarsa</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Stok</TableHead>
                    <TableHead className="text-right">Nilai</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentPageData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-gray-500">
                        Tidak ada data yang sesuai dengan filter
                      </TableCell>
                    </TableRow>
                  ) : (
                    currentPageData.map((item) => (
                      <TableRow 
                        key={item.id} 
                        className={
                          item.status === "expired" 
                            ? "bg-orange-50 hover:bg-orange-100" 
                            : item.status === "critical"
                            ? "bg-orange-50 hover:bg-orange-100"
                            : item.status === "warning"
                            ? "bg-amber-50 hover:bg-amber-100"
                            : "hover:bg-gray-50"
                        }
                      >
                        <TableCell>
                          <div className="font-medium">{item.productName}</div>
                          <div className="text-sm text-gray-500">{item.sku}</div>
                        </TableCell>
                        <TableCell>{item.batchNumber}</TableCell>
                        <TableCell>{formatDate(item.expiryDate)}</TableCell>
                        <TableCell>
                          {getStatusBadge(item.status, item.daysRemaining)}
                        </TableCell>
                        <TableCell className="text-center">{item.currentStock}</TableCell>
                        <TableCell className="text-right">{formatRupiah(item.value)}</TableCell>
                        <TableCell>
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500 text-white transition-all duration-200 hover:scale-110"
                              onClick={() => handleShowProductDetail(item)}
                            >
                              <FaEye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500 text-white transition-all duration-200 hover:scale-110"
                              onClick={() => handleDefectaConfirm(item)}
                            >
                              <FaTag className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500 text-white transition-all duration-200 hover:scale-110"
                            >
                              <FaPrint className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            
            {/* Pagination */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>Tampilkan</span>
                <Select value={String(itemsPerPage)} onValueChange={handleItemsPerPageChange}>
                  <SelectTrigger className="h-8 w-[70px]">
                    <SelectValue placeholder={itemsPerPage} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
                <span>data per halaman</span>
              </div>

              <div className="flex items-center justify-center">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <Button 
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 border-red-200 text-red-700 disabled:opacity-50 disabled:pointer-events-none"
                        onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <FaArrowRight className="h-4 w-4 rotate-180" />
                      </Button>
                    </PaginationItem>
                    
                    {/* First page */}
                    {currentPage > 3 && (
                      <>
                        <PaginationItem>
                          <Button 
                            variant={currentPage === 1 ? "default" : "outline"}
                            size="icon"
                            className={`h-8 w-8 ${currentPage === 1 ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' : 'border-red-200 text-red-700'}`}
                            onClick={() => handlePageChange(1)}
                          >
                            1
                          </Button>
                        </PaginationItem>
                        
                        <PaginationItem>
                          <span className="text-gray-500">...</span>
                        </PaginationItem>
                      </>
                    )}
                    
                    {/* Page numbers */}
                    {Array.from(
                      { length: Math.min(5, totalPages) },
                      (_, i) => {
                        const pageNumber = currentPage <= 3
                          ? i + 1
                          : currentPage >= totalPages - 2
                            ? totalPages - 4 + i
                            : currentPage - 2 + i;
                        
                        return pageNumber > 0 && pageNumber <= totalPages ? (
                          <PaginationItem key={pageNumber}>
                            <Button 
                              variant={currentPage === pageNumber ? "default" : "outline"}
                              size="icon"
                              className={`h-8 w-8 ${currentPage === pageNumber ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' : 'border-red-200 text-red-700'}`}
                              onClick={() => handlePageChange(pageNumber)}
                            >
                              {pageNumber}
                            </Button>
                          </PaginationItem>
                        ) : null;
                      }
                    )}
                    
                    {/* Last page */}
                    {totalPages > 5 && currentPage < totalPages - 2 && (
                      <>
                        <PaginationItem>
                          <span className="text-gray-500">...</span>
                        </PaginationItem>
                        
                        <PaginationItem>
                          <Button 
                            variant={currentPage === totalPages ? "default" : "outline"}
                            size="icon"
                            className={`h-8 w-8 ${currentPage === totalPages ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' : 'border-red-200 text-red-700'}`}
                            onClick={() => handlePageChange(totalPages)}
                          >
                            {totalPages}
                          </Button>
                        </PaginationItem>
                      </>
                    )}
                    
                    <PaginationItem>
                      <Button 
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 border-red-200 text-red-700 disabled:opacity-50 disabled:pointer-events-none"
                        onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <FaArrowRight className="h-4 w-4" />
                      </Button>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
              
              <div className="text-sm text-gray-600">
                Menampilkan {(currentPage - 1) * itemsPerPage + 1} sampai {Math.min(currentPage * itemsPerPage, totalItems)} dari {totalItems} item
              </div>
            </div>
            
            <div className="mt-6 text-sm text-red-700">
              <p>Keterangan Status:</p>
              <ul className="ml-6 mt-1 list-disc space-y-1">
                <li><span className="text-red-700 font-medium">Kadaluarsa</span>: Produk yang telah melewati tanggal kadaluarsa</li>
                <li><span className="text-red-700 font-medium">Kritis</span>: Produk yang akan kadaluarsa dalam 30 hari atau kurang</li>
                <li><span className="text-red-700 font-medium">Perhatian</span>: Produk yang akan kadaluarsa dalam 31-90 hari</li>
                <li><span className="text-red-700 font-medium">Aman</span>: Produk yang akan kadaluarsa dalam lebih dari 90 hari</li>
              </ul>
              
              <p className="mt-4">Tindakan yang disarankan:</p>
              <ul className="ml-6 mt-1 list-disc space-y-1">
                <li><span className="text-red-700 font-medium">Kadaluarsa</span>: Segera pisahkan dan ajukan penghapusan stok</li>
                <li><span className="text-red-700 font-medium">Kritis</span>: Berikan label diskon khusus untuk mempercepat penjualan</li>
                <li><span className="text-red-700 font-medium">Perhatian</span>: Prioritaskan produk ini dalam penjualan, pertimbangkan promo</li>
              </ul>
            </div>
            
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <Button 
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 border-red-200 text-red-700 disabled:opacity-50 disabled:pointer-events-none"
                    onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <FaArrowRight className="h-4 w-4 rotate-180" />
                  </Button>
                </PaginationItem>
                
                {/* First page */}
                <PaginationItem>
                  <Button 
                    variant={currentPage === 1 ? "default" : "outline"}
                    size="icon"
                    className={`h-8 w-8 ${currentPage === 1 ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' : 'border-red-200 text-red-700'}`}
                    onClick={() => handlePageChange(1)}
                  >
                    1
                  </Button>
                </PaginationItem>
                
                {currentPage > 3 && <PaginationItem><span className="text-gray-500">...</span></PaginationItem>}
                
                {/* Middle pages */}
                {totalPages > 1 && Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(page => page !== 1 && page !== totalPages)
                  .filter(page => Math.abs(page - currentPage) < 2)
                  .map((page) => (
                    <PaginationItem key={page}>
                      <Button 
                        variant={currentPage === page ? "default" : "outline"}
                        size="icon"
                        className={`h-8 w-8 ${currentPage === page ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' : 'border-red-200 text-red-700'}`}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Button>
                    </PaginationItem>
                  ))
                }
                
                {currentPage < totalPages - 2 && <PaginationItem><span className="text-gray-500">...</span></PaginationItem>}
                
                {/* Last page */}
                {totalPages > 1 && (
                  <PaginationItem>
                    <Button 
                      variant={currentPage === totalPages ? "default" : "outline"}
                      size="icon"
                      className={`h-8 w-8 ${currentPage === totalPages ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' : 'border-red-200 text-red-700'}`}
                      onClick={() => handlePageChange(totalPages)}
                    >
                      {totalPages}
                    </Button>
                  </PaginationItem>
                )}
                
                <PaginationItem>
                  <Button 
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 border-red-200 text-red-700 disabled:opacity-50 disabled:pointer-events-none"
                    onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <FaArrowRight className="h-4 w-4" />
                  </Button>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardContent>
        </Card>
        
        {/* Product Detail Dialog */}
        <Dialog open={productDetailOpen} onOpenChange={setProductDetailOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center">
                <FaBoxOpen className="mr-2 text-amber-500" /> Detail Produk
              </DialogTitle>
              <DialogDescription>
                Informasi lengkap produk dan riwayat pemesanan
              </DialogDescription>
            </DialogHeader>
            
            {selectedProduct && (
              <div className="space-y-6">
                {/* Product Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-gradient-to-br from-red-100 to-orange-50 border-red-200 shadow-md hover:shadow-lg transition-all duration-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg text-red-700 flex items-center">
                        <FaInfoCircle className="mr-2" /> Informasi Produk
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                      <div>
                        <h3 className="font-medium text-gray-900">{selectedProduct.productName}</h3>
                        <p className="text-sm text-gray-500">SKU: {selectedProduct.sku}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Batch</p>
                          <p className="font-medium">{selectedProduct.batchNumber}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Stok</p>
                          <p className="font-medium">{selectedProduct.currentStock} unit</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Kadaluarsa</p>
                          <p className="font-medium">{formatDate(selectedProduct.expiryDate)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Status</p>
                          <div>{getStatusBadge(selectedProduct.status, selectedProduct.daysRemaining)}</div>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs text-gray-500">Nilai</p>
                        <p className="font-medium">{formatRupiah(selectedProduct.value)}</p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Lokasi Penyimpanan</p>
                        <p className="font-medium">Rak B23, Gudang Utama</p>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-gradient-to-br from-red-100 to-orange-50 border-red-200 shadow-md hover:shadow-lg transition-all duration-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg text-red-700 flex items-center">
                        <FaClipboardList className="mr-2" /> Data Tambahan
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                      <div>
                        <p className="text-xs text-gray-500">Kategori</p>
                        <p className="font-medium">Obat Keras</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-gray-500">Supplier</p>
                        <p className="font-medium">PT Kimia Farma</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-gray-500">Harga Beli</p>
                        <p className="font-medium">{formatRupiah(selectedProduct.value / selectedProduct.currentStock)}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-gray-500">Harga Jual</p>
                        <p className="font-medium">{formatRupiah((selectedProduct.value / selectedProduct.currentStock) * 1.2)}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-gray-500">Minimum Stok</p>
                        <p className="font-medium">10 unit</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                {/* Order History */}
                <Card className="bg-gradient-to-br from-red-100 to-orange-50 border-red-200 shadow-md hover:shadow-lg transition-all duration-300">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-red-700 flex items-center">
                      <FaHistory className="mr-2" /> Riwayat Pemesanan
                    </CardTitle>
                  </CardHeader>
                  <ScrollArea className="h-[200px]">
                    <CardContent className="p-4">
                      {orderHistory.length === 0 ? (
                        <div className="text-center text-gray-500 py-6">
                          Tidak ada riwayat pemesanan
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {orderHistory.map((order, index) => (
                            <div key={order.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-medium">{order.orderNumber}</p>
                                  <p className="text-sm text-gray-500">
                                    <FaCalendarAlt className="inline-block mr-1" /> 
                                    {formatDate(order.orderDate)}
                                  </p>
                                  <p className="text-sm">Jumlah: {order.quantity} unit</p>
                                </div>
                                <div className="flex items-center space-x-3">
                                  <div className="text-right">
                                    <div className="flex items-center justify-end">
                                      <FaUserAlt className="mr-1 text-gray-400" />
                                      <p className="font-medium">{order.staff.name}</p>
                                    </div>
                                    <p className="text-xs text-gray-500">{order.staff.position}</p>
                                  </div>
                                  <Avatar className="h-9 w-9">
                                    <AvatarImage src={order.staff.avatar} alt={order.staff.name} />
                                    <AvatarFallback className="bg-orange-100 text-red-700">
                                      {order.staff.name.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </ScrollArea>
                </Card>
                
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setProductDetailOpen(false)}
                  >
                    Tutup
                  </Button>
                  <Button
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                    onClick={() => {
                      setProductDetailOpen(false);
                      handleDefectaConfirm(selectedProduct);
                    }}
                  >
                    <FaTag className="mr-2" />
                    Tambahkan ke Defecta
                  </Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>
        
        {/* Defecta Confirmation Dialog */}
        <Dialog open={defectaDialogOpen} onOpenChange={setDefectaDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center">
                <FaExclamationTriangle className="mr-2 text-amber-500" /> Konfirmasi Defecta
              </DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menambahkan produk ini ke daftar defecta?
              </DialogDescription>
            </DialogHeader>
            
            {selectedProduct && (
              <div className="py-4">
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
                  <div className="flex items-start space-x-4">
                    <div className="shrink-0">
                      <div className="bg-red-50 p-2 rounded-full">
                        <FaBoxOpen className="h-6 w-6 text-red-700" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{selectedProduct.productName}</h3>
                      <div className="text-sm text-gray-500 space-y-1 mt-1">
                        <p>SKU: {selectedProduct.sku}</p>
                        <p>Batch: {selectedProduct.batchNumber}</p>
                        <p>Kadaluarsa: {formatDate(selectedProduct.expiryDate)}</p>
                        <p>Stok: {selectedProduct.currentStock} unit</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600">
                  Setelah ditambahkan ke daftar defecta, produk ini akan diberi tanda untuk penggantian atau pengembalian ke supplier.
                </p>
              </div>
            )}
            
            <DialogFooter className="flex space-x-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setDefectaDialogOpen(false)}
              >
                <FaTimesCircle className="mr-2" />
                Batal
              </Button>
              <Button 
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={handleDefectaSubmit}
              >
                <FaCheckCircle className="mr-2" />
                Ya, Tambahkan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Toast Provider for notifications */}
        <Toaster />
      </div>
    </InventoryLayout>
  );
};

// Wrap the page component with ToastProvider
const ExpiryPageWithToast: NextPage = () => {
  return (
    <ToastProvider>
      <ExpiryPage />
    </ToastProvider>
  );
};

export default ExpiryPageWithToast;
