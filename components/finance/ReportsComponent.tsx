import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import { 
  getReports,
  exportReports,
  ReportParams
} from '../../services/reportsService';
import { useAuth } from '../../hooks/useAuth';
import {
  IncomeStatement,
  BalanceSheet,
  CashFlow,
  TaxSummary,
  ReportData,
  PaginatedResponse
} from '../../pages/api/finance/reports';

// Lazy load report display components for better performance
const IncomeStatementDisplay = React.lazy(() => import('./ReportDisplays').then(module => ({ default: module.IncomeStatementDisplay })));
const BalanceSheetDisplay = React.lazy(() => import('./ReportDisplays').then(module => ({ default: module.BalanceSheetDisplay })));
const CashFlowDisplay = React.lazy(() => import('./ReportDisplays').then(module => ({ default: module.CashFlowDisplay })));
const TaxSummaryDisplay = React.lazy(() => import('./ReportDisplays').then(module => ({ default: module.TaxSummaryDisplay })));
const AllReportsDisplay = React.lazy(() => import('./ReportDisplays').then(module => ({ default: module.AllReportsDisplay })));

// Component Props
interface ReportsComponentProps {
  initialData?: any;
}

// Filter Form States
interface FilterState {
  type: 'income-statement' | 'balance-sheet' | 'cash-flow' | 'tax' | 'all';
  period: string;
  year: string;
  month: string;
  quarter: string;
  branchId: string;
}

