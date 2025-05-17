import { useState, useCallback, useEffect } from 'react';
import { Category, categoryService } from '@/services/inventory.service';
import { useToast } from '@/components/ui/use-toast';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  const fetchCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await categoryService.getAll({
        page: pagination.page,
        limit: pagination.limit,
        search: searchQuery || undefined,
      });
      
      setCategories(response.data.data);
      setPagination({
        ...pagination,
        total: response.data.total,
        totalPages: response.data.totalPages,
      });
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch categories'));
      toast({
        title: 'Error',
        description: 'Gagal memuat kategori',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, searchQuery, toast]);

  const createCategory = async (data: Omit<Category, 'id' | 'productCount'>) => {
    try {
      const response = await categoryService.create(data);
      await fetchCategories();
      toast({
        title: 'Berhasil',
        description: 'Kategori berhasil ditambahkan',
      });
      return response.data;
    } catch (err) {
      console.error('Error creating category:', err);
      toast({
        title: 'Error',
        description: 'Gagal menambahkan kategori',
        variant: 'destructive',
      });
      throw err;
    }
  };

  const updateCategory = async (id: string, data: Partial<Category>) => {
    try {
      const response = await categoryService.update(id, data);
      await fetchCategories();
      toast({
        title: 'Berhasil',
        description: 'Kategori berhasil diperbarui',
      });
      return response.data;
    } catch (err) {
      console.error('Error updating category:', err);
      toast({
        title: 'Error',
        description: 'Gagal memperbarui kategori',
        variant: 'destructive',
      });
      throw err;
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await categoryService.delete(id);
      await fetchCategories();
      toast({
        title: 'Berhasil',
        description: 'Kategori berhasil dihapus',
      });
    } catch (err) {
      console.error('Error deleting category:', err);
      toast({
        title: 'Error',
        description: 'Gagal menghapus kategori',
        variant: 'destructive',
      });
      throw err;
    }
  };

  const toggleCategoryStatus = async (id: string, isActive: boolean) => {
    try {
      await categoryService.toggleStatus(id, isActive);
      await fetchCategories();
      toast({
        title: 'Berhasil',
        description: `Kategori berhasil ${isActive ? 'diaktifkan' : 'dinonaktifkan'}`,
      });
    } catch (err) {
      console.error('Error toggling category status:', err);
      toast({
        title: 'Error',
        description: `Gagal ${isActive ? 'mengaktifkan' : 'menonaktifkan'} kategori`,
        variant: 'destructive',
      });
      throw err;
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    isLoading,
    error,
    pagination,
    searchQuery,
    setSearchQuery,
    setPagination,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,
    refetch: fetchCategories,
  };
};
