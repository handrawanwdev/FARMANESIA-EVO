import { BASE_URL } from "@/lib/constants";
import fetcher from "@/lib/fetcher";
import { Products } from "@/types/products";
import { SimplifiedProduct } from "@/types/simplified-products";
import useSWR, { mutate } from "swr";
import { ApiResponse, handleApiResponse } from '@/lib/api-utils';
import { toastAlert } from '@/components/common/alerts';
import { mockProducts as inventoryProducts, mockStocks } from "@/modules/inventory/types";
import { mockProducts } from "@/lib/mock-data";

interface TotalPageProps {
  status: number,
  totalPages: number
}

// Define product type with stock thresholds
interface ProductWithStock extends SimplifiedProduct {
  stock: number;
  minStock: number;
  buyPrice: number;
}

// Adapter untuk mengkonversi produk dari modul inventory ke format yang kompatibel dengan POS
const mapInventoryProductToPOS = (): ProductWithStock[] => {
  return inventoryProducts.map((product, index) => {
    // Cari data stok yang sesuai dengan produk
    const stockData = mockStocks.find(s => s.productId === product.id) || {
      initialStock: 0,
      inStock: 0,
      outStock: 0,
      currentStock: 100, // Default jika tidak ditemukan
      lastUpdated: new Date()
    };

    // Konversi dari kategori ID ke nama kategori (simplifikasi)
    const categoryMap: {[key: string]: string} = {
      '1': 'Obat Bebas',
      '2': 'Obat Bebas Terbatas',
      '3': 'Obat Keras',
      '4': 'Alat Kesehatan',
      '5': 'Suplemen',
      '6': 'Herbal',
      '7': 'Susu & Nutrisi',
      '8': 'Perawatan Tubuh'
    };

    const categoryName = categoryMap[product.categoryId] || 'Lainnya';
    
    // Gunakan default image jika imageUrl tidak ada
    const imageUrl = product.imageUrl || '/images/obat-image.jpg';
    
    // Log untuk memastikan gambar diproses dengan benar
    console.log(`Product ${product.id}: ${product.name}, Image: ${imageUrl}`);

    return {
      id: product.id,
      name: product.name,
      price: product.sellingPrice || 25000, // Default price jika tidak ada
      stock: stockData.currentStock,
      minStock: product.minStock || 10,
      buyPrice: product.purchasePrice || 15000,
      category: categoryName,
      image: imageUrl, // Path ke gambar dari inventory
      description: product.description || '',
      barcode: product.barcode,
      sku: product.sku,
      // Tambahan properti untuk memudahkan debugging
      hasImage: !!product.imageUrl,
      originalImageUrl: product.imageUrl
    };
  });
};

// Combine dengan mock data yang sudah ada untuk memastikan backward compatibility
const mockProductsWithStock: ProductWithStock[] = mapInventoryProductToPOS();

const useProduct = () => {
  // Using mock data instead of API calls
  const mockTotalPages = { status: 200, totalPages: 1 };
  
  // Simulate loading state for 1 second
  const { data, error, isLoading } = useSWR<ProductWithStock[]>(
    'mock-products-with-stock',
    () => new Promise<ProductWithStock[]>((resolve) => {
      setTimeout(() => {
        // Selalu map ulang untuk mendapatkan data terbaru dari inventory
        const updatedProducts = mapInventoryProductToPOS();
        resolve(updatedProducts);
      }, 1000);
    })
  );

  // Filter products with stock below minimum threshold
  const lowStockProducts = data ? data.filter(product => product.stock < product.minStock) : [];
  
  const getProductByCurrentPage = async (currentPage: number): Promise<ApiResponse<SimplifiedProduct[]>> => {
    try {
      // Return mock data instead of making an API call
      return {
        status: 200,
        data: mockProductsWithStock,
        message: "Success",
        error: null,
        success: true
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      return {
        status: 500,
        data: [],
        message: "Error fetching products",
        error: "Failed to fetch products",
        success: false
      };
    }
  };

  const createProduct = async (data: any, id: string): Promise<ApiResponse<any>> => {
    try {
      // Simulate successful product creation
      toastAlert('Product Berhasil Ditambahkan', 'success');
      return { 
        data: { ...data, id }, 
        error: null, 
        success: true,
        status: 200,
        message: "Product created successfully"
      };
    } catch (error) {
      console.error('Error creating product:', error);
      toastAlert('Product Gagal Ditambahkan', 'error');
      return { 
        data: null, 
        error: "Failed to create product", 
        success: false,
        status: 500,
        message: "Error creating product"
      };
    }
  };

  const updateProduct = async (data: any, id: string): Promise<ApiResponse<any>> => {
    try {
      // Simulate successful product update
      toastAlert('Product Berhasil Diperbarui', 'success');
      return { 
        data: { ...data, id }, 
        error: null, 
        success: true,
        status: 200,
        message: "Product updated successfully"
      };
    } catch (error) {
      console.error('Error updating product:', error);
      toastAlert('Product Gagal Diperbarui', 'error');
      return { 
        data: null, 
        error: "Failed to update product", 
        success: false,
        status: 500,
        message: "Error updating product"
      };
    }
  };

  const deleteProduct = async (id: string): Promise<ApiResponse<any>> => {
    try {
      // Simulate successful product deletion
      toastAlert('Product Berhasil Dihapus', 'success');
      return { 
        data: { id }, 
        error: null, 
        success: true,
        status: 200,
        message: "Product deleted successfully"
      };
    } catch (error) {
      console.error('Error deleting product:', error);
      toastAlert('Product Gagal Dihapus', 'error');
      return { 
        data: null, 
        error: "Failed to delete product", 
        success: false,
        status: 500,
        message: "Error deleting product"
      };
    }
  };

  const getProductById = async (id: string): Promise<ApiResponse<any>> => {
    try {
      const product = mockProductsWithStock.find(p => p.id === id);
      return { 
        data: product || null, 
        error: product ? null : 'Product not found', 
        success: !!product,
        status: product ? 200 : 404,
        message: product ? "Product found" : "Product not found"
      };
    } catch (error) {
      console.error('Error fetching product:', error);
      return { 
        data: null, 
        error: "Failed to fetch product", 
        success: false,
        status: 500,
        message: "Error fetching product"
      };
    }
  };

  return {
    products: data || [],
    error,
    isLoading,
    getProductByCurrentPage,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    lowStockProducts  // Added low stock products for dashboard
  };
};

export default useProduct;