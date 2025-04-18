import React, { useState, useEffect } from 'react';
import { 
  FaWallet, FaCalendarAlt, FaArrowUp, FaArrowDown, 
  FaBuilding, FaChartPie, FaTags, FaTruckLoading,
  FaFileInvoiceDollar, FaMoneyBillWave, FaExclamationTriangle, FaCreditCard,
  FaFileExport, FaFilePdf, FaFileExcel, FaFileCsv, FaFilter, FaSearch,
  FaArrowRight
} from 'react-icons/fa';
import Link from 'next/link';
import FinanceLayout from '@/components/layouts/FinanceLayout';
import { formatRupiah, exportToExcel, exportToCSV, exportToPDF } from '@/utils/exportUtils';
import axios from 'axios';
import dynamic from 'next/dynamic';

// Import ApexCharts secara dinamis karena ini adalah library client-side
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

// Type definitions
interface FinancialData {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  cashOnHand: number;
  accountsReceivable: number;
  accountsPayable: number;
  assetValue: number;
  inventoryValue: number;
}

interface InvoiceDebtData {
  totalUnpaid: number;
  overdueInvoices: number;
  upcomingDue: number;
  totalInvoices: number;
  overdueCount: number;
  criticalOverdue: number;
}

interface PartialPayment {
  id: string;
  supplier: string;
  total: number;
  paid: number;
  percentage: number;
  dueDate: string;
}

interface Branch {
  id: string;
  name: string;
}

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: string;
  category: string;
}

// Custom UI Components
const Modal: React.FC<{
  show: boolean;
  onHide: () => void;
  title: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}> = ({ show, onHide, title, children, footer }) => {
  if (!show) return null;
  
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="px-4 py-3 bg-gradient-to-r from-red-500 to-orange-500">
          <h3 className="text-lg font-medium text-white">{title}</h3>
        </div>
        <div className="p-4">
          {children}
        </div>
        <div className="px-4 py-3 flex justify-end space-x-2 border-t border-gray-200">
          {footer}
        </div>
      </div>
    </div>
  );
};

