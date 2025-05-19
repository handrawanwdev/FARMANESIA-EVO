import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { FaShoppingCart, FaStore, FaArrowUp, FaArrowDown, FaChartLine, FaBox, FaWarehouse } from 'react-icons/fa';

interface PurchasingSalesInsightCardProps {
  purchasingData: {
    totalOrders: number;
    pendingOrders: number;
    orderValue: number;
    pendingDeliveries: number;
    topSuppliers: {
      supplierId: string;
      name: string;
      orderCount: number;
      totalValue: number;
    }[];
    monthlyPurchases: {
      month: string;
      value: number;
    }[];
  };
  salesData: {
    totalSales: number;
    salesCount: number;
    averageTransactionValue: number;
    topProducts: {
      productId: string;
      name: string;
      quantity: number;
      value: number;
    }[];
    dailySales: {
      date: string;
      value: number;
      transactions: number;
    }[];
  };
  isLoading: boolean;
}

export const PurchasingSalesInsightCard: React.FC<PurchasingSalesInsightCardProps> = ({ 
  purchasingData, 
  salesData, 
  isLoading 
}) => {
  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate sales trend
  const salesTrend = salesData.dailySales.length > 1 
    ? ((salesData.dailySales[salesData.dailySales.length - 1].value - 
        salesData.dailySales[0].value) / 
        salesData.dailySales[0].value * 100).toFixed(1)
    : '0';

  // Calculate purchase vs sales ratio
  const purchaseToSalesRatio = (purchasingData.orderValue / salesData.totalSales * 100).toFixed(1);

  // Colors for charts
  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#d97706', '#84cc16'];

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', { 
      month: 'short', 
      day: 'numeric' 
    }).format(date);
  };

  // Combine monthly data for comparison chart
  const combinedMonthlyData = purchasingData.monthlyPurchases.map((item, index) => {
    const salesValue = index < salesData.dailySales.length 
      ? Math.round(salesData.dailySales[index].value * 30) // Estimate monthly from daily
      : 0;
    
    return {
      month: item.month,
      purchases: item.value,
      sales: salesValue
    };
  });

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="pb-2 border-b border-red-100/30">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-bold flex items-center">
              <FaChartLine className="mr-2 text-red-600" />
              Insight Penjualan & Pembelian
            </CardTitle>
            <CardDescription>Analisis transaksi penjualan dan pembelian</CardDescription>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <span className={Number(salesTrend) >= 0 ? "text-green-600 flex items-center" : "text-red-600 flex items-center"}>
              {Number(salesTrend) >= 0 ? <FaArrowUp className="mr-1" /> : <FaArrowDown className="mr-1" />}
              {Math.abs(Number(salesTrend))}%
            </span>
            <span className="text-gray-500">trend penjualan</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-gray-200 rounded mb-4"></div>
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        ) : (!purchasingData || !salesData) ? (
          <div className="text-center py-8 px-4">
            <div className="text-xl font-medium text-gray-700 mb-2">Data penjualan & pembelian belum tersedia</div>
            <p className="text-gray-600 mb-4">Belum ada data penjualan atau pembelian yang tersedia untuk ditampilkan.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Total Penjualan</div>
                <div className="text-red-700 font-bold text-xl">{formatCurrency(salesData.totalSales)}</div>
                <div className="text-sm text-gray-500">{salesData.salesCount.toLocaleString()} transaksi</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Rata-rata Transaksi</div>
                <div className="text-red-700 font-bold text-xl">{formatCurrency(salesData.averageTransactionValue)}</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Total Pembelian</div>
                <div className="text-red-700 font-bold text-xl">{formatCurrency(purchasingData.orderValue)}</div>
                <div className="text-sm text-gray-500">{purchasingData.totalOrders} pesanan</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Pesanan Pending</div>
                <div className="text-red-700 font-bold text-xl">{purchasingData.pendingOrders}</div>
                <div className="text-sm text-gray-500">{purchasingData.pendingDeliveries} menunggu pengiriman</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <div className="text-gray-700 mb-2 font-medium">Tren Penjualan Harian</div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={salesData.dailySales}
                      margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis 
                        dataKey="date" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={formatDate}
                      />
                      <YAxis 
                        yAxisId="left"
                        tickFormatter={(value) => new Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          notation: 'compact',
                          maximumFractionDigits: 1
                        }).format(value)}
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis 
                        yAxisId="right"
                        orientation="right" 
                        tickFormatter={(value) => value.toLocaleString()}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label) => `Tanggal: ${formatDate(label)}`}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        name="Nilai Penjualan"
                        stroke="#ef4444" 
                        strokeWidth={2}
                        activeDot={{ r: 6 }}
                        yAxisId="left"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="transactions" 
                        name="Jumlah Transaksi"
                        stroke="#f97316" 
                        strokeWidth={2}
                        yAxisId="right"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              <div>
                <div className="text-gray-700 mb-2 font-medium">Perbandingan Pembelian vs Penjualan</div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={combinedMonthlyData}
                      margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis 
                        tickFormatter={(value) => new Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          notation: 'compact',
                          maximumFractionDigits: 1
                        }).format(value)}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label) => `Bulan: ${label}`}
                      />
                      <Legend />
                      <Bar 
                        dataKey="purchases" 
                        name="Pembelian" 
                        fill="#f97316"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar 
                        dataKey="sales" 
                        name="Penjualan" 
                        fill="#ef4444"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="text-gray-700 mb-2 font-medium">Supplier Teratas</div>
                <div className="border border-red-100 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-red-50 to-orange-50">
                      <tr>
                        <th className="py-3 px-4 text-left font-medium text-gray-700">Supplier</th>
                        <th className="py-3 px-4 text-right font-medium text-gray-700">Orders</th>
                        <th className="py-3 px-4 text-right font-medium text-gray-700">Nilai</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-red-100">
                      {purchasingData.topSuppliers.map((supplier) => (
                        <tr key={supplier.supplierId} className="hover:bg-red-50 transition-colors">
                          <td className="py-3 px-4 font-medium">{supplier.name}</td>
                          <td className="py-3 px-4 text-right">{supplier.orderCount}</td>
                          <td className="py-3 px-4 text-right">{formatCurrency(supplier.totalValue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div>
                <div className="text-gray-700 mb-2 font-medium">Produk Terlaris</div>
                <div className="border border-red-100 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-red-50 to-orange-50">
                      <tr>
                        <th className="py-3 px-4 text-left font-medium text-gray-700">Produk</th>
                        <th className="py-3 px-4 text-right font-medium text-gray-700">Kuantitas</th>
                        <th className="py-3 px-4 text-right font-medium text-gray-700">Nilai</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-red-100">
                      {salesData.topProducts.map((product) => (
                        <tr key={product.productId} className="hover:bg-red-50 transition-colors">
                          <td className="py-3 px-4 font-medium">{product.name}</td>
                          <td className="py-3 px-4 text-right">{product.quantity.toLocaleString()}</td>
                          <td className="py-3 px-4 text-right">{formatCurrency(product.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default PurchasingSalesInsightCard;
