import React, { useState } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  FaEdit, 
  FaTrash, 
  FaEye,  
  FaFlask,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaSearch,
  FaFilter,
  FaShoppingCart,
  FaExclamationTriangle,
  FaCheckCircle,
  FaChevronDown, 
  FaChevronUp,
  FaVial,
  FaWeightHanging
} from "react-icons/fa";
import { Product } from "../types";
import { formatRupiah } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import ProductImage from "./ProductImage";

interface TolingProductTableProps {
  products: Product[];
  onViewDetail: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
  onCreatePurchaseOrder?: (product: Product) => void;
}

const TolingProductTable: React.FC<TolingProductTableProps> = ({
  products,
  onViewDetail,
  onEdit,
  onDelete,
  onCreatePurchaseOrder
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof Product>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filtered products based on search query
  const filteredProducts = products.filter(product => {
    const query = searchQuery.toLowerCase();
    return (
      product.name?.toLowerCase().includes(query) ||
      (product.sku?.toLowerCase() || "").includes(query) ||
      (product.description?.toLowerCase() || "").includes(query) ||
      (product.composition?.toLowerCase() || "").includes(query)
    );
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (!a[sortField] && !b[sortField]) return 0;
    if (!a[sortField]) return 1;
    if (!b[sortField]) return -1;

    const aValue = a[sortField]?.toString().toLowerCase() || '';
    const bValue = b[sortField]?.toString().toLowerCase() || '';

    if (sortDirection === "asc") {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedProducts.slice(indexOfFirstItem, indexOfLastItem);
  
  // Calculate total pages
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);

  // Handle sort
  const handleSort = (field: keyof Product) => {
    if (field === sortField) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Render sort icon
  const renderSortIcon = (field: keyof Product) => {
    if (field !== sortField) {
      return <FaSort className="ml-1 text-gray-400 h-3 w-3" />;
    }
    return sortDirection === "asc" ? (
      <FaSortUp className="ml-1 text-red-500 h-3 w-3" />
    ) : (
      <FaSortDown className="ml-1 text-red-500 h-3 w-3" />
    );
  };

  // Handle pagination
  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
        <div className="relative w-full sm:w-64">
          <Input
            type="text"
            placeholder="Cari produk toling..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
          />
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>
        <div className="flex space-x-2">
          {onCreatePurchaseOrder && (
            <Button 
              onClick={() => {}} 
              size="sm"
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaShoppingCart className="mr-1 h-3.5 w-3.5" /> Order
            </Button>
          )}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-8 bg-white rounded-md border border-gray-200">
          <FaFlask className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-2 text-gray-500">Tidak ada produk toling yang ditemukan</p>
        </div>
      ) : (
        <>
          <div className="border rounded-md">
            <Table>
              <TableHeader className="bg-red-50">
                <TableRow>
                  <TableHead 
                    className="w-[300px] cursor-pointer"
                    onClick={() => handleSort("name")}
                  >
                    <div className="flex items-center">
                      <span>Nama Produk</span>
                      {renderSortIcon("name")}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="w-[100px] cursor-pointer text-center"
                    onClick={() => handleSort("sku")}
                  >
                    <div className="flex items-center justify-center">
                      <span>SKU</span>
                      {renderSortIcon("sku")}
                    </div>
                  </TableHead>
                  <TableHead className="text-center">
                    <div className="flex items-center justify-center">
                      <span>Komposisi</span>
                    </div>
                  </TableHead>
                  <TableHead className="text-center">
                    <div className="flex items-center justify-center">
                      <span>Kemurnian</span>
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer text-center"
                    onClick={() => handleSort("stock")}
                  >
                    <div className="flex items-center justify-center">
                      <span>Stok</span>
                      {renderSortIcon("stockQty")}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer text-center"
                    onClick={() => handleSort("price")}
                  >
                    <div className="flex items-center justify-center">
                      <span>Harga</span>
                      {renderSortIcon("price")}
                    </div>
                  </TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentItems.map((product) => (
                  <TableRow 
                    key={product.id} 
                    className="hover:bg-red-50"
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center space-x-3">
                        <ProductImage 
                          product={product} 
                          size="sm" 
                          className="h-10 w-10 bg-gray-100 rounded-md"
                          showPlaceholder
                          placeholderIcon={<FaFlask className="h-4 w-4 text-red-500" />}
                        />
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-gray-500 truncate max-w-[250px]">
                            {product.description || 'Tidak ada deskripsi'}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm">
                      {product.sku || '-'}
                    </TableCell>
                    <TableCell className="text-center">
                      {product.composition || '-'}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge className="bg-red-100 text-red-700 hover:bg-red-200">
                        {product.purity || '98%'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-medium">
                          {product.stockQty || 0} {product.unit || 'pcs'}
                        </span>
                        {(product.stockQty || 0) < (product.reorderPoint || 0) && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span>
                                  <FaExclamationTriangle className="h-3.5 w-3.5 text-amber-500 mt-1" />
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="bottom">
                                <p>Stok di bawah batas minimum ({product.reorderPoint})</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {formatRupiah(product.price || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onViewDetail(product)}
                          className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                        >
                          <FaEye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEdit(product)}
                          className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                        >
                          <FaEdit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDelete(product.id as string)}
                          className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                        >
                          <FaTrash className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-gray-500">
                Menampilkan {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredProducts.length)} dari {filteredProducts.length} produk
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className="border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <FaChevronUp className="transform -rotate-90 h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <FaChevronDown className="transform -rotate-90 h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TolingProductTable;
