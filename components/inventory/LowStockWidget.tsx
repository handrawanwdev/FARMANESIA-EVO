import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FaExclamationTriangle, FaShoppingCart } from 'react-icons/fa';
import { useRouter } from 'next/router';
import { formatCurrency } from '@/utils/format';
import useLowStockProducts from '@/hooks/use-low-stock-products';
import { Skeleton } from '@/components/ui/skeleton';

interface LowStockWidgetProps {
  limit?: number;
  showViewMore?: boolean;
  compact?: boolean;
}

const LowStockWidget = ({ 
  limit = 5, 
  showViewMore = true, 
  compact = false 
}: LowStockWidgetProps) => {
  const router = useRouter();
  
  const { products, loading, error } = useLowStockProducts({
    limit,
    sortBy: 'stock',
    sortOrder: 'ASC',
    autoFetch: true
  });

  // Calculate stock status severity (used for color coding)
  const getStockSeverity = (stock: number, reorderPoint: number) => {
    const ratio = stock / reorderPoint;
    if (ratio <= 0.25) return 'critical';
    if (ratio <= 0.5) return 'warning';
    return 'low';
  };

  // Get badge color based on severity
  const getBadgeColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'warning':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center text-lg font-semibold">
          <FaExclamationTriangle className="mr-2 text-red-500" />
          Produk Stok Rendah
        </CardTitle>
      </CardHeader>

      <CardContent>
        {loading ? (
          // Loading skeleton
          <div className="space-y-2">
            {[...Array(limit)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : error ? (
          // Error state
          <div className="text-sm text-red-500">{error}</div>
        ) : products.length === 0 ? (
          // Empty state
          <div className="text-sm text-gray-500">
            Tidak ada produk dengan stok rendah saat ini.
          </div>
        ) : (
          // Products list
          <div className="space-y-2">
            {products.map((product) => {
              const severity = getStockSeverity(product.stock, product.reorderPoint);
              return (
                <div 
                  key={product.id} 
                  className="flex items-center justify-between border-b border-gray-100 pb-2"
                >
                  <div className="flex-1">
                    <div className={compact ? "text-xs font-medium" : "text-sm font-medium"}>
                      {product.name}
                    </div>
                    {!compact && (
                      <div className="text-xs text-gray-500">
                        {product.category?.name} • SKU: {product.sku}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center">
                    <Badge className={`text-xs ${getBadgeColor(severity)}`}>
                      {product.stock}/{product.reorderPoint}
                    </Badge>
                  </div>
                </div>
              );
            })}

            <div className="mt-3 pt-2 flex justify-between">
              {showViewMore && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/inventory/low-stock')}
                  className="text-xs border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  Lihat Semua
                </Button>
              )}
              
              <Button
                size="sm"
                onClick={() => router.push('/purchasing/orders/create')}
                className="text-xs bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              >
                <FaShoppingCart className="mr-1" />
                Buat Pesanan
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LowStockWidget;
