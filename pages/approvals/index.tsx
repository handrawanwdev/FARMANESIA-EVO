import React, { useState, useEffect } from 'react'
import { NextPage } from 'next'
import Head from 'next/head'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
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
  FaStamp, FaUsers, FaClipboardList, FaExclamationTriangle
} from 'react-icons/fa'
import { format } from 'date-fns'
import { ApprovalsApiService } from '@/modules/approvals/services/approvals-api-service'
import { useAuth } from '@/contexts/AuthContext'
import { useRolePermissions } from '@/hooks/useRolePermissions'
import { RolePermissionGate } from '@/components/auth/PermissionGate'

// Define types for approval items
interface ApprovalItem {
  id: string;
  type: string;
  name: string;
  submittedBy: string;
  submitterRole: string;
  submittedAt: string;
  status: string;
  statusColor?: string;
  urgency?: string;
  urgencyColor?: string;
  notes: string;
  summary: string;
  approvedBy?: string;
  approvedAt?: string;
}

// Initialize the API service
const approvalsService = new ApprovalsApiService();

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
const getUrgencyBadge = (urgency: string, urgencyColor?: string) => {
  // Use urgencyColor if provided, otherwise use default colors based on urgency
  let bgClass = 'bg-gray-50';
  let textClass = 'text-gray-700';
  let borderClass = 'border-gray-200';
  
  if (urgencyColor) {
    // Custom styling based on provided color (red-orange theme)
    if (urgencyColor === '#ef4444') { // Red for high urgency
      bgClass = 'bg-red-50';
      textClass = 'text-red-700';
      borderClass = 'border-red-200';
    } else if (urgencyColor === '#f97316') { // Orange for medium urgency
      bgClass = 'bg-amber-50';
      textClass = 'text-amber-700';
      borderClass = 'border-amber-200';
    } else if (urgencyColor === '#fb923c') { // Light orange for low urgency
      bgClass = 'bg-orange-50';
      textClass = 'text-orange-700';
      borderClass = 'border-orange-200';
    }
  } else {
    // Default styling if no color provided
    switch (urgency) {
      case 'high':
        bgClass = 'bg-red-50';
        textClass = 'text-red-700';
        borderClass = 'border-red-200';
        break;
      case 'medium':
        bgClass = 'bg-amber-50';
        textClass = 'text-amber-700';
        borderClass = 'border-amber-200';
        break;
      case 'low':
        bgClass = 'bg-orange-50';
        textClass = 'text-orange-700';
        borderClass = 'border-orange-200';
        break;
    }
  }
  
  let label = 'Sedang';
  if (urgency === 'high') label = 'Tinggi';
  if (urgency === 'low') label = 'Rendah';
  
  return (
    <Badge variant="outline" className={`${bgClass} ${textClass} ${borderClass}`}>
      {label}
    </Badge>
  );
};

