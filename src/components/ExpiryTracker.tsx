import { useEffect, useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { ProductWithExpiry } from '../types';

export const ExpiryTracker = () => {
  const { products }: { products: ProductWithExpiry[] } = useProducts();
  const [expiringSoon, setExpiringSoon] = useState<ProductWithExpiry[]>([]);
  const [criticalItems, setCriticalItems] = useState<ProductWithExpiry[]>([]);

  useEffect(() => {
    const now = new Date();
    const thresholdDate = new Date();
    thresholdDate.setMonth(now.getMonth() + 3); // 3 months from now
    
    const expiring = products.filter(p => 
      p.expiryDate && new Date(p.expiryDate) < thresholdDate
    );
    const critical = products.filter(p => p.stock && p.stock < 10);
    
    setExpiringSoon(expiring);
    setCriticalItems(critical);
  }, [products]);

  return (
    <div className="space-y-6">
      <div className="bg-red-50 p-4 rounded-lg border border-red-200">
        <h3 className="font-bold text-red-700 mb-2">Expiring Soon ({expiringSoon.length})</h3>
        <ul className="space-y-2">
          {expiringSoon.map((product: ProductWithExpiry) => (
            <li key={product.id} className="flex justify-between">
              <span>{product.name}</span>
              <span className="text-red-600">
                {product.expiryDate?.toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
        <h3 className="font-bold text-amber-700 mb-2">Low Stock ({criticalItems.length})</h3>
        <ul className="space-y-2">
          {criticalItems.map((product: ProductWithExpiry) => (
            <li key={product.id} className="flex justify-between">
              <span>{product.name}</span>
              <span className="text-amber-600">
                {product.stock} remaining
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
