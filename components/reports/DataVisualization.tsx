import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  BarChart, 
  LineChart,
  PieChart,
  Table2,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Download,
  Share2,
  Search,
  HelpCircle,
  Maximize2
} from 'lucide-react';

// Define props interface for the DataVisualization component
interface DataVisualizationProps {
  data: any[];
  columns: Array<{
    id: string;
    header: string;
    accessorKey?: string;
    accessorFn?: (row: any) => any;
    cell?: (row: any) => React.ReactNode;
    isSortable?: boolean;
    isFilterable?: boolean;
    type?: 'text' | 'number' | 'date' | 'currency' | 'percentage' | 'status';
    showInTable?: boolean;
    showInChart?: boolean;
    chartGroup?: string;
    chartColor?: string;
  }>;
  initialView?: 'table' | 'bar' | 'line' | 'pie';
  title?: string;
  description?: string;
  height?: string;
  showViewSwitcher?: boolean;
  showPagination?: boolean;
  showSearch?: boolean;
  showDownload?: boolean;
  defaultPageSize?: number;
  isLoading?: boolean;
  emptyStateMessage?: string;
  onRowClick?: (row: any) => void;
  onSortChange?: (columnId: string, direction: 'asc' | 'desc') => void;
  onDataProcessed?: (processedData: any) => void;
}

