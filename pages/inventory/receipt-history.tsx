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
import { receiptIntegrationService, Receipt } from "@/modules/inventory/services/receipt-integration-service";
import { formatRupiah } from "@/lib/utils";

interface ReceiptHistoryPageProps {}

const ReceiptHistoryPage: NextPage<ReceiptHistoryPageProps> = () => {
  const { toast } = useToast();
  const receiptService = receiptIntegrationService;
  
  // State for receipt history
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [filteredReceipts, setFilteredReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"all" | "today" | "week" | "month">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "processed" | "pending" | "error">("all");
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
  
  // Load receipt history
  const loadReceiptHistory = async () => {
    try {
      setIsLoading(true);
      setLoadError(null);
      
      // Call service to get receipt history
      const response = await receiptService.getReceiptHistory();
      
      if (response.success) {
        setReceipts(response.data);
        setFilteredReceipts(response.data);
        
        // Extract unique suppliers for filter
        const uniqueSuppliers = Array.from(
          new Set(response.data.map(receipt => receipt.supplierName))
        ).map(name => {
          const receipt = response.data.find(r => r.supplierName === name);
          return { id: receipt?.supplierId || '', name: name || 'Unknown' };
        });
        
        setSuppliers(uniqueSuppliers);
      } else {
        setLoadError(response.message || "Terjadi kesalahan saat memuat data riwayat penerimaan");
        toast({
          title: "Error",
          description: response.message || "Terjadi kesalahan saat memuat data riwayat penerimaan",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error loading receipt history:", error);
      setLoadError(
        error instanceof Error 
          ? `Gagal memuat riwayat: ${error.message}`
          : "Terjadi kesalahan saat memuat data riwayat penerimaan"
      );
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat memuat data riwayat penerimaan",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Apply filters
  useEffect(() => {
    let result = [...receipts];
    let compareDate: Date;
    const today = new Date();
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(receipt => 
        receipt.receiptNumber.toLowerCase().includes(query) ||
        receipt.supplierName.toLowerCase().includes(query) ||
        (receipt.notes && receipt.notes.toLowerCase().includes(query))
      );
    }
    
    // Apply date range filter
    switch (dateRange) {
      case "today":
        result = result.filter(receipt => {
          const receiptDate = new Date(receipt.date);
          return format(receiptDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
        });
        break;
      case "week":
        compareDate = subDays(today, 7);
        result = result.filter(receipt => {
          const receiptDate = new Date(receipt.date);
          return receiptDate >= compareDate;
        });
        break;
      case "month":
        compareDate = subDays(today, 30);
        result = result.filter(receipt => {
          const receiptDate = new Date(receipt.date);
          return receiptDate >= compareDate;
        });
        break;
    }
    
    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter(receipt => receipt.status === statusFilter);
    }
    
    // Apply supplier filter
    if (supplierFilter !== "all") {
      result = result.filter(receipt => receipt.supplierId === supplierFilter);
    }
    
    setFilteredReceipts(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchQuery, dateRange, statusFilter, supplierFilter, receipts]);
  
  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredReceipts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredReceipts.length / itemsPerPage);
  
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
  
  // View receipt details
  const handleViewReceipt = (receipt: Receipt) => {
    // Navigate to receipt detail page or open modal
    console.log("View receipt:", receipt);
  };
  
  // Print receipt
  const handlePrintReceipt = (receipt: Receipt) => {
    // Open print dialog
    console.log("Print receipt:", receipt);
  };
  
  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "processed":
        return <Badge className="bg-green-100 text-green-800 border border-green-200">Diproses</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800 border border-yellow-200">Tertunda</Badge>;
      case "error":
        return <Badge className="bg-red-100 text-red-800 border border-red-200">Error</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border border-gray-200">{status}</Badge>;
    }
  };
  
  // Load data on component mount
  useEffect(() => {
    loadReceiptHistory();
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
                { href: "/inventory/receipt-history", label: "Riwayat Penerimaan" },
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
                      ${item.path === '/inventory/receipt-history' 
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
                  <FaClipboardList className="mr-2 h-6 w-6 text-red-500" />
                  Riwayat Penerimaan Barang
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
                    onClick={() => loadReceiptHistory()}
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
            
            {/* Filters */}
            <Card className="mb-6 border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-red-700">Filter &amp; Pencarian</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  {/* Search */}
                  <div>
                    <Label htmlFor="search" className="text-sm text-gray-600">Pencarian</Label>
                    <div className="relative">
                      <Input
                        id="search"
                        placeholder="No. Penerimaan, Supplier, dll."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 border-red-200 focus-visible:ring-red-500"
                      />
                      <FaSearch className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                  
                  {/* Date Range */}
                  <div>
                    <Label htmlFor="dateRange" className="text-sm text-gray-600">Rentang Waktu</Label>
                    <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
                      <SelectTrigger id="dateRange" className="border-red-200 focus:ring-red-500">
                        <SelectValue placeholder="Pilih Rentang Waktu" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Waktu</SelectItem>
                        <SelectItem value="today">Hari Ini</SelectItem>
                        <SelectItem value="week">7 Hari Terakhir</SelectItem>
                        <SelectItem value="month">30 Hari Terakhir</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Status */}
                  <div>
                    <Label htmlFor="status" className="text-sm text-gray-600">Status</Label>
                    <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                      <SelectTrigger id="status" className="border-red-200 focus:ring-red-500">
                        <SelectValue placeholder="Pilih Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Status</SelectItem>
                        <SelectItem value="processed">Diproses</SelectItem>
                        <SelectItem value="pending">Tertunda</SelectItem>
                        <SelectItem value="error">Error</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Supplier */}
                  <div>
                    <Label htmlFor="supplier" className="text-sm text-gray-600">Supplier</Label>
                    <Select value={supplierFilter} onValueChange={(value) => setSupplierFilter(value)}>
                      <SelectTrigger id="supplier" className="border-red-200 focus:ring-red-500">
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
                </div>
              </CardContent>
            </Card>
            
            {/* Receipt History Table */}
            <Card className="border-red-200">
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-red-50">
                    <TableRow>
                      <TableHead className="text-red-700">No.</TableHead>
                      <TableHead className="text-red-700">Tanggal</TableHead>
                      <TableHead className="text-red-700">No. Penerimaan</TableHead>
                      <TableHead className="text-red-700">Keterangan</TableHead>
                      <TableHead className="text-red-700">Supplier</TableHead>
                      <TableHead className="text-red-700">Total</TableHead>
                      <TableHead className="text-red-700">Status</TableHead>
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
                          <p className="mt-2 text-gray-500">Memuat data riwayat penerimaan...</p>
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
                            onClick={() => loadReceiptHistory()}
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
                      currentItems.map((receipt, index) => (
                        <TableRow key={receipt.id} className={index % 2 === 0 ? '' : 'bg-red-50/30'}>
                          <TableCell className="py-2 text-center">{indexOfFirstItem + index + 1}</TableCell>
                          <TableCell className="py-2">{format(new Date(receipt.date), 'dd/MM/yyyy')}</TableCell>
                          <TableCell className="py-2">{receipt.receiptNumber}</TableCell>
                          <TableCell className="py-2">{receipt.notes || '-'}</TableCell>
                          <TableCell className="py-2">{receipt.supplierName}</TableCell>
                          <TableCell className="py-2">{formatRupiah(receipt.total || 0)}</TableCell>
                          <TableCell>{getStatusBadge(receipt.status || 'pending')}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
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
                    )}
                  </TableBody>
                </Table>
              </CardContent>
              
              {/* Pagination */}
              {!isLoading && !loadError && filteredReceipts.length > 0 && (
                <CardFooter className="flex justify-between items-center py-4 border-t border-gray-100">
                  <div className="text-sm text-gray-600">
                    Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredReceipts.length)} dari {filteredReceipts.length} data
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
