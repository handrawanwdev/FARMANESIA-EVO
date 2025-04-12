import React, { useState, useEffect } from 'react'
import { NextPage } from 'next'
import Head from 'next/head'
import MainLayout from '@/components/layouts/main-layout'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import {
  FaCheckCircle, FaTimesCircle, FaClock, FaEye, FaFileDownload, 
  FaHistory, FaBox, FaCalendarAlt, FaSortAmountDown, FaFilter,
  FaStamp, FaUsers, FaClipboardList
} from 'react-icons/fa'
import { format } from 'date-fns'

// Mock data for approvals
const mockPendingApprovals = [
  { 
    id: 'STCK-20250408-001', 
    type: 'stock_opname', 
    name: 'Stock Opname Apotek Utama', 
    submittedBy: 'Joko Susilo', 
    submitterRole: 'Apoteker',
    submittedAt: '2025-04-07T14:35:22',
    status: 'pending',
    urgency: 'medium',
    notes: 'Penyesuaian stok rutin bulan April 2025',
    summary: '120 produk, 5 dengan perbedaan signifikan'
  },
  { 
    id: 'PO-20250408-005', 
    type: 'purchase_order', 
    name: 'Order PT Kimia Farma #005', 
    submittedBy: 'Sinta Wijaya', 
    submitterRole: 'Staff Purchasing',
    submittedAt: '2025-04-08T09:17:45',
    status: 'pending',
    urgency: 'high',
    notes: 'Pemesanan stok obat khusus pasien BPJS',
    summary: '15 produk, total Rp. 12.500.000'
  },
  { 
    id: 'SCH-20250407-002', 
    type: 'schedule_change', 
    name: 'Perubahan Jadwal Shift Mei 2025', 
    submittedBy: 'Rani Kartika', 
    submitterRole: 'HRD Assistant',
    submittedAt: '2025-04-06T16:45:12',
    status: 'pending',
    urgency: 'low',
    notes: 'Penyesuaian shift karena permintaan cuti beberapa pegawai',
    summary: '4 perubahan jadwal, 2 staff pengganti'
  },
  { 
    id: 'DISC-20250408-003', 
    type: 'discount_program', 
    name: 'Program Diskon Ramadhan', 
    submittedBy: 'Rudi Hartono', 
    submitterRole: 'Marketing Staff',
    submittedAt: '2025-04-08T11:22:08',
    status: 'pending',
    urgency: 'medium',
    notes: 'Program diskon spesial selama bulan Ramadhan',
    summary: '55 produk, diskon 5-20%'
  },
  { 
    id: 'RET-20250407-008', 
    type: 'product_return', 
    name: 'Retur Produk Cacat Batch #KF882', 
    submittedBy: 'Dewi Lestari', 
    submitterRole: 'Apoteker',
    submittedAt: '2025-04-07T13:40:28',
    status: 'pending',
    urgency: 'high',
    notes: 'Beberapa produk ditemukan rusak packaging',
    summary: '2 produk, 25 unit, nilai Rp. 1.875.000'
  }
];

