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
import { ReturnHistoryService } from "@/modules/inventory/services/return-history-service";
import { formatRupiah } from "@/lib/utils";
import { GoodsReturn, ReturnFilter, InventoryReturn } from "@/modules/inventory/types/return-types";

// Interface for component props
interface ReturnHistoryPageProps {
  service: ReturnHistoryService | any; // Accept any service with compatible interface
}

const ReturnHistoryPage: React.FC<ReturnHistoryPageProps> = ({ service }) => {
  const { toast } = useToast();
  
  // State for return history
  const [returns, setReturns] = useState<InventoryReturn[]>([]);
  const [filteredReturns, setFilteredReturns] = useState<InventoryReturn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"all" | "today" | "week" | "month">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected" | "complete" | "cancelled">("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [suppliers, setSuppliers] = useState<{id: string, name: string}[]>([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  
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
      
      // Prepare filter
      const filter: ReturnFilter = {
        status: statusFilter !== "all" ? statusFilter : undefined,
        supplierId: supplierFilter !== "all" ? supplierFilter : undefined
      };
      
      // Add date filter if needed
      if (dateRange !== "all") {
        const now = new Date();
        let dateFrom;
        
        switch (dateRange) {
          case "today":
            dateFrom = format(now, "yyyy-MM-dd");
            break;
          case "week":
            dateFrom = format(subDays(now, 7), "yyyy-MM-dd");
            break;
          case "month":
            dateFrom = format(subDays(now, 30), "yyyy-MM-dd");
            break;
        }
        
        if (dateFrom) {
          filter.dateFrom = dateFrom;
          filter.dateTo = format(now, "yyyy-MM-dd");
        }
      }
      
      // Add search query to filter
      if (searchQuery) {
        filter.returnNumber = searchQuery;
      }
      
      let response;
      
      // Verificar si el servicio existe y tiene el método getReturnHistory
      if (service && typeof service.getReturnHistory === 'function') {
        // Call service to get return history
        response = await service.getReturnHistory(currentPage, itemsPerPage, filter);
      } else {
        // Fallback a mock data si el servicio no está disponible
        console.warn('Service getReturnHistory is not available, using mock data');
        
        // Datos mock para cuando el servicio falla
        const mockData = [
          {
            id: "rtn1",
            returnNumber: "RTN-2025-001",
            returnDate: "2025-05-10",
            status: "completed",
            supplierName: "PT Farmasi Berkah",
            supplierId: "supp1",
            totalAmount: 235000,
            reason: "Damaged packaging",
            items: [
              {
                id: "rtnitem1",
                productName: "Paracetamol 500mg",
                quantity: 2,
                unitPrice: 75000
              }
            ]
          },
          {
            id: "rtn2",
            returnNumber: "RTN-2025-002",
            returnDate: "2025-05-12",
            status: "pending",
            supplierName: "PT Medika Utama",
            supplierId: "supp2",
            totalAmount: 160000,
            reason: "Incorrect product",
            items: [
              {
                id: "rtnitem2",
                productName: "Vitamin C 1000mg",
                quantity: 1,
                unitPrice: 160000
              }
            ]
          }
        ];
        
        // Filtrar los datos mock según los criterios de búsqueda
        let filteredMockData = [...mockData];
        
        if (filter.status) {
          filteredMockData = filteredMockData.filter(item => item.status === filter.status);
        }
        
        if (filter.supplierId) {
          filteredMockData = filteredMockData.filter(item => item.supplierId === filter.supplierId);
        }
        
        if (filter.returnNumber) {
          filteredMockData = filteredMockData.filter(item => 
            item.returnNumber.toLowerCase().includes(filter.returnNumber!.toLowerCase())
          );
        }
        
        response = {
          data: filteredMockData,
          totalItems: filteredMockData.length,
          isFromMock: true
        };
      }
      
      // Handle the response based on the structure
      if (response.data) {
        // MicroserviceReturnService o mock returns ApiResponse structure
        const dataToShow = response.data;
        
        if (dataToShow.length === 0) {
          setLoadError("Tidak ada data retur yang tersedia. Silakan ubah filter atau coba lagi nanti.");
        }
        
        setReturns(dataToShow);
        setFilteredReturns(dataToShow);
        setTotalItems(response.totalItems || dataToShow.length);
        
        // Mostrar notificación si estamos usando datos mock
        if (response.isFromMock) {
          toast({
            title: "Informasi",
            description: "Menggunakan data simulasi karena server tidak tersedia.",
            duration: 5000
          });
        }
      } else if (Array.isArray(response)) {
        // Legacy service returns array directly
        if (response.length === 0) {
          setLoadError("Tidak ada data retur yang tersedia. Silakan ubah filter atau coba lagi nanti.");
        }
        
        setReturns(response);
        setFilteredReturns(response);
        setTotalItems(response.length);
      } else {
        // No valid response format
        throw new Error("Format respons tidak valid");
      }
      
      // Extract unique suppliers
      const uniqueSuppliers = Array.from(
        new Set(
          (response.data || response).map((item: any) => item.supplierId)
        )
      ).map((supplierId: any) => {
        const item = (response.data || response).find((r: any) => r.supplierId === supplierId);
        return {
          id: supplierId,
          name: item.supplierName || 'Unknown Supplier'
        };
      });
      
      setSuppliers(uniqueSuppliers);
      
    } catch (error) {
      console.error("Error loading return history:", error);
      setLoadError("Gagal memuat data retur. Silakan coba lagi.");
      toast({
        title: "Error",
        description: "Gagal memuat data retur. Silakan coba lagi.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Effect to load data on component mount and when filter or pagination changes
  useEffect(() => {
    loadReturnHistory();
  }, [currentPage, statusFilter, dateRange, supplierFilter]);
  
  // Effect for search (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      loadReturnHistory();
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
  
  // Export to Excel or PDF
  const handleExport = (format: "excel" | "pdf") => {
    toast({
      title: "Export",
      description: `Mengekspor data ke ${format.toUpperCase()}...`,
    });
    // Call export service here
  };
  
  // View return details
  const handleViewReturn = (returnItem: GoodsReturn) => {
    // Navigate to return detail page or open modal
    window.location.href = `/inventory/return-detail/${returnItem.id}`;
  };
  
  // Print return
  const handlePrintReturn = (returnItem: GoodsReturn) => {
    // Open print dialog or navigate to print page
    window.open(`/inventory/return-print/${returnItem.id}`, '_blank');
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
      case "cancelled":
        return <Badge className="bg-gray-100 text-gray-800 border border-gray-200">Dibatalkan</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border border-gray-200">{status}</Badge>;
    }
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
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Cari nomor pengembalian, supplier, atau produk..."
                      className="pl-10 border-red-200 focus-visible:ring-red-500"
                      value={searchQuery}
                      onChange={handleSearch}
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex-1 lg:flex-initial lg:w-48">
                <Label htmlFor="status" className="text-red-700 text-sm font-medium">Status</Label>
                <Select 
                  value={statusFilter} 
                  onValueChange={(value) => handleFilterChange("status", value)}
                >
                  <SelectTrigger id="status" className="border-red-200 focus:ring-red-500">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="pending">Menunggu</SelectItem>
                    <SelectItem value="approved">Disetujui</SelectItem>
                    <SelectItem value="complete">Selesai</SelectItem>
                    <SelectItem value="rejected">Ditolak</SelectItem>
                    <SelectItem value="cancelled">Dibatalkan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1 lg:flex-initial lg:w-48">
                <Label htmlFor="dateRange" className="text-red-700 text-sm font-medium">Rentang Waktu</Label>
                <Select 
                  value={dateRange} 
                  onValueChange={(value) => handleFilterChange("date", value as any)}
                >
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
              
              <div className="flex-1 lg:flex-initial lg:w-48">
                <Label htmlFor="supplier" className="text-red-700 text-sm font-medium">Supplier</Label>
                <Select 
                  value={supplierFilter} 
                  onValueChange={(value) => handleFilterChange("supplier", value)}
                >
                  <SelectTrigger id="supplier" className="border-red-200 focus:ring-red-500">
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
                      <TableHead className="text-red-700">Supplier</TableHead>
                      <TableHead className="text-red-700">Alasan</TableHead>
                      <TableHead className="text-red-700">Total</TableHead>
                      <TableHead className="text-red-700">Status</TableHead>
                      <TableHead className="text-red-700 text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <div className="flex justify-center">
                            <FaSync className="h-8 w-8 animate-spin text-red-500" />
                          </div>
                          <p className="mt-2 text-gray-500">Memuat data riwayat retur...</p>
                        </TableCell>
                      </TableRow>
                    ) : loadError ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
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
                    ) : filteredReturns.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <p className="text-gray-500">Tidak ada data yang sesuai dengan filter saat ini.</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredReturns.map((returnItem) => (
                        <TableRow key={returnItem.id} className="hover:bg-red-50 transition-colors">
                          <TableCell className="text-nowrap">{returnItem.returnNumber}</TableCell>
                          <TableCell className="text-nowrap">
                            {typeof returnItem.returnDate === 'string' 
                              ? format(new Date(returnItem.returnDate), "dd MMM yyyy", { locale: id })
                              : format(returnItem.returnDate, "dd MMM yyyy", { locale: id })
                            }
                          </TableCell>
                          <TableCell>{returnItem.supplierName}</TableCell>
                          <TableCell>{returnItem.reason || "-"}</TableCell>
                          <TableCell>{formatRupiah(returnItem.total)}</TableCell>
                          <TableCell>{getStatusBadge(returnItem.status)}</TableCell>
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
                    Menampilkan {currentPage * itemsPerPage - itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} dari {totalItems} data
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 p-0 border-red-200"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <span className="sr-only">Previous</span>
                      <FaChevronLeft className="h-4 w-4" />
                    </Button>
                    {Array.from({ length: Math.ceil(totalItems / itemsPerPage) }, (_, i) => i + 1)
                      .filter(page => 
                        page === 1 || 
                        page === Math.ceil(totalItems / itemsPerPage) || 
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
                            onClick={() => setCurrentPage(page)}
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
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === Math.ceil(totalItems / itemsPerPage)}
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
export { ReturnHistoryPage };
