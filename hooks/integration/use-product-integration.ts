import { useState, useEffect } from 'react';

/**
 * Hook untuk integrasi produk dan kategori antara modul POS dan Inventaris
 * Memungkinkan POS mengakses data produk dan kategori dari modul Inventaris
 */
const useProductIntegration = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Load kategori produk dari modul inventaris
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setIsLoading(true);
        // Dalam implementasi sebenarnya, ini akan memanggil API
        // Menggunakan localStorage untuk demo
        const storedCategories = localStorage.getItem('productCategories');
        
        // Jika ada kategori tersimpan, gunakan itu
        if (storedCategories) {
          const parsedCategories = JSON.parse(storedCategories);
          setCategories(parsedCategories);
        } else {
          // Data kategori produk dummy
          const defaultCategories = [
            { id: 'cat001', name: 'Obat Resep', count: 145, icon: 'FaPrescription' },
            { id: 'cat002', name: 'Obat Bebas', count: 87, icon: 'FaMedkit' },
            { id: 'cat003', name: 'Herbal & Suplemen', count: 62, icon: 'FaLeaf' },
            { id: 'cat004', name: 'Vitamin & Nutrisi', count: 53, icon: 'FaAppleAlt' },
            { id: 'cat005', name: 'Perawatan Tubuh', count: 41, icon: 'FaPumpSoap' },
            { id: 'cat006', name: 'Perawatan Bayi', count: 29, icon: 'FaBaby' },
            { id: 'cat007', name: 'Alat Kesehatan', count: 38, icon: 'FaFirstAid' }
          ];
          
          localStorage.setItem('productCategories', JSON.stringify(defaultCategories));
          setCategories(defaultCategories);
        }
      } catch (error) {
        console.error('Error loading product categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCategories();
  }, []);

  // Load produk berdasarkan kategori yang dipilih
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setIsLoading(true);
        // Dalam implementasi sebenarnya, ini akan memanggil API
        // Menggunakan dummy data untuk demo
        
        // Data produk dummy
        const allProducts = [
          // Kategori Obat Resep (cat001)
          { id: 'prod001', name: 'Amoxicillin 500mg', price: 15000, category: 'cat001', stock: 150, requiresPrescription: true },
          { id: 'prod002', name: 'Cefixime 200mg', price: 18000, category: 'cat001', stock: 120, requiresPrescription: true },
          { id: 'prod003', name: 'Omeprazole 20mg', price: 12000, category: 'cat001', stock: 180, requiresPrescription: true },
          
          // Kategori Obat Bebas (cat002)
          { id: 'prod004', name: 'Paracetamol 500mg', price: 8000, category: 'cat002', stock: 200, requiresPrescription: false },
          { id: 'prod005', name: 'Ibuprofen 400mg', price: 9500, category: 'cat002', stock: 180, requiresPrescription: false },
          { id: 'prod006', name: 'Antasida Tablet', price: 7500, category: 'cat002', stock: 160, requiresPrescription: false },
          
          // Kategori Herbal & Suplemen (cat003)
          { id: 'prod007', name: 'Kunyit Kapsul', price: 24000, category: 'cat003', stock: 90, requiresPrescription: false },
          { id: 'prod008', name: 'Minyak Ikan 1000mg', price: 85000, category: 'cat003', stock: 75, requiresPrescription: false },
          { id: 'prod009', name: 'Temulawak Kapsul', price: 35000, category: 'cat003', stock: 60, requiresPrescription: false },
          
          // Kategori Vitamin & Nutrisi (cat004)
          { id: 'prod010', name: 'Multivitamin Harian', price: 45000, category: 'cat004', stock: 100, requiresPrescription: false },
          { id: 'prod011', name: 'Vitamin C 1000mg', price: 38000, category: 'cat004', stock: 120, requiresPrescription: false },
          { id: 'prod012', name: 'Kalsium + D3', price: 55000, category: 'cat004', stock: 80, requiresPrescription: false },
          
          // Kategori Perawatan Tubuh (cat005)
          { id: 'prod013', name: 'Sabun Antiseptik', price: 18500, category: 'cat005', stock: 150, requiresPrescription: false },
          { id: 'prod014', name: 'Pelembab Kulit', price: 32000, category: 'cat005', stock: 75, requiresPrescription: false },
          { id: 'prod015', name: 'Gel Pendingin', price: 28000, category: 'cat005', stock: 60, requiresPrescription: false },
          
          // Kategori Perawatan Bayi (cat006)
          { id: 'prod016', name: 'Bubur Bayi Organik', price: 42000, category: 'cat006', stock: 45, requiresPrescription: false },
          { id: 'prod017', name: 'Minyak Telon', price: 24500, category: 'cat006', stock: 60, requiresPrescription: false },
          { id: 'prod018', name: 'Bedak Bayi', price: 19000, category: 'cat006', stock: 80, requiresPrescription: false },
          
          // Kategori Alat Kesehatan (cat007)
          { id: 'prod019', name: 'Termometer Digital', price: 75000, category: 'cat007', stock: 40, requiresPrescription: false },
          { id: 'prod020', name: 'Tensimeter', price: 350000, category: 'cat007', stock: 25, requiresPrescription: false },
          { id: 'prod021', name: 'Alat Tes Gula Darah', price: 280000, category: 'cat007', stock: 15, requiresPrescription: false },
        ];
        
        // Filter berdasarkan kategori
        if (selectedCategory === 'all') {
          setProducts(allProducts);
        } else {
          const filteredProducts = allProducts.filter(
            product => product.category === selectedCategory
          );
          setProducts(filteredProducts);
        }
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, [selectedCategory]);

  return {
    isLoading,
    categories,
    products,
    selectedCategory,
    setSelectedCategory
  };
};

export default useProductIntegration;
