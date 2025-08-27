import React from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxButtons?: number;
  className?: string;
}

/**
 * Pagination component following the red-orange color scheme
 */
const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  maxButtons = 5,
  className = '',
}) => {
  // Function to generate page numbers to display
  const getPageNumbers = () => {
    if (totalPages <= maxButtons) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    
    // Always show first page, last page, current page, and pages around current
    const pageNumbers = [1];
    
    let startPage = Math.max(2, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxButtons - 3);
    
    if (endPage - startPage < maxButtons - 3) {
      startPage = Math.max(2, endPage - (maxButtons - 3));
    }
    
    // Add ellipsis if needed
    if (startPage > 2) {
      pageNumbers.push(-1); // -1 represents ellipsis
    }
    
    // Add middle pages
    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }
    
    // Add ellipsis if needed
    if (endPage < totalPages - 1) {
      pageNumbers.push(-2); // -2 represents ellipsis
    }
    
    // Add last page if not already included
    if (totalPages > 1) {
      pageNumbers.push(totalPages);
    }
    
    return pageNumbers;
  };

  if (totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-center space-x-1 ${className}`}>
      {/* Previous button */}
      <button
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center justify-center w-8 h-8 rounded-md text-gray-500 disabled:text-gray-300 disabled:cursor-not-allowed hover:bg-red-50 hover:text-red-600 transition-colors"
      >
        <FaChevronLeft className="w-3 h-3" />
      </button>
      
      {/* Page numbers */}
      {getPageNumbers().map((pageNumber, index) => (
        pageNumber < 0 ? (
          // Render ellipsis
          <span 
            key={`ellipsis-${index}`} 
            className="w-8 h-8 flex items-center justify-center text-gray-500"
          >
            ...
          </span>
        ) : (
          // Render page button
          <button
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            className={`w-8 h-8 flex items-center justify-center rounded-md transition-colors ${
              currentPage === pageNumber 
                ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
            }`}
          >
            {pageNumber}
          </button>
        )
      ))}
      
      {/* Next button */}
      <button
        onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center justify-center w-8 h-8 rounded-md text-gray-500 disabled:text-gray-300 disabled:cursor-not-allowed hover:bg-red-50 hover:text-red-600 transition-colors"
      >
        <FaChevronRight className="w-3 h-3" />
      </button>
    </div>
  );
};

export default Pagination;
