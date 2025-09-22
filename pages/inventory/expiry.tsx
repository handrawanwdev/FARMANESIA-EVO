import React, { useState, useEffect, useMemo } from "react";
import { NextPage } from "next";
import Head from 'next/head';
import axios from 'axios';
import { ExpiryItem, OrderHistory, fetchExpiryData, fetchOrderHistory, processExpiryAction } from '@/lib/adapters/expiry-adapter';
import { generateMockExpiryData, generateOrderHistory } from '@/lib/mock/expiry-mock-data';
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
  FaExchangeAlt,
  FaFileAlt,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaCheckCircle,
  FaHome,
  FaBoxOpen,
  FaClipboardList,
  FaTruck,
  FaChartBar,
  FaCapsules,
  FaFlask,
  FaInfoCircle,
  FaTrashAlt,
  FaArrowLeft,
  FaArrowRight
} from "react-icons/fa";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { baseAxiosInventory } from "@/utils/api-base";

// Expiry status thresholds in days
const EXPIRED = 0;
const CRITICAL = 30;  // Less than 30 days
const WARNING = 90;   // Less than 90 days

// Helper function to format currency
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Helper function to calculate days between dates
const getDaysBetween = (date1: Date, date2: Date): number => {
  const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
  const timeDiff = Math.abs(date2.getTime() - date1.getTime());
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
};

// Load mock data
const mockExpiryData = generateMockExpiryData();

