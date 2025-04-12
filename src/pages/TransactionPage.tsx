import { useState } from 'react';
import { useProducts, useTransactions } from '../hooks';
import { Product } from '@prisma/client';

export const TransactionPage = () => {
  const { products } = useProducts();
  const { createTransaction } = useTransactions();
  const [selectedProducts, setSelectedProducts] = useState<{product: Product, quantity: number}[]>([]);

  const addProduct = (product: Product) => {
    setSelectedProducts(prev => {
      const existing = prev.find(p => p.product.id === product.id);
      if (existing) {
        return prev.map(p => 
          p.product.id === product.id 
            ? {...p, quantity: p.quantity + 1} 
            : p
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleCheckout = async () => {
    const transactionData = {
      items: selectedProducts.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      })),
      paymentMethod: 'CASH',
      total: selectedProducts.reduce(
        (sum, item) => sum + (item.product.price * item.quantity), 0
      )
    };

    await createTransaction(transactionData);
    setSelectedProducts([]);
  };

  return (
    <div className="flex h-screen">
      <div className="w-3/4 p-4">
        <h2 className="text-xl font-bold mb-4">Products</h2>
        <div className="grid grid-cols-4 gap-4">
          {products.map(product => (
            <div 
              key={product.id} 
              onClick={() => addProduct(product)}
              className="border p-4 rounded-lg cursor-pointer hover:bg-amber-50"
            >
              <h3>{product.name}</h3>
              <p>${product.price.toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="w-1/4 bg-amber-100 p-4">
        <h2 className="text-xl font-bold mb-4">Cart</h2>
        {selectedProducts.map(item => (
          <div key={item.product.id} className="flex justify-between mb-2">
            <span>{item.product.name} x {item.quantity}</span>
            <span>${(item.product.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <button 
          onClick={handleCheckout}
          className="w-full bg-amber-500 hover:bg-amber-600 text-white py-2 px-4 rounded mt-4"
        >
          Checkout
        </button>
      </div>
    </div>
  );
};