const mockRecentApprovals = [
  { 
    id: 'STCK-20250405-045', 
    type: 'stock_opname', 
    name: 'Stock Opname Gudang Utama', 
    submittedBy: 'Ahmad Ridwan', 
    submitterRole: 'Kepala Gudang',
    submittedAt: '2025-04-05T10:15:22',
    approvedBy: 'Sarah Tanaka',
    approvedAt: '2025-04-05T14:30:12',
    status: 'approved',
    notes: 'Stock opname rutin bulan April 2025',
    summary: '230 produk, 8 dengan perbedaan signifikan'
  },
  { 
    id: 'PO-20250406-012', 
    type: 'purchase_order', 
    name: 'Order PT Kalbe Farma #012', 
    submittedBy: 'Maya Silvia', 
    submitterRole: 'Staff Purchasing',
    submittedAt: '2025-04-06T08:45:33',
    approvedBy: 'Budi Santoso',
    approvedAt: '2025-04-06T09:30:27',
    status: 'approved',
    notes: 'Pemesanan stok antibiotik',
    summary: '8 produk, total Rp. 8.750.000'
  },
  { 
    id: 'PRICE-20250405-021', 
    type: 'price_change', 
    name: 'Perubahan Harga Produk Obat Diabetes', 
    submittedBy: 'Indra Wijaya', 
    submitterRole: 'Staff Pricing',
    submittedAt: '2025-04-05T13:22:15',
    approvedBy: 'Budi Santoso',
    approvedAt: '2025-04-05T16:17:05',
    status: 'approved',
    notes: 'Penyesuaian harga karena kenaikan HPP',
    summary: '12 produk, rata-rata kenaikan 5.2%'
  },
  { 
    id: 'SCH-20250404-018', 
    type: 'schedule_change', 
    name: 'Penambahan Shift Weekend April 2025', 
    submittedBy: 'Laras Puspita', 
    submitterRole: 'HRD Officer',
    submittedAt: '2025-04-04T11:40:20',
    approvedBy: 'Sarah Tanaka',
    approvedAt: '2025-04-04T13:15:42',
    status: 'approved',
    notes: 'Penambahan shift untuk antisipasi kenaikan kunjungan di weekend',
    summary: '6 staff tambahan, 3 hari weekend'
  },
  { 
    id: 'DISC-20250403-032', 
    type: 'discount_rejection', 
    name: 'Program Diskon Bulan Maret', 
    submittedBy: 'Anton Wijaya', 
    submitterRole: 'Marketing Staff',
    submittedAt: '2025-04-03T16:12:37',
    approvedBy: 'Budi Santoso',
    approvedAt: '2025-04-03T17:05:22',
    status: 'rejected',
    notes: 'Margin terlalu kecil dan timing kurang tepat',
    summary: '45 produk, diskon 10-25%'
  }
];

// Function to get icon based on type
const getApprovalTypeIcon = (type: string) => {
  switch (type) {
    case 'stock_opname':
      return <FaClipboardList className="text-blue-500" />;
    case 'purchase_order':
      return <FaBox className="text-green-600" />;
    case 'schedule_change':
      return <FaCalendarAlt className="text-purple-600" />;
    case 'discount_program':
    case 'discount_rejection':
      return <FaStamp className="text-amber-500" />;
    case 'price_change':
      return <FaSortAmountDown className="text-red-500" />;
    case 'product_return':
      return <FaHistory className="text-cyan-600" />;
    default:
      return <FaFileDownload className="text-gray-600" />;
  }
};

// Function to get badge based on status
const getStatusBadge = (status: string) => {
  switch (status) {
    case 'pending':
      return (
        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
          <FaClock className="mr-1 h-3 w-3" /> Menunggu
        </Badge>
      );
    case 'approved':
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          <FaCheckCircle className="mr-1 h-3 w-3" /> Disetujui
        </Badge>
      );
    case 'rejected':
      return (
        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
          <FaTimesCircle className="mr-1 h-3 w-3" /> Ditolak
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
          <FaClock className="mr-1 h-3 w-3" /> Menunggu
        </Badge>
      );
  }
};

// Function to get badge based on urgency
const getUrgencyBadge = (urgency: string) => {
  switch (urgency) {
    case 'high':
      return (
        <Badge className="bg-red-500">
          Tinggi
        </Badge>
      );
    case 'medium':
      return (
        <Badge className="bg-amber-500">
          Sedang
        </Badge>
      );
    case 'low':
      return (
        <Badge className="bg-green-500">
          Rendah
        </Badge>
      );
    default:
      return (
        <Badge className="bg-gray-500">
          Normal
        </Badge>
      );
  }
};