const ExpiryPage: NextPage = () => {
  // API and data states
  const [expiryData, setExpiryData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDataFromMock, setIsDataFromMock] = useState<boolean>(false);
  const [apiMessage, setApiMessage] = useState<string | null>(null);

  // Filter states
  const [filterStatus, setFilterStatus] = useState<string>("all"); // all, expired, critical, warning, good
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("expiryDate"); // Using API field names
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [filteredItems, setFilteredItems] = useState<ExpiryItem[]>([]);

  // Modal states
  const [selectedProduct, setSelectedProduct] = useState<ExpiryItem | null>(null);
  const [productDetailOpen, setProductDetailOpen] = useState(false);
  const [defectaDialogOpen, setDefectaDialogOpen] = useState(false);
  const [orderHistory, setOrderHistory] = useState<OrderHistory[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);

  // Toast hooks
  const { toast } = useToast();

  // Pagination state
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [paginationInfo, setPaginationInfo] = useState<any>(null);

  // Fetch expiry data from API when filters, sorting, or pagination change
  // useEffect(() => {
  //   loadExpiryData();
  // }, [filterStatus, sortBy, sortDirection, currentPage, itemsPerPage]);

  useEffect(() => {
    loadExpiryData();
  }, []);

  // Initial load with search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      loadExpiryData();
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadExpiryData = async () => {
    try {
      setIsLoading(true);
      const response = await baseAxiosInventory.get('/api/expiry/products');

      if (response.data && response.data.result.data) {
        setExpiryData(response.data.result.data);
      }
    } catch (error) {
      console.error('Error fetching expiry:', error);
      toast({
        title: "Gagal memuat produk kadaluarsa",
        description: "Terjadi kesalahan saat memuat data produk kadaluarsa.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Function to load expiry data from API using adapter with filters
  // const loadExpiryData = async () => {
  // setIsLoading(true);

  // Map UI sort options to API fields
  // let apiSortBy = sortBy;
  // if (sortBy === "name") {
  //   apiSortBy = "productName";
  // } else if (sortBy === "expiry-asc") {
  //   apiSortBy = "expiryDate";
  //   setSortDirection("asc");
  // } else if (sortBy === "expiry-desc") {
  //   apiSortBy = "expiryDate";
  //   setSortDirection("desc");
  // } else if (sortBy === "value-desc") {
  //   apiSortBy = "value";
  //   setSortDirection("desc");
  // }

  // // Use the adapter to fetch expiry data with filtering, sorting, and pagination
  // const result = await fetchExpiryData({
  //   status: filterStatus !== "all" ? filterStatus : undefined,
  //   search: searchQuery || undefined,
  //   sortBy: apiSortBy,
  //   sortDirection: sortDirection,
  //   page: currentPage,
  //   limit: itemsPerPage
  // });

  // if (result.success) {
  //   setExpiryData(result.data);
  //   setFilteredItems(result.data);

  //   // Update pagination information
  //   if (result.pagination) {
  //     setPaginationInfo(result.pagination);
  //     setTotalItems(result.pagination.total);
  //     setTotalPages(result.pagination.totalPages);
  //   }
  // } else {
  //   // Fallback to mock data
  //   setExpiryData(mockExpiryData);
  //   setFilteredItems(mockExpiryData);
  // }

  // setIsDataFromMock(result.isFromMock);
  // setApiMessage(result.message);
  // setIsLoading(false);
  // };

  // Function to load order history from API using adapter
  const loadOrderHistory = async (productId: string) => {
    setIsLoadingHistory(true);

    // Use the adapter to fetch order history
    const result = await fetchOrderHistory(productId);

    if (result.success) {
      setOrderHistory(result.data);
    } else {
      // Fallback to mock data
      setOrderHistory(generateOrderHistory(productId));
    }

    setIsLoadingHistory(false);
  };

  // Handle expiry actions using adapter
  const handleExpiryAction = async (action: string, items: ExpiryItem[]) => {
    setIsLoading(true);

    // Use the adapter to process the action
    const result = await processExpiryAction(action, items);

    if (result.success) {
      toast({
        title: "Sukses",
        description: result.message
      });

      // Refresh data after action
      loadExpiryData();
      return true;
    } else {
      toast({
        title: "Gagal",
        description: result.message,
        variant: "destructive"
      });
      return false;
    }
  };

  // View product detail
  const handleViewProduct = (product: ExpiryItem) => {
    setSelectedProduct(product);
    loadOrderHistory(product.id);
    setProductDetailOpen(true);
  };

  // Calculate summary statistics
  const getSummaryStats = () => {
    const total = expiryData.length;
    const expired = expiryData.filter(item => item.status === "expired").length;
    const critical = expiryData.filter(item => item.status === "critical").length;
    const warning = expiryData.filter(item => item.status === "warning").length;

    const totalValue = expiryData.reduce((sum, item) => sum + item.value, 0);
    const expiredValue = expiryData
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
      case "expiry":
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

  // Current page data is the data we get from the server directly
  const currentPageData = expiryData;

  // Handle page change - will trigger useEffect to fetch data
  const handlePageChange = (page: number) => {
    if (page !== currentPage && page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Handle items per page change - will trigger useEffect to fetch data
  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage = Number(value);
    if (newItemsPerPage !== itemsPerPage && newItemsPerPage > 0) {
      setItemsPerPage(newItemsPerPage);
      setCurrentPage(1); // Reset to first page when changing items per page
    }
  };

  // Handle sort change - maps UI sorts to API sort parameters
  const handleSortChange = (value: string) => {
    if (value !== sortBy) {
      setSortBy(value);
      // Reset to first page when changing sort
      setCurrentPage(1);
    }
  };

  // Handle filter status change
  const handleFilterStatusChange = (value: string) => {
    if (value !== filterStatus) {
      setFilterStatus(value);
      setCurrentPage(1); // Reset to first page when changing filter
    }
  };

  // Handle search query change
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to first page when searching
  };

  // Handle defecta action
  const handleDefecta = async () => {
    if (selectedProduct) {
      setDefectaDialogOpen(false);

      const success = await handleExpiryAction('defecta', [selectedProduct]);

      if (success) {
        toast({
          title: "Defecta Dibuat",
          description: `Defecta untuk ${selectedProduct.productName} (${selectedProduct.batchNumber}) telah dibuat.`
        });
      }
    }
  };

  // Handle discard action
  const handleDiscard = async () => {
    if (selectedProduct) {
      setProductDetailOpen(false);

      const success = await handleExpiryAction('discard', [selectedProduct]);

      if (success) {
        toast({
          title: "Produk Dibuang",
          description: `${selectedProduct.productName} (${selectedProduct.batchNumber}) telah dibuang dari inventori.`
        });
      }
    }
  };

  // Handle sales promotion action
  const handleSalesPromotion = async () => {
    if (selectedProduct) {
      setProductDetailOpen(false);

      const success = await handleExpiryAction('salesPromotion', [selectedProduct]);

      if (success) {
        toast({
          title: "Ditandai untuk Promosi Penjualan",
          description: `${selectedProduct.productName} (${selectedProduct.batchNumber}) telah ditandai untuk promosi penjualan.`
        });
      }
    }
  };

  // Export to Excel
  const handleExportToExcel = () => {
    if (filteredItems.length === 0) {
      toast({
        title: "Tidak Ada Data",
        description: "Tidak ada data yang dapat diekspor.",
        variant: "destructive"
      });
      return;
    }

    exportToExcel(filteredItems, 'expiry-report');
    toast({
      title: "Laporan Diekspor",
      description: "Laporan kadaluarsa berhasil diekspor ke Excel."
    });
  };

  // Export to PDF
  const handleExportToPDF = () => {
    if (filteredItems.length === 0) {
      toast({
        title: "Tidak Ada Data",
        description: "Tidak ada data yang dapat diekspor.",
        variant: "destructive"
      });
      return;
    }

    exportToPDF(filteredItems, 'expiry-report');
    toast({
      title: "Laporan Diekspor",
      description: "Laporan kadaluarsa berhasil diekspor ke PDF."
    });
  };

  // Export to Word
  const handleExportToWord = () => {
    if (filteredItems.length === 0) {
      toast({
        title: "Tidak Ada Data",
        description: "Tidak ada data yang dapat diekspor.",
        variant: "destructive"
      });
      return;
    }

    exportToWord(filteredItems, 'expiry-report');
    toast({
      title: "Laporan Diekspor",
      description: "Laporan kadaluarsa berhasil diekspor ke Word."
    });
  };

  return (
    <InventoryLayout>
      <Head>
        <title>Pelacakan Kadaluarsa</title>
      </Head>
      <div className="flex flex-col min-h-screen">
        {/* Decorative header con gradiente red-orange según la preferencia del usuario */}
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
          {/* Navegación horizontal que es consistente en todas las páginas del inventario */}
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

        {/* API Status Indicator - Muestra si los datos son simulados o reales */}
        {apiMessage && (
          <div className="mx-6 mb-4 px-4 py-2 bg-orange-50 border border-orange-200 rounded-md text-orange-800 text-sm">
            <FaInfoCircle className="inline mr-2" />
            {apiMessage}
            {isDataFromMock && (
              <span className="ml-2">
                <Badge variant="outline" className="bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200 rounded-full">
                  Data Simulasi
                </Badge>
              </span>
            )}
            {!isDataFromMock && (
              <span className="ml-2">
                <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200 rounded-full">
                  Data Aktual
                </Badge>
              </span>
            )}
          </div>
        )}

        <div className="flex justify-between items-center px-6 mb-4">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center">
            <FaCalendarTimes className="mr-3 text-red-500" /> Pelacakan Kadaluarsa
          </h1>
          <div className="flex items-center space-x-3">
            {/* <Button
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-400 font-medium"
            >
              <FaBell className="mr-2 h-4 w-4" /> Atur Notifikasi
            </Button> */}
            <div className="relative">
              <DropdownMenu>
                {/* <DropdownMenuTrigger asChild>
                  <Button
                    className="flex items-center justify-center rounded-md bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500 border-none hover:shadow-md transition-all duration-200 gap-1.5 px-3 py-2"
                  >
                    <FaFileExport className="h-4 w-4" />
                    <span>Export</span>
                  </Button>
                </DropdownMenuTrigger> */}
                <DropdownMenuContent className="border border-red-100 bg-white shadow-md rounded-md overflow-hidden">
                  <DropdownMenuItem
                    onClick={handleExportToExcel}
                    className="justify-start p-2 text-sm hover:bg-red-50 hover:text-red-700 border-b border-orange-100"
                  >
                    <FaFileExport className="mr-2 h-4 w-4 text-red-700" /> Excel (.xlsx)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleExportToPDF}
                    className="justify-start p-2 text-sm hover:bg-red-50 hover:text-red-700 border-b border-orange-100"
                  >
                    <FaFileExport className="mr-2 h-4 w-4 text-red-700" /> PDF (.pdf)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleExportToWord}
                    className="justify-start p-2 text-sm hover:bg-red-50 hover:text-red-700"
                  >
                    <FaFileExport className="mr-2 h-4 w-4 text-red-600" /> Word (.docx)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 px-6 mb-5">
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
        </div> */}

        {/* Filter Section */}
        <Card className="border-red-100 bg-white shadow-sm mx-6 mb-8">
          <CardHeader className="pb-4 border-b border-red-100 bg-gradient-to-r from-red-50 to-orange-50">
            <CardTitle className="text-lg font-semibold text-red-700 flex items-center">
              <FaFilter className="mr-2" /> Filter & Pencarian
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 pb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Cari produk, SKU, atau batch..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-10 border-red-200 focus:border-red-400 focus:ring-red-200"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* <div className="flex gap-2">
                <Select value={filterStatus} onValueChange={handleFilterStatusChange} disabled={isLoading}>
                  <SelectTrigger className="w-40 border-red-200 focus:border-red-400">
                    <FaFilter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Filter Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="expired">Kadaluarsa</SelectItem>
                    <SelectItem value="critical">Kritis</SelectItem>
                    <SelectItem value="warning">Perhatian</SelectItem>
                    <SelectItem value="good">Aman</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={handleSortChange} disabled={isLoading}>
                  <SelectTrigger className="w-48 border-red-200 focus:border-red-400">
                    {sortDirection === 'asc' ? <FaArrowUp className="mr-2 h-4 w-4" /> : <FaArrowDown className="mr-2 h-4 w-4" />}
                    <SelectValue placeholder="Urutkan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expiryDate">Tanggal Kadaluarsa</SelectItem>
                    <SelectItem value="productName">Nama Produk</SelectItem>
                    <SelectItem value="value">Nilai Produk</SelectItem>
                    <SelectItem value="quantity">Jumlah Stok</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange} disabled={isLoading}>
                  <SelectTrigger className="w-24 border-red-200 focus:border-red-400">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div> */}
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="flex justify-center items-center p-10">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          </div>
        ) : (
          <Card className="border-red-100 bg-white shadow-sm mx-6 mb-6 mt-2">
            <CardHeader className="p-6 pb-0">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <CardTitle className="text-xl flex items-center text-red-700">
                    <FaTag className="mr-2" /> Daftar Produk
                  </CardTitle>
                </div>
                {/* <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label htmlFor="rows" className="text-sm text-red-600 font-medium whitespace-nowrap">
                      Item per halaman
                    </label>
                    <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                      <SelectTrigger className="w-16 border-red-200">
                        <SelectValue placeholder="10" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div> */}
              </div>

              <CardDescription className="mt-2">
                Menampilkan {currentPageData.length} dari {totalItems} produk {isDataFromMock && "(simulasi)"}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader className="bg-red-50">
                    <TableRow>
                      <TableHead className="font-semibold text-red-900">Produk</TableHead>
                      <TableHead className="font-semibold text-red-900">Tanggal Kadaluarsa</TableHead>
                      <TableHead className="font-semibold text-red-900">Status</TableHead>
                      <TableHead className="font-semibold text-red-900">Nilai</TableHead>
                      <TableHead className="font-semibold text-red-900">Stok</TableHead>
                      {/* <TableHead className="font-semibold text-red-900 text-right">Aksi</TableHead> */}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentPageData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-6 text-gray-500">
                          Tidak ada data yang tersedia
                        </TableCell>
                      </TableRow>
                    ) : (
                      currentPageData.map((item) => (
                        <TableRow key={item.id} className="border-b border-red-100">
                          <TableCell>
                            <div className="flex items-center">
                              <div>
                                <div className="font-medium">{item.product_name}</div>
                                <div className="text-xs text-gray-500">
                                  SKU: {item.sku} | Batch: {item.batch_number}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`font-medium ${item.status === 'expiry' ? 'text-red-700' :
                              item.status === 'critical' ? 'text-orange-700' :
                                item.status === 'warning' ? 'text-amber-700' :
                                  'text-green-700'}`}>
                              {formatDate(item.expiry_date)}
                            </span>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(item.status, item.days)}
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">
                              {formatRupiah(item.nilai)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">
                              {item.available_stock} unit
                            </span>
                          </TableCell>
                          {/* <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => handleViewProduct(item)}
                            >
                              <FaEye className="mr-1" /> Detail
                            </Button>
                          </TableCell> */}
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            {/* <CardFooter className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                {isLoading ? (
                  <span className="italic flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                    Memuat data...
                  </span>
                ) : (
                  <span>
                    Menampilkan {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)} - {Math.min(currentPage * itemsPerPage, totalItems)} dari {totalItems} item
                    {paginationInfo && paginationInfo.isFromMock && (
                      <span className="ml-2 text-orange-600 text-xs">(Data Simulasi)</span>
                    )}
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1 || isLoading}
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <FaArrowLeft className="h-4 w-4" />
                </Button>

                {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                  // Show first page, last page, and pages around current page
                  const page = i + 1;
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        onClick={() => handlePageChange(page)}
                        disabled={isLoading}
                        className={currentPage === page
                          ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                          : "border-red-200 text-red-600 hover:bg-red-50"}
                      >
                        {page}
                      </Button>
                    );
                  } else if (
                    (page === 2 && currentPage > 3) ||
                    (page === totalPages - 1 && currentPage < totalPages - 2)
                  ) {
                    // Show dots for skipped pages
                    return <span key={page} className="px-2">...</span>;
                  } else {
                    return null;
                  }
                })}

                <Button
                  variant="outline"
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages || isLoading || totalPages === 0}
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <FaArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardFooter> */}
          </Card>
        )}

        {/* Modal for Product Details */}
        <Dialog open={productDetailOpen} onOpenChange={setProductDetailOpen}>
          <DialogContent className="bg-white rounded-lg shadow-xl border border-red-100 max-w-3xl">
            <DialogHeader>
              <DialogTitle className="text-2xl text-red-700 flex items-center">
                <FaCalendarTimes className="mr-2" /> Detail Produk Kadaluarsa
              </DialogTitle>
              <DialogDescription>
                Informasi lengkap produk dan riwayat order
              </DialogDescription>
            </DialogHeader>

            {selectedProduct && (
              <div className="space-y-4 py-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{selectedProduct.productName}</h3>
                    <div className="text-sm text-gray-600 mt-1">
                      Lokasi: {selectedProduct.location}
                    </div>
                  </div>
                  <div>
                    {getStatusBadge(selectedProduct.status, selectedProduct.daysRemaining)}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-red-50 border border-red-100">
                      <div className="text-sm text-red-700 font-medium mb-1">Tanggal Kadaluarsa</div>
                      <div className="text-lg font-bold text-red-800">{formatDate(selectedProduct.expiryDate)}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-orange-50 border border-orange-100">
                        <div className="text-sm text-orange-700 font-medium mb-1">Stok Tersedia</div>
                        <div className="text-lg font-bold text-orange-800">
                          {selectedProduct.quantity} 
                          {/* {selectedProduct.uom} */}
                        </div>
                      </div>

                      <div className="p-4 rounded-lg bg-orange-50 border border-orange-100">
                        <div className="text-sm text-orange-700 font-medium mb-1">Nilai Total</div>
                        <div className="text-lg font-bold text-orange-800">
                          {formatRupiah(selectedProduct.value)}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-lg bg-red-50 border border-red-100">
                      <div className="text-sm text-red-700 font-medium mb-1">Penyimpanan</div>
                      <div>
                        <span className="font-medium">{selectedProduct.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium text-red-600 flex items-center">
                      <FaClipboardList className="mr-1" /> Riwayat Pemesanan
                    </h4>

                    {isLoadingHistory ? (
                      <div className="flex justify-center items-center h-40">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                      </div>
                    ) : orderHistory.length === 0 ? (
                      <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                        Tidak ada riwayat pemesanan
                      </div>
                    ) : (
                      <div className="border rounded-lg overflow-hidden max-h-52 overflow-y-auto">
                        <Table>
                          <TableHeader className="bg-red-50 sticky top-0">
                            <TableRow>
                              <TableHead className="font-medium text-red-900 text-xs">Tanggal</TableHead>
                              <TableHead className="font-medium text-red-900 text-xs">No. Order</TableHead>
                              <TableHead className="font-medium text-red-900 text-xs text-right">Jumlah</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {orderHistory.map((order) => (
                              <TableRow key={order.id} className="border-b border-red-50">
                                <TableCell className="py-2 text-sm">
                                  {new Date(order.orderDate).toLocaleDateString('id-ID')}
                                </TableCell>
                                <TableCell className="py-2 text-sm">
                                  {order.orderNumber}
                                </TableCell>
                                <TableCell className="py-2 text-sm text-right">
                                  {order.quantity} unit
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}

                    <h4 className="font-medium text-red-600 pt-2 flex items-center">
                      <FaTags className="mr-1" /> Tindakan
                    </h4>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => setDefectaDialogOpen(true)}
                        className="bg-orange-500 hover:bg-orange-600 text-white border-none"
                      >
                        <svg className="mr-1 w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                        </svg>
                        Buat Defecta
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" className="border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800">
                            <FaTrashAlt className="mr-1 w-4 h-4" />
                            Buang Produk
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-white">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-red-700">Konfirmasi Pembuangan</AlertDialogTitle>
                            <AlertDialogDescription>
                              Apakah Anda yakin ingin membuang produk <span className="font-medium">{selectedProduct.productName} ({selectedProduct.batchNumber})</span>? Tindakan ini akan menghapus produk dari inventori dan tidak dapat dibatalkan.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="border-red-200 text-red-700 hover:bg-red-50">Batal</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-red-600 hover:bg-red-700 text-white"
                              onClick={handleDiscard}
                            >
                              Ya, Buang Produk
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-50 hover:text-orange-800">
                            <FaTag className="mr-1 w-4 h-4" />
                            Promosi Penjualan
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-white">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-orange-700">Tandai untuk Promosi</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tandai produk <span className="font-medium">{selectedProduct.productName} ({selectedProduct.batchNumber})</span> untuk promosi penjualan? Produk ini akan ditambahkan ke daftar promosi dan dapat didiskon untuk mempercepat penjualan.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="border-red-200 text-red-700 hover:bg-red-50">Batal</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-orange-500 hover:bg-orange-600 text-white"
                              onClick={handleSalesPromotion}
                            >
                              Tandai untuk Promosi
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Dialog for Defecta Confirmation */}
        <Dialog open={defectaDialogOpen} onOpenChange={setDefectaDialogOpen}>
          <DialogContent className="bg-white rounded-lg shadow-xl border border-orange-100 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl text-orange-700 flex items-center">
                <svg className="mr-2 w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
                Buat Defecta
              </DialogTitle>
              <DialogDescription>
                Buat laporan defecta untuk produk yang akan kadaluarsa
              </DialogDescription>
            </DialogHeader>

            {selectedProduct && (
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-lg bg-orange-50 border border-orange-100">
                  <div className="font-medium mb-1">{selectedProduct.productName}</div>
                  <div className="text-sm text-gray-600">
                    {getStatusBadge(selectedProduct.status, selectedProduct.daysRemaining)}
                  </div>
                  <div className="text-sm mt-2">
                    Batch: <span className="font-medium">{selectedProduct.batchNumber}</span>
                  </div>
                  <div className="text-sm">
                    Stok: <span className="font-medium">{selectedProduct.quantity} unit</span>
                  </div>
                </div>

                <div className="text-sm text-gray-600">
                  <p>Dengan membuat defecta, Anda akan menandai produk ini untuk diperiksa oleh Apoteker Penanggung Jawab dan mengambil tindakan sesuai regulasi.</p>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" className="border-red-200 text-red-700 hover:bg-red-50" onClick={() => setDefectaDialogOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleDefecta} className="bg-orange-500 hover:bg-orange-600 text-white">
                <FaCheck className="mr-1 w-4 h-4" />
                Buat Defecta
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </InventoryLayout>
  );
};

// Wrap the page component with ToastProvider
const ExpiryPageWithToast = () => {
  return <ExpiryPage />;
};

export default ExpiryPageWithToast;
