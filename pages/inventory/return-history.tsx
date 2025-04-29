import React, { useState, useEffect } from "react";
import { NextPage } from "next";
import DashboardLayout from "@/components/layouts/dashboard-layout";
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
import VerticalSidebar from "@/components/layouts/vertical-sidebar";
import { 
  FaSearch, 
  FaFilter, 
  FaFileExport, 
  FaEye, 
  FaPrint, 
  FaBoxOpen, 
  FaWarehouse,
  FaCalendarAlt,
  FaFileInvoice,
  FaUserTie,
  FaTruck,
  FaMoneyBillWave,
  FaExchangeAlt,
  FaInfoCircle,
  FaHome,
  FaChartLine,
  FaChartBar,
  FaClipboardList,
  FaClipboardCheck,
  FaSync,
  FaArrowLeft,
  FaFilePdf,
  FaFileExcel,
  FaChevronLeft,
  FaChevronRight
} from "react-icons/fa";

// Import services and utilities
import { inventoryReturnService } from "@/modules/inventory/services/return-service";
import { formatRupiah } from "@/lib/utils";
import { InventoryReturn } from "@/modules/inventory/types/return-types";

interface ReturnHistoryPageProps {}

const ReturnHistoryPage: NextPage<ReturnHistoryPageProps> = () => {
  const { toast } = useToast();
  const returnService = inventoryReturnService;
  
  // State for return history
  const [returns, setReturns] = useState<InventoryReturn[]>([]);
  const [filteredReturns, setFilteredReturns] = useState<InventoryReturn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"all" | "today" | "week" | "month">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected" | "complete">("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [suppliers, setSuppliers] = useState<{id: string, name: string}[]>([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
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
  
  // Load return history
  const loadReturnHistory = async () => {
    try {
      setIsLoading(true);
      setLoadError(null);
      
      // Call service to get return history
      const response = await returnService.getReturns();
      
      // Set the return items directly from the response
      setReturns(response.data);
      setFilteredReturns(response.data);
      
      // Extract unique suppliers for filter - with proper type safety
      const uniqueSuppliers = Array.from(
        new Set(response.data
          .filter(returnItem => returnItem.supplierName && returnItem.supplierId)
          .map(returnItem => returnItem.supplierName as string))
      ).map(name => ({
        id: name,
        name: name
      }));
      
      setSuppliers(uniqueSuppliers);
    } catch (error) {
      console.error('Error loading return history:', error);
      setLoadError('Gagal memuat data retur. Silahkan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  // Effect to apply filters
  useEffect(() => {
    let result = [...returns];
    let compareDate: Date;
    const today = new Date();
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(returnItem => 
        returnItem.returnNumber.toLowerCase().includes(query) ||
        returnItem.supplierName?.toLowerCase().includes(query) ||
        returnItem.referenceNumber?.toLowerCase().includes(query) ||
        returnItem.notes?.toLowerCase().includes(query)
      );
    }
    
    // Apply date range filter
    if (dateRange !== "all") {
      switch (dateRange) {
        case "today":
          result = result.filter(returnItem => {
            const returnDate = new Date(returnItem.date);
            return format(returnDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
          });
          break;
        case "week":
          compareDate = subDays(today, 7);
          result = result.filter(returnItem => {
            const returnDate = new Date(returnItem.date);
            return returnDate >= compareDate;
          });
          break;
        case "month":
          compareDate = subDays(today, 30);
          result = result.filter(returnItem => {
            const returnDate = new Date(returnItem.date);
            return returnDate >= compareDate;
          });
          break;
      }
    }
    
    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter(returnItem => returnItem.status === statusFilter);
    }
    
    // Apply supplier filter
    if (supplierFilter !== "all") {
      result = result.filter(returnItem => returnItem.supplierId === supplierFilter);
    }
    
    setFilteredReturns(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchQuery, dateRange, statusFilter, supplierFilter, returns]);
  
  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredReturns.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredReturns.length / itemsPerPage);
  
  // Handle pagination
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
  
  // Export to Excel or PDF
  const handleExport = (format: "excel" | "pdf") => {
    toast({
      title: "Export",
      description: `Mengekspor data ke ${format.toUpperCase()}...`,
    });
    // Call export service here
  };
  
  // View return details
  const handleViewReturn = (returnItem: InventoryReturn) => {
    // Navigate to return detail page or open modal
    console.log("View return:", returnItem);
    window.location.href = `/inventory/return?id=${returnItem.id}`;
  };
  
  // Print return
  const handlePrintReturn = (returnItem: InventoryReturn) => {
    // Open print dialog
    console.log("Print return:", returnItem);
  };
  
  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-100 text-green-800 border border-green-200">Disetujui</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800 border border-red-200">Ditolak</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800 border border-yellow-200">Menunggu</Badge>;
      case "complete":
        return <Badge className="bg-blue-100 text-blue-800 border border-blue-200">Selesai</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border border-gray-200">{status}</Badge>;
    }
  };
  
  // Integration with finance
  const hasFinanceIntegration = (returnItem: InventoryReturn): boolean => {
    // For return type 'supplier', let's assume we have finance integration to track credit
    return returnItem.returnType === 'supplier' && returnItem.status === 'complete';
  };
  
  // Get finance status badge
  const getFinanceStatusBadge = (returnItem: InventoryReturn) => {
    if (!hasFinanceIntegration(returnItem)) return null;
    
    // Simulate finance status based on return status
    const status = returnItem.status === 'complete' ? 'processed' : 'pending';
    
    return (
      <Badge variant={status === 'processed' ? 'outline' : 'secondary'} className="ml-2">
        {status === 'processed' ? 'Terproses' : 'Pending'}
      </Badge>
    );
  };
  
  // Load data on component mount
  useEffect(() => {
    loadReturnHistory();
  }, []);
  
  return (
    <DashboardLayout>
      <VerticalSidebar />
      <div className="flex flex-col">
        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          {/* Red-Orange Gradient Border */}
          <div className="w-full h-1 bg-gradient-to-r from-red-500 to-orange-400"></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <Breadcrumbs
              items={[
                { href: "/", label: "Home" },
                { href: "/inventory", label: "Inventory" },
                { href: "/inventory/return-history", label: "Riwayat Retur" },
              ]}
              className="mb-6"
            />
            
            {/* Horizontal Navigation Bar */}
            <div className="mb-6 bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
              <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
                {navigationItems.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    className={`flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                      ${item.path === '/inventory/return-history' 
                        ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' 
                        : 'hover:bg-red-50 text-gray-700 hover:text-red-600'
                      }`}
                  >
                    <span className="mr-1.5">{item.icon}</span>
                    <span>{item.name}</span>
                  </a>
                ))}
              </div>
            </div>
            
            {/* Page Header */}
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
                  <FaExchangeAlt className="mr-2 h-6 w-6 text-red-500" />
                  Riwayat Retur Barang
                </h1>
                <div className="mt-3 sm:mt-0 flex space-x-2">
                  <Button 
                    variant="outline" 
                    className="border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => handleExport("excel")}
                  >
                    <FaFileExcel className="mr-2 h-4 w-4" />
                    Export Excel
                  </Button>
                  <Button 
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => handleExport("pdf")}
                  >
                    <FaFilePdf className="mr-2 h-4 w-4" />
                    Export PDF
                  </Button>
                  <Button
                    className="bg-gradient-to-r from-red-500 to-orange-400 hover:from-red-600 hover:to-orange-500 text-white"
                    onClick={() => loadReturnHistory()}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <FaSync className="h-4 w-4 animate-spin" />
                    ) : (
                      <FaSync className="h-4 w-4" />
                    )}
                    <span className="ml-2">Refresh</span>
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Filter Section */}
            <div className="flex flex-col lg:flex-row gap-4 mb-4 bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-lg border border-red-100">
              <div className="flex-1">
                <Label htmlFor="search" className="text-red-700 text-sm font-medium">Pencarian</Label>
                <div className="relative mt-1">
                  <Input
                    id="search"
                    type="text"
                    placeholder="Cari berdasarkan no. retur, supplier, atau produk..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 border-red-200 focus:ring-red-500 focus:border-red-500"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                    <FaSearch className="h-4 w-4" />
                  </div>
                </div>
              </div>
              
              <div className="flex-1 lg:flex-initial lg:w-48">
                <Label htmlFor="date-filter" className="text-red-700 text-sm font-medium">Rentang Tanggal</Label>
                <Select 
                  value={dateRange} 
                  onValueChange={(value: any) => setDateRange(value)}
                >
                  <SelectTrigger id="date-filter" className="mt-1 border-red-200 focus:ring-red-500 focus:border-red-500">
                    <SelectValue placeholder="Pilih Rentang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Waktu</SelectItem>
                    <SelectItem value="today">Hari Ini</SelectItem>
                    <SelectItem value="week">7 Hari Terakhir</SelectItem>
                    <SelectItem value="month">30 Hari Terakhir</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1 lg:flex-initial lg:w-48">
                <Label htmlFor="status-filter" className="text-red-700 text-sm font-medium">Status</Label>
                <Select 
                  value={statusFilter} 
                  onValueChange={(value: any) => setStatusFilter(value)}
                >
                  <SelectTrigger id="status-filter" className="mt-1 border-red-200 focus:ring-red-500 focus:border-red-500">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="pending">Menunggu Persetujuan</SelectItem>
                    <SelectItem value="approved">Disetujui</SelectItem>
                    <SelectItem value="rejected">Ditolak</SelectItem>
                    <SelectItem value="complete">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1 lg:flex-initial lg:w-48">
                <Label htmlFor="supplier-filter" className="text-red-700 text-sm font-medium">Supplier</Label>
                <Select 
                  value={supplierFilter} 
                  onValueChange={(value) => setSupplierFilter(value)}
                >
                  <SelectTrigger id="supplier-filter" className="mt-1 border-red-200 focus:ring-red-500 focus:border-red-500">
                    <SelectValue placeholder="Pilih Supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Supplier</SelectItem>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  className="border-red-200 text-red-600 hover:bg-red-50 w-full lg:w-auto"
                  onClick={() => {
                    setSearchQuery("");
                    setDateRange("all");
                    setStatusFilter("all");
                    setSupplierFilter("all");
                  }}
                >
                  <FaSync className="mr-2 h-4 w-4" /> Reset
                </Button>
              </div>
            </div>
            
            {/* Results Card */}
            <Card className="border-red-200 shadow-sm">
              <CardHeader className="bg-gradient-to-r from-red-500 to-orange-400 text-white border-b">
                <CardTitle className="text-lg font-medium">
                  Riwayat Retur Barang
                </CardTitle>
                <CardDescription className="text-white/90">
                  Daftar retur barang yang telah dibuat
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-red-50">
                    <TableRow>
                      <TableHead className="text-red-700">No. Retur</TableHead>
                      <TableHead className="text-red-700">Tanggal</TableHead>
                      <TableHead className="text-red-700">No. Invoice</TableHead>
                      <TableHead className="text-red-700">Supplier</TableHead>
                      <TableHead className="text-red-700">Total</TableHead>
                      <TableHead className="text-red-700">Status</TableHead>
                      <TableHead className="text-red-700">Finance</TableHead>
                      <TableHead className="text-red-700 text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <div className="flex justify-center">
                            <FaSync className="h-8 w-8 animate-spin text-red-500" />
                          </div>
                          <p className="mt-2 text-gray-500">Memuat data riwayat retur...</p>
                        </TableCell>
                      </TableRow>
                    ) : loadError ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <div className="flex justify-center">
                            <FaInfoCircle className="h-8 w-8 text-red-500" />
                          </div>
                          <p className="mt-2 text-red-500">{loadError}</p>
                          <Button 
                            variant="outline" 
                            className="mt-4 border-red-200 text-red-600 hover:bg-red-50"
                            onClick={() => loadReturnHistory()}
                          >
                            <FaSync className="mr-2 h-4 w-4" />
                            Coba Lagi
                          </Button>
                        </TableCell>
                      </TableRow>
                    ) : currentItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <p className="text-gray-500">Tidak ada data yang sesuai dengan filter saat ini.</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      currentItems.map((returnItem) => (
                        <TableRow key={returnItem.id} className="hover:bg-red-50 transition-colors">
                          <TableCell className="font-medium">{returnItem.returnNumber}</TableCell>
                          <TableCell>{format(new Date(returnItem.date), 'dd MMM yyyy', { locale: id })}</TableCell>
                          <TableCell>{returnItem.referenceNumber || '-'}</TableCell>
                          <TableCell>{returnItem.supplierName || '-'}</TableCell>
                          <TableCell>{formatRupiah(returnItem.total || 0)}</TableCell>
                          <TableCell>{getStatusBadge(returnItem.status || 'pending')}</TableCell>
                          <TableCell>{getFinanceStatusBadge(returnItem)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => handleViewReturn(returnItem)}
                              >
                                <FaEye className="h-4 w-4" />
                                <span className="sr-only">View</span>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => handlePrintReturn(returnItem)}
                              >
                                <FaPrint className="h-4 w-4" />
                                <span className="sr-only">Print</span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
              
              {/* Pagination */}
              {!isLoading && !loadError && filteredReturns.length > 0 && (
                <CardFooter className="flex justify-between items-center py-4 border-t border-red-100">
                  <div className="text-sm text-gray-600">
                    Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredReturns.length)} dari {filteredReturns.length} data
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

export default ReturnHistoryPage;
