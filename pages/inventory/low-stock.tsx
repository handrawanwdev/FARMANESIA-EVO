import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { GetServerSideProps } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import InventoryPageLayout from '@/modules/inventory/components/InventoryPageLayout';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationNext, 
  PaginationPrevious 
} from '@/components/ui/pagination';
import { FaExclamationTriangle, FaSearch, FaSync, FaArrowLeft } from 'react-icons/fa';
import { formatCurrency } from '@/utils/format';
import { useAuth } from '@/hooks/useAuth';
import { Skeleton } from '@/components/ui/skeleton';
import useLowStockProducts, { LowStockProduct } from '@/hooks/use-low-stock-products';
import CreatePurchaseOrderButton from '@/components/inventory/CreatePurchaseOrderButton';

const LowStockPage = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    products,
    loading,
    error,
    meta,
    fetchLowStockProducts,
    isMockData
  } = useLowStockProducts({
    page: currentPage,
    limit: 10,
    sortBy: 'stock',
    sortOrder: 'ASC',
    autoFetch: true
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
    fetchLowStockProducts(1, searchTerm);
  };

  const handleRefresh = () => {
    fetchLowStockProducts(currentPage, searchTerm);
  };

  // Calculate stock status severity (used for color coding)
  const getStockSeverity = (stock: number, reorderPoint: number) => {
    const ratio = stock / reorderPoint;
    if (ratio <= 0.25) return 'critical';
    if (ratio <= 0.5) return 'warning';
    return 'low';
  };

  return (
    <InventoryPageLayout 
      title="Stok Rendah" 
      description="Manajemen produk dengan stok dibawah batas minimum"
    >
      <div className="space-y-6">
        {/* Header with Search */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Produk Stok Rendah</h1>
            <p className="text-muted-foreground">
              Menampilkan produk yang membutuhkan pemesanan kembali
            </p>
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari produk..."
                className="w-full md:w-60"
              />
              <Button type="submit" variant="outline">
                <FaSearch className="mr-2" />
                Cari
              </Button>
            </form>
            <Button variant="outline" onClick={handleRefresh}>
              <FaSync className="mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <Card className="border-red-100">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium">
              <div className="flex items-center">
                <FaExclamationTriangle className="text-red-600 mr-2" />
                Daftar Produk Stok Rendah
              </div>
            </CardTitle>
            <CardDescription>
              {isMockData && (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-800 border-yellow-200">
                  Mode Data Cadangan
                </Badge>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="bg-red-50 p-4 rounded-md mb-4 border border-red-200">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            {loading ? (
              // Loading skeleton
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <Skeleton className="h-12 w-12" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-muted-foreground">Tidak ada produk dengan stok rendah</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama Produk</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead className="text-right">Stok</TableHead>
                      <TableHead className="text-right">Batas Min.</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead className="text-right">Harga</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => {
                      const severity = getStockSeverity(product.stock, product.reorderPoint);
                      
                      return (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.name}</TableCell>
                          <TableCell>{product.sku}</TableCell>
                          <TableCell>{product.category?.name || '-'}</TableCell>
                          <TableCell className="text-right font-bold">{product.stock}</TableCell>
                          <TableCell className="text-right">{product.reorderPoint}</TableCell>
                          <TableCell>{product.supplier?.name || '-'}</TableCell>
                          <TableCell className="text-right">{formatCurrency(product.price)}</TableCell>
                          <TableCell>
                            {severity === 'critical' && (
                              <Badge className="bg-red-100 text-red-800 hover:bg-red-200">
                                Kritis
                              </Badge>
                            )}
                            {severity === 'warning' && (
                              <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">
                                Peringatan
                              </Badge>
                            )}
                            {severity === 'low' && (
                              <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
                                Rendah
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {!loading && meta.totalPages > 1 && (
              <div className="mt-4 flex justify-center">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage((prev) => Math.max(prev - 1, 1));
                        }}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    <PaginationItem>
                      <span className="px-4">
                        Halaman {currentPage} dari {meta.totalPages}
                      </span>
                    </PaginationItem>
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage((prev) => Math.min(prev + 1, meta.totalPages));
                        }}
                        className={currentPage === meta.totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="mt-4 flex justify-between">
          <Button
            variant="outline"
            className="border-red-200 hover:bg-red-50 hover:text-red-700"
            onClick={() => router.push('/inventory')}
          >
            <FaArrowLeft className="mr-1" /> Kembali ke Beranda
          </Button>
          <CreatePurchaseOrderButton products={products} />
        </div>
      </div>
    </InventoryPageLayout>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions);

  if (!session) {
    return {
      redirect: {
        destination: '/login',
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
};

export default LowStockPage;
