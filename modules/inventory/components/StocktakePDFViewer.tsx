import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FaFilePdf,
  FaDownload,
  FaPrint,
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
  FaTimes
} from "react-icons/fa";

// Initialize pdfjs worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

interface StocktakePDFViewerProps {
  pdfUrl: string;
  title?: string;
  showDownload?: boolean;
  showPrint?: boolean;
  onClose?: () => void;
}

const StocktakePDFViewer: React.FC<StocktakePDFViewerProps> = ({
  pdfUrl,
  title = "Laporan Stock Opname",
  showDownload = true,
  showPrint = true,
  onClose
}) => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setIsLoading(false);
  };
  
  const changePage = (offset: number) => {
    setPageNumber(prevPageNumber => Math.min(Math.max(1, prevPageNumber + offset), numPages || 1));
  };
  
  const previousPage = () => changePage(-1);
  const nextPage = () => changePage(1);
  
  const zoomIn = () => setScale(prevScale => Math.min(2.0, prevScale + 0.1));
  const zoomOut = () => setScale(prevScale => Math.max(0.5, prevScale - 0.1));
  
  const handlePrint = () => {
    const printWindow = window.open(pdfUrl, '_blank');
    if (printWindow) {
      printWindow.addEventListener('load', () => {
        printWindow.print();
      });
    }
  };
  
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = title.replace(/\s+/g, '_') + '.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <Card className="w-full border-0 shadow-md overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-orange-500 to-amber-600"></div>
      <CardHeader className="pb-2 bg-gradient-to-r from-orange-50 to-amber-50">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="rounded-full bg-gradient-to-r from-orange-500 to-amber-600 p-2 mr-3">
              <FaFilePdf className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-medium">{title}</CardTitle>
              <CardDescription>PDF Viewer</CardDescription>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {showDownload && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="border-orange-500 text-orange-500 hover:bg-orange-50"
              >
                <FaDownload className="h-3.5 w-3.5 mr-1.5" />
                Download
              </Button>
            )}
            
            {showPrint && (
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="border-orange-500 text-orange-500 hover:bg-orange-50"
              >
                <FaPrint className="h-3.5 w-3.5 mr-1.5" />
                Print
              </Button>
            )}
            
            {onClose && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 h-8 w-8 p-0"
              >
                <FaTimes className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        {/* PDF Controls */}
        <div className="flex justify-between items-center bg-gray-50 p-2 rounded-md mb-4">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={previousPage}
              disabled={pageNumber <= 1}
              className="h-8 w-8 p-0"
            >
              <FaChevronLeft className="h-3.5 w-3.5" />
            </Button>
            
            <div className="text-sm">
              <span>Page {pageNumber} of {numPages || '-'}</span>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={nextPage}
              disabled={pageNumber >= (numPages || 1)}
              className="h-8 w-8 p-0"
            >
              <FaChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={zoomOut}
              className="h-8 w-8 p-0"
              disabled={scale <= 0.5}
            >
              <FaSearch className="h-3.5 w-3.5" />
              <span className="text-xs ml-0.5">-</span>
            </Button>
            
            <Badge className="bg-orange-100 text-orange-800 border-orange-200">
              {Math.round(scale * 100)}%
            </Badge>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={zoomIn}
              className="h-8 w-8 p-0"
              disabled={scale >= 2.0}
            >
              <FaSearch className="h-3.5 w-3.5" />
              <span className="text-xs ml-0.5">+</span>
            </Button>
          </div>
        </div>
        
        {/* PDF Viewer Area */}
        <div className="flex justify-center border rounded-md p-4 bg-gray-50 min-h-[600px] relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90 z-10">
              <div className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-full border-4 border-t-orange-500 border-r-orange-500 border-b-orange-300 border-l-orange-300 animate-spin"></div>
                <p className="mt-4 text-gray-500">Loading PDF...</p>
              </div>
            </div>
          )}
          
          <Document
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={(error) => console.error('Error loading PDF:', error)}
            loading={
              <div className="flex justify-center items-center h-[600px]">
                <div className="h-8 w-8 rounded-full border-4 border-t-orange-500 border-r-orange-300 border-b-orange-300 border-l-orange-300 animate-spin"></div>
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              renderAnnotationLayer={false}
              renderTextLayer={false}
              className="shadow-md"
            />
          </Document>
        </div>
      </CardContent>
    </Card>
  );
};

export default StocktakePDFViewer;
