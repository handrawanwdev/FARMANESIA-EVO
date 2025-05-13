import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  FaChevronLeft, 
  FaChevronRight, 
  FaAngleDoubleLeft, 
  FaAngleDoubleRight 
} from 'react-icons/fa';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  itemsPerPage?: number;
  className?: string;
  showItemsPerPageSelector?: boolean;
  onItemsPerPageChange?: (perPage: number) => void;
}

const PatientPagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage = 10,
  className = '',
  showItemsPerPageSelector = false,
  onItemsPerPageChange
}) => {
  const perPageOptions = [10, 20, 50, 100];
  
  // Generate pagination array
  const getPaginationItems = () => {
    const pages = [];
    
    // If total pages <= 7, show all pages
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }
    
    // Always show first page
    pages.push(1);
    
    // Current page is in the first 3 pages
    if (currentPage <= 3) {
      pages.push(2, 3, 4, '...', totalPages);
      return pages;
    }
    
    // Current page is in the last 3 pages
    if (currentPage >= totalPages - 2) {
      pages.push('...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      return pages;
    }
    
    // Current page is somewhere in the middle
    pages.push('...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
    return pages;
  };
  
  const paginationItems = getPaginationItems();
  
  // Handle changing page
  const handlePageChange = (page: number | string) => {
    if (typeof page === 'number') {
      onPageChange(page);
    }
  };
  
  // Calculate item range display text
  const getItemRangeText = () => {
    if (!totalItems) return '';
    
    const start = (currentPage - 1) * itemsPerPage + 1;
    const end = Math.min(currentPage * itemsPerPage, totalItems);
    
    return `${start}-${end} dari ${totalItems} pasien`;
  };

  return (
    <div className={`flex flex-col md:flex-row items-center justify-between gap-4 py-2 ${className}`}>
      {/* Items per page selector */}
      {showItemsPerPageSelector && onItemsPerPageChange && (
        <div className="flex items-center text-sm">
          <span className="mr-2 text-gray-500">Tampilkan:</span>
          <select 
            className="border border-gray-300 rounded px-2 py-1"
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          >
            {perPageOptions.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      )}
      
      {/* Range display */}
      {totalItems !== undefined && (
        <div className="text-sm text-gray-500">
          {getItemRangeText()}
        </div>
      )}
      
      {/* Pagination buttons */}
      <div className="flex items-center gap-1">
        {/* First page button */}
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
        >
          <FaAngleDoubleLeft size={14} />
        </Button>
        
        {/* Previous page button */}
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <FaChevronLeft size={14} />
        </Button>
        
        {/* Page numbers */}
        {paginationItems.map((page, index) => (
          page === '...' ? (
            <span 
              key={`ellipsis-${index}`}
              className="px-2 py-1 text-gray-500"
            >
              ...
            </span>
          ) : (
            <Button
              key={`page-${page}`}
              variant={currentPage === page ? 'default' : 'outline'}
              size="sm"
              className={`h-8 w-8 ${
                currentPage === page 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white'
                  : ''
              }`}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </Button>
          )
        ))}
        
        {/* Next page button */}
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <FaChevronRight size={14} />
        </Button>
        
        {/* Last page button */}
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          <FaAngleDoubleRight size={14} />
        </Button>
      </div>
    </div>
  );
};

export default PatientPagination;