const DataVisualization: React.FC<DataVisualizationProps> = ({
  data = [],
  columns = [],
  initialView = 'table',
  title,
  description,
  height = 'auto',
  showViewSwitcher = true,
  showPagination = true,
  showSearch = true,
  showDownload = true,
  defaultPageSize = 10,
  isLoading = false,
  emptyStateMessage = "Tidak ada data untuk ditampilkan",
  onRowClick,
  onSortChange,
  onDataProcessed
}) => {
  const [view, setView] = useState<'table' | 'bar' | 'line' | 'pie'>(initialView);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortBy, setSortBy] = useState<{id: string, desc: boolean} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredData, setFilteredData] = useState<any[]>(data);
  
  // Effect to process data based on search, sort, pagination
  useEffect(() => {
    let processed = [...data];
    
    // Apply search filter if query exists
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      processed = processed.filter(item => {
        return columns.some(column => {
          const value = column.accessorKey 
            ? item[column.accessorKey] 
            : column.accessorFn 
              ? column.accessorFn(item) 
              : null;
          
          if (value === null || value === undefined) return false;
          
          return String(value).toLowerCase().includes(query);
        });
      });
    }
    
    // Apply sorting
    if (sortBy) {
      const column = columns.find(col => col.id === sortBy.id);
      processed.sort((a, b) => {
        const valueA = column?.accessorKey 
          ? a[column.accessorKey] 
          : column?.accessorFn 
            ? column.accessorFn(a) 
            : null;
        
        const valueB = column?.accessorKey 
          ? b[column.accessorKey] 
          : column?.accessorFn 
            ? column.accessorFn(b) 
            : null;
        
        if (valueA === valueB) return 0;
        
        // Handle different types
        if (column?.type === 'number' || column?.type === 'currency' || column?.type === 'percentage') {
          return sortBy.desc 
            ? Number(valueB) - Number(valueA)
            : Number(valueA) - Number(valueB);
        }
        
        if (column?.type === 'date') {
          const dateA = new Date(valueA).getTime();
          const dateB = new Date(valueB).getTime();
          return sortBy.desc ? dateB - dateA : dateA - dateB;
        }
        
        // Default string comparison
        const strA = String(valueA).toLowerCase();
        const strB = String(valueB).toLowerCase();
        
        return sortBy.desc
          ? strB.localeCompare(strA)
          : strA.localeCompare(strB);
      });
    }
    
    setFilteredData(processed);
    
    if (onDataProcessed) {
      onDataProcessed(processed);
    }
  }, [data, searchQuery, sortBy, columns, onDataProcessed]);
  
  // Format cell value based on column type
  const formatCellValue = (value: any, type?: string) => {
    if (value === null || value === undefined) return '-';
    
    switch(type) {
      case 'currency':
        return new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(value);
        
      case 'percentage':
        return `${value}%`;
        
      case 'date':
        return new Date(value).toLocaleDateString('id-ID', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        
      default:
        return value;
    }
  };
  
  // Handle sorting
  const handleSort = (columnId: string) => {
    const column = columns.find(col => col.id === columnId);
    if (!column?.isSortable) return;
    
    let direction: 'asc' | 'desc' = 'asc';
    
    if (sortBy?.id === columnId) {
      if (sortBy.desc) {
        // If already sorted desc, remove sorting
        setSortBy(null);
        if (onSortChange) onSortChange('', 'asc');
        return;
      } else {
        // If sorted asc, switch to desc
        direction = 'desc';
      }
    }
    
    setSortBy({ id: columnId, desc: direction === 'desc' });
    if (onSortChange) onSortChange(columnId, direction);
  };
  
  // Get paginated data
  const getPaginatedData = () => {
    if (!showPagination) return filteredData;
    
    const start = pageIndex * pageSize;
    const end = start + pageSize;
    return filteredData.slice(start, end);
  };
  
  // Get total page count
  const pageCount = Math.ceil(filteredData.length / pageSize);
  
  // Handle page change
  const handlePageChange = (newPage: number) => {
    setPageIndex(Math.max(0, Math.min(newPage, pageCount - 1)));
  };
  
  // Handle page size change
  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPageIndex(0); // Reset to first page
  };
  
  // Prepare data for charts
  const prepareChartData = () => {
    if (view === 'table') return null;
    
    // For bar and line charts, we need series data
    if (view === 'bar' || view === 'line') {
      const chartColumns = columns.filter(col => col.showInChart !== false);
      const categoryColumn = chartColumns.find(col => col.chartGroup === 'category') || chartColumns[0];
      const valueColumns = chartColumns.filter(col => col.type === 'number' || col.type === 'currency' || col.type === 'percentage');
      
      if (!categoryColumn || valueColumns.length === 0) return null;
      
      const categories: string[] = [];
      const series: any[] = [];
      
      // Initialize series for each value column
      valueColumns.forEach(col => {
        series.push({
          name: col.header,
          data: [],
          color: col.chartColor
        });
      });
      
      // Populate data
      filteredData.forEach(item => {
        const categoryValue = categoryColumn.accessorKey 
          ? item[categoryColumn.accessorKey] 
          : categoryColumn.accessorFn 
            ? categoryColumn.accessorFn(item) 
            : null;
        
        if (categoryValue !== null && categoryValue !== undefined) {
          const categoryIndex = categories.indexOf(categoryValue);
          
          if (categoryIndex === -1) {
            categories.push(categoryValue);
            
            valueColumns.forEach((col, colIndex) => {
              const value = col.accessorKey 
                ? item[col.accessorKey] 
                : col.accessorFn 
                  ? col.accessorFn(item) 
                  : null;
              
              series[colIndex].data.push(Number(value) || 0);
            });
          }
        }
      });
      
      return { categories, series };
    }
    
    // For pie charts
    if (view === 'pie') {
      const chartColumns = columns.filter(col => col.showInChart !== false);
      const labelColumn = chartColumns.find(col => col.chartGroup === 'label') || chartColumns[0];
      const valueColumn = chartColumns.find(col => col.chartGroup === 'value' || col.type === 'number' || col.type === 'currency');
      
      if (!labelColumn || !valueColumn) return null;
      
      const pieData = filteredData.map(item => {
        const label = labelColumn.accessorKey 
          ? item[labelColumn.accessorKey] 
          : labelColumn.accessorFn 
            ? labelColumn.accessorFn(item) 
            : null;
        
        const value = valueColumn.accessorKey 
          ? item[valueColumn.accessorKey] 
          : valueColumn.accessorFn 
            ? valueColumn.accessorFn(item) 
            : null;
        
        return {
          label,
          value: Number(value) || 0
        };
      });
      
      return pieData;
    }
    
    return null;
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <Card className="border border-red-100 bg-white shadow-sm">
        {(title || description) && (
          <CardHeader>
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </CardHeader>
        )}
        <CardContent>
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 w-1/3 mb-4 rounded"></div>
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Render empty state
  if (!isLoading && filteredData.length === 0) {
    return (
      <Card className="border border-red-100 bg-white shadow-sm">
        {(title || description) && (
          <CardHeader>
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </CardHeader>
        )}
        <CardContent>
          <div className="flex flex-col items-center justify-center p-8">
            <Search className="h-12 w-12 text-gray-300 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">{emptyStateMessage}</h3>
            <p className="text-sm text-gray-500">
              Silakan ubah filter atau muat ulang data
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Render data visualization
  return (
    <Card className="border border-red-100 bg-white shadow-sm">
      {(title || description || showViewSwitcher) && (
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          
          {showViewSwitcher && (
            <div className="flex items-center space-x-1 rounded-md bg-gray-100 p-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView('table')}
                className={`px-2.5 ${view === 'table' ? 'bg-white shadow-sm' : ''}`}
              >
                <Table2 className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView('bar')}
                className={`px-2.5 ${view === 'bar' ? 'bg-white shadow-sm' : ''}`}
              >
                <BarChart className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView('line')}
                className={`px-2.5 ${view === 'line' ? 'bg-white shadow-sm' : ''}`}
              >
                <LineChart className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setView('pie')}
                className={`px-2.5 ${view === 'pie' ? 'bg-white shadow-sm' : ''}`}
              >
                <PieChart className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardHeader>
      )}
      
      <CardContent>
        {/* Search and controls */}
        {(showSearch || showDownload) && (
          <div className="flex justify-between items-center mb-4">
            {showSearch && (
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Cari..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300"
                />
              </div>
            )}
            
            {showDownload && (
              <div className="flex space-x-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                        <Download className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Download Data</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Bagikan</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                        <Maximize2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Tampilan Penuh</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            )}
          </div>
        )}
        
        {/* Table View */}
        {view === 'table' && (
          <div className={`rounded-md border border-gray-200 overflow-auto ${height !== 'auto' ? `h-[${height}]` : ''}`}>
            <Table>
              <TableHeader>
                <TableRow>
                  {columns
                    .filter(col => col.showInTable !== false)
                    .map(column => (
                      <TableHead 
                        key={column.id}
                        className={column.isSortable ? 'cursor-pointer select-none' : ''}
                        onClick={() => column.isSortable && handleSort(column.id)}
                      >
                        <div className="flex items-center space-x-1">
                          <span>{column.header}</span>
                          {column.isSortable && (
                            <div className="flex flex-col">
                              <ChevronUp className={`h-3 w-3 ${
                                sortBy?.id === column.id && !sortBy.desc 
                                  ? 'text-red-600' 
                                  : 'text-gray-300'
                              }`} />
                              <ChevronDown className={`h-3 w-3 -mt-1 ${
                                sortBy?.id === column.id && sortBy.desc 
                                  ? 'text-red-600' 
                                  : 'text-gray-300'
                              }`} />
                            </div>
                          )}
                        </div>
                      </TableHead>
                    ))
                  }
                </TableRow>
              </TableHeader>
              <TableBody>
                {getPaginatedData().map((row, rowIndex) => (
                  <TableRow 
                    key={rowIndex}
                    onClick={() => onRowClick && onRowClick(row)}
                    className={onRowClick ? 'cursor-pointer hover:bg-red-50' : ''}
                  >
                    {columns
                      .filter(col => col.showInTable !== false)
                      .map(column => {
                        const cellValue = column.accessorKey 
                          ? row[column.accessorKey] 
                          : column.accessorFn 
                            ? column.accessorFn(row) 
                            : null;
                        
                        return (
                          <TableCell key={column.id}>
                            {column.cell 
                              ? column.cell(row)
                              : formatCellValue(cellValue, column.type)
                            }
                          </TableCell>
                        );
                      })
                    }
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        
        {/* Chart Views */}
        {view !== 'table' && (
          <div className={`${height !== 'auto' ? `h-[${height}]` : 'h-[400px]'} flex items-center justify-center`}>
            <div className="text-center">
              <p className="text-gray-500">Visualisasi {view === 'bar' ? 'Grafik Batang' : view === 'line' ? 'Grafik Garis' : 'Diagram Lingkaran'}</p>
              <p className="text-sm text-gray-400">Implementasi aktual grafik akan menggunakan library seperti Chart.js, ApexCharts, atau Recharts</p>
            </div>
          </div>
        )}
        
        {/* Pagination */}
        {showPagination && (
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">
              Menampilkan {(pageIndex * pageSize) + 1}-{Math.min((pageIndex + 1) * pageSize, filteredData.length)} dari {filteredData.length} data
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(0)}
                disabled={pageIndex === 0}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Pertama
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pageIndex - 1)}
                disabled={pageIndex === 0}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Sebelumnya
              </Button>
              
              <span className="text-sm">
                {pageIndex + 1} / {pageCount}
              </span>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pageIndex + 1)}
                disabled={pageIndex >= pageCount - 1}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Berikutnya
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pageCount - 1)}
                disabled={pageIndex >= pageCount - 1}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Terakhir
              </Button>
              
              <select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="text-sm border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300"
              >
                {[5, 10, 20, 50, 100].map(size => (
                  <option key={size} value={size}>
                    {size} baris
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DataVisualization;