const ApprovalsPage: NextPage = () => {
  const { toast } = useToast();
  const { data: session, status } = useSession();
  const { user } = useAuth();
  const { hasPermission: hasRolePermission } = useRolePermissions();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('pending');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUrgency, setSelectedUrgency] = useState('all');
  const [loading, setLoading] = useState(true);
  
  // State for API data
  const [pendingApprovals, setPendingApprovals] = useState<ApprovalItem[]>([]);
  const [recentApprovals, setRecentApprovals] = useState<ApprovalItem[]>([]);
  
  // State for filtered data
  const [filteredPendingApprovals, setFilteredPendingApprovals] = useState<ApprovalItem[]>([]);
  const [filteredRecentApprovals, setFilteredRecentApprovals] = useState<ApprovalItem[]>([]);

  // Check permissions using role-based system
  const canViewApprovals = hasRolePermission('approvals', 'view');
  const canApproveItems = hasRolePermission('approvals', 'approve');
  const canManageApprovals = hasRolePermission('approvals', 'manage');

  // Check authentication and permissions on mount
  useEffect(() => {
    if (status === 'loading') return; // Still loading session
    
    if (status === 'unauthenticated' || (!session && !user)) {
      router.push('/auth/login');
      return;
    }

    if (!canViewApprovals) {
      toast({
        title: 'Akses Ditolak',
        description: 'Anda tidak memiliki izin untuk mengakses halaman persetujuan.',
        variant: 'destructive'
      });
      router.push('/dashboard');
      return;
    }
  }, [status, session, user, canViewApprovals, router, toast]);

  // Update document title
  useEffect(() => {
    document.title = "FARMAX - Persetujuan";
  }, []);

  // Fetch approvals data from API
  useEffect(() => {
    if (!canViewApprovals) return; // Don't fetch if no permission
    
    const fetchApprovals = async () => {
      setLoading(true);
      try {
        const data = await approvalsService.getApprovals();
        setPendingApprovals(data.pending || []);
        setRecentApprovals(data.recent || []);
        setFilteredPendingApprovals(data.pending || []);
        setFilteredRecentApprovals(data.recent || []);
      } catch (error) {
        console.error('Error fetching approvals:', error);
        toast({
          title: 'Error',
          description: 'Gagal memuat data persetujuan. Silakan coba lagi nanti.',
          variant: 'destructive'
        });
        // Keep the existing data if fetch fails
      } finally {
        setLoading(false);
      }
    };
    
    fetchApprovals();
  }, [toast, canViewApprovals]);

  // Apply filters when filter values change
  useEffect(() => {
    // Filter pending approvals
    let filtered = [...pendingApprovals];
    
    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
    }
    
    // Apply urgency filter
    if (selectedUrgency !== 'all') {
      filtered = filtered.filter(item => item.urgency === selectedUrgency);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        item => 
          item.name.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query) ||
          item.submittedBy.toLowerCase().includes(query) ||
          item.summary.toLowerCase().includes(query)
      );
    }
    
    setFilteredPendingApprovals(filtered);
    
    // Filter recent approvals (processed items)
    let filteredRecent = [...recentApprovals];
    
    // Apply type filter
    if (filterType !== 'all') {
      filteredRecent = filteredRecent.filter(item => item.type === filterType);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filteredRecent = filteredRecent.filter(
        item => 
          item.name.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query) ||
          item.submittedBy.toLowerCase().includes(query) ||
          item.summary.toLowerCase().includes(query)
      );
    }
    
    setFilteredRecentApprovals(filteredRecent);
  }, [pendingApprovals, recentApprovals, filterType, selectedUrgency, searchQuery]);

  // Function to handle approval
  const handleApprove = (id: string) => {
    if (!canApproveItems) {
      toast({
        title: "Akses Ditolak",
        description: "Anda tidak memiliki izin untuk menyetujui item",
        variant: "destructive",
      });
      return;
    }

    // Call API to approve
    approvalsService.approveItem(id)
      .then(() => {
        toast({
          title: "Disetujui",
          description: `Item ${id} telah disetujui`,
        });
        // Update the lists - ideally, we'd fetch the new data, but for simplicity:
        const item = pendingApprovals.find(i => i.id === id);
        if (item) {
          const updatedItem = { ...item, status: 'approved', approvedAt: new Date().toISOString() };
          setPendingApprovals(pendingApprovals.filter(i => i.id !== id));
          setRecentApprovals([updatedItem, ...recentApprovals]);
        }
      })
      .catch(error => {
        toast({
          title: "Error",
          description: `Gagal menyetujui item ${id}`,
          variant: "destructive",
        });
      });
  };
  
  // Function to handle rejection
  const handleReject = (id: string) => {
    if (!canApproveItems) {
      toast({
        title: "Akses Ditolak",
        description: "Anda tidak memiliki izin untuk menolak item",
        variant: "destructive",
      });
      return;
    }

    // Call API to reject
    approvalsService.rejectItem(id)
      .then(() => {
        toast({
          title: "Ditolak",
          description: `Item ${id} telah ditolak`,
        });
        // Update the lists
        const item = pendingApprovals.find(i => i.id === id);
        if (item) {
          const updatedItem = { ...item, status: 'rejected', approvedAt: new Date().toISOString() };
          setPendingApprovals(pendingApprovals.filter(i => i.id !== id));
          setRecentApprovals([updatedItem, ...recentApprovals]);
        }
      })
      .catch(error => {
        toast({
          title: "Error",
          description: `Gagal menolak item ${id}`,
          variant: "destructive",
        });
      });
  };
  
  // Function to handle view details
  const handleViewDetails = (id: string) => {
    toast({
      title: "Melihat detail",
      description: `Melihat detail item ${id}`,
    });
  };

  // Early return if no permission to view
  if (status === 'loading') {
    return (
      <>
        <Head>
          <title>FARMAX - Persetujuan</title>
        </Head>
        <MainLayout>
          <div className="flex justify-center items-center min-h-screen">
            <div className="animate-pulse flex flex-col items-center">
              <div className="h-12 w-12 bg-gray-200 rounded-full mb-4"></div>
              <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 w-24 bg-gray-200 rounded"></div>
            </div>
          </div>
        </MainLayout>
      </>
    );
  }

  if (!canViewApprovals) {
    return (
      <>
        <Head>
          <title>FARMAX - Akses Ditolak</title>
        </Head>
        <MainLayout>
          <div className="flex flex-col items-center justify-center min-h-screen">
            <FaExclamationTriangle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
            <p className="text-gray-600 mb-4">Anda tidak memiliki izin untuk mengakses halaman persetujuan.</p>
            <Button onClick={() => router.push('/dashboard')}>
              Kembali ke Dashboard
            </Button>
          </div>
        </MainLayout>
      </>
    );
  }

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
              {/* Show user role and permissions info */}
              {user && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>Role: {user.role}</span>
                  {canApproveItems && <Badge variant="outline" className="text-xs">Dapat Menyetujui</Badge>}
                  {canManageApprovals && <Badge variant="outline" className="text-xs">Dapat Mengelola</Badge>}
                </div>
              )}
            </div>
            
            {/* Filters */}
            <Card className="border-orange-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-medium">Filter Persetujuan</CardTitle>
                <CardDescription>Cari dan filter berdasarkan kriteria</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Pencarian</label>
                    <div className="relative">
                      <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input
                        className="pl-9"
                        placeholder="Cari berdasarkan nama atau ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Jenis Persetujuan</label>
                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Semua jenis" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua jenis</SelectItem>
                        <SelectItem value="stock_opname">Stock Opname</SelectItem>
                        <SelectItem value="purchase_order">Purchase Order</SelectItem>
                        <SelectItem value="schedule_change">Perubahan Jadwal</SelectItem>
                        <SelectItem value="discount_program">Program Diskon</SelectItem>
                        <SelectItem value="product_return">Retur Produk</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Urgensi</label>
                    <Select value={selectedUrgency} onValueChange={setSelectedUrgency}>
                      <SelectTrigger>
                        <SelectValue placeholder="Semua urgensi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua urgensi</SelectItem>
                        <SelectItem value="high">Tinggi</SelectItem>
                        <SelectItem value="medium">Sedang</SelectItem>
                        <SelectItem value="low">Rendah</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Main content */}
            <Card className="border-orange-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-medium">Daftar Persetujuan</CardTitle>
                <CardDescription>Kelola semua permintaan persetujuan dari satu tempat</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="pending" value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="mb-4">
                    <TabsTrigger value="pending" className="flex items-center">
                      <FaClock className="mr-2 h-4 w-4 text-amber-500" />
                      Menunggu Persetujuan
                      {filteredPendingApprovals.length > 0 && (
                        <Badge className="ml-2 bg-orange-100 text-orange-600 border-orange-200">
                          {filteredPendingApprovals.length}
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="recent" className="flex items-center">
                      <FaHistory className="mr-2 h-4 w-4 text-gray-500" />
                      Riwayat Persetujuan
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="pending">
                    {loading ? (
                      <div className="flex justify-center py-8">
                        <div className="animate-pulse flex flex-col items-center">
                          <div className="h-12 w-12 bg-gray-200 rounded-full mb-4"></div>
                          <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
                          <div className="h-3 w-24 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    ) : filteredPendingApprovals.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8">
                        <FaClock className="h-12 w-12 text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">Tidak ada permintaan persetujuan</h3>
                        <p className="text-gray-500">Semua permintaan telah diproses atau gunakan filter berbeda</p>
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
                              <TableHead>Urgensi</TableHead>
                              <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredPendingApprovals.map((approval) => (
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
                                  {getUrgencyBadge(approval.urgency || 'medium', approval.urgencyColor)}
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
                                    <RolePermissionGate 
                                      resource="approvals" 
                                      action="approve"
                                      fallback={
                                        <Button
                                          variant="destructive"
                                          size="sm"
                                          disabled
                                          title="Tidak memiliki izin untuk menolak"
                                        >
                                          <FaTimesCircle className="h-4 w-4" />
                                        </Button>
                                      }
                                    >
                                      <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleReject(approval.id)}
                                      >
                                        <FaTimesCircle className="h-4 w-4" />
                                      </Button>
                                    </RolePermissionGate>
                                    <RolePermissionGate 
                                      resource="approvals" 
                                      action="approve"
                                      fallback={
                                        <Button
                                          variant="default"
                                          size="sm"
                                          disabled
                                          title="Tidak memiliki izin untuk menyetujui"
                                        >
                                          <FaCheckCircle className="h-4 w-4" />
                                        </Button>
                                      }
                                    >
                                      <Button
                                        variant="default"
                                        size="sm"
                                        onClick={() => handleApprove(approval.id)}
                                      >
                                        <FaCheckCircle className="h-4 w-4" />
                                      </Button>
                                    </RolePermissionGate>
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
                    {filteredRecentApprovals.length === 0 ? (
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
                            {filteredRecentApprovals.map((approval) => (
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
                                      {format(new Date(approval.approvedAt || approval.submittedAt), 'HH:mm')}
                                    </p>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {getStatusBadge(approval.status)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleViewDetails(approval.id)}
                                  >
                                    <FaEye className="h-4 w-4" />
                                  </Button>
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
  );
};

export default ApprovalsPage;
