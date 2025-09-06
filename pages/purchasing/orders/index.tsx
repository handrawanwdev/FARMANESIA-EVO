import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import Link from 'next/link';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/utils/format';

// Helper functions for status colors
const getStatusColor = (status: string): string => {
  switch (status?.toLowerCase()) {
    case 'draft': return '#6b7280'; // Gray
    case 'pending': return '#f97316'; // Orange
    case 'approved': return '#3b82f6'; // Blue
    case 'ordered': return '#8b5cf6'; // Purple
    case 'received': return '#10b981'; // Green
    case 'cancelled': return '#ef4444'; // Red
    default: return '#6b7280'; // Gray
  }
};

const getPaymentStatusColor = (paymentStatus: string): string => {
  switch (paymentStatus?.toLowerCase()) {
    case 'paid': return '#10b981'; // Green
    case 'partial': return '#f97316'; // Orange
    case 'unpaid': return '#ef4444'; // Red
    default: return '#ef4444'; // Red
  }
};
import { 
  FaPlus, 
  FaFilter, 
  FaSearch, 
  FaTruck, 
  FaFileInvoiceDollar, 
  FaEye, 
  FaPencilAlt,
  FaArrowLeft
} from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';
import api from '@/utils/api-client';

// Types
interface PurchaseOrder {
  id: string;
  supplierName: string;
  supplierId: string;
  orderDate: string;
  expectedDeliveryDate: string;
  totalAmount: number;
  status: string;
  statusColor: string;
  paymentStatus: string;
  paymentStatusColor: string;
  createdBy: string;
  notes?: string;
  items?: OrderItem[];
}

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface FilterOptions {
  status: string;
  paymentStatus: string;
  supplierId: string;
  search: string;
}

// Mock data for fallback
const mockPurchaseOrders = [
  {
    id: 'PO-20250408-001',
    supplierName: 'PT. Kimia Farma',
    supplierId: 'SUP-001',
    orderDate: '2025-04-08T09:15:30',
    expectedDeliveryDate: '2025-04-15T00:00:00',
    totalAmount: 7500000,
    status: 'pending',
    statusColor: '#f97316', // Orange for pending
    paymentStatus: 'unpaid',
    paymentStatusColor: '#ef4444', // Red for unpaid
    createdBy: 'Sinta Wijaya',
    notes: 'Pemesanan stok obat bulanan'
  },
  {
    id: 'PO-20250407-002',
    supplierName: 'PT. Medika Sejahtera',
    supplierId: 'SUP-002',
    orderDate: '2025-04-07T13:45:22',
    expectedDeliveryDate: '2025-04-14T00:00:00',
    totalAmount: 9250000,
    status: 'approved',
    statusColor: '#ef4444', // Red for approved to match theme preference
    paymentStatus: 'partial',
    paymentStatusColor: '#fb923c', // Light orange for partial
    createdBy: 'Maya Silvia',
    notes: 'Pemesanan alat kesehatan'
  },
  {
    id: 'PO-20250406-003',
    supplierName: 'PT. Pharma Indonesia',
    supplierId: 'SUP-003',
    orderDate: '2025-04-06T10:30:15',
    expectedDeliveryDate: '2025-04-13T00:00:00',
    totalAmount: 12750000,
    status: 'delivered',
    statusColor: '#a86f3e', // Brown-orange for delivered (maintaining color scheme)
    paymentStatus: 'paid',
    paymentStatusColor: '#a86f3e', // Brown-orange for paid (maintaining color scheme)
    createdBy: 'Rudi Hartono',
    notes: 'Pemesanan obat resep dokter'
  }
];

// Helper function to format dates
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

