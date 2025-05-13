import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/components/ui/use-toast";
import { useForm } from "react-hook-form";
import { 
  FaCalendarAlt, 
  FaChartLine, 
  FaExclamationTriangle, 
  FaFileInvoiceDollar, 
  FaMoneyBillWave,
  FaPlus,
  FaSync,
  FaDownload
} from "react-icons/fa";
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

// Helper function untuk format mata uang
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
};

// Tipe data untuk laporan arus kas
interface CashFlowItem {
  date: string;
  description: string;
  poNumber?: string;
  invoiceNumber?: string;
  supplierName?: string;
  amount: number;
  type: 'in' | 'out';
  category: string;
}

// Tipe data untuk laporan budget vs aktual
interface BudgetReport {
  category: string;
  budgeted: number;
  actual: number;
  variance: number;
  percentUsed: number;
}

export function FinanceReports() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('cash-flow');
  const [dateRange, setDateRange] = useState<{
    from: Date;
    to: Date;
  }>({
    from: new Date(new Date().setDate(1)), // First day of current month
    to: new Date()
  });
  const [isLoading, setIsLoading] = useState({
    cashFlow: false,
    budget: false
  });
  
  // State untuk data laporan
  const [cashFlowData, setCashFlowData] = useState<CashFlowItem[]>([]);
  const [budgetReports, setBudgetReports] = useState<BudgetReport[]>([]);
  
  // Fungsi untuk memuat data arus kas
  const loadCashFlowData = async () => {
    setIsLoading(prev => ({ ...prev, cashFlow: true }));
    
    try {
      // Format tanggal untuk API
      const fromDate = format(dateRange.from, 'yyyy-MM-dd');
      const toDate = format(dateRange.to, 'yyyy-MM-dd');
      
      const response = await fetch(`/api/finance/cash-flow?from=${fromDate}&to=${toDate}&category=purchasing`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch cash flow data');
      }
      
      const data = await response.json();
      setCashFlowData(data);
    } catch (error) {
      console.error('Error loading cash flow data:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data arus kas",
        variant: "destructive",
      });
      
      // Mock data for demonstration
      setCashFlowData([
        {
          date: "2025-05-01",
          description: "Pembayaran faktur pembelian INV/2025/001",
          poNumber: "PO/20250501/1234",
          invoiceNumber: "INV/2025/001",
          supplierName: "PT Kimia Farma",
          amount: 5000000,
          type: 'out',
          category: 'purchase-payment'
        },
        {
          date: "2025-05-03",
          description: "Pembayaran parsial faktur INV/2025/002",
          poNumber: "PO/20250503/5678",
          invoiceNumber: "INV/2025/002",
          supplierName: "PT Kalbe Farma",
          amount: 1000000,
          type: 'out',
          category: 'purchase-payment'
        },
        {
          date: "2025-05-05",
          description: "Retur pembelian PO/20250503/5678",
          poNumber: "PO/20250503/5678",
          invoiceNumber: "INV/2025/002",
          supplierName: "PT Kalbe Farma",
          amount: 250000,
          type: 'in',
          category: 'purchase-return'
        },
        {
          date: "2025-05-10",
          description: "Pembayaran faktur pembelian INV/2025/003",
          poNumber: "PO/20250505/9012",
          invoiceNumber: "INV/2025/003",
          supplierName: "PT Sanbe Farma",
          amount: 2800000,
          type: 'out',
          category: 'purchase-payment'
        }
      ]);
    } finally {
      setIsLoading(prev => ({ ...prev, cashFlow: false }));
    }
  };
  
  // Fungsi untuk memuat data laporan budget
  const loadBudgetReports = async () => {
    setIsLoading(prev => ({ ...prev, budget: true }));
    
    try {
      // Format tanggal untuk API
      const year = dateRange.from.getFullYear();
      const month = dateRange.from.getMonth() + 1;
      
      const response = await fetch(`/api/finance/budget-report?year=${year}&month=${month}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch budget reports');
      }
      
      const data = await response.json();
      setBudgetReports(data);
    } catch (error) {
      console.error('Error loading budget reports:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data laporan budget",
        variant: "destructive",
      });
      
      // Mock data for demonstration
      setBudgetReports([
        {
          category: "Obat Resep",
          budgeted: 50000000,
          actual: 45600000,
          variance: 4400000,
          percentUsed: 91.2
        },
        {
          category: "Obat Bebas",
          budgeted: 30000000,
          actual: 25600000,
          variance: 4400000,
          percentUsed: 85.3
        },
        {
          category: "Vitamin & Suplemen",
          budgeted: 20000000,
          actual: 22500000,
          variance: -2500000,
          percentUsed: 112.5
        },
        {
          category: "Alat Kesehatan",
          budgeted: 15000000,
          actual: 12300000,
          variance: 2700000,
          percentUsed: 82.0
        },
        {
          category: "Total",
          budgeted: 115000000,
          actual: 106000000,
          variance: 9000000,
          percentUsed: 92.2
        }
      ]);
    } finally {
      setIsLoading(prev => ({ ...prev, budget: false }));
    }
  };
  
  // Load data saat komponen mount dan saat dateRange berubah
  useEffect(() => {
    loadCashFlowData();
    loadBudgetReports();
  }, [dateRange]);
  
  // Filter cash flow data by type
  const outflow = cashFlowData.filter(item => item.type === 'out');
  const inflow = cashFlowData.filter(item => item.type === 'in');
  
  // Calculate totals
  const totalOutflow = outflow.reduce((sum, item) => sum + item.amount, 0);
  const totalInflow = inflow.reduce((sum, item) => sum + item.amount, 0);
  const netCashFlow = totalInflow - totalOutflow;
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">Laporan Keuangan Pembelian</h2>
        
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <FaCalendarAlt className="mr-2 h-4 w-4" />
                {format(dateRange.from, 'dd MMM yyyy', { locale: id })} - {format(dateRange.to, 'dd MMM yyyy', { locale: id })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange.from}
                selected={dateRange}
                onSelect={(range) => range && setDateRange(range)}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
          
          <Button 
            variant="outline" 
            className="border-red-200 text-red-600 hover:bg-red-50"
            onClick={() => {
              loadCashFlowData();
              loadBudgetReports();
              toast({
                title: "Data Diperbarui",
                description: "Laporan keuangan telah diperbarui",
              });
            }}
          >
            <FaSync className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          
          <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
            <FaDownload className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="cash-flow" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full md:w-auto bg-white border border-gray-200 rounded-md p-1">
          <TabsTrigger 
            value="cash-flow"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-sm"
          >
            Arus Kas Pembelian
          </TabsTrigger>
          <TabsTrigger 
            value="budget-report"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-sm"
          >
            Budget vs Aktual
          </TabsTrigger>
        </TabsList>
        
        {/* Arus Kas Pembelian */}
        <TabsContent value="cash-flow" className="mt-6">
          <Card className="border-red-100">
            <CardHeader className="pb-4 border-b border-red-100">
              <CardTitle className="flex items-center text-gray-800">
                <FaFileInvoiceDollar className="mr-2 h-5 w-5 text-red-600" />
                Laporan Arus Kas Pembelian
              </CardTitle>
              <CardDescription>
                Analisis pengeluaran dan pemasukan terkait transaksi pembelian
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              {isLoading.cashFlow ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-96 w-full" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="border-red-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Total Pengeluaran</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-red-600">{formatCurrency(totalOutflow)}</div>
                        <div className="mt-2 text-sm text-gray-500">{outflow.length} transaksi</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-red-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Total Pemasukan (Retur)</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-green-600">{formatCurrency(totalInflow)}</div>
                        <div className="mt-2 text-sm text-gray-500">{inflow.length} transaksi</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-red-100">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Arus Kas Bersih</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className={`text-2xl font-bold ${netCashFlow < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {formatCurrency(Math.abs(netCashFlow))}
                        </div>
                        <div className="flex items-center mt-2 text-sm">
                          <Badge className={netCashFlow < 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                            {netCashFlow < 0 ? 'Pengeluaran Bersih' : 'Pemasukan Bersih'}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Cash Flow Table */}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tanggal</TableHead>
                        <TableHead>Deskripsi</TableHead>
                        <TableHead>No. Faktur</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead className="text-right">Jumlah</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cashFlowData.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                            Tidak ada data arus kas untuk periode yang dipilih
                          </TableCell>
                        </TableRow>
                      ) : (
                        cashFlowData.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>{format(new Date(item.date), 'dd MMM yyyy', { locale: id })}</TableCell>
                            <TableCell className="font-medium">{item.description}</TableCell>
                            <TableCell>{item.invoiceNumber || '-'}</TableCell>
                            <TableCell>{item.supplierName || '-'}</TableCell>
                            <TableCell>
                              <Badge 
                                className={
                                  item.category === 'purchase-payment' 
                                    ? 'bg-red-100 text-red-800'
                                    : item.category === 'purchase-return'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-blue-100 text-blue-800'
                                }
                              >
                                {item.category === 'purchase-payment' 
                                  ? 'Pembayaran' 
                                  : item.category === 'purchase-return'
                                  ? 'Retur'
                                  : 'Lainnya'}
                              </Badge>
                            </TableCell>
                            <TableCell className={`text-right font-medium ${item.type === 'out' ? 'text-red-600' : 'text-green-600'}`}>
                              {item.type === 'out' ? '-' : '+'}{formatCurrency(item.amount)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
            
            <CardFooter className="border-t border-red-100 pt-4 flex justify-between">
              <div className="text-sm text-gray-500">
                Periode: {format(dateRange.from, 'dd MMM yyyy', { locale: id })} - {format(dateRange.to, 'dd MMM yyyy', { locale: id })}
              </div>
              
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                <FaDownload className="mr-2 h-4 w-4" />
                Ekspor Laporan
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Budget vs Aktual */}
        <TabsContent value="budget-report" className="mt-6">
          <Card className="border-red-100">
            <CardHeader className="pb-4 border-b border-red-100">
              <CardTitle className="flex items-center text-gray-800">
                <FaMoneyBillWave className="mr-2 h-5 w-5 text-red-600" />
                Laporan Budget vs Aktual
              </CardTitle>
              <CardDescription>
                Perbandingan budget dan pengeluaran aktual per kategori pembelian
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              {isLoading.budget ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-96 w-full" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Budget Summary */}
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 rounded-md p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-medium text-gray-800">Ringkasan Budget</h3>
                        <p className="text-gray-500">Periode: {format(dateRange.from, 'MMMM yyyy', { locale: id })}</p>
                      </div>
                      
                      <div>
                        <div className="text-sm text-gray-500 mb-1">Penggunaan Budget</div>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={budgetReports.find(r => r.category === 'Total')?.percentUsed || 0} 
                            className="w-40 h-2 bg-red-100" 
                            indicatorClassName="bg-gradient-to-r from-red-600 to-orange-500" 
                          />
                          <span className="text-sm font-medium">
                            {budgetReports.find(r => r.category === 'Total')?.percentUsed.toFixed(1) || 0}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Budget table */}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Kategori</TableHead>
                        <TableHead className="text-right">Budget</TableHead>
                        <TableHead className="text-right">Aktual</TableHead>
                        <TableHead className="text-right">Selisih</TableHead>
                        <TableHead>Penggunaan</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {budgetReports.map((report, index) => (
                        <TableRow key={index} className={report.category === 'Total' ? 'font-medium bg-gray-50' : ''}>
                          <TableCell>{report.category}</TableCell>
                          <TableCell className="text-right">{formatCurrency(report.budgeted)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(report.actual)}</TableCell>
                          <TableCell className={`text-right ${report.variance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {report.variance < 0 ? '-' : ''}{formatCurrency(Math.abs(report.variance))}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress 
                                value={report.percentUsed} 
                                className="w-24 h-2 bg-red-100" 
                                indicatorClassName={`${
                                  report.percentUsed > 100 
                                    ? 'bg-red-600' 
                                    : report.percentUsed > 85 
                                    ? 'bg-amber-500' 
                                    : 'bg-green-600'
                                }`} 
                              />
                              <span className="text-sm">{report.percentUsed.toFixed(1)}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={
                                report.percentUsed > 100 
                                  ? 'bg-red-100 text-red-800'
                                  : report.percentUsed > 85 
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-green-100 text-green-800'
                              }
                            >
                              {report.percentUsed > 100 
                                ? 'Over Budget' 
                                : report.percentUsed > 85 
                                ? 'Mendekati Limit'
                                : 'Dalam Budget'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  
                  {/* Alert jika ada yang overbudget */}
                  {budgetReports.some(r => r.percentUsed > 100 && r.category !== 'Total') && (
                    <Alert className="bg-red-50 border-red-200 text-red-800">
                      <FaExclamationTriangle className="h-4 w-4" />
                      <AlertTitle>Peringatan Budget</AlertTitle>
                      <AlertDescription>
                        Beberapa kategori telah melebihi budget yang dialokasikan. Silakan tinjau pengeluaran Anda.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
            
            <CardFooter className="border-t border-red-100 pt-4 flex justify-between">
              <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <FaPlus className="mr-2 h-4 w-4" />
                Atur Budget Baru
              </Button>
              
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                <FaDownload className="mr-2 h-4 w-4" />
                Ekspor Laporan
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
