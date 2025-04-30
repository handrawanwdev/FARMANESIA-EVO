import React, { Component } from 'react';
import Head from 'next/head';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Button } from '@/components/ui/button';
import InventoryPageLayout from '@/modules/inventory/components/InventoryPageLayout';
import InventoryPageHeader from '@/modules/inventory/components/InventoryPageHeader';
import { formatRupiah } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

// Icons
import {
  FaChartPie,
  FaChartBar,
  FaBoxOpen,
  FaCalendarAlt,
  FaFilter,
  FaTag,
  FaSortAmountDown,
  FaWarehouse,
  FaSearch,
  FaCircle
} from 'react-icons/fa';

// Register ChartJS components
ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title
);

// Type definitions
interface StockGraphState {
  loading: boolean;
  categoryData: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor: string[];
      borderColor: string[];
      borderWidth: number;
    }[];
  };
  topProductsData: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor: string[];
      borderColor: string[];
      borderWidth: number;
    }[];
  };
  dateRange: {
    from: Date | undefined;
    to: Date | undefined;
  };
  selectedBranch: string;
  selectedTab: string;
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stockQuantity: number;
  totalValue: number;
}

interface CategoryPurchase {
  category: string;
  totalPurchase: number;
  percentageOfTotal: number;
}

class StockGraphPage extends Component<{}, StockGraphState> {
  constructor(props: {}) {
    super(props);
    
    // Initialize state
    this.state = {
      loading: true,
      categoryData: {
        labels: [],
        datasets: [{
          label: 'Nilai Pembelian per Kategori',
          data: [],
          backgroundColor: [],
          borderColor: [],
          borderWidth: 1
        }]
      },
      topProductsData: {
        labels: [],
        datasets: [{
          label: 'Nilai Stok',
          data: [],
          backgroundColor: [],
          borderColor: [],
          borderWidth: 1
        }]
      },
      dateRange: {
        from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
        to: new Date()
      },
      selectedBranch: 'all',
      selectedTab: 'category'
    };
  }

  componentDidMount() {
    // Fetch data when component mounts
    this.fetchStockData();
  }

  // Fetch stock data from database
  fetchStockData = async () => {
    this.setState({ loading: true });
    
    try {
      // Here you would normally fetch data from your API
      // For now, we'll use mock data
      
      // Simulate API loading time
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Generate mock category purchase data
      const categoryPurchases = this.getMockCategoryPurchaseData();
      
      // Generate mock top products by stock value
      const topProducts = this.getMockTopProductsData();
      
      // Process category data for pie chart
      const categoryColors = this.generateCategoryColors(categoryPurchases.length);
      
      const categoryData = {
        labels: categoryPurchases.map(item => item.category),
        datasets: [{
          label: 'Nilai Pembelian per Kategori',
          data: categoryPurchases.map(item => item.totalPurchase),
          backgroundColor: categoryColors.backgroundColors,
          borderColor: categoryColors.borderColors,
          borderWidth: 1
        }]
      };
      
      // Process top products data for bar chart
      const topProductsData = {
        labels: topProducts.map(product => product.name),
        datasets: [{
          label: 'Nilai Stok (Rupiah)',
          data: topProducts.map(product => product.totalValue),
          backgroundColor: 'rgba(239, 68, 68, 0.7)', // red-500 with transparency
          borderColor: 'rgba(239, 68, 68, 1)', // red-500
          borderWidth: 1
        }]
      };
      
      this.setState({
        categoryData,
        topProductsData,
        loading: false
      });
      
    } catch (error) {
      console.error('Error fetching stock data:', error);
      this.setState({ loading: false });
    }
  };

  // Handle date range change
  handleDateRangeChange = (range: { from: Date | undefined; to: Date | undefined }) => {
    this.setState({ dateRange: range }, this.fetchStockData);
  };

  // Handle branch selection change
  handleBranchChange = (value: string) => {
    this.setState({ selectedBranch: value }, this.fetchStockData);
  };

  // Handle tab change
  handleTabChange = (value: string) => {
    this.setState({ selectedTab: value });
  };

  // Generate a gradient of red-orange colors for categories
  generateCategoryColors = (count: number) => {
    const backgroundColors: string[] = [];
    const borderColors: string[] = [];
    
    // Base red and orange colors
    const redBase = [239, 68, 68]; // red-500
    const orangeBase = [249, 115, 22]; // orange-500
    
    for (let i = 0; i < count; i++) {
      // Create a gradient between red and orange based on position
      const ratio = i / (count - 1 || 1);
      
      const r = Math.round(redBase[0] * (1 - ratio) + orangeBase[0] * ratio);
      const g = Math.round(redBase[1] * (1 - ratio) + orangeBase[1] * ratio);
      const b = Math.round(redBase[2] * (1 - ratio) + orangeBase[2] * ratio);
      
      // Add transparency for background
      backgroundColors.push(`rgba(${r}, ${g}, ${b}, 0.7)`);
      // Solid color for border
      borderColors.push(`rgba(${r}, ${g}, ${b}, 1)`);
    }
    
    return { backgroundColors, borderColors };
  };

