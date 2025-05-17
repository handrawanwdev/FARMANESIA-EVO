import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Category } from '@/services/inventory.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

const categorySchema = z.object({
  name: z.string().min(1, 'Nama kategori wajib diisi'),
  description: z.string().optional(),
  color: z.string().default('gray'),
  isActive: z.boolean().default(true),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  initialData?: Category | null;
  onSubmit: (data: CategoryFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export function CategoryForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
}: CategoryFormProps) {
  const [selectedColor, setSelectedColor] = useState<string>('gray');
  
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
      color: initialData?.color || 'gray',
      isActive: initialData?.isActive ?? true,
    },
  });

  const { register, handleSubmit, formState: { errors }, setValue, watch } = form;
  const currentColor = watch('color');

  useEffect(() => {
    if (initialData) {
      setSelectedColor(initialData.color || 'gray');
      setValue('name', initialData.name);
      setValue('description', initialData.description || '');
      setValue('color', initialData.color || 'gray');
      setValue('isActive', initialData.isActive);
    }
  }, [initialData, setValue]);

  const colors = [
    'gray', 'red', 'orange', 'yellow', 'green', 'teal', 
    'blue', 'indigo', 'purple', 'pink', 'rose', 'amber'
  ];

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    setValue('color', color);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nama Kategori <span className="text-red-500">*</span></Label>
        <Input
          id="name"
          placeholder="Contoh: Antibiotik"
          {...register('name')}
          className={errors.name ? 'border-red-500' : ''}
        />
        {errors.name && (
          <p className="text-sm text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Input
          id="description"
          placeholder="Contoh: Obat untuk melawan infeksi bakteri"
          {...register('description')}
        />
      </div>

      <div className="space-y-2">
        <Label>Warna</Label>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <div
              key={color}
              className={`w-8 h-8 rounded-full cursor-pointer border-2 ${
                currentColor === color ? 'ring-2 ring-offset-2 ring-primary' : 'border-transparent'
              }`}
              style={{ backgroundColor: `var(--${color}-500)` }}
              onClick={() => handleColorSelect(color)}
              title={color}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="isActive"
          {...register('isActive')}
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        />
        <Label htmlFor="isActive">Aktif</Label>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Menyimpan...
            </>
          ) : initialData ? (
            'Simpan Perubahan'
          ) : (
            'Tambah Kategori'
          )}
        </Button>
      </div>
    </form>
  );
}
