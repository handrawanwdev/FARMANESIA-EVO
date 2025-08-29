import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  FaSearch, 
  FaFilter, 
  FaEye, 
  FaEdit, 
  FaTrash, 
  FaCheck, 
  FaTimes,
  FaEllipsisV,
  FaDownload,
  FaPrint,
  FaCalendarAlt,
  FaSort,
  FaSortUp,
  FaSortDown
} from 'react-icons/fa';

interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier: {
    id: string;
    name: string;
    supplier_code: string;
  };
  order_date: string;
  expected_delivery_date?: string;
  status: 'draft' | 'pending' | 'approved' | 'sent' | 'partial_received' | 'received' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  total_amount: number;
  currency: string;
  creator?: {
    id: string;
    name: string;
    email: string;
  };
}

interface PurchaseOrderTableProps {
  orders: PurchaseOrder[];
  onView: (order: PurchaseOrder) => void;
  onEdit: (order: PurchaseOrder) => void;
  onDelete: (order: PurchaseOrder) => void;
  onApprove: (order: PurchaseOrder) => void;
  onCancel: (order: PurchaseOrder) => void;
  onExport: (orders: PurchaseOrder[]) => void;
  onPrint: (order: PurchaseOrder) => void;
  isLoading?: boolean;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

type SortField = 'po_number' | 'supplier.name' | 'order_date' | 'status' | 'total_amount';
type SortOrder = 'asc' | 'desc';

export const PurchaseOrderTable: React.FC<PurchaseOrderTableProps> = ({
  orders,
  onView,
  onEdit,
  onDelete,
  onApprove,
  onCancel,
  onExport,
  onPrint,
  isLoading = false,
  pagination,
  onPageChange,
  onLimitChange
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('order_date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { color: 'bg-gray-100 text-gray-800', label: 'Draft' },
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      approved: { color: 'bg-blue-100 text-blue-800', label: 'Approved' },
      sent: { color: 'bg-purple-100 text-purple-800', label: 'Sent' },
      partial_received: { color: 'bg-orange-100 text-orange-800', label: 'Partial Received' },
      received: { color: 'bg-green-100 text-green-800', label: 'Received' },
      cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelled' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { color: 'bg-gray-100 text-gray-800', label: 'Low' },
      medium: { color: 'bg-yellow-100 text-yellow-800', label: 'Medium' },
      high: { color: 'bg-orange-100 text-orange-800', label: 'High' },
      urgent: { color: 'bg-red-100 text-red-800', label: 'Urgent' }
    };

    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium;
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const formatCurrency = (amount: number, currency: string = 'IDR') => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <FaSort className="h-3 w-3 text-gray-400" />;
    return sortOrder === 'asc' ? 
      <FaSortUp className="h-3 w-3 text-red-600" /> : 
      <FaSortDown className="h-3 w-3 text-red-600" />;
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.po_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.supplier.supplier_code.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || order.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    let aValue: any, bValue: any;
    
    switch (sortField) {
      case 'po_number':
        aValue = a.po_number;
        bValue = b.po_number;
        break;
      case 'supplier.name':
        aValue = a.supplier.name;
        bValue = b.supplier.name;
        break;
      case 'order_date':
        aValue = new Date(a.order_date);
        bValue = new Date(b.order_date);
        break;
      case 'status':
        aValue = a.status;
        bValue = b.status;
        break;
      case 'total_amount':
        aValue = a.total_amount;
        bValue = b.total_amount;
        break;
      default:
        return 0;
    }
    
    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSelectOrder = (orderId: string) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const toggleSelectAll = () => {
    setSelectedOrders(
      selectedOrders.length === sortedOrders.length 
        ? [] 
        : sortedOrders.map(order => order.id)
    );
  };

  const canApprove = (order: PurchaseOrder) => {
    return ['draft', 'pending'].includes(order.status);
  };

  const canEdit = (order: PurchaseOrder) => {
    return ['draft', 'pending'].includes(order.status);
  };

  const canCancel = (order: PurchaseOrder) => {
    return !['received', 'cancelled'].includes(order.status);
  };

  return (
    <Card className="border-red-100">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="text-red-600">Purchase Orders</CardTitle>
          
          <div className="flex flex-wrap gap-2">
            {selectedOrders.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onExport(orders.filter(o => selectedOrders.includes(o.id)))}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <FaDownload className="h-3 w-3 mr-1" />
                Export ({selectedOrders.length})
              </Button>
            )}
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => onExport(filteredOrders)}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <FaDownload className="h-3 w-3 mr-1" />
              Export All
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by PO number, supplier name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="partial_received">Partial Received</SelectItem>
              <SelectItem value="received">Received</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="All Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        <div className="rounded-md border border-red-100 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-red-50">
                <TableHead className="w-12">
                  <input
                    type="checkbox"
                    checked={selectedOrders.length === sortedOrders.length && sortedOrders.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-red-300"
                  />
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-red-100"
                  onClick={() => handleSort('po_number')}
                >
                  <div className="flex items-center gap-1">
                    PO Number
                    {getSortIcon('po_number')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-red-100"
                  onClick={() => handleSort('supplier.name')}
                >
                  <div className="flex items-center gap-1">
                    Supplier
                    {getSortIcon('supplier.name')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-red-100"
                  onClick={() => handleSort('order_date')}
                >
                  <div className="flex items-center gap-1">
                    Order Date
                    {getSortIcon('order_date')}
                  </div>
                </TableHead>
                <TableHead>Delivery Date</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-red-100"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center gap-1">
                    Status
                    {getSortIcon('status')}
                  </div>
                </TableHead>
                <TableHead>Priority</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-red-100 text-right"
                  onClick={() => handleSort('total_amount')}
                >
                  <div className="flex items-center justify-end gap-1">
                    Total Amount
                    {getSortIcon('total_amount')}
                  </div>
                </TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600"></div>
                      <span className="ml-2">Loading...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : sortedOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    No purchase orders found
                  </TableCell>
                </TableRow>
              ) : (
                sortedOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-red-50/50">
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedOrders.includes(order.id)}
                        onChange={() => toggleSelectOrder(order.id)}
                        className="rounded border-red-300"
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      <div>
                        <div className="text-red-600 font-semibold">{order.po_number}</div>
                        {order.creator && (
                          <div className="text-xs text-gray-500">by {order.creator.name}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{order.supplier.name}</div>
                        <div className="text-sm text-gray-500">{order.supplier.supplier_code}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <FaCalendarAlt className="h-3 w-3 text-gray-400" />
                        {formatDate(order.order_date)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {order.expected_delivery_date ? (
                        <div className="flex items-center gap-1">
                          <FaCalendarAlt className="h-3 w-3 text-gray-400" />
                          {formatDate(order.expected_delivery_date)}
                        </div>
                      ) : (
                        <span className="text-gray-400">Not set</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(order.status)}
                    </TableCell>
                    <TableCell>
                      {getPriorityBadge(order.priority)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(order.total_amount, order.currency)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <FaEllipsisV className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onView(order)}>
                            <FaEye className="h-3 w-3 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          
                          {canEdit(order) && (
                            <DropdownMenuItem onClick={() => onEdit(order)}>
                              <FaEdit className="h-3 w-3 mr-2" />
                              Edit
                            </DropdownMenuItem>
                          )}
                          
                          <DropdownMenuItem onClick={() => onPrint(order)}>
                            <FaPrint className="h-3 w-3 mr-2" />
                            Print
                          </DropdownMenuItem>
                          
                          {canApprove(order) && (
                            <DropdownMenuItem 
                              onClick={() => onApprove(order)}
                              className="text-green-600"
                            >
                              <FaCheck className="h-3 w-3 mr-2" />
                              Approve
                            </DropdownMenuItem>
                          )}
                          
                          {canCancel(order) && (
                            <DropdownMenuItem 
                              onClick={() => onCancel(order)}
                              className="text-red-600"
                            >
                              <FaTimes className="h-3 w-3 mr-2" />
                              Cancel
                            </DropdownMenuItem>
                          )}
                          
                          {canEdit(order) && (
                            <DropdownMenuItem 
                              onClick={() => onDelete(order)}
                              className="text-red-600"
                            >
                              <FaTrash className="h-3 w-3 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} results
              </span>
              
              <Select 
                value={pagination.limit.toString()} 
                onValueChange={(value) => onLimitChange?.(parseInt(value))}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange?.(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                Previous
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <Button
                      key={page}
                      variant={pagination.page === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => onPageChange?.(page)}
                      className={pagination.page === page ? 
                        "bg-gradient-to-r from-red-600 to-orange-500" : ""
                      }
                    >
                      {page}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange?.(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