const ReportsComponent: React.FC<ReportsComponentProps> = ({ initialData }) => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  // States
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  
  // Filter states
  const [filters, setFilters] = useState<FilterState>({
    type: 'income-statement',
    period: 'Jan 2025 - Mar 2025',
    year: '2025',
    month: '3',
    quarter: '1',
    branchId: 'all'
  });
  
  // Period options
  const periodOptions = [
    { label: 'Q1 2025 (Jan-Mar)', value: 'Jan 2025 - Mar 2025' },
    { label: 'Q2 2025 (Apr-Jun)', value: 'Apr 2025 - Jun 2025' },
    { label: 'Q3 2025 (Jul-Sep)', value: 'Jul 2025 - Sep 2025' },
    { label: 'Q4 2025 (Oct-Dec)', value: 'Oct 2025 - Dec 2025' }
  ];
  
  // Report type options
  const reportTypeOptions = [
    { label: 'Income Statement', value: 'income-statement' },
    { label: 'Balance Sheet', value: 'balance-sheet' },
    { label: 'Cash Flow', value: 'cash-flow' },
    { label: 'Tax Summary', value: 'tax' },
    { label: 'All Reports', value: 'all' }
  ];
  
  // Branch options
  const branchOptions = [
    { label: 'All Branches', value: 'all' },
    { label: 'Branch 1', value: 'branch1' },
    { label: 'Branch 2', value: 'branch2' },
    { label: 'Branch 3', value: 'branch3' },
    { label: 'Branch 4', value: 'branch4' }
  ];
  
  // Fetch report data
  const fetchReportData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const params: ReportParams = {
        type: filters.type,
        period: filters.period,
        year: filters.year,
        month: filters.month,
        quarter: filters.quarter,
        branchId: filters.branchId,
        page: currentPage,
        pageSize: pageSize
      };
      
      const response = await getReports(params);
      
      if (response && typeof response === 'object' && 'data' in response) {
        setReportData(response.data as ReportData);
        
        // Safely access pagination data using type assertion for the entire response
        const typedResponse = response as { pagination?: { total: number } };
        if (typedResponse.pagination && typeof typedResponse.pagination.total === 'number') {
          setTotalItems(typedResponse.pagination.total);
        }
      }
    } catch (err: any) {
      console.error('Error fetching report data:', err);
      setError(err.message || 'Failed to fetch report data');
      toast.error('Error loading report data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle filter change
  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ 
      ...prev, 
      [name]: value as FilterState[keyof FilterState]
    }));
  };
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page
    fetchReportData();
  };
  
  // Export report
  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    try {
      setIsExporting(true);
      
      const params: ReportParams = {
        type: filters.type,
        period: filters.period,
        year: filters.year,
        month: filters.month,
        quarter: filters.quarter,
        branchId: filters.branchId,
        page: currentPage,
        pageSize: pageSize
      };
      
      const blob = await exportReports(params, format);
      
      // Create download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `farmanesia_${filters.type}_report.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success(`Report exported as ${format.toUpperCase()} successfully!`);
    } catch (err: any) {
      console.error(`Error exporting report as ${format}:`, err);
      toast.error(`Failed to export report as ${format}`);
    } finally {
      setIsExporting(false);
    }
  };
  
  // Calculate total pages
  const totalPages = Math.ceil(totalItems / pageSize);
  
  // Load initial data with mock data fallback for faster loading
  useEffect(() => {
    if (initialData && 'data' in initialData && 'pagination' in initialData) {
      setReportData(initialData.data as ReportData);
      if (initialData.pagination) {
        setTotalItems((initialData.pagination as any).total);
      }
    } else {
      // Use mock data immediately for faster initial render
      const mockData = {
        incomeStatement: {
          period: "Jan 2025 - Mar 2025",
          totalRevenue: 168750000,
          costOfSales: 85000000,
          grossProfit: 83750000,
          operatingExpenses: 48750000,
          operatingIncome: 35000000,
          otherIncome: 2500000,
          otherExpenses: 1250000,
          incomeBeforeTax: 36250000,
          incomeTax: 7250000,
          netIncome: 29000000,
          revenueBreakdown: {
            'Prescription Sales': 87500000,
            'OTC Products': 45000000,
            'Medical Supplies': 26250000,
            'Health Services': 10000000,
          },
          expenseBreakdown: {
            'Salaries': 28500000,
            'Rent': 7500000,
            'Utilities': 3750000,
            'Marketing': 2750000,
            'Admin': 6250000,
          }
        }
      };
      setReportData(mockData as ReportData);
      setTotalItems(1);
    }
  }, []);
  
  // Add empty dependency array to only run this effect once on mount

  // If auth is loading, show loading state
  if (authLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  // If no user is logged in, show access denied
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="text-gray-600 mb-4">You need to be logged in to access this page</p>
        <button 
          onClick={() => router.push('/login')}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Go to Login
        </button>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Financial Reports</h1>
      
      {/* Filter Form */}
      <div className="bg-white rounded shadow-sm p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Report Filters</h2>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Report Type */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Report Type
            </label>
            <select
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {reportTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          
          {/* Period */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Period
            </label>
            <select
              name="period"
              value={filters.period}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {periodOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          
          {/* Branch */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Branch
            </label>
            <select
              name="branchId"
              value={filters.branchId}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {branchOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          
          {/* Submit Button */}
          <div className="mb-4 flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isLoading ? 'Loading...' : 'Generate Report'}
            </button>
          </div>
        </form>
      </div>
      
      {/* Export Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => handleExport('csv')}
          disabled={isExporting || !reportData}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
        >
          Export as CSV
        </button>
        <button
          onClick={() => handleExport('excel')}
          disabled={isExporting || !reportData}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
        >
          Export as Excel
        </button>
        <button
          onClick={() => handleExport('pdf')}
          disabled={isExporting || !reportData}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
        >
          Export as PDF
        </button>
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded mb-6">
          {error}
        </div>
      )}
      
      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}
      
      {/* Report Display */}
      {!isLoading && reportData && (
        <div className="bg-white rounded shadow-sm p-6">
          <React.Suspense fallback={
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-gray-600">Loading report display...</span>
            </div>
          }>
            <ReportDisplay reportData={reportData} reportType={filters.type} />
          </React.Suspense>
        </div>
      )}
    </div>
  );
};



// Component to render different report types
const ReportDisplay: React.FC<{
  reportData: ReportData;
  reportType: string;
}> = ({ reportData, reportType }) => {
  switch (reportType) {
    case 'income-statement':
      return <IncomeStatementDisplay data={reportData.incomeStatement} />;
      
    case 'balance-sheet':
      return <BalanceSheetDisplay data={reportData.balanceSheet} />;
      
    case 'cash-flow':
      return <CashFlowDisplay data={reportData.cashFlow} />;
      
    case 'tax':
      return <TaxSummaryDisplay data={reportData.taxSummary} />;
      
    case 'all':
      return <AllReportsDisplay reportData={reportData} />;
      
    default:
      return <div>Select a report type to view data</div>;
  }
};

export default ReportsComponent;