const Button: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  className?: string;
}> = ({ 
  children, 
  onClick, 
  variant = 'primary',
  className = ''
}) => {
  const baseClasses = "px-4 py-2 rounded-md text-white font-medium flex items-center justify-center";
  const variantClasses = variant === 'primary' 
    ? "bg-gradient-to-r from-red-500 to-orange-500" 
    : "bg-gray-500";
  
  return (
    <button
      className={`${baseClasses} ${variantClasses} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

const Alert: React.FC<{
  variant: string;
  children: React.ReactNode;
}> = ({ variant, children }) => {
  const bgColor = variant === 'danger' ? 'bg-red-100 border-red-400 text-red-700' : 'bg-blue-100 border-blue-400 text-blue-700';
  
  return (
    <div className={`${bgColor} px-4 py-3 rounded relative border`}>
      {children}
    </div>
  );
};

const Spinner: React.FC<{
  animation: string;
  variant: string;
}> = ({ animation, variant }) => {
  const colorClass = variant === 'danger' ? 'text-red-500' : 'text-blue-500';
  
  return (
    <div className={`animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 ${colorClass}`}></div>
  );
};

const FinanceDashboardPage: React.FC = () => {
  // State for filters
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [period, setPeriod] = useState('month');
  const [branch, setBranch] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for export
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportType, setExportType] = useState('');
  
  // State for data
  const [financialData, setFinancialData] = useState<FinancialData>({
    totalIncome: 168750000,
    totalExpenses: 72500000,
    netProfit: 96250000,
    cashOnHand: 83450000,
    accountsReceivable: 45200000,
    accountsPayable: 32800000,
    assetValue: 120500000,
    inventoryValue: 95750000
  });

  const [invoiceDebtData, setInvoiceDebtData] = useState<InvoiceDebtData>({
    totalUnpaid: 87250000,
    overdueInvoices: 42380000,
    upcomingDue: 44870000,
    totalInvoices: 23,
    overdueCount: 8,
    criticalOverdue: 3
  });
  
  const [partialPaymentData, setPartialPaymentData] = useState<PartialPayment[]>([
    { id: 'inv1', supplier: 'PT Farmasi Utama', total: 35000000, paid: 21000000, percentage: 60, dueDate: '25 Apr 2025' },
    { id: 'inv2', supplier: 'PT Medika Sejahtera', total: 24500000, paid: 12250000, percentage: 50, dueDate: '30 Apr 2025' },
    { id: 'inv3', supplier: 'PT Alkes Indonesia', total: 18750000, paid: 9375000, percentage: 50, dueDate: '05 May 2025' },
    { id: 'inv4', supplier: 'PT Kimia Farma', total: 31250000, paid: 7812500, percentage: 25, dueDate: '12 May 2025' }
  ]);
  
  const [branches, setBranches] = useState<Branch[]>([
    { id: 'branch1', name: 'Cabang Pusat' },
    { id: 'branch2', name: 'Cabang Timur' },
    { id: 'branch3', name: 'Cabang Barat' }
  ]);
  
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([
    { id: 'tr1', date: '16 Apr 2025', description: 'Penjualan Obat', amount: 5270000, type: 'income', category: 'Penjualan' },
    { id: 'tr2', date: '15 Apr 2025', description: 'Pembayaran Supplier', amount: 12350000, type: 'expense', category: 'Supplier' },
    { id: 'tr3', date: '15 Apr 2025', description: 'Konsultasi Pasien', amount: 1750000, type: 'income', category: 'Jasa' },
  ]);

  // Fetch finance summary data
  const fetchFinanceSummary = async () => {
    try {
      setLoading(true);
      setError('');
      
      const tenantId = 'default'; // In production this would come from the session
      const response = await axios.get(`/api/finance/summary?period=${period}&branch=${branch}&tenantId=${tenantId}`);
      
      if (response.data) {
        setFinancialData(response.data.financialData);
        setInvoiceDebtData(response.data.invoiceDebtData);
        setPartialPaymentData(response.data.partialPaymentData);
        setBranches(response.data.branches || branches);
        setRecentTransactions(response.data.recentTransactions || recentTransactions);
      }
    } catch (err) {
      console.error('Error fetching finance summary:', err);
      setError('Gagal memuat data keuangan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle period change
  const handlePeriodChange = (newPeriod: string) => {
    setPeriod(newPeriod);
    setSelectedPeriod(newPeriod);
  };
  
  // Handle branch change
  const handleBranchChange = (newBranch: string) => {
    setBranch(newBranch);
  };

  // Export functions
  const handleExport = (type: string) => {
    setExportType(type);
    setShowExportModal(true);
  };
  
  const confirmExport = () => {
    const fileName = `FARMANESIA_Finance_Dashboard_${new Date().toISOString().split('T')[0]}`;
    
    try {
      switch(exportType) {
        case 'excel': 
          // Prepare data for export
          const excelData = [
            { label: 'Total Pendapatan', value: financialData.totalIncome },
            { label: 'Total Pengeluaran', value: financialData.totalExpenses },
            { label: 'Laba Bersih', value: financialData.netProfit },
            { label: 'Kas', value: financialData.cashOnHand },
            { label: 'Piutang', value: financialData.accountsReceivable },
            { label: 'Hutang', value: financialData.accountsPayable },
          ];
          exportToExcel(excelData, fileName, 'Dashboard Keuangan');
          break;
          
        case 'csv':
          // Prepare data for CSV export
          const csvData = [
            { Kategori: 'Total Pendapatan', Nilai: formatRupiah(financialData.totalIncome) },
            { Kategori: 'Total Pengeluaran', Nilai: formatRupiah(financialData.totalExpenses) },
            { Kategori: 'Laba Bersih', Nilai: formatRupiah(financialData.netProfit) },
            { Kategori: 'Kas', Nilai: formatRupiah(financialData.cashOnHand) },
            { Kategori: 'Piutang', Nilai: formatRupiah(financialData.accountsReceivable) },
            { Kategori: 'Hutang', Nilai: formatRupiah(financialData.accountsPayable) },
          ];
          exportToCSV(csvData, fileName);
          break;
          
        case 'pdf':
          // Prepare data for PDF export
          const pdfData = [
            { kategori: 'Total Pendapatan', nilai: financialData.totalIncome },
            { kategori: 'Total Pengeluaran', nilai: financialData.totalExpenses },
            { kategori: 'Laba Bersih', nilai: financialData.netProfit },
            { kategori: 'Kas', nilai: financialData.cashOnHand },
            { kategori: 'Piutang', nilai: financialData.accountsReceivable },
            { kategori: 'Hutang', nilai: financialData.accountsPayable },
          ];
          
          exportToPDF(pdfData, {
            title: 'Laporan Dashboard Keuangan FARMANESIA',
            fileName,
            columns: ['kategori', 'nilai'],
            columnLabels: ['Kategori', 'Nilai (Rp)'],
            orientation: 'portrait'
          });
          break;
      }
      
      setShowExportModal(false);
    } catch (error) {
      console.error('Error exporting data:', error);
      setError('Gagal mengekspor data. Silakan coba lagi.');
    }
  };
  
  // Load data when component mounts and filters change
  useEffect(() => {
    fetchFinanceSummary();
  }, [period, branch]);
  
  // Export modal component
  const ExportModal = () => (
    <Modal 
      show={showExportModal} 
      onHide={() => setShowExportModal(false)}
      title="Konfirmasi Export Data"
      footer={
        <>
          <Button 
            variant="secondary" 
            onClick={() => setShowExportModal(false)}
          >
            Batal
          </Button>
          <Button 
            onClick={confirmExport}
          >
            Export
          </Button>
        </>
      }
    >
      <p>Anda akan mengekspor data dashboard keuangan dalam format <strong>{exportType === 'excel' ? 'Excel' : exportType === 'csv' ? 'CSV' : 'PDF'}</strong>.</p>
      <p>Pastikan data yang ditampilkan sudah sesuai dengan periode dan cabang yang dipilih.</p>
    </Modal>
  );

  // Loading state
  if (loading && !error) {
    return (
      <FinanceLayout activeModule="/finance">
        <div className="flex items-center justify-center h-screen">
          <Spinner animation="border" variant="danger" />
          <span className="ml-2 text-red-500">Memuat data keuangan...</span>
        </div>
      </FinanceLayout>
    );
  }
  
  // Error state
  if (error) {
    return (
      <FinanceLayout activeModule="/finance">
        <div className="container mx-auto px-4 py-6">
          <Alert variant="danger">
            <div className="flex items-center">
              <FaExclamationTriangle className="mr-2" />
              <span>{error}</span>
            </div>
            <div className="mt-2">
              <Button 
                onClick={fetchFinanceSummary} 
              >
                Coba Lagi
              </Button>
            </div>
          </Alert>
        </div>
      </FinanceLayout>
    );
  }

  return (
    <FinanceLayout activeModule="/finance">
      {/* Export Modal */}
      <ExportModal />
      
      <div className="container mx-auto px-4 py-6">
        {/* Filter Control */}
        <div className="flex flex-wrap items-center justify-between mb-6 bg-white p-4 rounded-lg shadow">
          <div className="flex items-center flex-wrap">
            <div className="mr-6 mb-2 sm:mb-0">
              <label className="block text-sm font-medium text-gray-700 mb-1">Periode</label>
              <div className="relative">
                <select
                  value={selectedPeriod}
                  onChange={(e) => handlePeriodChange(e.target.value)}
                  className="block w-full py-2 pl-3 pr-10 text-base border border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 rounded-md"
                >
                  <option value="today">Hari Ini</option>
                  <option value="week">Minggu Ini</option>
                  <option value="month">Bulan Ini</option>
                  <option value="quarter">Kuartal Ini</option>
                  <option value="year">Tahun Ini</option>
                </select>
              </div>
            </div>
            <div className="mb-2 sm:mb-0">
              <label className="block text-sm font-medium text-gray-700 mb-1">Cabang</label>
              <div className="relative">
                <select
                  value={branch}
                  onChange={(e) => handleBranchChange(e.target.value)}
                  className="block w-full py-2 pl-3 pr-10 text-base border border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 rounded-md"
                >
                  <option value="all">Semua Cabang</option>
                  {branches.map((branchItem) => (
                    <option key={branchItem.id} value={branchItem.id}>
                      {branchItem.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center">
            <div className="relative group mr-2">
              <button
                type="button"
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-md flex items-center"
                onClick={() => setShowExportModal(true)}
              >
                <FaFileExport className="mr-2" />
                Export
              </button>
            </div>
            <button 
              onClick={fetchFinanceSummary}
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-md flex items-center"
            >
              <FaFilter className="mr-2" />
              Terapkan Filter
            </button>
          </div>
        </div>

        {/* Financial Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Total Income */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-red-100 p-3 rounded-full">
                <FaArrowUp className="text-red-500 text-xl" />
              </div>
              <span className="text-gray-500 font-medium">Total Pendapatan</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {formatRupiah(financialData.totalIncome)}
            </div>
            <div className="flex items-center text-green-500">
              <FaArrowUp className="mr-1" />
              <span>12.5% dari bulan lalu</span>
            </div>
          </div>
          
          {/* Total Expenses */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-orange-100 p-3 rounded-full">
                <FaArrowDown className="text-orange-500 text-xl" />
              </div>
              <span className="text-gray-500 font-medium">Total Pengeluaran</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {formatRupiah(financialData.totalExpenses)}
            </div>
            <div className="flex items-center text-red-500">
              <FaArrowUp className="mr-1" />
              <span>7.8% dari bulan lalu</span>
            </div>
          </div>
          
          {/* Net Profit */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 p-3 rounded-full">
                <FaWallet className="text-green-500 text-xl" />
              </div>
              <span className="text-gray-500 font-medium">Laba Bersih</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {formatRupiah(financialData.netProfit)}
            </div>
            <div className="flex items-center text-green-500">
              <FaArrowUp className="mr-1" />
              <span>15.3% dari bulan lalu</span>
            </div>
          </div>
        </div>

        {/* Gridview cards untuk kas, piutang, hutang, aset, dan inventory telah dihapus sesuai permintaan */}

        {/* Financial Distribution Chart Card */}
        <div className="bg-white rounded-lg shadow-md p-5 mb-6">
          {/* Header dengan gradient merah-oranye */}
          <div className="border-l-4 border-gradient-to-r from-red-500 to-orange-500 pl-3 mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Distribusi Keuangan</h2>
            <p className="text-sm text-gray-500">Perbandingan hutang, piutang, aset, dan inventory</p>
          </div>
          
          {/* 4 Stats Cards di Bagian Atas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div className="p-3 rounded-lg bg-gradient-to-br from-red-50 to-red-100 border border-red-200">
              <div className="flex items-center">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center mr-2">
                  <FaCreditCard className="text-white text-xs" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-500">Hutang</div>
                  <div className="text-sm font-bold text-gray-800">
                    {Math.round(financialData.accountsPayable / (financialData.accountsPayable + financialData.accountsReceivable + financialData.assetValue + financialData.inventoryValue) * 100)}%
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-3 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
              <div className="flex items-center">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-purple-400 to-purple-500 flex items-center justify-center mr-2">
                  <FaFileInvoiceDollar className="text-white text-xs" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-500">Piutang</div>
                  <div className="text-sm font-bold text-gray-800">
                    {Math.round(financialData.accountsReceivable / (financialData.accountsPayable + financialData.accountsReceivable + financialData.assetValue + financialData.inventoryValue) * 100)}%
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
              <div className="flex items-center">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-green-400 to-green-500 flex items-center justify-center mr-2">
                  <FaBuilding className="text-white text-xs" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-500">Aset</div>
                  <div className="text-sm font-bold text-gray-800">
                    {Math.round(financialData.assetValue / (financialData.accountsPayable + financialData.accountsReceivable + financialData.assetValue + financialData.inventoryValue) * 100)}%
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-3 rounded-lg bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200">
              <div className="flex items-center">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-indigo-400 to-indigo-500 flex items-center justify-center mr-2">
                  <FaTags className="text-white text-xs" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-500">Inventory</div>
                  <div className="text-sm font-bold text-gray-800">
                    {Math.round(financialData.inventoryValue / (financialData.accountsPayable + financialData.accountsReceivable + financialData.assetValue + financialData.inventoryValue) * 100)}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <div className="bg-gray-50 rounded-lg p-3">
              {/* Donut Chart */}
              <div id="pieChart" className="h-[250px] w-full flex items-center justify-center">
                {typeof window !== 'undefined' && (
                  <Chart
                    options={{
                      chart: {
                        type: 'donut',
                        fontFamily: 'Inter, sans-serif',
                        background: 'transparent',
                      },
                      labels: ['Hutang', 'Piutang', 'Aset', 'Inventory'],
                      colors: ['#ef4444', '#8b5cf6', '#10b981', '#6366f1'],
                      legend: {
                        show: false
                      },
                      dataLabels: {
                        enabled: false
                      },
                      plotOptions: {
                        pie: {
                          donut: {
                            size: '65%',
                            labels: {
                              show: true,
                              total: {
                                show: true,
                                fontSize: '16px',
                                label: 'Total',
                                formatter: () => formatRupiah(financialData.accountsPayable + financialData.accountsReceivable + financialData.assetValue + financialData.inventoryValue)
                              }
                            }
                          }
                        }
                      },
                      tooltip: {
                        y: {
                          formatter: function(value: number) {
                            return formatRupiah(value);
                          }
                        }
                      },
                    }}
                    series={[
                      financialData.accountsPayable,
                      financialData.accountsReceivable,
                      financialData.assetValue,
                      financialData.inventoryValue
                    ]}
                    type="donut"
                    width="100%"
                    height={250}
                  />
                )}
              </div>
              <div className="text-center mt-2">
                <p className="text-xs text-gray-500">Distribusi Persentase</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              {/* Bar Chart */}
              <div id="barChart" className="h-[250px] w-full flex items-center justify-center">
                {typeof window !== 'undefined' && (
                  <Chart
                    options={{
                      chart: {
                        type: 'bar',
                        fontFamily: 'Inter, sans-serif',
                        background: 'transparent',
                        toolbar: {
                          show: false
                        }
                      },
                      plotOptions: {
                        bar: {
                          horizontal: true,
                          barHeight: '60%',
                          borderRadius: 4,
                          distributed: true,
                          dataLabels: {
                            position: 'top'
                          }
                        }
                      },
                      dataLabels: {
                        enabled: true,
                        formatter: function(val: number) {
                          return formatRupiah(val);
                        },
                        style: {
                          fontSize: '10px',
                          colors: ['#222']
                        },
                        offsetX: 30
                      },
                      colors: ['#ef4444', '#8b5cf6', '#10b981', '#6366f1'],
                      xaxis: {
                        categories: ['Hutang', 'Piutang', 'Aset', 'Inventory'],
                        labels: {
                          show: false
                        },
                        axisBorder: {
                          show: false
                        },
                        axisTicks: {
                          show: false
                        }
                      },
                      yaxis: {
                        labels: {
                          style: {
                            fontSize: '11px'
                          }
                        }
                      },
                      grid: {
                        show: false
                      },
                      tooltip: {
                        enabled: true,
                        y: {
                          formatter: function(value: number) {
                            return formatRupiah(value);
                          }
                        }
                      },
                    }}
                    series={[{
                      name: 'Nilai',
                      data: [
                        financialData.accountsPayable,
                        financialData.accountsReceivable,
                        financialData.assetValue,
                        financialData.inventoryValue
                      ]
                    }]}
                    type="bar"
                    width="100%"
                    height={250}
                  />
                )}
              </div>
              <div className="text-center mt-2">
                <p className="text-xs text-gray-500">Perbandingan Nilai</p>
              </div>
            </div>
          </div>
          
          {/* Totals Footer */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-sm text-gray-500 mb-1">Total Aset & Inventory</div>
                <div className="text-lg font-bold text-gray-900">
                  {formatRupiah(financialData.assetValue + financialData.inventoryValue)}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-500 mb-1">Total Hutang & Piutang</div>
                <div className="text-lg font-bold text-gray-900">
                  {formatRupiah(financialData.accountsPayable + financialData.accountsReceivable)}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Invoice Debt Status */}
        <div className="bg-white rounded-lg shadow-md p-5 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Status Faktur</h2>
            <Link href="/finance/invoices" className="text-red-500 hover:text-red-700 font-medium flex items-center">
              <span>Lihat Semua Faktur</span>
              <FaArrowRight className="ml-1" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Faktur Belum Lunas</p>
                  <p className="text-xl font-bold text-gray-900">{formatRupiah(invoiceDebtData.totalUnpaid)}</p>
                </div>
                <div className="bg-red-100 p-3 rounded-full">
                  <FaFileInvoiceDollar className="text-red-500" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-2">Total {invoiceDebtData.totalInvoices} faktur</p>
            </div>
            
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Faktur Jatuh Tempo</p>
                  <p className="text-xl font-bold text-gray-900">{formatRupiah(invoiceDebtData.overdueInvoices)}</p>
                </div>
                <div className="bg-yellow-100 p-3 rounded-full">
                  <FaExclamationTriangle className="text-yellow-500" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-2">{invoiceDebtData.overdueCount} faktur telah jatuh tempo</p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Menunggu Jatuh Tempo</p>
                  <p className="text-xl font-bold text-gray-900">{formatRupiah(invoiceDebtData.upcomingDue)}</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <FaCalendarAlt className="text-blue-500" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-2">Akan jatuh tempo dalam 30 hari</p>
            </div>
          </div>
        </div>
        
        {/* Partial Payments */}
        <div className="bg-white rounded-lg shadow-md p-5 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Faktur Pembayaran Cicilan</h2>
          
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-50 text-gray-600 text-sm">
                <tr>
                  <th className="py-3 px-4 text-left">Faktur ID</th>
                  <th className="py-3 px-4 text-left">Supplier</th>
                  <th className="py-3 px-4 text-left">Total</th>
                  <th className="py-3 px-4 text-left">Dibayar</th>
                  <th className="py-3 px-4 text-left">Progress</th>
                  <th className="py-3 px-4 text-left">Jatuh Tempo</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {partialPaymentData.map((payment) => (
                  <tr key={payment.id} className="border-t hover:bg-gray-50">
                    <td className="py-3 px-4">{payment.id}</td>
                    <td className="py-3 px-4">{payment.supplier}</td>
                    <td className="py-3 px-4">{formatRupiah(payment.total)}</td>
                    <td className="py-3 px-4">{formatRupiah(payment.paid)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-gradient-to-r from-red-500 to-orange-500 h-2.5 rounded-full" 
                            style={{ width: `${payment.percentage}%` }}
                          ></div>
                        </div>
                        <span>{payment.percentage}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">{payment.dueDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Recent Transactions */}
        <div className="bg-white rounded-lg shadow-md p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Transaksi Terbaru</h2>
            <Link href="/finance/transactions" className="text-red-500 hover:text-red-700 font-medium flex items-center">
              <span>Lihat Semua Transaksi</span>
              <FaArrowRight className="ml-1" />
            </Link>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-50 text-gray-600 text-sm">
                <tr>
                  <th className="py-3 px-4 text-left">Tanggal</th>
                  <th className="py-3 px-4 text-left">Deskripsi</th>
                  <th className="py-3 px-4 text-left">Kategori</th>
                  <th className="py-3 px-4 text-left">Tipe</th>
                  <th className="py-3 px-4 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {recentTransactions.map((transaction) => (
                  <tr key={transaction.id} className="border-t hover:bg-gray-50">
                    <td className="py-3 px-4">{transaction.date}</td>
                    <td className="py-3 px-4">{transaction.description}</td>
                    <td className="py-3 px-4">{transaction.category}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${transaction.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {transaction.type === 'income' ? 'Pendapatan' : 'Pengeluaran'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      <span className={transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                        {transaction.type === 'income' ? '+' : '-'} {formatRupiah(transaction.amount)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </FinanceLayout>
  );
};

export default FinanceDashboardPage;
