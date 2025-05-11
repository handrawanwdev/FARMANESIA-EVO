import React, { useState, useEffect } from 'react';
import {
  FaSearch,
  FaPlus,
  FaBoxOpen,
  FaFileInvoice,
  FaExclamationTriangle,
  FaClock,
  FaShippingFast,
  FaMoneyBillWave,
  FaChartLine,
  FaInfoCircle,
  FaSync,
  FaExclamationCircle
} from 'react-icons/fa';
import { format } from 'date-fns';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { fetchDashboardData } from '../../redux/dashboardSlice';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from '@/modules/purchasing/utils/format-utils';

export function RealtimeDashboard() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const { data, loading, error, lastUpdated } = useAppSelector(state => state.dashboard);
  
  // Fetch dashboard data on component mount
  useEffect(() => {
    dispatch(fetchDashboardData());
    
    // Set up auto-refresh every 60 seconds
    const refreshInterval = setInterval(() => {
      dispatch(fetchDashboardData());
    }, 60000);
    
    return () => clearInterval(refreshInterval);
  }, [dispatch]);
  
  // Handle manual refresh
  const handleRefresh = () => {
    dispatch(fetchDashboardData());
    toast({
      description: "Memperbarui data dashboard...",
    });
  };
  
  return (
    <div className="space-y-6">
      {/* Header with refresh button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Dashboard Pembelian</h2>
        <div className="flex items-center gap-2">
          {lastUpdated && (
            <span className="text-sm text-gray-500">
              Update terakhir: {format(new Date(lastUpdated), 'dd MMM yyyy HH:mm')}
            </span>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh} 
            disabled={loading}
            className="flex items-center gap-1"
          >
            <FaSync className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>
        </div>
      </div>
      
      {/* Main dashboard content */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Pesanan Tertunda */}
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg font-medium">
              <FaClock className="mr-2 h-4 w-4 text-red-500" />
              Pesanan Tertunda
            </CardTitle>
            <CardDescription>Menunggu persetujuan atau pengiriman</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{data?.pendingOrders.count || 0}</div>
                  <div className="text-lg font-medium">
                    {formatCurrency(data?.pendingOrders.value || 0)}
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {data?.pendingOrders.items.slice(0, 3).map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="truncate max-w-[180px]">{item.poNumber}</span>
                      <span className="font-medium">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="pt-1 border-t text-sm">
            <div className="flex items-center text-red-500 gap-1">
              <FaInfoCircle className="h-3 w-3" />
              <span>
                {loading
                  ? "Memuat data..."
                  : `${data?.pendingOrders.count || 0} pesanan belum diproses`}
              </span>
            </div>
          </CardFooter>
        </Card>
        
        {/* Dalam Pengiriman */}
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg font-medium">
              <FaShippingFast className="mr-2 h-4 w-4 text-orange-500" />
              Dalam Pengiriman
            </CardTitle>
            <CardDescription>Pesanan yang sedang dikirim</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{data?.inShipment.count || 0}</div>
                  <div className="text-lg font-medium">
                    {formatCurrency(data?.inShipment.value || 0)}
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {data?.inShipment.items.slice(0, 3).map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <div className="flex flex-col">
                        <span className="truncate max-w-[160px]">{item.poNumber}</span>
                        <span className="text-xs text-gray-500">Tiba: {item.expectedArrival}</span>
                      </div>
                      <span className="font-medium">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="pt-1 border-t text-sm">
            <div className="flex items-center text-orange-500 gap-1">
              <FaInfoCircle className="h-3 w-3" />
              <span>
                {loading
                  ? "Memuat data..."
                  : `${data?.inShipment.count || 0} pesanan dalam perjalanan`}
              </span>
            </div>
          </CardFooter>
        </Card>
        
        {/* Total Nilai */}
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg font-medium">
              <FaMoneyBillWave className="mr-2 h-4 w-4 text-green-500" />
              Total Nilai
            </CardTitle>
            <CardDescription>Nilai pembelian periode ini</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm">Bulanan:</span>
                    <span className="text-lg font-semibold">
                      {formatCurrency(data?.totalValue.monthly || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm">Mingguan:</span>
                    <span className="text-base font-medium">
                      {formatCurrency(data?.totalValue.weekly || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm">Harian:</span>
                    <span className="text-base">
                      {formatCurrency(data?.totalValue.daily || 0)}
                    </span>
                  </div>
                </div>
                
                <div className="mt-4 pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Pertumbuhan:</span>
                    <Badge className={
                      data && data.totalValue.growth >= 0 
                        ? "bg-gradient-to-r from-green-600 to-green-500" 
                        : "bg-gradient-to-r from-red-600 to-red-500"
                    }>
                      <FaChartLine className="mr-1 h-3 w-3" />
                      {data?.totalValue.growth.toFixed(1)}%
                    </Badge>
                  </div>
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="pt-1 border-t text-sm">
            <div className="flex items-center text-green-500 gap-1">
              <FaInfoCircle className="h-3 w-3" />
              <span>
                {loading
                  ? "Memuat data..."
                  : data && data.totalValue.growth >= 0
                    ? `Naik ${data.totalValue.growth.toFixed(1)}% dari periode sebelumnya`
                    : `Turun ${Math.abs(data.totalValue.growth).toFixed(1)}% dari periode sebelumnya`}
              </span>
            </div>
          </CardFooter>
        </Card>
        
        {/* Stok Menipis */}
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg font-medium">
              <FaExclamationTriangle className="mr-2 h-4 w-4 text-amber-500" />
              Stok Menipis
            </CardTitle>
            <CardDescription>Produk yang perlu dipesan</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-6 justify-center">
                  <div className="text-center">
                    <div className="text-xs uppercase text-red-600 font-semibold">Kritis</div>
                    <div className="text-2xl font-bold text-red-500">{data?.lowStock.critical || 0}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs uppercase text-amber-600 font-semibold">Peringatan</div>
                    <div className="text-2xl font-bold text-amber-500">{data?.lowStock.warning || 0}</div>
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  {data?.lowStock.items.slice(0, 3).map(item => (
                    <div key={item.id} className="flex justify-between items-center text-sm">
                      <div className="truncate max-w-[160px]">{item.name}</div>
                      <Badge 
                        variant="outline" 
                        className={
                          item.stock < item.minStock / 2 
                            ? "text-red-500 border-red-200" 
                            : "text-amber-500 border-amber-200"
                        }
                      >
                        <FaBoxOpen className="mr-1 h-3 w-3" />
                        {item.stock}
                      </Badge>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="pt-1 border-t text-sm">
            <div className="flex items-center text-amber-500 gap-1">
              <FaExclamationCircle className="h-3 w-3" />
              <span>
                {loading
                  ? "Memuat data..."
                  : `${data ? (data.lowStock.critical + data.lowStock.warning) : 0} produk perlu dipesan segera`}
              </span>
            </div>
          </CardFooter>
        </Card>
      </div>
      
      {/* Additional content can be added here */}
    </div>
  );
}
