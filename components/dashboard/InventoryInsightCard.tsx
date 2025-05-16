import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { FaBoxOpen, FaExclamationTriangle } from 'react-icons/fa';

interface InventoryInsightCardProps {
  inventoryData: {
    totalValue: number;
    totalItems: number;
    lowStockItems: number;
    expiringSoon: number;
    mostMoving: {
      productId: string;
      name: string;
      quantity: number;
      value: number;
    }[];
    inventoryDistribution: {
      category: string;
      value: number;
      percentage: number;
    }[];
  };
  isLoading: boolean;
}

export const InventoryInsightCard: React.FC<InventoryInsightCardProps> = ({ inventoryData, isLoading }) => {
  // Format currency to IDR
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Colors for pie chart
  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#d97706', '#84cc16', '#10b981'];

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="pb-2 border-b border-red-100/30">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-bold flex items-center">
              <FaBoxOpen className="mr-2 text-red-600" />
              Insight Inventory
            </CardTitle>
            <CardDescription>Analisis inventory dan stok obat</CardDescription>
          </div>
          {(inventoryData.lowStockItems > 0 || inventoryData.expiringSoon > 0) && (
            <div className="flex items-center px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-sm">
              <FaExclamationTriangle className="mr-1" />
              <span>Membutuhkan perhatian</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-gray-200 rounded mb-4"></div>
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        ) : !inventoryData ? (
          <div className="text-center py-8 px-4">
            <div className="text-xl font-medium text-gray-700 mb-2">Data inventory belum tersedia</div>
            <p className="text-gray-600 mb-4">Belum ada data inventory yang tersedia untuk ditampilkan.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Total Nilai Inventory</div>
                <div className="text-red-700 font-bold text-xl">{formatCurrency(inventoryData.totalValue)}</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Total Item</div>
                <div className="text-red-700 font-bold text-xl">{inventoryData.totalItems.toLocaleString()}</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg relative">
                <div className="text-gray-600 text-sm mb-1">Stok Menipis</div>
                <div className="text-red-700 font-bold text-xl">{inventoryData.lowStockItems}</div>
                {inventoryData.lowStockItems > 0 && (
                  <div className="absolute top-0 right-0 w-3 h-3 bg-amber-400 rounded-full animate-ping"></div>
                )}
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg relative">
                <div className="text-gray-600 text-sm mb-1">Akan Kedaluwarsa</div>
                <div className="text-red-700 font-bold text-xl">{inventoryData.expiringSoon}</div>
                {inventoryData.expiringSoon > 0 && (
                  <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <div className="text-gray-700 mb-2 font-medium">Distribusi Kategori Obat</div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={inventoryData.inventoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        fill="#8884d8"
                        paddingAngle={2}
                        dataKey="value"
                        nameKey="category"
                        label={({ category, percentage }) => `${category}: ${percentage}%`}
                        labelLine={false}
                      >
                        {inventoryData.inventoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend layout="vertical" verticalAlign="middle" align="right" />
                      <Tooltip 
                        formatter={(value: number, name: string, props: any) => {
                          return [formatCurrency(value), name];
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              <div>
                <div className="text-gray-700 mb-2 font-medium">Produk dengan Pergerakan Tertinggi</div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={inventoryData.mostMoving}
                      layout="vertical"
                      margin={{ top: 5, right: 20, left: 80, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis type="number" tick={{ fontSize: 12 }} />
                      <YAxis 
                        type="category" 
                        dataKey="name" 
                        tick={{ fontSize: 12 }}
                        width={80}
                      />
                      <Tooltip 
                        formatter={(value: number) => [`${value} Unit`, "Kuantitas"]}
                        labelFormatter={(label) => `Produk: ${label}`}
                      />
                      <Bar 
                        dataKey="quantity" 
                        fill="#ef4444" 
                        name="Kuantitas"
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div>
              <div className="text-gray-700 mb-2 font-medium">Detail Produk dengan Pergerakan Tertinggi</div>
              <div className="border border-red-100 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gradient-to-r from-red-50 to-orange-50">
                    <tr>
                      <th className="py-3 px-4 text-left font-medium text-gray-700">Produk</th>
                      <th className="py-3 px-4 text-right font-medium text-gray-700">ID</th>
                      <th className="py-3 px-4 text-right font-medium text-gray-700">Kuantitas</th>
                      <th className="py-3 px-4 text-right font-medium text-gray-700">Nilai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-red-100">
                    {inventoryData.mostMoving.map((product) => (
                      <tr key={product.productId} className="hover:bg-red-50 transition-colors">
                        <td className="py-3 px-4 font-medium">{product.name}</td>
                        <td className="py-3 px-4 text-right text-gray-500">{product.productId}</td>
                        <td className="py-3 px-4 text-right">{product.quantity.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right">{formatCurrency(product.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default InventoryInsightCard;
