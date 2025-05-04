import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { 
  Calendar as CalendarIcon, 
  Filter, 
  Download, 
  BarChart3, 
  LineChart, 
  PieChart, 
  ChevronDown, 
  Search, 
  RefreshCw,
  SlidersHorizontal,
  FileText,
  Share2
} from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Define props interface
interface DataToolbarProps {
  title?: string;
  description?: string;
  onDateRangeChange?: (range: string) => void;
  onFilterChange?: (filters: Record<string, any>) => void;
  onSortChange?: (field: string, direction: 'asc' | 'desc') => void;
  onSearchChange?: (query: string) => void;
  onViewTypeChange?: (viewType: 'table' | 'bar' | 'line' | 'pie') => void;
  onRefresh?: () => void;
  onExport?: (format: 'csv' | 'pdf' | 'excel') => void;
  availableFilters?: {
    id: string;
    name: string;
    type: 'select' | 'multiselect' | 'date' | 'range' | 'boolean';
    options?: Array<{value: string, label: string}>;
  }[];
  sortableFields?: Array<{value: string, label: string}>;
  dateRange?: string;
  viewType?: 'table' | 'bar' | 'line' | 'pie';
  selectedFilters?: Record<string, any>;
  showViewToggle?: boolean;
  showSearch?: boolean;
  showSort?: boolean;
  showFilterCount?: boolean;
}