const ApprovalsPage: NextPage = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('pending');
  const [filter, setFilter] = useState('all');
  const [pendingApprovals, setPendingApprovals] = useState(mockPendingApprovals);
  const [recentApprovals, setRecentApprovals] = useState(mockRecentApprovals);
  const [searchQuery, setSearchQuery] = useState('');

  // Update document title
  useEffect(() => {
    document.title = "FARMAX - Persetujuan";
  }, []);

  // Filter function
  const filterApprovals = (approvals: any[], type: string, query: string) => {
    let filtered = [...approvals];
    
    // Filter by type
    if (type !== 'all') {
      filtered = filtered.filter(approval => approval.type === type);
    }
    
    // Filter by search query
    if (query) {
      const lowerCaseQuery = query.toLowerCase();
      filtered = filtered.filter(approval => 
        approval.id.toLowerCase().includes(lowerCaseQuery) ||
        approval.name.toLowerCase().includes(lowerCaseQuery) ||
        approval.submittedBy.toLowerCase().includes(lowerCaseQuery) ||
        approval.notes.toLowerCase().includes(lowerCaseQuery)
      );
    }
    
    return filtered;
  };
  
  // Handle approval
  const handleApprove = (id: string) => {
    // In a real app, this would call an API
    const updatedPending = pendingApprovals.filter(item => item.id !== id);
    
    // Find the approved item and move it to recent with status change
    const approvedItem = pendingApprovals.find(item => item.id === id);
    if (approvedItem) {
      const updatedItem = {
        ...approvedItem,
        status: 'approved',
        approvedBy: 'Sarah Tanaka',
        approvedAt: new Date().toISOString()
      };
      
      setRecentApprovals([updatedItem, ...recentApprovals]);
    }
    
    setPendingApprovals(updatedPending);
    
    toast({
      title: "Persetujuan berhasil",
      description: `Item ${id} telah disetujui`,
    });
  };
  
  // Handle rejection
  const handleReject = (id: string) => {
    // In a real app, this would call an API
    const updatedPending = pendingApprovals.filter(item => item.id !== id);
    
    // Find the rejected item and move it to recent with status change
    const rejectedItem = pendingApprovals.find(item => item.id === id);
    if (rejectedItem) {
      const updatedItem = {
        ...rejectedItem,
        status: 'rejected',
        approvedBy: 'Sarah Tanaka',
        approvedAt: new Date().toISOString()
      };
      
      setRecentApprovals([updatedItem, ...recentApprovals]);
    }
    
    setPendingApprovals(updatedPending);
    
    toast({
      title: "Penolakan berhasil",
      description: `Item ${id} telah ditolak`,
    });
  };
  
  // Handle view details
  const handleViewDetails = (id: string) => {
    toast({
      title: "Melihat detail",
      description: `Melihat detail item ${id}`,
    });
  };
  
  // Filtered approvals
  const filteredPending = filterApprovals(pendingApprovals, filter, searchQuery);
  const filteredRecent = filterApprovals(recentApprovals, filter, searchQuery);

  return (
    <>
      <Head>
        <title>FARMAX - Persetujuan</title>
      </Head>
      <MainLayout>
        <div className="relative container mx-auto px-4 py-6">
          {/* Decorative elements */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-bl from-orange-500/10 to-orange-300/5 rounded-full blur-3xl"></div>
          <div className="absolute top-40 -left-20 w-80 h-80 bg-gradient-to-tr from-orange-600/10 to-amber-500/5 rounded-full blur-3xl"></div>
          
          <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                <FaStamp className="mr-3 h-8 w-8 text-orange-600" />
                Manajemen Persetujuan
              </h1>
              <p className="text-gray-600">
                Kelola dan proses semua permintaan persetujuan dari berbagai departemen
              </p>
            </div>
            
            {/* Filters and search */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Input
                  placeholder="Cari ID, nama, atau pengaju..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
              
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Jenis</SelectItem>
                  <SelectItem value="stock_opname">Stock Opname</SelectItem>
                  <SelectItem value="purchase_order">Purchase Order</SelectItem>
                  <SelectItem value="schedule_change">Perubahan Jadwal</SelectItem>
                  <SelectItem value="discount_program">Program Diskon</SelectItem>
                  <SelectItem value="price_change">Perubahan Harga</SelectItem>
                  <SelectItem value="product_return">Retur Produk</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="flex justify-end">
                <Button variant="outline" className="mr-2">
                  <FaFilter className="mr-2 h-4 w-4" />
                  Filter Lanjutan
                </Button>
                <Button variant="default">
                  <FaHistory className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
              </div>
            </div>
            
            {/* Main content */}
            <Card className="shadow-md">
              <CardHeader className="pb-2">
                <CardTitle>Daftar Persetujuan</CardTitle>
                <CardDescription>
                  Lihat dan kelola semua persetujuan yang memerlukan tindakan Anda
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="mb-4">
                    <TabsTrigger value="pending" className="relative">
                      Menunggu Persetujuan
                      <Badge className="ml-2 bg-orange-600">{filteredPending.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="recent">
                      Riwayat Terbaru
                      <Badge className="ml-2 bg-gray-500">{filteredRecent.length}</Badge>
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="pending">
                    {filteredPending.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8">
                        <FaCheckCircle className="h-12 w-12 text-green-500 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">Tidak ada persetujuan yang menunggu</h3>
                        <p className="text-gray-500">Semua persetujuan telah diproses</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-[180px]">ID & Jenis</TableHead>
                              <TableHead>Nama & Keterangan</TableHead>
                              <TableHead>Pengaju</TableHead>
                              <TableHead>Tanggal</TableHead>
                              <TableHead>Prioritas</TableHead>
                              <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredPending.map((approval) => (
                              <TableRow key={approval.id}>
                                <TableCell className="font-medium">
                                  <div className="flex items-center">
                                    <div className="mr-2">
                                      {getApprovalTypeIcon(approval.type)}
                                    </div>
                                    <div>
                                      <span className="font-medium text-gray-900">{approval.id}</span>
                                      <p className="text-xs text-gray-500">
                                        {approval.type === 'stock_opname' && 'Stock Opname'}
                                        {approval.type === 'purchase_order' && 'Purchase Order'}
                                        {approval.type === 'schedule_change' && 'Perubahan Jadwal'}
                                        {approval.type === 'discount_program' && 'Program Diskon'}
                                        {approval.type === 'product_return' && 'Retur Produk'}
                                      </p>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <span className="font-medium text-gray-900">{approval.name}</span>
                                    <p className="text-xs text-gray-500 mt-1">{approval.summary}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <span className="text-sm text-gray-900">{approval.submittedBy}</span>
                                    <p className="text-xs text-gray-500">{approval.submitterRole}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <span className="text-sm text-gray-900">
                                      {format(new Date(approval.submittedAt), 'dd MMM yyyy')}
                                    </span>
                                    <p className="text-xs text-gray-500">
                                      {format(new Date(approval.submittedAt), 'HH:mm')}
                                    </p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {getUrgencyBadge(approval.urgency)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleViewDetails(approval.id)}
                                    >
                                      <FaEye className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="destructive"
                                      size="sm"
                                      onClick={() => handleReject(approval.id)}
                                    >
                                      <FaTimesCircle className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="default"
                                      size="sm"
                                      onClick={() => handleApprove(approval.id)}
                                    >
                                      <FaCheckCircle className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="recent">
                    {filteredRecent.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8">
                        <FaHistory className="h-12 w-12 text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">Tidak ada riwayat persetujuan</h3>
                        <p className="text-gray-500">Belum ada persetujuan yang diproses</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-[180px]">ID & Jenis</TableHead>
                              <TableHead>Nama & Keterangan</TableHead>
                              <TableHead>Pengaju</TableHead>
                              <TableHead>Tanggal</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredRecent.map((approval) => (
                              <TableRow key={approval.id}>
                                <TableCell className="font-medium">
                                  <div className="flex items-center">
                                    <div className="mr-2">
                                      {getApprovalTypeIcon(approval.type)}
                                    </div>
                                    <div>
                                      <span className="font-medium text-gray-900">{approval.id}</span>
                                      <p className="text-xs text-gray-500">
                                        {approval.type === 'stock_opname' && 'Stock Opname'}
                                        {approval.type === 'purchase_order' && 'Purchase Order'}
                                        {approval.type === 'schedule_change' && 'Perubahan Jadwal'}
                                        {approval.type === 'discount_program' && 'Program Diskon'}
                                        {approval.type === 'discount_rejection' && 'Penolakan Diskon'}
                                        {approval.type === 'price_change' && 'Perubahan Harga'}
                                      </p>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <span className="font-medium text-gray-900">{approval.name}</span>
                                    <p className="text-xs text-gray-500 mt-1">{approval.summary}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <span className="text-sm text-gray-900">{approval.submittedBy}</span>
                                    <p className="text-xs text-gray-500">{approval.submitterRole}</p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div>
                                    <span className="text-sm text-gray-900">
                                      {format(new Date(approval.approvedAt), 'dd MMM yyyy')}
                                    </span>
                                    <p className="text-xs text-gray-500">
                                      {format(new Date(approval.approvedAt), 'HH:mm')}
                                    </p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {getStatusBadge(approval.status)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleViewDetails(approval.id)}
                                    >
                                      <FaEye className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </MainLayout>
    </>
  )
}

export default ApprovalsPage
