import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

// Interface untuk data laporan
export interface ReportChartProps {
  monthlyPurchases: number[];
  supplierDistribution: {
    name: string;
    value: number;
    color: string;
  }[];
  upcomingDeliveries: {
    id: string;
    date: string;
    supplier: string;
    status: string;
  }[];
}

/**
 * Komponen bersama untuk menampilkan grafik laporan pembelian
 * Digunakan di dashboard dan halaman laporan untuk menghindari duplikasi
 */
export const PurchasingReportCharts: React.FC<ReportChartProps> = ({
  monthlyPurchases,
  supplierDistribution,
  upcomingDeliveries
}) => {
  // Fungsi untuk menentukan warna status
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-time':
        return 'bg-green-500';
      case 'delayed':
        return 'bg-red-500';
      case 'pending':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* Monthly Purchases Chart */}
      <Card className="border-red-100 overflow-hidden">
        <CardHeader className="pb-2 border-b border-red-100/30">
          <CardTitle className="text-lg font-medium">Pembelian Bulanan</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="h-64 relative">
            <div className="absolute inset-0 flex items-end justify-between px-2">
              {/* {monthlyPurchases.map((value, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div
                    className="w-6 bg-gradient-to-t from-red-600 to-orange-500 rounded-t-sm"
                    style={{ height: `${(value / 100) * 180}px` }}
                  ></div>
                  <span className="text-xs mt-1 text-gray-600">{months[index]}</span>
                </div>
              ))} */}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Supplier Distribution Chart */}
      <Card className="border-red-100 overflow-hidden">
        <CardHeader className="pb-2 border-b border-red-100/30">
          <CardTitle className="text-lg font-medium">Distribusi Supplier</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* {supplierDistribution.map((supplier, index) => (
              <div key={index} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{supplier.name}</span>
                  <span className="font-medium">{supplier.value}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${supplier.color}`}
                    style={{ width: `${supplier.value}%` }}
                  ></div>
                </div>
              </div>
            ))} */}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PurchasingReportCharts;
