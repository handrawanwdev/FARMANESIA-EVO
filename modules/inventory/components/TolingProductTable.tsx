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
  isFromMock?: boolean; // Flag untuk menunjukkan data dari sumber mock
  apiMessage?: string | null; // Pesan dari API
  isLoading?: boolean; // Status loading data
}

const TolingProductTable: React.FC<TolingProductTableProps> = ({
  products,
  onViewDetail,
  onEdit,
  onDelete,
  onCreatePurchaseOrder,
  isFromMock = false,
  apiMessage = null,
  isLoading = false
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
      (product.composition?.toLowerCase() || "").includes(query) ||
      (product.category?.toLowerCase() || "").includes(query) ||
      (product.purity?.toLowerCase() || "").includes(query)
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
      {isFromMock && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-md px-4 py-3 shadow-sm">
          <div className="flex items-start">
            <div className="mr-3 h-8 w-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center flex-shrink-0">
              <FaExclamationTriangle className="text-white h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-500">
                Data ditampilkan dari sumber sementara
              </p>
              {apiMessage && (
                <div className="mt-1.5 text-sm text-red-700 bg-red-100 bg-opacity-50 px-3 py-1.5 rounded">
                  <p className="flex items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2"></span>
                    {apiMessage}
                  </p>
                </div>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Sedang menggunakan data lokal sementara API tidak tersedia.
              </p>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-8 bg-white rounded-md border border-red-100">
          <div className="flex flex-col items-center">
            <div className="relative h-12 w-12">
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-red-600 to-orange-500 animate-ping opacity-75"></div>
              <div className="relative rounded-full h-12 w-12 bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center">
                <FaFlask className="h-6 w-6 text-white animate-pulse" />
              </div>
            </div>
            <div className="h-4 w-32 bg-gradient-to-r from-red-200 to-orange-200 rounded mt-3 animate-pulse"></div>
            <div className="h-3 w-24 bg-gradient-to-r from-red-100 to-orange-100 rounded mt-2 animate-pulse"></div>
          </div>
          <p className="mt-4 text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-500 font-medium">Memuat data produk toling...</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
            <div className="relative w-full sm:w-96">
              <Input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cari produk toling..."
                className="pl-10 border-red-200 focus:ring-red-500 focus:border-red-500"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                <FaSearch className="h-4 w-4 text-gray-400" />
              </div>
            </div>

            {onCreatePurchaseOrder && (
              <Button
                variant="outline"
                className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
                onClick={() => sortedProducts[0] && onCreatePurchaseOrder(sortedProducts[0])}
              >
                <FaShoppingCart className="mr-1 h-3.5 w-3.5" /> Order
              </Button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-md border border-red-100 shadow-sm">
              <div className="relative">
                <div className="absolute inset-0 flex items-center justify-center opacity-10">
                  <div className="h-32 w-32 rounded-full bg-gradient-to-r from-red-500 to-orange-500"></div>
                </div>
                <FaFlask className="relative mx-auto h-16 w-16 text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400" />
              </div>
              <p className="mt-4 text-gray-500">Tidak ada produk toling yang ditemukan</p>
              <p className="mt-1 text-sm text-gray-400">Coba ubah filter pencarian atau tambahkan produk baru</p>
              <Button 
                variant="outline" 
                className="mt-4 border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600"
                onClick={() => setSearchQuery("")}
              >
                Hapus Filter Pencarian
              </Button>
            </div>
          ) : (
            <>
              <div className="border rounded-md">
                <Table>
                  <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-200">
                    <TableRow>
                      <TableHead className="w-[350px]" onClick={() => handleSort("name")}>
                        <div className="flex items-center cursor-pointer">
                          Produk{renderSortIcon("name")}
                        </div>
                      </TableHead>
                      <TableHead className="w-[150px]" onClick={() => handleSort("sku")}>
                        <div className="flex items-center cursor-pointer">
                          SKU{renderSortIcon("sku")}
                        </div>
                      </TableHead>
                      <TableHead className="w-[130px]" onClick={() => handleSort("category")}>
                        <div className="flex items-center cursor-pointer">
                          Kategori{renderSortIcon("category")}
                        </div>
                      </TableHead>
                      <TableHead className="text-center w-[120px]" onClick={() => handleSort("composition")}>
                        <div className="flex items-center justify-center cursor-pointer">
                          <FaVial className="mr-1 h-3.5 w-3.5" />
                          Komposisi{renderSortIcon("composition")}
                        </div>
                      </TableHead>
                      <TableHead className="text-center w-[100px]" onClick={() => handleSort("purity")}>
                        <div className="flex items-center justify-center cursor-pointer">
                          <FaWeightHanging className="mr-1 h-3.5 w-3.5" />
                          Kemurnian{renderSortIcon("purity")}
                        </div>
                      </TableHead>
                      <TableHead className="text-center w-[120px]" onClick={() => handleSort("stockQty")}>
                        <div className="flex items-center justify-center cursor-pointer">
                          Stok{renderSortIcon("stockQty")}
                        </div>
                      </TableHead>
                      <TableHead className="text-center w-[120px]" onClick={() => handleSort("price")}>
                        <div className="flex items-center justify-center cursor-pointer">
                          Harga{renderSortIcon("price")}
                        </div>
                      </TableHead>
                      <TableHead className="text-right w-[130px]">Aksi</TableHead>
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
                              imageUrl={product.imageUrl}
                              productName={product.name}
                              size="small" 
                              className="h-10 w-10 bg-gray-100 rounded-md"
                              showPlaceholder
                            />
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-xs text-gray-500 truncate max-w-[250px]">
                                {product.description || 'Tidak ada deskripsi'}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-sm">{product.sku || '-'}</span>
                        </TableCell>
                        <TableCell>
                          {product.category ? (
                            <Badge 
                              className="font-normal" 
                              style={{ 
                                backgroundColor: product.categoryColor || '#ef4444',
                                color: 'white'
                              }}
                            >
                              {product.category}
                            </Badge>
                          ) : '-'}
                        </TableCell>
                        <TableCell className="text-center">
                          {product.composition || '-'}
                        </TableCell>
                        <TableCell className="text-center">
                          {product.purity || '-'}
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
                                      <FaExclamationTriangle className="h-3.5 w-3.5 text-red-500 mt-1" />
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
        </>
      )}
    </div>
  );
};

export default TolingProductTable;
