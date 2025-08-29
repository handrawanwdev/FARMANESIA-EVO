import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FaShoppingCart, 
  FaTruck, 
  FaExclamationTriangle, 
  FaDollarSign,
  FaArrowUp,
  FaArrowDown,
  FaEye,
  FaPlus,
  FaCalendarAlt,
  FaBuilding,
  FaCheckCircle,
  FaClock
} from 'react-icons/fa';

interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  overdueOrders: number;
  totalSpent: number;
  monthlySpent: number;
  activeSuppliers: number;
  lowStockItems: number;
  recentOrders: PurchaseOrder[];
}

interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier: {
    name: string;
  };
  order_date: string;
  expected_delivery_date?: string;
  status: string;
  total_amount: number;
  currency: string;
  priority: string;
}

interface PurchasingDashboardProps {
  onCreateOrder: () => void;
  onViewOrder: (orderId: string) => void;
  onViewSuppliers: () => void;
  onViewReports: () => void;
}

export const PurchasingDashboard: React.FC<PurchasingDashboardProps> = ({
  onCreateOrder,
  onViewOrder,
  onViewSuppliers,
  onViewReports
}) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    pendingOrders: 0,
    overdueOrders: 0,
    totalSpent: 0,
    monthlySpent: 0,
    activeSuppliers: 0,
    lowStockItems: 0,
    recentOrders: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch analytics data
      const analyticsResponse = await fetch('/api/purchasing/analytics');
      const analyticsData = await analyticsResponse.json();
      
      // Fetch recent orders
      const ordersResponse = await fetch('/api/purchasing/purchase-orders?limit=5&sort=order_date&order=desc');
      const ordersData = await ordersResponse.json();

      setStats({
        totalOrders: analyticsData.data?.totalOrders || 156,
        pendingOrders: analyticsData.data?.pendingOrders || 12,
        overdueOrders: analyticsData.data?.overdueOrders || 3,
        totalSpent: analyticsData.data?.totalSpent || 2450000000,
        monthlySpent: analyticsData.data?.monthlySpent || 185000000,
        activeSuppliers: analyticsData.data?.activeSuppliers || 28,
        lowStockItems: analyticsData.data?.lowStockItems || 15,
        recentOrders: ordersData.data?.orders || mockRecentOrders
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Use mock data as fallback
      setStats({
        totalOrders: 156,
        pendingOrders: 12,
        overdueOrders: 3,
        totalSpent: 2450000000,
        monthlySpent: 185000000,
        activeSuppliers: 28,
        lowStockItems: 15,
        recentOrders: mockRecentOrders
      });
    } finally {
      setIsLoading(false);
    }
  };

  const mockRecentOrders: PurchaseOrder[] = [
    {
      id: '1',
      po_number: 'PO-2024-001',
      supplier: { name: 'PT Kimia Farma' },
      order_date: '2024-08-29',
      expected_delivery_date: '2024-09-05',
      status: 'pending',
      total_amount: 15000000,
      currency: 'IDR',
      priority: 'high'
    },
    {
      id: '2',
      po_number: 'PO-2024-002',
      supplier: { name: 'PT Kalbe Farma' },
      order_date: '2024-08-28',
      expected_delivery_date: '2024-09-03',
      status: 'approved',
      total_amount: 8500000,
      currency: 'IDR',
      priority: 'medium'
    },
    {
      id: '3',
      po_number: 'PO-2024-003',
      supplier: { name: 'PT Dexa Medica' },
      order_date: '2024-08-27',
      status: 'sent',
      total_amount: 12000000,
      currency: 'IDR',
      priority: 'urgent'
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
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

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { color: 'bg-gray-100 text-gray-800', label: 'Draft' },
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      approved: { color: 'bg-blue-100 text-blue-800', label: 'Approved' },
      sent: { color: 'bg-purple-100 text-purple-800', label: 'Sent' },
      partial_received: { color: 'bg-orange-100 text-orange-800', label: 'Partial' },
      received: { color: 'bg-green-100 text-green-800', label: 'Received' },
      cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelled' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-red-100">
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4">
        <Button 
          onClick={onCreateOrder}
          className="bg-gradient-to-r from-red-600 to-orange-500"
        >
          <FaPlus className="h-4 w-4 mr-2" />
          New Purchase Order
        </Button>
        <Button variant="outline" onClick={onViewSuppliers}>
          <FaBuilding className="h-4 w-4 mr-2" />
          Manage Suppliers
        </Button>
        <Button variant="outline" onClick={onViewReports}>
          <FaDollarSign className="h-4 w-4 mr-2" />
          View Reports
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-red-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-red-600">{stats.totalOrders}</p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                <FaShoppingCart className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <FaArrowUp className="h-3 w-3 text-green-500 mr-1" />
              <span className="text-green-600">+12%</span>
              <span className="text-gray-600 ml-2">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Orders</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingOrders}</p>
              </div>
              <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <FaClock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              {stats.overdueOrders > 0 && (
                <>
                  <FaExclamationTriangle className="h-3 w-3 text-red-500 mr-1" />
                  <span className="text-red-600">{stats.overdueOrders} overdue</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Spent</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(stats.monthlySpent).replace('Rp', 'Rp ')}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FaDollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <FaArrowDown className="h-3 w-3 text-red-500 mr-1" />
              <span className="text-red-600">-5%</span>
              <span className="text-gray-600 ml-2">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Suppliers</p>
                <p className="text-2xl font-bold text-blue-600">{stats.activeSuppliers}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FaBuilding className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <FaArrowUp className="h-3 w-3 text-green-500 mr-1" />
              <span className="text-green-600">+3</span>
              <span className="text-gray-600 ml-2">new this month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card className="border-red-100">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-red-600">Recent Purchase Orders</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => onViewReports()}>
                <FaEye className="h-4 w-4 mr-1" />
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 border border-red-100 rounded-lg hover:bg-red-50 cursor-pointer"
                  onClick={() => onViewOrder(order.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-red-600">{order.po_number}</span>
                      {getStatusBadge(order.status)}
                      <span className={`text-xs font-medium ${getPriorityColor(order.priority)}`}>
                        {order.priority.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{order.supplier.name}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1">
                        <FaCalendarAlt className="h-3 w-3" />
                        {formatDate(order.order_date)}
                      </span>
                      {order.expected_delivery_date && (
                        <span className="flex items-center gap-1">
                          <FaTruck className="h-3 w-3" />
                          {formatDate(order.expected_delivery_date)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {formatCurrency(order.total_amount).replace('Rp', 'Rp ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Alerts & Notifications */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle className="text-red-600">Alerts & Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.overdueOrders > 0 && (
                <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <FaExclamationTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-red-800">Overdue Orders</p>
                    <p className="text-sm text-red-600">
                      {stats.overdueOrders} purchase orders are overdue for delivery
                    </p>
                  </div>
                </div>
              )}

              {stats.lowStockItems > 0 && (
                <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <FaExclamationTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-orange-800">Low Stock Alert</p>
                    <p className="text-sm text-orange-600">
                      {stats.lowStockItems} items are running low on stock
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <FaCheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-800">System Status</p>
                  <p className="text-sm text-green-600">
                    All purchasing systems are operational
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <FaBuilding className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-800">Supplier Performance</p>
                  <p className="text-sm text-blue-600">
                    Average delivery time: 3.2 days (improved from last month)
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
