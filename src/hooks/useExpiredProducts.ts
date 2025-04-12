import { useEffect, useState } from 'react';
import { ProductWithExpiry } from '../types';

export const useExpiredProducts = () => {
  const [expiredProducts, setExpiredProducts] = useState<ProductWithExpiry[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchExpiredProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/products/expired');
      const data = await response.json();
      setExpiredProducts(data);
    } catch (error) {
      console.error('Failed to fetch expired products', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpiredProducts();
  }, []);

  return { expiredProducts, loading, refresh: fetchExpiredProducts };
};