const PurchaseOrdersPage: React.FC = () => {
  const { user } = useAuth();
  
  // State variables
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  
  const [filters, setFilters] = useState<FilterOptions>({
    status: '',
    paymentStatus: '',
    supplierId: '',
    search: ''
  });

  // Fetch purchase orders
  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Build query params
      const queryParams = new URLSearchParams();
      queryParams.append('page', pagination.page.toString());
      queryParams.append('limit', pagination.limit.toString());
      
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.paymentStatus) queryParams.append('paymentStatus', filters.paymentStatus);
      if (filters.supplierId) queryParams.append('supplierId', filters.supplierId);
      if (filters.search) queryParams.append('search', filters.search);
      
      // API call
      const response = await api.get(`/api/purchasing/purchase-orders?${queryParams.toString()}`) as any;
      
      if (response.data && response.data.success) {
        // Transform API data to match frontend interface
        const transformedOrders = (response.data.data || []).map((order: any) => ({
          id: order.id,
          supplierName: order.supplier_name || order.Supplier?.name || 'Unknown Supplier',
          supplierId: order.supplier_id,
          orderDate: order.order_date,
          expectedDeliveryDate: order.expected_delivery_date,
          totalAmount: parseFloat(order.total_amount) || 0,
          status: order.status,
          statusColor: getStatusColor(order.status),
          paymentStatus: order.payment_status || 'unpaid',
          paymentStatusColor: getPaymentStatusColor(order.payment_status || 'unpaid'),
          createdBy: order.created_by_name || order.User?.name || 'Unknown',
          notes: order.notes,
          items: order.items || []
        }));
        
        setOrders(transformedOrders);
        setPagination({
          page: response.data.pagination?.page || 1,
          limit: response.data.pagination?.limit || 10,
          total: response.data.pagination?.total || 0,
          totalPages: response.data.pagination?.totalPages || 1
        });
      }
    } catch (err) {
      console.error('Error fetching purchase orders:', err);
      setError('Gagal memuat data pesanan pembelian. Menggunakan data contoh.');
      
      // Use mock data as fallback with proper transformation
      const transformedMockOrders = mockPurchaseOrders.map(order => ({
        ...order,
        statusColor: getStatusColor(order.status),
        paymentStatusColor: getPaymentStatusColor(order.paymentStatus)
      }));
      
      setOrders(transformedMockOrders);
      setPagination({
        page: 1,
        limit: 10,
        total: transformedMockOrders.length,
        totalPages: Math.ceil(transformedMockOrders.length / 10)
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Initial data fetch
  useEffect(() => {
    fetchOrders();
  }, [pagination.page, filters]);

  // Handle filter changes
  const handleFilterChange = (key: keyof FilterOptions, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Reset to first page when filters change
    setPagination(prev => ({
      ...prev,
      page: 1
    }));
  };
  
  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders();
  };
  
  // Handle page change
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    
    setPagination(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Get status badge style based on status
  const getStatusBadge = (status: string, statusColor: string) => {
    let bgColor = 'bg-gray-100';
    let textColor = 'text-gray-800';
    
    switch (status) {
      case 'pending':
        bgColor = 'bg-orange-100';
        textColor = 'text-orange-800';
        break;
      case 'approved':
        bgColor = 'bg-red-100';
        textColor = 'text-red-800';
        break;
      case 'delivered':
        bgColor = 'bg-green-100';
        textColor = 'text-green-800';
        break;
      case 'cancelled':
        bgColor = 'bg-gray-100';
        textColor = 'text-gray-800';
        break;
    }
    
    return (
      <Badge className={`${bgColor} ${textColor} border-0`} style={{ 
        backgroundColor: `${statusColor}20`, // Use status color with 20% opacity
        color: statusColor 
      }}>
        {status === 'pending' ? 'Tertunda' : 
          status === 'approved' ? 'Disetujui' : 
          status === 'delivered' ? 'Dikirim' : 
          status === 'cancelled' ? 'Dibatalkan' : status}
      </Badge>
    );
  };
  
  // Get payment status badge style
  const getPaymentStatusBadge = (paymentStatus: string, paymentStatusColor: string) => {
    let bgColor = 'bg-gray-100';
    let textColor = 'text-gray-800';
    
    switch (paymentStatus) {
      case 'unpaid':
        bgColor = 'bg-red-100';
        textColor = 'text-red-800';
        break;
      case 'partial':
        bgColor = 'bg-orange-100';
        textColor = 'text-orange-800';
        break;
      case 'paid':
        bgColor = 'bg-green-100';
        textColor = 'text-green-800';
        break;
    }
    
    return (
      <Badge className={`${bgColor} ${textColor} border-0`} style={{ 
        backgroundColor: `${paymentStatusColor}20`, // Use payment status color with 20% opacity
        color: paymentStatusColor 
      }}>
        {paymentStatus === 'unpaid' ? 'Belum Dibayar' : 
          paymentStatus === 'partial' ? 'Sebagian' : 
          paymentStatus === 'paid' ? 'Lunas' : paymentStatus}
      </Badge>
    );
  };

  return (
    <div className="container py-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">Daftar Pesanan Pembelian</h1>
          <p className="text-gray-600">Kelola dan pantau status pesanan pembelian</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Link href="/purchasing/orders/create">
            <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
              <FaPlus className="mr-2" /> Buat Pesanan Baru
            </Button>
          </Link>
        </div>
      </div>
      
      {/* Filters Card */}
      <Card className="mb-6 border-red-100 shadow-sm">
        <div className="h-1.5 bg-gradient-to-r from-red-600 to-orange-500"></div>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <FaFilter className="mr-2 text-red-500" /> Filter & Pencarian
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <Select 
                value={filters.status} 
                onValueChange={(value) => handleFilterChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Semua Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Semua Status</SelectItem>
                  <SelectItem value="pending">Tertunda</SelectItem>
                  <SelectItem value="approved">Disetujui</SelectItem>
                  <SelectItem value="delivered">Dikirim</SelectItem>
                  <SelectItem value="cancelled">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Status Pembayaran</label>
              <Select 
                value={filters.paymentStatus} 
                onValueChange={(value) => handleFilterChange('paymentStatus', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Semua Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Semua Status</SelectItem>
                  <SelectItem value="unpaid">Belum Dibayar</SelectItem>
                  <SelectItem value="partial">Sebagian</SelectItem>
                  <SelectItem value="paid">Lunas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Cari Pesanan</label>
              <div className="flex">
                <Input
                  type="text"
                  placeholder="Cari berdasarkan ID atau supplier..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="flex-1 rounded-r-none"
                />
                <Button 
                  type="submit" 
                  className="rounded-l-none bg-red-600 hover:bg-red-700"
                >
                  <FaSearch />
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
      
      {/* Purchase Orders Table */}
      <Card className="border-red-100 shadow-sm">
        <div className="h-1.5 bg-gradient-to-r from-red-600 to-orange-500"></div>
        <CardContent className="pt-6">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : error ? (
            <div className="text-center py-6">
              <p className="text-red-500 mb-2">{error}</p>
              <p className="text-gray-600">Menampilkan data contoh sebagai fallback.</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID Pesanan</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Pembayaran</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          Tidak ada pesanan pembelian yang ditemukan
                        </TableCell>
                      </TableRow>
                    ) : (
                      orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.id}</TableCell>
                          <TableCell>{order.supplierName}</TableCell>
                          <TableCell>{formatDate(order.orderDate)}</TableCell>
                          <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                          <TableCell>{getStatusBadge(order.status, order.statusColor)}</TableCell>
                          <TableCell>{getPaymentStatusBadge(order.paymentStatus, order.paymentStatusColor)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Link href={`/purchasing/orders/${order.id}`}>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-600 hover:text-red-800 hover:bg-red-50">
                                  <FaEye className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Link href={`/purchasing/orders/${order.id}/edit`}>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-600 hover:text-red-800 hover:bg-red-50">
                                  <FaPencilAlt className="h-4 w-4" />
                                </Button>
                              </Link>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-4 flex justify-center">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            handlePageChange(pagination.page - 1);
                          }}
                          className={pagination.page === 1 ? 'opacity-50 pointer-events-none' : ''}
                        />
                      </PaginationItem>
                      
                      {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                        let pageNum = pagination.page;
                        
                        // Calculate page numbers to show (current page and 2 on each side if possible)
                        if (pagination.page <= 3) {
                          pageNum = i + 1;
                        } else if (pagination.page >= pagination.totalPages - 2) {
                          pageNum = pagination.totalPages - 4 + i;
                        } else {
                          pageNum = pagination.page - 2 + i;
                        }
                        
                        // Ensure page number is in valid range
                        if (pageNum >= 1 && pageNum <= pagination.totalPages) {
                          return (
                            <PaginationItem key={i}>
                              <PaginationLink
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault();
                                  handlePageChange(pageNum);
                                }}
                                isActive={pageNum === pagination.page}
                              >
                                {pageNum}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        }
                        return null;
                      })}
                      
                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            handlePageChange(pagination.page + 1);
                          }}
                          className={pagination.page === pagination.totalPages ? 'opacity-50 pointer-events-none' : ''}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Back button */}
      <div className="mt-6">
        <Link href="/purchasing">
          <Button variant="outline" className="border-red-200 hover:bg-red-50 hover:text-red-700">
            <FaArrowLeft className="mr-2" /> Kembali ke Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions);

  if (!session) {
    return {
      redirect: {
        destination: '/auth/login?callbackUrl=/purchasing/orders',
        permanent: false,
      }
    };
  }

  return {
    props: {}
  };
};

export default PurchaseOrdersPage;
