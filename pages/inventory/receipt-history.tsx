import React, { useState, useEffect } from "react";
import { NextPage } from "next";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import VerticalSidebar from "@/components/layouts/vertical-sidebar";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, subDays } from "date-fns";
import { id } from "date-fns/locale";
import { 
  FaSearch, 
  FaFilter, 
  FaCalendarAlt, 
  FaBuilding, 
  FaFileExcel, 
  FaFilePdf, 
  FaSort, 
  FaSortUp, 
  FaSortDown, 
  FaEye, 
  FaPrint, 
  FaTrashAlt, 
  FaChartBar,
  FaClipboardList,
  FaClipboardCheck,
  FaSync,
  FaChevronLeft,
  FaChevronRight,
  FaHome,
  FaChartLine,
  FaBoxOpen,
  FaTruck,
  FaMoneyBillWave,
  FaExchangeAlt,
  FaInfoCircle
} from "react-icons/fa";

// Import the necessary services
import { receiptHistoryService, ReceiptHistoryFilter } from "@/modules/inventory/services/receipt-history-service";
import { formatRupiah } from "@/lib/utils";
import { GoodsReceipt } from "@/modules/inventory/types/receipt-types";

interface ReceiptHistoryPageProps {}

const ReceiptHistoryPage: NextPage<ReceiptHistoryPageProps> = () => {
  const { toast } = useToast();
  
  // State for receipt history
  const [receipts, setReceipts] = useState<GoodsReceipt[]>([]);
  const [filteredReceipts, setFilteredReceipts] = useState<GoodsReceipt[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"all" | "today" | "week" | "month">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "complete" | "pending" | "draft" | "cancelled">("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [suppliers, setSuppliers] = useState<{id: string, name: string}[]>([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  // Navigation items for inventory module
  const navigationItems = [
    { name: 'Beranda', path: '/inventory', icon: <FaHome className="w-4 h-4" /> },
    { name: 'Produk', path: '/inventory/products', icon: <FaBoxOpen className="w-4 h-4" /> },
    { name: 'Stock Opname', path: '/inventory/stocktake', icon: <FaClipboardCheck className="w-4 h-4" /> },
    { name: 'Kadaluarsa', path: '/inventory/expiry', icon: <FaCalendarAlt className="w-4 h-4" /> },
    { name: 'Laporan', path: '/inventory/reports', icon: <FaChartBar className="w-4 h-4" /> },
    { name: 'Penerimaan dan Retur', path: '/inventory/receive', icon: <FaTruck className="w-4 h-4" /> },
    { name: 'Penyesuaian', path: '/inventory/adjustment', icon: <FaSync className="w-4 h-4" /> },
    { name: 'Grafik Stok', path: '/inventory/stock-graph', icon: <FaChartLine className="w-4 h-4" /> },
  ];
  
  // Load receipt history
  const loadReceiptHistory = async () => {
    try {
      setIsLoading(true);
      setLoadError(null);
      
      // Prepare filter
      const filter: ReceiptHistoryFilter = {
        page: currentPage,
        limit: itemsPerPage,
        searchQuery: searchQuery || undefined
      };
      
      // Add status filter if not "all"
      if (statusFilter !== "all") {
        filter.status = statusFilter;
      }
      
      // Add supplier filter if not "all"
      if (supplierFilter !== "all") {
        filter.supplierId = supplierFilter;
      }
      
      // Add date range filter
      if (dateRange !== "all") {
        const today = new Date();
        let fromDate = today;
        
        if (dateRange === "today") {
          fromDate = today;
        } else if (dateRange === "week") {
          fromDate = subDays(today, 7);
        } else if (dateRange === "month") {
          fromDate = subDays(today, 30);
        }
        
        filter.fromDate = format(fromDate, "yyyy-MM-dd");
        filter.toDate = format(today, "yyyy-MM-dd");
      }
      
      // Call service to get receipt history
      const response = await receiptHistoryService.getReceiptHistory(filter);
      
      if (response.success) {
        setReceipts(response.data);
        setFilteredReceipts(response.data);
        setTotalItems(response.pagination?.total || response.data.length);
        setTotalPages(response.pagination?.totalPages || Math.ceil(response.data.length / itemsPerPage));
        
        // Extract unique suppliers for filter if we don't have them yet
        if (suppliers.length === 0) {
          const uniqueSuppliers = Array.from(
            new Set(response.data.map(receipt => receipt.supplierName))
          ).map(name => {
            const receipt = response.data.find(r => r.supplierName === name);
            return {
              id: receipt?.supplierId || "",
              name: name || "Unknown Supplier"
            };
          });
          
          setSuppliers([{ id: "all", name: "Semua Supplier" }, ...uniqueSuppliers]);
        }
      } else {
        setLoadError("Gagal memuat data riwayat penerimaan");
        toast({
          variant: "destructive",
          title: "Error",
          description: "Gagal memuat data riwayat penerimaan"
        });
      }
    } catch (error) {
      console.error("Error loading receipt history:", error);
      setLoadError("Terjadi kesalahan saat memuat data");
      toast({
        variant: "destructive",
        title: "Error",
        description: "Terjadi kesalahan saat memuat data riwayat penerimaan"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Effect to load data on component mount
  useEffect(() => {
    loadReceiptHistory();
  }, [currentPage, statusFilter, dateRange, supplierFilter]);
  
  // Effect for search (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      loadReceiptHistory();
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchQuery]);
  
  // Handle filter change
  const handleFilterChange = (filterType: string, value: string) => {
    setCurrentPage(1); // Reset to first page when filter changes
    
    switch (filterType) {
      case "status":
        setStatusFilter(value as any);
        break;
      case "supplier":
        setSupplierFilter(value);
        break;
      case "date":
        setDateRange(value as any);
        break;
      default:
        break;
    }
  };
  
  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page when search changes
  };
  
  // Calculate pagination indices
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  
  // Handle pagination
  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };
  
  // Export to Excel or PDF
  const handleExport = (format: "excel" | "pdf") => {
    toast({
      title: `Export to ${format.toUpperCase()}`,
      description: `Data will be exported to ${format.toUpperCase()} format`
    });
    
    // Implement actual export logic
  };
  
  // View receipt details
  const handleViewReceipt = (receipt: GoodsReceipt) => {
    // Navigate to receipt detail page or open modal
    window.location.href = `/inventory/receipt-detail/${receipt.id}`;
  };
  
  // Print receipt
  const handlePrintReceipt = (receipt: GoodsReceipt) => {
    // Implement print logic or navigate to print page
    window.open(`/inventory/receipt-print/${receipt.id}`, '_blank');
  };
  
  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "complete":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Selesai</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Menunggu</Badge>;
      case "draft":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">Draft</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Dibatalkan</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row h-full">
        {/* Sidebar */}
        <VerticalSidebar />
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <Breadcrumbs 
            items={[
              { label: "Inventory", href: "/inventory" },
              { label: "Riwayat Penerimaan", href: "/inventory/receipt-history" }
            ]}
          />
          
          {/* Horizontal Navigation Bar */}
          <div className="bg-white border-b border-red-100 overflow-hidden m-4 rounded-lg shadow-sm">
            <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
              {navigationItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                    ${item.path === '/inventory/receipt-history' 
                      ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' 
                      : 'hover:bg-red-50 text-gray-700 hover:text-red-600'
                    }`}
                >
                  <span className="mr-1.5">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold">Riwayat Penerimaan Barang</h1>
            
            <Card>
              {/* Card Header with Filter & Export */}
              <CardHeader className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 bg-gradient-to-r from-red-500 to-orange-400 text-white">
                <div>
                  <CardTitle className="text-xl">Daftar Penerimaan Barang</CardTitle>
                  <CardDescription className="text-gray-100">
                    Lihat dan kelola riwayat penerimaan barang
                  </CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    variant="secondary"
                    size="sm"
                    className="bg-white text-red-500 hover:bg-gray-100"
                    onClick={() => handleExport("excel")}
                  >
                    <FaFileExcel className="mr-2 h-4 w-4" />
                    Export Excel
                  </Button>
                  <Button 
                    variant="secondary"
                    size="sm"
                    className="bg-white text-red-500 hover:bg-gray-100"
                    onClick={() => handleExport("pdf")}
                  >
                    <FaFilePdf className="mr-2 h-4 w-4" />
                    Export PDF
                  </Button>
                </div>
              </CardHeader>
              
              {/* Filter Section */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
                  {/* Search */}
                  <div className="flex-1">
                    <div className="relative">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input
                        placeholder="Cari nomor penerimaan, supplier, atau produk..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={handleSearch}
                      />
                    </div>
                  </div>
                  
                  {/* Status Filter */}
                  <div className="w-full md:w-48">
                    <Select
                      value={statusFilter}
                      onValueChange={(value) => handleFilterChange("status", value)}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Status</SelectItem>
                        <SelectItem value="complete">Selesai</SelectItem>
                        <SelectItem value="pending">Menunggu</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="cancelled">Dibatalkan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Date Range Filter */}
                  <div className="w-full md:w-48">
                    <Select
                      value={dateRange}
                      onValueChange={(value) => handleFilterChange("date", value)}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Rentang Waktu" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Waktu</SelectItem>
                        <SelectItem value="today">Hari Ini</SelectItem>
                        <SelectItem value="week">7 Hari Terakhir</SelectItem>
                        <SelectItem value="month">30 Hari Terakhir</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Supplier Filter */}
                  <div className="w-full md:w-60">
                    <Select
                      value={supplierFilter}
                      onValueChange={(value) => handleFilterChange("supplier", value)}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Pilih Supplier" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.map((supplier) => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Refresh Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-10 px-4 border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => loadReceiptHistory()}
                  >
                    <FaSync className="mr-2 h-4 w-4" />
                    Refresh
                  </Button>
                </div>
              </div>
              
              {/* Loading State */}
              {isLoading && (
                <CardContent className="flex items-center justify-center py-8">
                  <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    <p className="mt-4 text-sm text-gray-500">Memuat data...</p>
                  </div>
                </CardContent>
              )}
              
              {/* Error State */}
              {!isLoading && loadError && (
                <CardContent className="flex items-center justify-center py-8">
                  <div className="flex flex-col items-center">
                    <FaInfoCircle className="h-12 w-12 text-red-500" />
                    <p className="mt-4 text-gray-700">{loadError}</p>
                    <Button
                      variant="outline"
                      className="mt-4 border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => loadReceiptHistory()}
                    >
                      Coba Lagi
                    </Button>
                  </div>
                </CardContent>
              )}
              
              {/* Empty State */}
              {!isLoading && !loadError && filteredReceipts.length === 0 && (
                <CardContent className="flex items-center justify-center py-8">
                  <div className="flex flex-col items-center">
                    <FaClipboardList className="h-12 w-12 text-gray-300" />
                    <p className="mt-4 text-gray-700">Tidak ada data penerimaan yang ditemukan</p>
                    <p className="text-sm text-gray-500">Coba ubah filter atau buat penerimaan baru</p>
                    <div className="mt-4 flex space-x-4">
                      <Button
                        variant="outline"
                        className="border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => loadReceiptHistory()}
                      >
                        Refresh Data
                      </Button>
                      <Link href="/inventory/receive">
                        <Button
                          className="bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500"
                        >
                          Buat Penerimaan
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              )}
              
              {/* Table */}
              {!isLoading && !loadError && filteredReceipts.length > 0 && (
                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-gray-50">
                      <TableRow>
                        <TableHead className="font-medium">No. Penerimaan</TableHead>
                        <TableHead className="font-medium">Tanggal</TableHead>
                        <TableHead className="font-medium">Supplier</TableHead>
                        <TableHead className="font-medium">No. Faktur</TableHead>
                        <TableHead className="font-medium">Total</TableHead>
                        <TableHead className="font-medium">Status</TableHead>
                        <TableHead className="font-medium text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredReceipts.map((receipt) => (
                        <TableRow key={receipt.id} className="border-b">
                          <TableCell className="font-medium">{receipt.receiptNumber}</TableCell>
                          <TableCell>
                            {typeof receipt.date === 'string' 
                              ? format(new Date(receipt.date), "dd MMM yyyy", { locale: id })
                              : format(receipt.date, "dd MMM yyyy", { locale: id })
                            }
                          </TableCell>
                          <TableCell>{receipt.supplierName}</TableCell>
                          <TableCell>{receipt.invoiceNumber || "-"}</TableCell>
                          <TableCell>{formatRupiah(receipt.total)}</TableCell>
                          <TableCell>{getStatusBadge(receipt.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => handleViewReceipt(receipt)}
                              >
                                <FaEye className="h-4 w-4" />
                                <span className="sr-only">View</span>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => handlePrintReceipt(receipt)}
                              >
                                <FaPrint className="h-4 w-4" />
                                <span className="sr-only">Print</span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    }
                    </TableBody>
                  </Table>
                </CardContent>
              )}
              
              {/* Pagination */}
              {!isLoading && !loadError && filteredReceipts.length > 0 && (
                <CardFooter className="flex justify-between items-center py-4 border-t border-gray-100">
                  <div className="text-sm text-gray-600">
                    Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, totalItems)} dari {totalItems} data
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 p-0 border-red-200"
                      onClick={() => paginate(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <span className="sr-only">Previous</span>
                      <FaChevronLeft className="h-4 w-4" />
                    </Button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => 
                        page === 1 || 
                        page === totalPages || 
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      )
                      .map((page, i, array) => (
                        <React.Fragment key={page}>
                          {i > 0 && array[i - 1] !== page - 1 && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0 border-red-200"
                              disabled
                            >
                              ...
                            </Button>
                          )}
                          <Button
                            variant={currentPage === page ? "default" : "outline"}
                            size="sm"
                            className={`h-8 w-8 p-0 ${
                              currentPage === page 
                                ? "bg-gradient-to-r from-red-500 to-orange-400" 
                                : "border-red-200 hover:bg-red-50 hover:text-red-600"
                            }`}
                            onClick={() => paginate(page)}
                          >
                            {page}
                          </Button>
                        </React.Fragment>
                      ))
                    }
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 p-0 border-red-200"
                      onClick={() => paginate(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      <span className="sr-only">Next</span>
                      <FaChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardFooter>
              )}
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReceiptHistoryPage;
