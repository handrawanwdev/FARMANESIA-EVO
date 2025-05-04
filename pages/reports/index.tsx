import React, { useState } from 'react';
import Head from 'next/head';
import MainLayout from '@/components/layouts/main-layout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { 
  BarChart4, 
  LineChart, 
  PieChart, 
  TrendingUp, 
  Users, 
  ShoppingCart, 
  Package, 
  Calendar, 
  Goal, 
  Download,
  Filter,
  RefreshCw,
  Truck,
  Clock,
  BarChart,
  Link,
  DollarSign,
  Target,
  ArrowUpDown
} from 'lucide-react';
import ProductAnalysis from '@/components/reports/ProductAnalysis';
import DashboardSummary from '@/components/reports/DashboardSummary';
import DistributorAnalysis from '@/components/reports/DistributorAnalysis';
import LeadTimeAnalysis from '@/components/reports/LeadTimeAnalysis';
import ProductDistributorAnalysis from '@/components/reports/ProductDistributorAnalysis';
import FinancialDistributorAnalysis from '@/components/reports/FinancialDistributorAnalysis';
import SalesTrendsChart from '@/components/reports/SalesTrendsChart';
import MarketingPerformance from '@/components/reports/MarketingPerformance';
import SalesForecastAnalysis from '@/components/reports/SalesForecastAnalysis';
import CustomerSegmentationAnalysis from '@/components/reports/CustomerSegmentationAnalysis';
import CustomerLifetimeValue from '@/components/reports/CustomerLifetimeValue';
import CustomerChurnAnalysis from '@/components/reports/CustomerChurnAnalysis';

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dateRange, setDateRange] = useState('30d');

  const handleDateRangeChange = (range: string) => {
    setDateRange(range);
  };

  return (
    <MainLayout title="Business Intelligence - Farmanesia" description="Analisis bisnis dan performa farmasi">
      <div className="container mx-auto pb-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Business Intelligence</h1>
            <p className="text-gray-600">Analisis performa bisnis dan proyeksi penjualan</p>
          </div>
          
          <div className="flex space-x-3">
            <div className="flex bg-white rounded-md border border-gray-200 shadow-sm overflow-hidden">
              <button 
                onClick={() => handleDateRangeChange('7d')}
                className={`px-3 py-1.5 text-sm font-medium ${dateRange === '7d' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                7 Hari
              </button>
              <button 
                onClick={() => handleDateRangeChange('30d')}
                className={`px-3 py-1.5 text-sm font-medium ${dateRange === '30d' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                30 Hari
              </button>
              <button 
                onClick={() => handleDateRangeChange('90d')}
                className={`px-3 py-1.5 text-sm font-medium ${dateRange === '90d' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                90 Hari
              </button>
              <button 
                onClick={() => handleDateRangeChange('1y')}
                className={`px-3 py-1.5 text-sm font-medium ${dateRange === '1y' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                1 Tahun
              </button>
            </div>
            
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
            
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            
            <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>
        
        <Card className="border border-red-100 bg-white shadow-sm mb-6">
          <Tabs 
            defaultValue={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <div className="px-4 pt-4">
              <TabsList className="grid grid-cols-11 mb-4">
                <TabsTrigger 
                  value="dashboard"
                  className={`${
                    activeTab === "dashboard" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <PieChart className="mr-2 h-4 w-4" />
                  Dashboard
                </TabsTrigger>
                <TabsTrigger 
                  value="product"
                  className={`${
                    activeTab === "product" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Package className="mr-2 h-4 w-4" />
                  Produk
                </TabsTrigger>
                <TabsTrigger 
                  value="distributor"
                  className={`${
                    activeTab === "distributor" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Truck className="mr-2 h-4 w-4" />
                  Distributor
                </TabsTrigger>
                <TabsTrigger 
                  value="leadtime"
                  className={`${
                    activeTab === "leadtime" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Clock className="mr-2 h-4 w-4" />
                  Lead Time
                </TabsTrigger>
                <TabsTrigger 
                  value="product-distributor"
                  className={`${
                    activeTab === "product-distributor" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Link className="mr-2 h-4 w-4" />
                  Prod-Dist
                </TabsTrigger>
                <TabsTrigger 
                  value="dist-finance"
                  className={`${
                    activeTab === "dist-finance" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <BarChart className="mr-2 h-4 w-4" />
                  Fin-Dist
                </TabsTrigger>
                <TabsTrigger 
                  value="sales"
                  className={`${
                    activeTab === "sales" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <DollarSign className="mr-2 h-4 w-4" />
                  Penjualan
                </TabsTrigger>
                <TabsTrigger 
                  value="marketing"
                  className={`${
                    activeTab === "marketing" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Target className="mr-2 h-4 w-4" />
                  Marketing
                </TabsTrigger>
                <TabsTrigger 
                  value="customer"
                  className={`${
                    activeTab === "customer" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Pelanggan
                </TabsTrigger>
                <TabsTrigger 
                  value="clv"
                  className={`${
                    activeTab === "clv" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <DollarSign className="mr-2 h-4 w-4" />
                  CLV
                </TabsTrigger>
                <TabsTrigger 
                  value="churn"
                  className={`${
                    activeTab === "churn" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <ArrowUpDown className="mr-2 h-4 w-4" />
                  Churn
                </TabsTrigger>
                <TabsTrigger 
                  value="inventory"
                  className={`${
                    activeTab === "inventory" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <BarChart4 className="mr-2 h-4 w-4" />
                  Inventori
                </TabsTrigger>
                <TabsTrigger 
                  value="employee"
                  className={`${
                    activeTab === "employee" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Karyawan
                </TabsTrigger>
                <TabsTrigger 
                  value="projection"
                  className={`${
                    activeTab === "projection" 
                      ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                      : "bg-white hover:bg-red-50 hover:text-red-600"
                  }`}
                >
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Proyeksi
                </TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="dashboard">
              <DashboardSummary dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="product">
              <ProductAnalysis dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="distributor">
              <DistributorAnalysis dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="leadtime">
              <LeadTimeAnalysis dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="product-distributor">
              <ProductDistributorAnalysis dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="dist-finance">
              <FinancialDistributorAnalysis dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="sales">
              <SalesTrendsChart dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="marketing">
              <MarketingPerformance dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="customer">
              <CustomerSegmentationAnalysis dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="clv">
              <CustomerLifetimeValue dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="churn">
              <CustomerChurnAnalysis dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="projection">
              <SalesForecastAnalysis dateRange={dateRange} />
            </TabsContent>
            
            <TabsContent value="inventory">
              <div className="p-4">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Analisis Pergerakan Stok & Inventori</h2>
                <div className="flex items-center justify-center h-96 border border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <BarChart4 className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">Modul Analisis Inventori</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Analisis pergerakan stok, barang masuk/keluar, dan nilai inventori
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="employee">
              <div className="p-4">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Analisis Performa Karyawan</h2>
                <div className="flex items-center justify-center h-96 border border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <Users className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">Modul Performa Karyawan</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Analisis produktivitas, kehadiran, dan performa karyawan
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </MainLayout>
  );
};

export default ReportsPage;
