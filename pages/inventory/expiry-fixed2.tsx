import React, { useState, useEffect, useMemo } from "react";
import { NextPage } from "next";
import axios from 'axios';
import InventoryPageLayout from "@/modules/inventory/components/InventoryPageLayout";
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
import { Badge } from "@/components/ui/badge";
import { 
  FaFilter,
  FaArrowDown,
  FaArrowUp,
  FaSearch,
  FaCalendarTimes,
  FaBell,
  FaEye,
  FaPrint,
  FaFileExport,
  FaExclamationCircle,
  FaExclamationTriangle
} from "react-icons/fa";

// Types
interface ExpiryItem {
  id: string;
  productName: string;
  batchNumber: string;
  expiryDate: string;
  daysUntilExpiry: number;
  quantity: number;
  unit: string;
  supplier: string;
  category: string;
  location: string;
  status: 'expired' | 'critical' | 'warning' | 'normal';
}

interface ExpirySummary {
  expired: number;
  critical: number;
  warning: number;
  total: number;
}

const ExpiryFixed2: NextPage = () => {
  const [expiryItems, setExpiryItems] = useState<ExpiryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<ExpiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'expiry' | 'name' | 'quantity'>('expiry');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Mock data for demonstration
  const mockExpiryData: ExpiryItem[] = [
    {
      id: '1',
      productName: 'Paracetamol 500mg',
      batchNumber: 'PCM001',
      expiryDate: '2024-12-15',
      daysUntilExpiry: -30,
      quantity: 50,
      unit: 'tablet',
      supplier: 'PT Kimia Farma',
      category: 'Analgesik',
      location: 'Rak A-1',
      status: 'expired'
    },
    {
      id: '2',
      productName: 'Amoxicillin 250mg',
      batchNumber: 'AMX002',
      expiryDate: '2025-01-20',
      daysUntilExpiry: 15,
      quantity: 120,
      unit: 'kapsul',
      supplier: 'PT Sanbe Farma',
      category: 'Antibiotik',
      location: 'Rak B-2',
      status: 'critical'
    },
    {
      id: '3',
      productName: 'Vitamin C 1000mg',
      batchNumber: 'VTC003',
      expiryDate: '2025-03-10',
      daysUntilExpiry: 65,
      quantity: 200,
      unit: 'tablet',
      supplier: 'PT Kalbe Farma',
      category: 'Vitamin',
      location: 'Rak C-3',
      status: 'warning'
    }
  ];

  // Calculate summary
  const summary: ExpirySummary = useMemo(() => {
    return filteredItems.reduce((acc, item) => {
      acc.total++;
      if (item.status === 'expired') acc.expired++;
      else if (item.status === 'critical') acc.critical++;
      else if (item.status === 'warning') acc.warning++;
      return acc;
    }, { expired: 0, critical: 0, warning: 0, total: 0 });
  }, [filteredItems]);

  // Load data
  useEffect(() => {
    const loadExpiryData = async () => {
      try {
        setLoading(true);
        // In real implementation, this would be an API call
        // const response = await axios.get('/api/inventory/expiry');
        // setExpiryItems(response.data);
        
        // Using mock data for now
        setExpiryItems(mockExpiryData);
      } catch (error) {
        console.error('Error loading expiry data:', error);
        setExpiryItems(mockExpiryData);
      } finally {
        setLoading(false);
      }
    };

    loadExpiryData();
  }, []);

  // Filter and sort items
  useEffect(() => {
    let filtered = [...expiryItems];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.supplier.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(item => item.status === statusFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'expiry':
          comparison = a.daysUntilExpiry - b.daysUntilExpiry;
          break;
        case 'name':
          comparison = a.productName.localeCompare(b.productName);
          break;
        case 'quantity':
          comparison = a.quantity - b.quantity;
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredItems(filtered);
  }, [expiryItems, searchTerm, statusFilter, sortBy, sortOrder]);

  const getStatusBadge = (status: string) => {
    const variants = {
      expired: 'destructive',
      critical: 'secondary',
      warning: 'outline',
      normal: 'default'
    };
    
    const labels = {
      expired: 'Kadaluarsa',
      critical: 'Kritis',
      warning: 'Perhatian',
      normal: 'Normal'
    };

    return (
      <Badge variant={variants[status as keyof typeof variants] as any}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  const handleSort = (field: 'expiry' | 'name' | 'quantity') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  if (loading) {
    return (
      <InventoryPageLayout title="Monitoring Kadaluarsa">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
        </div>
      </InventoryPageLayout>
    );
  }

  return (
    <InventoryPageLayout title="Monitoring Kadaluarsa">
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Kadaluarsa</CardTitle>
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
              <CardTitle className="text-sm font-medium text-gray-500">Kritis (&lt; 30 hari)</CardTitle>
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
              <CardTitle className="text-sm font-medium text-gray-500">Perhatian (&lt; 90 hari)</CardTitle>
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
              <CardTitle className="text-sm font-medium text-gray-500">Total Item</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div className="text-2xl font-bold">{summary.total}</div>
                <div className="p-2 bg-blue-100 rounded-full">
                  <FaCalendarTimes className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FaFilter className="w-4 h-4" />
              Filter & Pencarian
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Cari produk, batch, atau supplier..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="expired">Kadaluarsa</SelectItem>
                  <SelectItem value="critical">Kritis</SelectItem>
                  <SelectItem value="warning">Perhatian</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Daftar Item Kadaluarsa</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <FaPrint className="w-4 h-4 mr-2" />
                  Cetak
                </Button>
                <Button variant="outline" size="sm">
                  <FaFileExport className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('name')}
                    >
                      <div className="flex items-center gap-2">
                        Produk
                        {sortBy === 'name' && (
                          sortOrder === 'asc' ? <FaArrowUp className="w-3 h-3" /> : <FaArrowDown className="w-3 h-3" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('expiry')}
                    >
                      <div className="flex items-center gap-2">
                        Tanggal Kadaluarsa
                        {sortBy === 'expiry' && (
                          sortOrder === 'asc' ? <FaArrowUp className="w-3 h-3" /> : <FaArrowDown className="w-3 h-3" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('quantity')}
                    >
                      <div className="flex items-center gap-2">
                        Stok
                        {sortBy === 'quantity' && (
                          sortOrder === 'asc' ? <FaArrowUp className="w-3 h-3" /> : <FaArrowDown className="w-3 h-3" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Lokasi</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.productName}</TableCell>
                      <TableCell>{item.batchNumber}</TableCell>
                      <TableCell>{new Date(item.expiryDate).toLocaleDateString('id-ID')}</TableCell>
                      <TableCell>{item.quantity} {item.unit}</TableCell>
                      <TableCell>{item.supplier}</TableCell>
                      <TableCell>{item.location}</TableCell>
                      <TableCell>{getStatusBadge(item.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <FaEye className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            {filteredItems.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                Tidak ada data yang ditemukan
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </InventoryPageLayout>
  );
};

export default ExpiryFixed2;