const DataToolbar: React.FC<DataToolbarProps> = ({
  title,
  description,
  onDateRangeChange,
  onFilterChange,
  onSortChange,
  onSearchChange,
  onViewTypeChange,
  onRefresh,
  onExport,
  availableFilters = [],
  sortableFields = [],
  dateRange = '30d',
  viewType = 'table',
  selectedFilters = {},
  showViewToggle = true,
  showSearch = true,
  showSort = true,
  showFilterCount = true,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [tempFilters, setTempFilters] = useState<Record<string, any>>(selectedFilters);
  const [sortField, setSortField] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Handle search query change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (onSearchChange) {
      onSearchChange(e.target.value);
    }
  };
  
  // Handle date range change
  const handleDateRangeChange = (range: string) => {
    if (onDateRangeChange) {
      onDateRangeChange(range);
    }
  };
  
  // Handle filter change
  const handleFilterChange = (filterId: string, value: any) => {
    setTempFilters(prev => ({
      ...prev,
      [filterId]: value
    }));
  };
  
  // Apply filters
  const applyFilters = () => {
    if (onFilterChange) {
      onFilterChange(tempFilters);
    }
    setIsFilterOpen(false);
  };
  
  // Reset filters
  const resetFilters = () => {
    setTempFilters({});
    if (onFilterChange) {
      onFilterChange({});
    }
    setIsFilterOpen(false);
  };
  
  // Handle sort change
  const handleSortChange = (field: string, direction: 'asc' | 'desc') => {
    setSortField(field);
    setSortDirection(direction);
    if (onSortChange) {
      onSortChange(field, direction);
    }
  };
  
  // Handle view type change
  const handleViewTypeChange = (type: 'table' | 'bar' | 'line' | 'pie') => {
    if (onViewTypeChange) {
      onViewTypeChange(type);
    }
  };
  
  // Handle export
  const handleExport = (format: 'csv' | 'pdf' | 'excel') => {
    if (onExport) {
      onExport(format);
    }
  };
  
  // Count active filters
  const activeFilterCount = Object.keys(selectedFilters).length;
  
  return (
    <div className="mb-6">
      {(title || description) && (
        <div className="mb-4">
          {title && <h2 className="text-xl font-bold text-gray-800">{title}</h2>}
          {description && <p className="text-gray-600">{description}</p>}
        </div>
      )}
      
      <div className="flex flex-col space-y-3 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div className="flex flex-col space-y-2 md:flex-row md:items-center md:space-y-0 md:space-x-3">
          {onDateRangeChange && (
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
              <Popover>
                <PopoverTrigger asChild>
                  <button className="px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-50">
                    <CalendarIcon className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="range"
                    numberOfMonths={2}
                    onSelect={(range) => {
                      if (range?.from && range?.to) {
                        const customRange = `${format(range.from, 'yyyy-MM-dd')}:${format(range.to, 'yyyy-MM-dd')}`;
                        handleDateRangeChange(customRange);
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}
          
          {showSearch && onSearchChange && (
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="text"
                placeholder="Cari..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-9 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap gap-2">
          {availableFilters.length > 0 && (
            <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter
                  {showFilterCount && activeFilterCount > 0 && (
                    <Badge className="ml-2 bg-red-100 text-red-800 border-red-200">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-4 p-1">
                  <h3 className="font-medium text-sm">Filter Data</h3>
                  
                  {availableFilters.map(filter => (
                    <div key={filter.id} className="space-y-1">
                      <label className="text-xs font-medium text-gray-700">
                        {filter.name}
                      </label>
                      
                      {filter.type === 'select' && filter.options && (
                        <Select
                          value={tempFilters[filter.id] || ''}
                          onValueChange={(value) => handleFilterChange(filter.id, value)}
                        >
                          <SelectTrigger className="border-gray-200 focus:ring-red-200">
                            <SelectValue placeholder="Pilih..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Semua</SelectItem>
                            {filter.options.map(option => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      
                      {filter.type === 'boolean' && (
                        <Select
                          value={tempFilters[filter.id]?.toString() || ''}
                          onValueChange={(value) => handleFilterChange(filter.id, value === 'true')}
                        >
                          <SelectTrigger className="border-gray-200 focus:ring-red-200">
                            <SelectValue placeholder="Pilih..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Semua</SelectItem>
                            <SelectItem value="true">Ya</SelectItem>
                            <SelectItem value="false">Tidak</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                      
                      {/* Additional filter types can be implemented here */}
                    </div>
                  ))}
                  
                  <div className="flex justify-between pt-2">
                    <Button variant="outline" size="sm" onClick={resetFilters}>
                      Reset
                    </Button>
                    <Button 
                      size="sm" 
                      className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                      onClick={applyFilters}
                    >
                      Terapkan Filter
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}
          
          {showSort && sortableFields.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Urutkan
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Urutkan berdasarkan</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {sortableFields.map(field => (
                  <React.Fragment key={field.value}>
                    <DropdownMenuItem 
                      onClick={() => handleSortChange(field.value, 'desc')}
                      className={sortField === field.value && sortDirection === 'desc' ? 'bg-red-50 font-medium text-red-600' : ''}
                    >
                      {field.label} (Tertinggi)
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleSortChange(field.value, 'asc')}
                      className={sortField === field.value && sortDirection === 'asc' ? 'bg-red-50 font-medium text-red-600' : ''}
                    >
                      {field.label} (Terendah)
                    </DropdownMenuItem>
                  </React.Fragment>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          
          {showViewToggle && onViewTypeChange && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                  {viewType === 'table' && <FileText className="mr-2 h-4 w-4" />}
                  {viewType === 'bar' && <BarChart3 className="mr-2 h-4 w-4" />}
                  {viewType === 'line' && <LineChart className="mr-2 h-4 w-4" />}
                  {viewType === 'pie' && <PieChart className="mr-2 h-4 w-4" />}
                  Tampilan
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Tipe Tampilan</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => handleViewTypeChange('table')}
                  className={viewType === 'table' ? 'bg-red-50 font-medium text-red-600' : ''}
                >
                  <FileText className="mr-2 h-4 w-4" /> Tabel
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleViewTypeChange('bar')}
                  className={viewType === 'bar' ? 'bg-red-50 font-medium text-red-600' : ''}
                >
                  <BarChart3 className="mr-2 h-4 w-4" /> Grafik Batang
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleViewTypeChange('line')}
                  className={viewType === 'line' ? 'bg-red-50 font-medium text-red-600' : ''}
                >
                  <LineChart className="mr-2 h-4 w-4" /> Grafik Garis
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleViewTypeChange('pie')}
                  className={viewType === 'pie' ? 'bg-red-50 font-medium text-red-600' : ''}
                >
                  <PieChart className="mr-2 h-4 w-4" /> Diagram Lingkaran
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          
          {onRefresh && (
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={onRefresh}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          )}
          
          {onExport && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                  <Download className="mr-2 h-4 w-4" />
                  Export
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Format Export</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleExport('csv')}>
                  CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('excel')}>
                  Excel
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('pdf')}>
                  PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataToolbar;
