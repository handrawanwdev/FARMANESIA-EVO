import React, { useState, useEffect, useMemo } from "react";
import { NextPage } from "next";
import axios from 'axios';
import InventoryPageLayout from "@/modules/inventory/components/InventoryPageLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  FaSync, 
  FaCalendarTimes,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaCheckCircle,
  FaBell,
  FaSearch,
  FaFilter,
  FaEye,
  FaFileExport
} from "react-icons/fa";
import { useToast } from "@/components/ui/use-toast";

// Type definitions
interface ExpiryItem {
  id: string;
  productId: string;
  productName: string;
  batchNumber: string;
  quantity: number;
  uom: string;
  expiryDate: Date;
  daysRemaining: number;
  status: string;
  price: number;
  totalValue: number;
  location: string;
  supplier: string;
  category: string;
  notificationSent: boolean;
}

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

const ExpiryPage: NextPage = () => {
  // API and data states
  const [expiryData, setExpiryData] = useState<ExpiryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDataFromMock, setIsDataFromMock] = useState<boolean>(false);
  
  // Filter states
  const [filterStatus, setFilterStatus] = useState<string>("all"); // all, expired, critical, warning, good
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("expiry-asc"); // expiry-asc, expiry-desc, name, value-desc
  
  // Toast hooks
  const { toast } = useToast();

  // Load data on component mount
  useEffect(() => {
    loadExpiryData();
  }, []);
  
  // Function to load expiry data
  const loadExpiryData = async () => {
    setIsLoading(true);
    
    try {
      const response = await axios.get('/api/inventory/expiry-fixed');
      
      if (response.data && response.data.success) {
        setExpiryData(response.data.data || []);
        setIsDataFromMock(response.data.isFromMock || false);
      } else {
        throw new Error('API response format invalid');
      }
    } catch (error) {
      console.error('Error fetching expiry data:', error);
      toast({
        title: "Data tidak tersedia",
        description: "Tidak dapat memuat data kadaluarsa.",
        variant: "destructive"
      });
      
      // Set empty data
      setExpiryData([]);
      setIsDataFromMock(true);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Calculate summary statistics
  const summary = useMemo(() => {
    const expired = expiryData.filter(item => item.status === 'expired').length;
    const critical = expiryData.filter(item => item.status === 'critical').length;
    const warning = expiryData.filter(item => item.status === 'warning').length;
    const good = expiryData.filter(item => item.status === 'good').length;
    
    const totalValue = expiryData.reduce((sum, item) => sum + item.totalValue, 0);
    const atRiskValue = expiryData
      .filter(item => ['expired', 'critical'].includes(item.status))
      .reduce((sum, item) => sum + item.totalValue, 0);
    
    return { expired, critical, warning, good, totalValue, atRiskValue };
  }, [expiryData]);

  // Apply filters and sorting to expiry data
  const filteredItems = useMemo(() => {
    let items = [...expiryData];
    
    // Apply status filter
    if (filterStatus !== 'all') {
      items = items.filter(item => item.status === filterStatus);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item => 
        item.productName.toLowerCase().includes(query) ||
        item.batchNumber.toLowerCase().includes(query) ||
        item.supplier.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'expiry-asc':
        items.sort((a, b) => a.daysRemaining - b.daysRemaining);
        break;
      case 'expiry-desc':
        items.sort((a, b) => b.daysRemaining - a.daysRemaining);
        break;
      case 'name':
        items.sort((a, b) => a.productName.localeCompare(b.productName));
        break;
      case 'value-desc':
        items.sort((a, b) => b.totalValue - a.totalValue);
        break;
    }
    
    return items;
  }, [expiryData, filterStatus, searchQuery, sortBy]);
  
  // Format date for display
  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };
  
  // Get status badge
  const getStatusBadge = (status: string, daysRemaining: number) => {
    if (status === 'expired') {
      return (
        <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200 flex items-center gap-1.5">
          <FaExclamationCircle className="w-3 h-3" />
          <span>Kadaluarsa {Math.abs(daysRemaining)} hari</span>
        </Badge>
      );
    } else if (status === 'critical') {
      return (
        <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-200 flex items-center gap-1.5">
          <FaExclamationTriangle className="w-3 h-3" />
          <span>Kritis {daysRemaining} hari</span>
        </Badge>
      );
    } else if (status === 'warning') {
      return (
        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200 flex items-center gap-1.5">
          <FaBell className="w-3 h-3" />
          <span>{daysRemaining} hari</span>
        </Badge>
      );
    } else {
      return (
        <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 flex items-center gap-1.5">
          <FaCheckCircle className="w-3 h-3" />
          <span>{daysRemaining} hari</span>
        </Badge>
      );
    }
  };

  return (
    <InventoryPageLayout title="Pelacakan Kadaluarsa" description="Pantau produk yang akan kadaluarsa">
      {/* Decorative header */}
      <div className="relative rounded-xl bg-gradient-to-r from-red-600 to-orange-500 p-5 mb-6 shadow-md overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 rounded-full bg-white/10 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 rounded-full bg-white/10 blur-xl"></div>
        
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
      
      <div className="bg-white p-6 rounded-lg border border-red-100">
        {/* Filter and action bar */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative w-full md:w-64">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Cari produk, batch, supplier..."
                className="pl-9 border-red-100 focus-visible:ring-red-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-48 border-red-100">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="expired">Kadaluarsa</SelectItem>
                <SelectItem value="critical">Kritis (< 30 hari)</SelectItem>
                <SelectItem value="warning">Perhatian (< 90 hari)</SelectItem>
                <SelectItem value="good">Aman (> 90 hari)</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48 border-red-100">
                <SelectValue placeholder="Urut Berdasarkan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expiry-asc">Tanggal Kadaluarsa (Terdekat)</SelectItem>
                <SelectItem value="expiry-desc">Tanggal Kadaluarsa (Terjauh)</SelectItem>
                <SelectItem value="name">Nama Produk (A-Z)</SelectItem>
                <SelectItem value="value-desc">Nilai Tertinggi</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex gap-2 mt-3 md:mt-0 flex-wrap md:flex-nowrap">
            <Button onClick={loadExpiryData} variant="outline" className="border-red-100 hover:bg-red-50 text-red-600">
              <FaSync className="mr-2 w-4 h-4" />
              Muat Ulang
            </Button>
            
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              onClick={() => {
                toast({
                  title: "Ekspor Berhasil",
                  description: "Laporan kadaluarsa berhasil dieksport"
                });
              }}
            >
              <FaFileExport className="mr-2 w-4 h-4" />
              Ekspor
            </Button>
          </div>
        </div>
        
        {/* Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Total Kadaluarsa</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div className="text-2xl font-bold">{summary.expired}</div>
                <div className="p-2 bg-red-100 rounded-full">
                  <FaExclamationCircle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Kritis (< 30 hari)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div className="text-2xl font-bold">{summary.critical}</div>
                <div className="p-2 bg-orange-100 rounded-full">
                  <FaExclamationTriangle className="w-5 h-5 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Perhatian (< 90 hari)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div className="text-2xl font-bold">{summary.warning}</div>
                <div className="p-2 bg-yellow-100 rounded-full">
                  <FaBell className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Nilai Berisiko</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div className="text-2xl font-bold">{formatRupiah(summary.atRiskValue)}</div>
                <div className="p-2 bg-red-100 rounded-full">
                  <FaExclamationTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Main content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
            <p className="text-gray-500">Memuat data kadaluarsa...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 bg-white rounded-lg border border-red-100 shadow-sm">
            <div className="bg-red-50 p-4 rounded-full mb-4">
              <FaCalendarTimes className="w-12 h-12 text-red-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">Tidak Ada Data Kadaluarsa</h3>
            <p className="text-gray-500 text-center mb-6 max-w-md">
              Tidak ada produk yang mendekati tanggal kadaluarsa saat ini dengan filter yang dipilih.
            </p>
            <Button
              onClick={() => {
                setFilterStatus('all');
                setSearchQuery('');
                loadExpiryData();
              }}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              <FaSync className="mr-2 w-4 h-4" /> Muat Ulang Data
            </Button>
          </div>
        ) : (
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-red-50/50">
                      <TableHead>Produk</TableHead>
                      <TableHead>Status Kadaluarsa</TableHead>
                      <TableHead>Batch</TableHead>
                      <TableHead>Lokasi</TableHead>
                      <TableHead>Stok</TableHead>
                      <TableHead>Nilai</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.id} className="hover:bg-red-50/50">
                        <TableCell>
                          <div className="font-medium">{item.productName}</div>
                          <div className="text-sm text-gray-500">{item.category}</div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(item.status, item.daysRemaining)}
                          <div className="text-xs text-gray-500 mt-1">{formatDate(item.expiryDate)}</div>
                        </TableCell>
                        <TableCell>{item.batchNumber}</TableCell>
                        <TableCell>{item.location}</TableCell>
                        <TableCell>{item.quantity} {item.uom}</TableCell>
                        <TableCell>{formatRupiah(item.totalValue)}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => {
                              toast({
                                title: "Lihat Produk",
                                description: `Detail produk ${item.productName}`
                              });
                            }}
                          >
                            <FaEye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </InventoryPageLayout>
  );
};

export default ExpiryPage;
