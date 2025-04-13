import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';

export interface Column<T> {
  id: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  className?: string;
  responsiveLabel?: string; // Label to show in mobile view
  sortable?: boolean;
  isNumeric?: boolean;
  hideOnMobile?: boolean;
}

export interface ResponsiveTableProps<T> {
  data: T[];
  columns: Column<T>[];
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string;
  keyExtractor?: (row: T) => string | number;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string, direction: 'asc' | 'desc') => void;
  fullWidth?: boolean;
}

/**
 * ResponsiveTable component that adapts to different screen sizes
 * On mobile, it transforms into a card-based layout for better readability
 */
export function ResponsiveTable<T>({
  data,
  columns,
  isLoading = false,
  emptyMessage = 'Tidak ada data yang tersedia',
  onRowClick,
  rowClassName,
  keyExtractor,
  sortColumn,
  sortDirection,
  onSort,
  fullWidth = true,
}: ResponsiveTableProps<T>) {
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="lg:hidden">
          {/* Mobile loading skeleton */}
          {Array(3).fill(0).map((_, index) => (
            <Card key={`mobile-skeleton-${index}`} className="mb-3">
              <CardContent className="p-3">
                <div className="space-y-2">
                  <div className="h-5 bg-gray-200 rounded animate-pulse w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="hidden lg:block">
          {/* Desktop loading skeleton */}
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column.id} className={column.className}>
                    {column.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array(5).fill(0).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  {columns.map((column) => (
                    <TableCell key={`${column.id}-${index}`} className={column.className}>
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-gray-500">
        <svg
          className="h-12 w-12 text-gray-400 mb-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
        <p className="text-lg font-medium">{emptyMessage}</p>
      </div>
    );
  }

  // Handle row click
  const handleRowClick = (row: T) => {
    if (onRowClick) {
      onRowClick(row);
    }
  };

  // Handle sort
  const handleSort = (columnId: string) => {
    if (!onSort) return;
    
    const newDirection = sortColumn === columnId && sortDirection === 'asc' ? 'desc' : 'asc';
    onSort(columnId, newDirection);
  };

  // Sort indicator
  const getSortIcon = (columnId: string) => {
    if (sortColumn !== columnId) {
      return null;
    }
    
    return sortDirection === 'asc' ? (
      <svg className="ml-1 h-3 w-3 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="ml-1 h-3 w-3 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {/* Mobile View */}
      <div className="lg:hidden space-y-4">
        {data.map((row, rowIndex) => {
          const key = keyExtractor ? keyExtractor(row) : rowIndex;
          const rowClasses = rowClassName ? rowClassName(row) : '';
          const hasCursor = onRowClick ? 'cursor-pointer' : '';

          return (
            <Card
              key={key}
              className={`overflow-hidden ${rowClasses} ${hasCursor} hover:shadow-md transition-shadow`}
              onClick={() => handleRowClick(row)}
            >
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {columns
                    .filter((column) => !column.hideOnMobile)
                    .map((column) => (
                      <div key={`${key}-${column.id}`} className="flex items-center p-3">
                        <div className="w-1/3 font-medium text-sm text-gray-500">
                          {column.responsiveLabel || column.header}
                        </div>
                        <div className={`w-2/3 ${column.className}`}>
                          {column.cell(row)}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Desktop View */}
      <div className="hidden lg:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead 
                  key={column.id} 
                  className={`${column.className || ''} ${column.sortable ? 'cursor-pointer' : ''}`}
                  onClick={() => column.sortable && handleSort(column.id)}
                >
                  <div className="flex items-center">
                    <span>{column.header}</span>
                    {column.sortable && getSortIcon(column.id)}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, rowIndex) => {
              const key = keyExtractor ? keyExtractor(row) : rowIndex;
              const rowClasses = rowClassName ? rowClassName(row) : '';
              const hasCursor = onRowClick ? 'cursor-pointer' : '';

              return (
                <TableRow 
                  key={key} 
                  className={`${rowClasses} ${hasCursor} hover:bg-gray-50`}
                  onClick={() => handleRowClick(row)}
                >
                  {columns.map((column) => (
                    <TableCell key={`${key}-${column.id}`} className={column.className}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default ResponsiveTable;
