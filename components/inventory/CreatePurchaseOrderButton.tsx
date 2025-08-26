import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { Button } from '@/components/ui/button';
import { FaShoppingCart } from 'react-icons/fa';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LowStockProduct } from '@/hooks/use-low-stock-products';

interface CreatePurchaseOrderButtonProps {
  products?: LowStockProduct[];
  variant?: 'default' | 'outline' | 'secondary';
  size?: 'default' | 'sm' | 'lg';
}

const CreatePurchaseOrderButton = ({
  products = [],
  variant = 'default',
  size = 'default',
}: CreatePurchaseOrderButtonProps) => {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreateOrder = () => {
    // Store product IDs in localStorage to be retrieved on the create order page
    if (products && products.length > 0) {
      // Only select products that have supplier information
      const productsWithSupplier = products.filter(p => p.supplier && p.supplier.id);
      
      // Group products by supplier
      const productsBySupplier = productsWithSupplier.reduce((acc, product) => {
        const supplierId = product.supplier!.id;
        if (!acc[supplierId]) {
          acc[supplierId] = [];
        }
        acc[supplierId].push({
          id: product.id,
          quantity: product.reorderPoint - product.stock, // Calculate required quantity
        });
        return acc;
      }, {} as Record<string, Array<{id: string, quantity: number}>>);
      
      // Store in localStorage for the purchase order creation page to use
      localStorage.setItem('lowStockProductsForOrder', JSON.stringify(productsBySupplier));
    }
    
    // Navigate to create purchase order page
    router.push('/purchasing/orders/create');
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => {
          if (products && products.length > 0) {
            setIsDialogOpen(true);
          } else {
            router.push('/purchasing/orders/create');
          }
        }}
        className={variant === 'default' ? 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600' : ''}
      >
        <FaShoppingCart className="mr-2" />
        Buat Pesanan Pembelian
      </Button>

      {/* Confirmation dialog for bulk order creation */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buat Pesanan Pembelian</DialogTitle>
            <DialogDescription>
              Buat pesanan pembelian untuk {products.length} produk dengan stok rendah?
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="text-sm text-gray-500 mb-2">
              Pesanan akan dikelompokkan berdasarkan pemasok:
            </div>
            <ul className="max-h-40 overflow-y-auto space-y-1">
              {/* Group products by supplier and show count */}
              {Object.entries(
                products.reduce((acc, product) => {
                  const supplierName = product.supplier?.name || 'Tanpa Pemasok';
                  if (!acc[supplierName]) {
                    acc[supplierName] = 0;
                  }
                  acc[supplierName]++;
                  return acc;
                }, {} as Record<string, number>)
              ).map(([supplier, count]) => (
                <li key={supplier} className="text-sm">
                  <span className="font-medium">{supplier}</span>: {count} produk
                </li>
              ))}
            </ul>
          </div>

          <DialogFooter className="flex justify-between sm:justify-between">
            <Button 
              variant="outline" 
              onClick={() => setIsDialogOpen(false)}
            >
              Batal
            </Button>
            <Button 
              onClick={handleCreateOrder}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              Lanjutkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CreatePurchaseOrderButton;
