import { useForm } from 'react-hook-form';
import { useProducts } from '../hooks/useProducts';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const productSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().optional(),
  price: z.number().min(0.01, 'Price must be positive'),
  stock: z.number().min(0, 'Stock cannot be negative')
});

export const ProductForm = () => {
  const { createProduct } = useProducts();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(productSchema)
  });

  const onSubmit = async (data) => {
    try {
      await createProduct(data);
      alert('Product created successfully!');
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label>Product Name</label>
        <input {...register('name')} />
        {errors.name && <span className="text-red-500">{errors.name.message}</span>}
      </div>
      
      <div>
        <label>Price</label>
        <input type="number" step="0.01" {...register('price', { valueAsNumber: true })} />
        {errors.price && <span className="text-red-500">{errors.price.message}</span>}
      </div>

      <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white py-2 px-4 rounded">
        Add Product
      </button>
    </form>
  );
};