  // Generate mock data for testing
  getMockCategoryPurchaseData = (): CategoryPurchase[] => {
    const categories = [
      { category: 'Analgesik', totalPurchase: 15750000, percentageOfTotal: 22.5 },
      { category: 'Antibiotik', totalPurchase: 21450000, percentageOfTotal: 30.64 },
      { category: 'Vitamin', totalPurchase: 12345000, percentageOfTotal: 17.64 },
      { category: 'Antihistamin', totalPurchase: 8542000, percentageOfTotal: 12.2 },
      { category: 'Saluran Cerna', totalPurchase: 5980000, percentageOfTotal: 8.54 },
      { category: 'Kortikosteroid', totalPurchase: 3450000, percentageOfTotal: 4.93 },
      { category: 'Kardiovaskular', totalPurchase: 2480000, percentageOfTotal: 3.54 }
    ];
    
    // Apply filtering based on date range if needed
    // This would normally happen in the backend
    
    return categories;
  };

  getMockTopProductsData = (): Product[] => {
    const products = [
      { id: '1', name: 'Paracetamol 500mg', category: 'Analgesik', price: 10000, cost: 8000, stockQuantity: 350, totalValue: 2800000 },
      { id: '2', name: 'Amoxicillin 500mg', category: 'Antibiotik', price: 25000, cost: 20000, stockQuantity: 125, totalValue: 2500000 },
      { id: '3', name: 'Vitamin C 1000mg', category: 'Vitamin', price: 5000, cost: 3500, stockQuantity: 680, totalValue: 2380000 },
      { id: '4', name: 'Cefixime 200mg', category: 'Antibiotik', price: 35000, cost: 28000, stockQuantity: 80, totalValue: 2240000 },
      { id: '5', name: 'Ciprofloxacin 500mg', category: 'Antibiotik', price: 18000, cost: 14000, stockQuantity: 145, totalValue: 2030000 },
      { id: '6', name: 'Amlodipine 10mg', category: 'Kardiovaskular', price: 12000, cost: 9500, stockQuantity: 210, totalValue: 1995000 },
      { id: '7', name: 'Lansoprazole 30mg', category: 'Saluran Cerna', price: 15000, cost: 11000, stockQuantity: 170, totalValue: 1870000 },
      { id: '8', name: 'Ibuprofen 400mg', category: 'Analgesik', price: 8000, cost: 6000, stockQuantity: 290, totalValue: 1740000 },
      { id: '9', name: 'Loratadine 10mg', category: 'Antihistamin', price: 15000, cost: 11500, stockQuantity: 145, totalValue: 1667500 },
      { id: '10', name: 'Dexamethasone 0.5mg', category: 'Kortikosteroid', price: 14000, cost: 10000, stockQuantity: 160, totalValue: 1600000 }
    ];
    
    // Sort by total value (stock quantity * cost)
    return products
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 10); // Get top 10
  };

  render() {
    const { loading, categoryData, topProductsData, dateRange, selectedBranch, selectedTab } = this.state;
    
    // Chart options
    const pieChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right' as const,
          labels: {
            boxWidth: 15,
            font: {
              size: 12
            }
          }
        },
        title: {
          display: true,
          text: 'Pembelian Produk Berdasarkan Kategori',
          font: {
            size: 16,
            weight: 'bold' as const
          }
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const label = context.label || '';
              const value = context.raw || 0;
              const formattedValue = formatRupiah(value);
              return `${label}: ${formattedValue}`;
            }
          }
        }
      }
    };
    
    const barChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y' as const,
      plugins: {
        legend: {
          position: 'top' as const,
        },
        title: {
          display: true,
          text: 'Top 10 Produk Berdasarkan Nilai Stok',
          font: {
            size: 16,
            weight: 'bold' as const
          }
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const label = context.dataset.label || '';
              const value = context.raw || 0;
              const formattedValue = formatRupiah(value);
              return `${label}: ${formattedValue}`;
            }
          }
        }
      },
      scales: {
        x: {
          ticks: {
            callback: function(value: any) {
              return formatRupiah(value);
            }
          }
        }
      }
    };
    
    return (
      <InventoryPageLayout title="Grafik Stok Inventaris">
        <InventoryPageHeader 
          title="Grafik Stok" 
          description="Visualisasi stok produk berdasarkan kategori dan nilai"
          icon={<FaChartBar className="h-6 w-6 text-red-500" />} 
        />
        
        <div className="space-y-6">
          {/* Filters Section */}
          <Card className="border-red-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <FaFilter className="h-4 w-4 text-red-500" />
                Filter Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="date-range">Rentang Tanggal</Label>
                  <DateRangePicker
                    from={dateRange.from}
                    to={dateRange.to}
                    onSelect={this.handleDateRangeChange}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="branch">Cabang</Label>
                  <Select
                    value={selectedBranch}
                    onValueChange={this.handleBranchChange}
                  >
                    <SelectTrigger id="branch" className="w-full">
                      <SelectValue placeholder="Pilih Cabang" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Cabang</SelectItem>
                      <SelectItem value="branch-001">Farmanesia Pusat</SelectItem>
                      <SelectItem value="branch-002">Farmanesia Bandung</SelectItem>
                      <SelectItem value="branch-003">Farmanesia Surabaya</SelectItem>
                      <SelectItem value="branch-004">Farmanesia Medan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Tabs */}
          <Tabs defaultValue="category" value={selectedTab} onValueChange={this.handleTabChange} className="w-full">
            <TabsList className="grid grid-cols-2 mb-6 bg-red-50">
              <TabsTrigger value="category" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white">
                <FaChartPie className="h-4 w-4 mr-2" />
                Kategori
              </TabsTrigger>
              <TabsTrigger value="products" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white">
                <FaChartBar className="h-4 w-4 mr-2" />
                Top Produk
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="category" className="mt-0">
              <Card className="border-red-200">
                <CardHeader className="bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
                  <CardTitle className="text-xl font-semibold">
                    Pembelian Produk Berdasarkan Kategori
                  </CardTitle>
                  <CardDescription className="text-gray-100">
                    Visualisasi distribusi pembelian produk berdasarkan kategori
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[400px] w-full">
                    {loading ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="space-y-4 w-full">
                          <Skeleton className="h-[400px] w-full rounded-lg" />
                        </div>
                      </div>
                    ) : (
                      <Pie data={categoryData} options={pieChartOptions} />
                    )}
                  </div>
                  
                  <div className="mt-6 space-y-4">
                    <h3 className="text-lg font-medium">Detail Pembelian per Kategori</h3>
                    <div className="overflow-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-red-50">
                          <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Nilai Pembelian</th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Persentase</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {loading ? (
                            Array(5).fill(0).map((_, index) => (
                              <tr key={`skeleton-${index}`}>
                                <td className="px-6 py-4 whitespace-nowrap"><Skeleton className="h-4 w-32" /></td>
                                <td className="px-6 py-4 whitespace-nowrap text-right"><Skeleton className="h-4 w-24 ml-auto" /></td>
                                <td className="px-6 py-4 whitespace-nowrap text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                              </tr>
                            ))
                          ) : (
                            this.getMockCategoryPurchaseData().map((category, index) => (
                              <tr key={index}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <FaCircle 
                                      className="mr-2 h-3 w-3" 
                                      style={{ color: categoryData.datasets[0].backgroundColor[index] }} 
                                    />
                                    {category.category}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900 font-medium">
                                  {formatRupiah(category.totalPurchase)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900">
                                  {category.percentageOfTotal.toFixed(2)}%
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="products" className="mt-0">
              <Card className="border-red-200">
                <CardHeader className="bg-gradient-to-r from-red-500 to-orange-400 text-white rounded-t-lg">
                  <CardTitle className="text-xl font-semibold">
                    Top 10 Produk Berdasarkan Nilai Stok
                  </CardTitle>
                  <CardDescription className="text-gray-100">
                    Produk dengan nilai stok tertinggi (harga beli × kuantitas)
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[500px] w-full">
                    {loading ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="space-y-4 w-full">
                          <Skeleton className="h-[500px] w-full rounded-lg" />
                        </div>
                      </div>
                    ) : (
                      <Bar data={topProductsData} options={barChartOptions} />
                    )}
                  </div>
                  
                  <div className="mt-6 space-y-4">
                    <h3 className="text-lg font-medium">Detail Top 10 Produk</h3>
                    <div className="overflow-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-red-50">
                          <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produk</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Harga Beli</th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Stok</th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Nilai Total</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {loading ? (
                            Array(10).fill(0).map((_, index) => (
                              <tr key={`skeleton-${index}`}>
                                <td className="px-6 py-4 whitespace-nowrap"><Skeleton className="h-4 w-40" /></td>
                                <td className="px-6 py-4 whitespace-nowrap"><Skeleton className="h-4 w-28" /></td>
                                <td className="px-6 py-4 whitespace-nowrap text-right"><Skeleton className="h-4 w-24 ml-auto" /></td>
                                <td className="px-6 py-4 whitespace-nowrap text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                                <td className="px-6 py-4 whitespace-nowrap text-right"><Skeleton className="h-4 w-24 ml-auto" /></td>
                              </tr>
                            ))
                          ) : (
                            this.getMockTopProductsData().map((product) => (
                              <tr key={product.id}>
                                <td className="px-6 py-4 whitespace-nowrap">{product.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{product.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                  {formatRupiah(product.cost)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                  {product.stockQuantity}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right font-medium">
                                  {formatRupiah(product.totalValue)}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </InventoryPageLayout>
    );
  }
}

export default StockGraphPage;
