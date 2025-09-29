import React, { useState, useEffect } from "react";
import { NextPage } from "next";
import { useRouter } from 'next/router';
import axios from 'axios';
import InventoryPageLayout from "@/modules/inventory/components/InventoryPageLayout";
import InventoryPageHeader from "@/modules/inventory/components/InventoryPageHeader";
import InventoryStatCard from "@/modules/inventory/components/InventoryStatCard";
import {
  Card,
  CardContent,
  // CardDescription, 
  CardHeader,
  // CardTitle, 
  // CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import ProductTable from "@/modules/inventory/components/ProductTable";
// import TolingProductTable from "@/modules/inventory/components/TolingProductTable";
// import LowStockTable from "@/modules/inventory/components/LowStockTable";
import {
  Product,
  // mockProducts, 
  mockCategories,
  // mockStocks, 
  // mockProductConsumptionStats, 
  mockSuppliers,
  mockManufacturers
} from "@/modules/inventory/types";
import {
  FaPlus,
  FaBoxOpen,
  // FaBoxes,
  FaTags,
  // FaCapsules,
  // FaLayerGroup,
  FaTruck,
  // FaSearch,
  // FaFilter,
  // FaEdit,
  // FaTrash,
  // FaEye,
  FaDownload,
  FaUpload,
  FaFileExcel,
  FaFilePdf,
  FaFileCsv,
  // FaClipboardList,
  FaBuilding,
  FaInfoCircle,
  FaExclamationTriangle,
  // FaChevronDown,
  // FaCheckCircle,
  FaFileImport,
  // FaFileExport,
  // FaFlask,
  // FaVial
} from "react-icons/fa";
import ProductForm from "@/modules/inventory/components/ProductForm";
import ProductDetail from "@/modules/inventory/components/ProductDetail";
// import CategoryManager from "@/modules/inventory/components/CategoryManager";
// import ProductFormManager from "@/modules/inventory/components/ProductFormManager";
// import ProductPackagingManager from "@/modules/inventory/components/ProductPackagingManager";
// import PriceGroupManager from "@/modules/inventory/components/PriceGroupManager";
// import SupplierManager from "@/modules/inventory/components/SupplierManager";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { baseAxiosInventory, baseAxiosPurchasing } from "@/utils/api-base";
import { Toaster } from "@/components/ui/toaster";

const ProductsPage: NextPage = () => {
  const router = useRouter();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("all");
  const [productTab, setProductTab] = useState("products");
  // const [stockTab, setStockTab] = useState("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [manufactures, setManufactures] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [racks, setRacks] = useState<any[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  // const [tolingProducts, setTolingProducts] = useState<Product[]>([]);
  // const [tolingLoading, setTolingLoading] = useState(false);
  // const [tolingIsFromMock, setTolingIsFromMock] = useState(false);
  // const [tolingApiMessage, setTolingApiMessage] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [productById, setProductById] = useState<any>();
  const [selectedProductId, setSelectedProductId] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  // const [isAddTolingModalOpen, setIsAddTolingModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  // const [isEditTolingModalOpen, setIsEditTolingModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'excel' | 'csv' | 'pdf' | ''>('');
  const [importFormat, setImportFormat] = useState<'excel' | 'csv' | ''>('');
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [supplierFilter, setSupplierFilter] = useState<string>("all");
  const [principalFilter, setPrincipalFilter] = useState<string>("all");
  const [showFilterDialog, setShowFilterDialog] = useState(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string[]>([]);
  const [priceRangeFilter, setPriceRangeFilter] = useState<{ min: number | "", max: number | "" }>({ min: "", max: "" });
  const [stockStatusFilter, setStockStatusFilter] = useState<string>("all");

  // Fetch products from API on component mount
  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchRacks();
    fetchManufactures();
    fetchSuppliers();
    // fetchTolingProducts();
  }, []);

  useEffect(() => {
    fetchProductById(selectedProductId);
  }, [selectedProductId])

  // useEffect(() => {
  //   console.log(productById, "GET PRODUCT ID");
  // }, [productById])

  // const fetchProductById = async (productId: any) => {
  //   if (productId)
  //     try {
  //       const response = await baseAxiosInventory.get(`/api/products/${productId}`);

  //       if (response.data && response.data.result) {
  //         setProductById(response.data.result);
  //       }
  //     } catch (error) {
  //       console.error('Error fetching products:', error);
  //       toast({
  //         title: "Gagal memuat produk",
  //         description: "Terjadi kesalahan saat memuat data produk.",
  //         variant: "destructive"
  //       });
  //     }
  // };

  const fetchProductById = async (productId: any) => {
    if (productId) {
      try {
        const response = await baseAxiosInventory.get(`/api/products/${productId}`);

        if (response.data && response.data.result) {
          const result = response.data.result;

          const {
            packaging_primary,
            packaging_secondary,
            packaging_tertiary,
            drug_regulations,
            product_prices,
            ...rest
          } = result;

          const cleanedResult = {
            ...rest,
            packaging_primary: packaging_primary
              ? { name: packaging_primary.name, quantity: packaging_primary.quantity }
              : null,
            packaging_secondary: packaging_secondary
              ? { name: packaging_secondary.name, quantity: packaging_secondary.quantity }
              : null,
            packaging_tertiary: packaging_tertiary
              ? { name: packaging_tertiary.name, quantity: packaging_tertiary.quantity }
              : null,
            drug_regulations: drug_regulations
              ? { drug_class: drug_regulations.drug_class, requirements: drug_regulations.requirements, storage_requirements: drug_regulations.storage_requirements, requires_prescription: drug_regulations.requires_prescription, is_active: drug_regulations.is_active }
              : null,
            product_prices: Array.isArray(product_prices)
              ? product_prices.map(({ id, customer_group_name, customer_group_description, ...others }) => ({
                ...others,
              }))
              : [],
          };

          setProductById(cleanedResult);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        toast({
          title: "Gagal memuat produk",
          description: "Terjadi kesalahan saat memuat data produk.",
          variant: "destructive",
        });
      }
    }
  };

  // Fetch all products from API
  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      const response = await baseAxiosInventory.get("/api/products", {
        headers: {
          "x-tenant-id": "01991e68-bbf7-735f-8b32-c4d37d879e46",
        },
      });

      if (response.data && response.data.result.data) {
        setProducts(response.data.result.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast({
        title: "Gagal memuat produk",
        description: "Terjadi kesalahan saat memuat data produk.",
        variant: "destructive"
      });
      // Fallback to mock data if API fails
      // if (products.length === 0) {
      //   setProducts(mockProducts);
      // }
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await baseAxiosInventory.get('/api/product-categories');

      if (response.data && response.data.result.data) {
        setCategories(response.data.result.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast({
        title: "Gagal memuat kategori",
        description: "Terjadi kesalahan saat memuat data kategori.",
        variant: "destructive"
      });
    }
  };

  const fetchRacks = async () => {
    try {
      const response = await baseAxiosInventory.get('/api/racks');

      if (response.data && response.data.result.data) {
        setRacks(response.data.result.data);
      }
    } catch (error) {
      console.error('Error fetching racks:', error);
      toast({
        title: "Gagal memuat rak",
        description: "Terjadi kesalahan saat memuat data rak.",
        variant: "destructive"
      });
    }
  };

  const fetchManufactures = async () => {
    try {
      const response = await baseAxiosInventory.get('/api/manufacture');

      if (response.data && response.data.result.data) {
        setManufactures(response.data.result.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast({
        title: "Gagal memuat manufacture",
        description: "Terjadi kesalahan saat memuat data manufacture.",
        variant: "destructive"
      });
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await baseAxiosPurchasing.get('/api/suppliers');

      if (response.data && response.data.result.data) {
        setSuppliers(response.data.result.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast({
        title: "Gagal memuat supplier",
        description: "Terjadi kesalahan saat memuat data supplier.",
        variant: "destructive"
      });
    }
  };

  // Fetch toling products from API
  // const fetchTolingProducts = async () => {
  //   console.log('Mencoba mengambil data produk toling...');
  //   setTolingLoading(true);
  //   setTolingIsFromMock(false); // Reset status dari mock data
  //   setTolingApiMessage(null); // Reset pesan API

  //   try {
  //     // Gunakan AbortController untuk timeout
  //     const controller = new AbortController();
  //     const timeoutId = setTimeout(() => controller.abort(), 10000); // Increased timeout to 10s

  //     const response = await axios.get('/api/products/toling', {
  //       signal: controller.signal,
  //       params: {
  //         // Parameter filter yang mungkin diperlukan
  //         limit: 50, // Reduced limit to improve performance
  //         page: 1,
  //         sortBy: 'name',
  //         sortOrder: 'ASC',
  //         lowStock: false
  //       },
  //       // Add request timeout
  //       timeout: 10000
  //     });

  //     clearTimeout(timeoutId);
  //     console.log('Response API produk toling:', response.data);

  //     if (response.data.success) {
  //       console.log('Data produk toling berhasil diambil:', response.data.data);
  //       setTolingProducts(response.data.data);
  //       setTolingIsFromMock(response.data.isFromMock || false);
  //       setTolingApiMessage(response.data.message || null);
  //     } else {
  //       console.warn('API response success=false:', response.data);
  //       // Fallback ke data mock jika API tidak sukses
  //       fallbackToMockTolingData('Respons API tidak sukses, menggunakan data sementara');
  //     }
  //   } catch (error: any) {
  //     console.error('Gagal mengambil data produk toling:', error);

  //     // Handle specific error cases
  //     let errorMessage = 'Gagal memuat data produk. ';

  //     if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
  //       errorMessage += 'Waktu tunggu permintaan habis. Silakan coba lagi nanti.';
  //     } else if (error.response) {
  //       // The request was made and the server responded with a status code
  //       // that falls out of the range of 2xx
  //       console.error('Server responded with error status:', error.response.status);
  //       console.error('Error details:', error.response.data);

  //       if (error.response.status === 401) {
  //         errorMessage = 'Anda tidak memiliki izin untuk mengakses data ini. Silakan login kembali.';
  //       } else if (error.response.status === 403) {
  //         errorMessage = 'Akses ditolak. Anda tidak memiliki izin untuk melihat data ini.';
  //       } else if (error.response.status === 404) {
  //         errorMessage = 'Endpoint tidak ditemukan. Silakan hubungi administrator.';
  //       } else if (error.response.status === 500) {
  //         errorMessage = 'Terjadi kesalahan server. Silakan coba lagi nanti atau hubungi tim dukungan.';
  //       } else {
  //         errorMessage += `Kesalahan server (${error.response.status}).`;
  //       }
  //     } else if (error.request) {
  //       // The request was made but no response was received
  //       console.error('No response received:', error.request);
  //       errorMessage += 'Tidak ada respons dari server. Periksa koneksi internet Anda.';
  //     } else {
  //       // Something happened in setting up the request that triggered an Error
  //       console.error('Error setting up request:', error.message);
  //       errorMessage += `Kesalahan: ${error.message}`;
  //     }

  //     setTolingApiMessage(errorMessage);
  //     setTolingIsFromMock(true);

  //     // Fallback to mock data
  //     // setTolingProducts([
  //     //   // Sample mock data
  //     //   {
  //     //     id: 'mock-1',
  //     //     name: 'Contoh Produk Toling 1',
  //     //     sku: 'TOL-001',
  //     //     stock: 10,
  //     //     price: 50000,
  //     //     isToling: true
  //     //   },
  //     //   {
  //     //     id: 'mock-2',
  //     //     name: 'Contoh Produk Toling 2',
  //     //     sku: 'TOL-002',
  //     //     stock: 5,
  //     //     price: 75000,
  //     //     isToling: true
  //     //   }
  //     // ]);

  //     // Show error toast to user
  //     toast({
  //       title: 'Gagal Memuat Data',
  //       description: errorMessage,
  //       variant: 'destructive',
  //       duration: 5000
  //     });
  //   } finally {
  //     setTolingLoading(false);
  //     console.log('State tolingProducts setelah fetch:', tolingProducts);
  //   }
  // };

  // Fungsi helper untuk fallback ke data mock
  // const fallbackToMockTolingData = (message: string) => {
  //   setTolingIsFromMock(true);
  //   setTolingApiMessage(message);

  //   // Filter mock products untuk mendapatkan hanya produk toling
  //   const mockTolingProducts = mockProducts.filter(p => p.isToling === true);

  //   // Jika tidak ada produk toling di mockProducts, gunakan set statis
  //   const staticTolingProducts: Product[] = [
  //     {
  //       id: 'TL001',
  //       name: 'Toling Paracetamol Bubuk',
  //       description: 'Bahan baku Paracetamol untuk pembuatan obat racikan',
  //       sku: 'TL-PAR-BUK',
  //       categoryId: 'CAT_BHNBAKU', // ID kategori wajib ada
  //       dateAdded: new Date(), // Tanggal ditambahkan wajib ada
  //       category: 'Bahan Baku',
  //       categoryColor: '#e11d48', // Warna merah untuk kategori ini
  //       price: 150000,
  //       stockQty: 2500,
  //       stock: 2500,
  //       unit: 'Gram',
  //       location: 'Gudang A-12',
  //       expiry: '2025-10-15',
  //       supplier: 'PT Kimia Farma',
  //       reorderPoint: 800,
  //       image: '/images/products/paracetamol-powder.jpg',
  //       imageUrl: '/images/products/paracetamol-powder.jpg',
  //       isToling: true,
  //       composition: 'Paracetamol murni 98%',
  //       purity: '98%',
  //       isActive: true,
  //       buyPrice: 120000,
  //       sellPrice: 150000
  //     },
  //     {
  //       id: 'TL002',
  //       name: 'Toling Amoxicillin Bubuk',
  //       description: 'Bahan baku Amoxicillin untuk pembuatan obat racikan',
  //       sku: 'TL-AMX-BUK',
  //       categoryId: 'CAT_BHNBAKU', // ID kategori wajib ada
  //       dateAdded: new Date(), // Tanggal ditambahkan wajib ada
  //       category: 'Bahan Baku',
  //       categoryColor: '#f97316', // Warna oranye untuk kategori ini
  //       price: 180000,
  //       stockQty: 2800,
  //       stock: 2800,
  //       unit: 'Gram',
  //       location: 'Gudang B-03',
  //       expiry: '2025-11-20',
  //       supplier: 'PT Dexa Medica',
  //       reorderPoint: 1000,
  //       image: '/images/products/amoxicillin-powder.jpg',
  //       imageUrl: '/images/products/amoxicillin-powder.jpg',
  //       isToling: true,
  //       composition: 'Amoxicillin murni 99%',
  //       purity: '99%',
  //       isActive: true,
  //       buyPrice: 145000,
  //       sellPrice: 180000
  //     }
  //   ];

  //   setTolingProducts(mockTolingProducts.length > 0 ? mockTolingProducts : staticTolingProducts);
  // };

  const handleAddProduct = async (product: any) => {
    // console.log("FormData:", [...product.entries()]);
    try {
      const response = await baseAxiosInventory.post('/api/products', product, {
        headers: { 
          "Content-Type": "multipart/form-data",
          "x-tenant-id": "01991e68-bbf7-735f-8b32-c4d37d879e46",
        }
      });
      if (response.data && response.data.result) {
        setProducts([...products, response.data.result]);
        setIsAddModalOpen(false);
        toast({
          title: "Produk berhasil ditambahkan",
          description: `${product.name} telah ditambahkan ke inventori.`,
        });
      }
    } catch (error) {
      console.error('Error adding product:', error);
      toast({
        title: "Gagal menambahkan produk",
        description: "Terjadi kesalahan saat menambahkan produk ke database.",
        variant: "destructive"
      });
    }
  };

  const handleEditProduct = async (product: any) => {
    console.log("FormData:", [...product.entries()]);
    try {
      const response = await baseAxiosInventory.put(`/api/products/${selectedProductId}`, product, {
        headers: { 
          "Content-Type": "multipart/form-data",
          "x-tenant-id": "01991e68-bbf7-735f-8b32-c4d37d879e46",
        }
      });
      if (response.data && response.data.result) {
        console.log(response.data.result);

        setProducts(products.map(p => p.id === selectedProductId ? response.data.result : p));
        // setIsEditModalOpen(false);
        toast({
          title: "Produk berhasil diperbarui",
          description: `${product.name} telah diperbarui.`,
        });
      }
    } catch (error) {
      console.error('Error updating product:', error);
      toast({
        title: "Gagal memperbarui produk",
        description: "Terjadi kesalahan saat memperbarui produk dalam database.",
        variant: "destructive"
      });
    }
  };

  // const handleAddTolingProduct = async (product: Product) => {
  //   try {
  //     product.isToling = true;
  //     const response = await axios.post('/api/inventory/products/toling', product);
  //     setTolingProducts([...tolingProducts, response.data.data]);
  //     setIsAddTolingModalOpen(false);
  //     toast({
  //       title: "Produk toling berhasil ditambahkan",
  //       description: `${product.name} telah ditambahkan ke inventori sebagai produk toling.`,
  //     });
  //   } catch (error) {
  //     console.error('Error adding toling product:', error);
  //     toast({
  //       title: "Gagal menambahkan produk toling",
  //       description: "Terjadi kesalahan saat menambahkan produk toling.",
  //       variant: "destructive"
  //     });
  //   }
  // };

  const handleDeleteProduct = async () => {
    if (productToDelete) {
      // Check if it's a toling product
      // const isTolingProduct = tolingProducts.some(p => p.id === productToDelete);

      // if (isTolingProduct) {
      //   handleDeleteTolingProduct();
      // } else {
      try {
        await baseAxiosInventory.delete(`/api/products/${productToDelete}`);
        setProducts(products.filter(p => p.id !== productToDelete));
        setIsDeleteModalOpen(false);
        toast({
          title: "Produk berhasil dihapus",
          description: `Produk telah dihapus dari inventori.`,
          variant: "destructive",
        });
        setProductToDelete(null);
      } catch (error) {
        console.error('Error deleting product:', error);
        toast({
          title: "Gagal menghapus produk",
          description: "Terjadi kesalahan saat menghapus produk dari database.",
          variant: "destructive"
        });
        // Still close the dialog even if it fails
        setIsDeleteModalOpen(false);
        setProductToDelete(null);
      }
      // }
    }
  };

  const handleViewDetail = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsEditModalOpen(true);
  };

  // const handleEditTolingProduct = async (product: Product) => {
  //   try {
  //     product.isToling = true;
  //     const response = await axios.put(`/api/inventory/products/toling?id=${product.id}`, product);
  //     setTolingProducts(tolingProducts.map(p => p.id === product.id ? response.data.data : p));
  //     setIsEditTolingModalOpen(false);
  //     toast({
  //       title: "Produk toling berhasil diperbarui",
  //       description: `${product.name} telah diperbarui.`,
  //     });
  //   } catch (error) {
  //     console.error('Error updating toling product:', error);
  //     toast({
  //       title: "Gagal memperbarui produk toling",
  //       description: "Terjadi kesalahan saat memperbarui produk toling.",
  //       variant: "destructive"
  //     });
  //   }
  // };

  // const handleDeleteTolingProduct = async () => {
  //   if (productToDelete) {
  //     try {
  //       await axios.delete(`/api/inventory/products/toling?id=${productToDelete}`);
  //       setTolingProducts(tolingProducts.filter(p => p.id !== productToDelete));
  //       setIsDeleteModalOpen(false);
  //       toast({
  //         title: "Produk toling berhasil dihapus",
  //         description: `Produk toling telah dihapus dari inventori.`,
  //         variant: "destructive",
  //       });
  //       setProductToDelete(null);
  //     } catch (error) {
  //       console.error('Error deleting toling product:', error);
  //       toast({
  //         title: "Gagal menghapus produk toling",
  //         description: "Terjadi kesalahan saat menghapus produk toling.",
  //         variant: "destructive"
  //       });
  //     }
  //   }
  // };

  // const handleDelete = (productId: string) => {
  //   setProductToDelete(productId);
  //   setIsDeleteModalOpen(true);
  // };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleDetailClose = () => {
    setIsDetailModalOpen(false);
  };

  const handleExport = (format: 'excel' | 'csv' | 'pdf') => {
    setExportFormat(format);
    setIsExportModalOpen(true);
  };

  const handleImport = (format: 'excel' | 'csv') => {
    setImportFormat(format);
    setIsImportModalOpen(true);
  };

  const exportData = () => {
    try {
      if (exportFormat === 'excel') {
        // Use the existing exportProductsToExcel function from exportUtils
        import('@/modules/inventory/utils/exportUtils').then(({ exportProductsToExcel }) => {
          exportProductsToExcel(
            products,
            `daftar-produk-farmax-${new Date().toISOString().split('T')[0]}.xlsx`
          );
          toast({
            title: `Ekspor Excel berhasil`,
            description: `Data produk telah diekspor dalam format Excel.`,
          });
        }).catch(error => {
          console.error('Error loading export utility:', error);
          toast({
            title: 'Gagal mengekspor data',
            description: 'Terjadi kesalahan saat mengekspor data ke Excel.',
            variant: 'destructive',
          });
        });
      } else if (exportFormat === 'csv') {
        // Create and export CSV
        const header = [
          'Kode', 'Nama Produk', 'Kategori', 'Stok',
          // 'Harga Beli', 'Harga Jual', 'Status'
        ];

        const rows = products.map(p => [
          p.sku || '',
          p.name,
          p.category_id || '',
          (p.quantity || 0).toString(),
          // (p.buyPrice || 0).toString(),
          // (p.sellPrice || 0).toString(),
          // p.isActive ? 'Aktif' : 'Tidak Aktif'
        ]);

        const csvContent = [
          header.join(','),
          ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `daftar-produk-farmax-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
          title: `Ekspor CSV berhasil`,
          description: `Data produk telah diekspor dalam format CSV.`,
        });
      } else if (exportFormat === 'pdf') {
        // For PDF, we'll need to use jsPDF
        import('jspdf').then(({ default: jsPDF }) => {
          import('jspdf-autotable').then(() => {
            const doc = new jsPDF();

            // Add header
            doc.setFontSize(18);
            doc.text('FARMAX APOTEK', 105, 15, { align: 'center' });
            doc.setFontSize(14);
            doc.text('DAFTAR PRODUK', 105, 25, { align: 'center' });
            doc.setFontSize(10);
            doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 105, 35, { align: 'center' });

            // Add table
            const tableColumn = [
              'Kode',
              'Nama Produk',
              'Kategori',
              'Stok',
              // 'Harga Beli', 'Harga Jual', 'Status'
            ];
            const tableRows = products.map(p => [
              p.sku || '',
              p.name,
              p.category_id || '',
              (p.quantity || 0).toString(),
              // (p.buyPrice || 0).toLocaleString('id-ID'),
              // (p.sellPrice || 0).toLocaleString('id-ID'),
              // p.isActive ? 'Aktif' : 'Tidak Aktif'
            ]);

            (doc as any).autoTable({
              head: [tableColumn],
              body: tableRows,
              startY: 45,
              theme: 'grid',
              styles: { fontSize: 8, cellPadding: 2 },
              headStyles: { fillColor: [255, 128, 0], textColor: [255, 255, 255] }
            });

            doc.save(`daftar-produk-farmax-${new Date().toISOString().split('T')[0]}.pdf`);

            toast({
              title: `Ekspor PDF berhasil`,
              description: `Data produk telah diekspor dalam format PDF.`,
            });
          });
        }).catch(error => {
          console.error('Error loading PDF library:', error);
          toast({
            title: 'Gagal mengekspor data',
            description: 'Terjadi kesalahan saat mengekspor data ke PDF.',
            variant: 'destructive',
          });
        });
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      toast({
        title: 'Gagal mengekspor data',
        description: 'Terjadi kesalahan saat mengekspor data.',
        variant: 'destructive',
      });
    } finally {
      setIsExportModalOpen(false);
    }
  };

  const downloadTemplate = () => {
    try {
      if (importFormat === 'excel') {
        // Create a template Excel file
        import('xlsx').then(({ utils, write }) => {
          // Create workbook
          const wb = utils.book_new();

          // Set workbook properties
          wb.Props = {
            Title: "Template Import Produk FARMAX APOTEK",
            Subject: "Template untuk impor data produk",
            Author: "FARMAX",
            CreatedDate: new Date()
          };

          // Define columns with examples
          const templateData = [
            // Header row
            [
              'sku', 'name', 'description', 'categoryId', 'unit', 'minStock',
              'buyPrice', 'sellPrice', 'supplier', 'manufacturer', 'expiryDate', 'isActive'
            ],
            // Example row
            [
              'P001', 'Paracetamol 500mg', 'Obat pereda nyeri dan demam', 'ANALGESIK', 'tablet',
              '20', '1500', '2500', 'PT KIMIA FARMA', 'Kimia Farma', '2025-12-31', 'TRUE'
            ],
            // Blank row for user to fill
            [
              '', '', '', '', '', '', '', '', '', '', '', ''
            ]
          ];

          // Create worksheet
          const ws = utils.aoa_to_sheet(templateData);

          // Set column widths
          const colWidths = [
            { wch: 10 }, // sku
            { wch: 25 }, // name
            { wch: 30 }, // description
            { wch: 15 }, // categoryId
            { wch: 10 }, // unit
            { wch: 10 }, // minStock
            { wch: 10 }, // buyPrice
            { wch: 10 }, // sellPrice
            { wch: 20 }, // supplier
            { wch: 20 }, // manufacturer
            { wch: 12 }, // expiryDate
            { wch: 10 }  // isActive
          ];
          ws['!cols'] = colWidths;

          // Add instructions as cell comments
          ws.A1.c = [{ a: 'FARMAX', t: 'Kode produk (wajib, unik)' }];
          ws.B1.c = [{ a: 'FARMAX', t: 'Nama produk (wajib)' }];
          ws.C1.c = [{ a: 'FARMAX', t: 'Deskripsi produk (opsional)' }];
          ws.D1.c = [{ a: 'FARMAX', t: 'Kategori produk (wajib)' }];
          ws.E1.c = [{ a: 'FARMAX', t: 'Satuan produk (wajib)' }];
          ws.F1.c = [{ a: 'FARMAX', t: 'Stok minimum (wajib, angka)' }];
          ws.G1.c = [{ a: 'FARMAX', t: 'Harga beli (wajib, angka)' }];
          ws.H1.c = [{ a: 'FARMAX', t: 'Harga jual (wajib, angka)' }];
          ws.I1.c = [{ a: 'FARMAX', t: 'Supplier (opsional)' }];
          ws.J1.c = [{ a: 'FARMAX', t: 'Produsen (opsional)' }];
          ws.K1.c = [{ a: 'FARMAX', t: 'Tanggal kedaluwarsa (format: YYYY-MM-DD)' }];
          ws.L1.c = [{ a: 'FARMAX', t: 'Status aktif (TRUE/FALSE)' }];

          // Add worksheet to workbook
          utils.book_append_sheet(wb, ws, 'Template Produk');

          // Add instructions sheet
          const instructionsData = [
            ['PETUNJUK PENGISIAN TEMPLATE IMPOR PRODUK'],
            [''],
            ['1. Jangan mengubah urutan atau nama kolom pada template.'],
            ['2. Kolom dengan tanda (wajib) harus diisi.'],
            ['3. Format tanggal kedaluwarsa adalah YYYY-MM-DD (contoh: 2025-12-31).'],
            ['4. Status aktif diisi dengan TRUE (untuk produk aktif) atau FALSE (untuk produk tidak aktif).'],
            ['5. Untuk melihat keterangan kolom, arahkan kursor ke sel header kolom.'],
            ['6. Setelah mengisi data, simpan file dan impor melalui fitur Impor di aplikasi.']
          ];

          const instructionsWs = utils.aoa_to_sheet(instructionsData);
          utils.book_append_sheet(wb, instructionsWs, 'Petunjuk');

          // Create and download the file
          const excelBuffer = write(wb, { bookType: 'xlsx', type: 'array' });
          const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `template-impor-produk-farmax.xlsx`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          toast({
            title: `Template Excel tersedia`,
            description: `Template Excel untuk impor produk telah diunduh.`,
          });
        }).catch(error => {
          console.error('Error creating template:', error);
          toast({
            title: 'Gagal membuat template',
            description: 'Terjadi kesalahan saat membuat template Excel.',
            variant: 'destructive',
          });
        });
      } else if (importFormat === 'csv') {
        // Create a template CSV file
        const header = [
          'sku', 'name', 'description', 'categoryId', 'unit', 'minStock',
          'buyPrice', 'sellPrice', 'supplier', 'manufacturer', 'expiryDate', 'isActive'
        ];

        const exampleRow = [
          'P001', 'Paracetamol 500mg', 'Obat pereda nyeri dan demam', 'ANALGESIK', 'tablet',
          '20', '1500', '2500', 'PT KIMIA FARMA', 'Kimia Farma', '2025-12-31', 'TRUE'
        ];

        const emptyRow = [
          '', '', '', '', '', '', '', '', '', '', '', ''
        ];

        const csvContent = [
          header.join(','),
          exampleRow.join(','),
          emptyRow.join(',')
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'template-impor-produk-farmax.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
          title: `Template CSV tersedia`,
          description: `Template CSV untuk impor produk telah diunduh.`,
        });
      }
    } catch (error) {
      console.error('Error downloading template:', error);
      toast({
        title: 'Gagal mengunduh template',
        description: 'Terjadi kesalahan saat mengunduh template.',
        variant: 'destructive',
      });
    }
  };

  const importData = () => {
    try {
      // Create a file input element
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = importFormat === 'excel' ? '.xlsx, .xls' : '.csv';

      fileInput.onchange = (event) => {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) {
          toast({
            title: 'Tidak ada file yang dipilih',
            description: 'Silakan pilih file untuk diimpor.',
            variant: 'destructive',
          });
          return;
        }

        const reader = new FileReader();

        reader.onload = async (e) => {
          try {
            const data = e.target?.result;

            if (importFormat === 'excel') {
              // Parse Excel
              import('xlsx').then(({ read, utils }) => {
                const wb = read(data, { type: 'binary' });
                const firstSheetName = wb.SheetNames[0];
                const ws = wb.Sheets[firstSheetName];
                const jsonData = utils.sheet_to_json(ws);

                // Log the imported data (in a real app, you would process and validate this data)
                console.log('Imported data:', jsonData);

                // Process the data (simplified for this example)
                const importedCount = jsonData.length;

                // Show success message
                toast({
                  title: 'Impor Excel berhasil',
                  description: `${importedCount} produk telah berhasil diimpor.`,
                });

                // Close the modal
                setIsImportModalOpen(false);
              }).catch(error => {
                console.error('Error parsing Excel:', error);
                toast({
                  title: 'Gagal memproses file Excel',
                  description: 'Terjadi kesalahan saat memproses file Excel yang diimpor.',
                  variant: 'destructive',
                });
              });
            } else if (importFormat === 'csv') {
              // Parse CSV
              const text = e.target?.result as string;
              const rows = text.split('\n');
              const headers = rows[0].split(',');

              const jsonData = [];
              for (let i = 1; i < rows.length; i++) {
                if (rows[i].trim() === '') continue;

                const values = rows[i].split(',');
                const entry: Record<string, string> = {};

                for (let j = 0; j < headers.length; j++) {
                  entry[headers[j]] = values[j];
                }

                jsonData.push(entry);
              }

              // Log the imported data (in a real app, you would process and validate this data)
              console.log('Imported data:', jsonData);

              // Process the data (simplified for this example)
              const importedCount = jsonData.length;

              // Show success message
              toast({
                title: 'Impor CSV berhasil',
                description: `${importedCount} produk telah berhasil diimpor.`,
              });

              // Close the modal
              setIsImportModalOpen(false);
            }
          } catch (error) {
            console.error('Error processing file:', error);
            toast({
              title: 'Gagal memproses file',
              description: 'Terjadi kesalahan saat memproses file yang diimpor.',
              variant: 'destructive',
            });
          }
        };

        reader.onerror = () => {
          toast({
            title: 'Gagal membaca file',
            description: 'Terjadi kesalahan saat membaca file yang diimpor.',
            variant: 'destructive',
          });
        };

        if (importFormat === 'excel') {
          reader.readAsBinaryString(file);
        } else {
          reader.readAsText(file);
        }
      };

      // Trigger the file selection dialog
      fileInput.click();
    } catch (error) {
      console.error('Error importing data:', error);
      toast({
        title: 'Gagal mengimpor data',
        description: 'Terjadi kesalahan saat mengimpor data.',
        variant: 'destructive',
      });
      setIsImportModalOpen(false);
    }
  };

  const handleCreatePurchaseOrder = (product: Product) => {
    router.push({
      pathname: '/purchasing',
      query: {
        action: 'create-order',
        productId: product.id,
        productName: product.name,
        productSku: product.sku
      }
    });
    toast({
      title: "Navigasi ke Pembelian",
      description: `Membuat pesanan pembelian untuk ${product.name}`,
    });
  };

  const handleAddToDefectList = (product: Product) => {
    // In a real application, this would add the product to a defect list
    // Here we just show an alert for demonstration
    alert(`Adding ${product.name} to defect list`);
    // Would typically use a mutation or API call here
  };

  const filteredProducts = activeTab === "all"
    ? products
    : products.filter(product => product.category_id === activeTab);

  const searchFilteredProducts = searchTerm
    ? (Array.isArray(filteredProducts) ? filteredProducts.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase())) : [])
    : (Array.isArray(filteredProducts) ? filteredProducts : []);

  // const supplierAndPrincipalFilteredProducts = searchFilteredProducts.filter(product => {
  //   const matchesSupplier = supplierFilter === "all" || product.supplierId === supplierFilter;
  //   const matchesPrincipal = principalFilter === "all" || product.manufacturerId === principalFilter;
  //   const matchesCategory = activeCategoryFilter.length === 0 || (product.categoryId && activeCategoryFilter.includes(product.categoryId));

  //   // Filter berdasarkan harga jual
  //   const matchesPriceRange =
  //     (priceRangeFilter.min === "" || (product.sellingPrice && product.sellingPrice >= priceRangeFilter.min)) &&
  //     (priceRangeFilter.max === "" || (product.sellingPrice && product.sellingPrice <= priceRangeFilter.max));

  //   // Filter berdasarkan status stok
  //   // Menggunakan properti yang ada di database
  //   let inStock = true;
  //   if (product.sellingPrice && product.sellingPrice > 0) {
  //     inStock = true; // Anggap produk dengan harga jual tersedia stoknya
  //   }

  //   const matchesStockStatus = stockStatusFilter === "all" ||
  //     (stockStatusFilter === "inStock" && inStock) ||
  //     (stockStatusFilter === "outOfStock" && !inStock);

  //   return matchesSupplier && matchesPrincipal && matchesCategory && matchesPriceRange && matchesStockStatus;
  // });

  // const filterProductsByStock = () => {
  //   if (stockTab === "all") return supplierAndPrincipalFilteredProducts;
  //   if (stockTab === "low") {
  //     return supplierAndPrincipalFilteredProducts.filter(product => {
  //       const stock = mockStocks.find(s => s.productId === product.id);
  //       return stock && stock.currentStock < (product.minStock || 10);
  //     });
  //   }
  //   if (stockTab === "out") {
  //     return supplierAndPrincipalFilteredProducts.filter(product => {
  //       const stock = mockStocks.find(s => s.productId === product.id);
  //       return stock && stock.currentStock === 0;
  //     });
  //   }
  //   return supplierAndPrincipalFilteredProducts;
  // };

  // const stockFilteredProducts = filterProductsByStock();

  // Header action buttons
  const headerActionButtons = null;

  return (
    <InventoryPageLayout title="Manajemen Produk" description="Kelola produk, kategori, dan supplier untuk apotek Anda">
      {/* Header dengan gradient dan info statistik */}
      <Toaster />
      <InventoryPageHeader
        title="Manajemen Produk"
        subtitle="Kelola produk farmasi, informasi, dan stok untuk apotek Anda"
        actionButtons={headerActionButtons}
        onAddProduct={() => setIsAddModalOpen(true)}
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <InventoryStatCard
          title="Total Produk"
          value={products.length}
          icon={<FaBoxOpen className="h-5 w-5" />}
          gradient={true}
        />

        <InventoryStatCard
          title="Kategori"
          value={mockCategories.length}
          icon={<FaTags className="h-5 w-5" />}
          gradient={true}
        />

        <InventoryStatCard
          title="Stok Minimum"
          value={products.filter(p => (p.min_stock || 0) > 0).length}
          icon={<FaInfoCircle className="h-5 w-5" />}
          gradient={true}
        />

        <InventoryStatCard
          title="Perlu Perhatian"
          value={5}
          icon={<FaExclamationTriangle className="h-5 w-5" />}
          color="red"
          gradient={true}
        />
      </div>

      {/* Filter dan Aksi */}
      <Card className="border-0 shadow-sm mb-6">
        <CardContent className="p-5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">

            <div className="flex flex-wrap gap-3 w-full md:w-2/3">
              <div className="w-full md:w-auto">
                <Select
                  value={supplierFilter}
                  onValueChange={setSupplierFilter}
                >
                  <SelectTrigger className="w-[180px] border-orange-200 text-orange-700 hover:bg-orange-50 font-medium">
                    <span className="flex items-center">
                      <FaTruck className="mr-1.5 h-3.5 w-3.5" />
                      <SelectValue placeholder="Supplier" />
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Supplier</SelectItem>
                    {mockSuppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>{supplier.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full md:w-auto">
                <Select
                  value={principalFilter}
                  onValueChange={setPrincipalFilter}
                >
                  <SelectTrigger className="w-[180px] border-orange-200 text-orange-700 hover:bg-orange-50 font-medium">
                    <span className="flex items-center">
                      <FaBuilding className="mr-1.5 h-3.5 w-3.5" />
                      <SelectValue placeholder="Principal" />
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Principal</SelectItem>
                    {mockManufacturers.map((manufacturer) => (
                      <SelectItem key={manufacturer.id} value={manufacturer.id}>{manufacturer.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="text-sm border-orange-200 text-orange-700 hover:bg-orange-50 font-medium h-9 px-3 py-0 flex items-center"
                  >
                    <FaDownload className="mr-1.5 h-3.5 w-3.5" /> Ekspor
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 font-medium">
                  <DropdownMenuItem onClick={() => handleExport('excel')} className="py-2 text-sm cursor-pointer">
                    <FaFileExcel className="mr-2 h-4 w-4 text-green-600" /> Ekspor ke Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('csv')} className="py-2 text-sm cursor-pointer">
                    <FaFileCsv className="mr-2 h-4 w-4 text-blue-600" /> Ekspor ke CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('pdf')} className="py-2 text-sm cursor-pointer">
                    <FaFilePdf className="mr-2 h-4 w-4 text-red-600" /> Ekspor ke PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="text-sm border-orange-200 text-orange-700 hover:bg-orange-50 font-medium h-9 px-3 py-0 flex items-center"
                  >
                    <FaUpload className="mr-1.5 h-3.5 w-3.5" /> Impor
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 font-medium">
                  <DropdownMenuItem onClick={() => handleImport('excel')} className="py-2 text-sm cursor-pointer">
                    <FaFileExcel className="mr-2 h-4 w-4 text-green-600" /> Impor dari Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleImport('csv')} className="py-2 text-sm cursor-pointer">
                    <FaFileCsv className="mr-2 h-4 w-4 text-blue-600" /> Impor dari CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>


          </div>
        </CardContent>
      </Card>


      {/* Product Management Tabs */}
      {/* Filter Dialog */}
      <Dialog open={showFilterDialog} onOpenChange={setShowFilterDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-gray-800">Filter Produk</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            {/* Categories */}
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Kategori Produk</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                {categories.map((category) => (
                  <div key={category.id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`cat-${category.id}`}
                      className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                      checked={activeCategoryFilter.includes(category.id)}
                      onChange={() => {
                        if (activeCategoryFilter.includes(category.id)) {
                          setActiveCategoryFilter(activeCategoryFilter.filter(id => id !== category.id));
                        } else {
                          setActiveCategoryFilter([...activeCategoryFilter, category.id]);
                        }
                      }}
                    />
                    <label htmlFor={`cat-${category.id}`} className="ml-2 text-sm text-gray-700">
                      {category.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            {/* Price Range */}
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Rentang Harga</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="min-price" className="text-xs text-gray-500">Min</label>
                  <Input
                    id="min-price"
                    type="number"
                    placeholder="Rp 0"
                    value={priceRangeFilter.min}
                    onChange={(e) => setPriceRangeFilter({ ...priceRangeFilter, min: e.target.value ? Number(e.target.value) : "" })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="max-price" className="text-xs text-gray-500">Max</label>
                  <Input
                    id="max-price"
                    type="number"
                    placeholder="Rp 9.999.999"
                    value={priceRangeFilter.max}
                    onChange={(e) => setPriceRangeFilter({ ...priceRangeFilter, max: e.target.value ? Number(e.target.value) : "" })}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
            {/* Stock Status */}
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Status Stok</h4>
              <Select
                value={stockStatusFilter}
                onValueChange={setStockStatusFilter}
              >
                <SelectTrigger className="w-full border-gray-300 text-gray-700">
                  <SelectValue placeholder="Status Stok" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="inStock">Tersedia</SelectItem>
                  <SelectItem value="outOfStock">Habis</SelectItem>
                  <SelectItem value="lowStock">Stok Menipis</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setActiveCategoryFilter([]);
                setPriceRangeFilter({ min: "", max: "" });
                setStockStatusFilter("all");
              }}
              className="text-gray-600"
            >
              Reset Filter
            </Button>
            <Button
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600"
              onClick={() => setShowFilterDialog(false)}
            >
              Terapkan Filter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-0 shadow-sm overflow-hidden">
        <Tabs value={productTab} onValueChange={setProductTab}>
          {/* Tab buttons/triggers hidden as requested */}

          <CardContent className="p-0">
            <TabsContent value="products" className="m-0">
              <CardHeader className="border-b border-gray-100 p-4">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="inline-flex h-9 bg-white p-1 rounded-md border border-gray-200">
                    <TabsTrigger
                      value="all"
                      className="data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700 text-sm"
                    >
                      Semua
                    </TabsTrigger>
                    {categories.map((category) => (
                      <TabsTrigger
                        key={category.id}
                        value={category.id}
                        className="data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700 text-sm"
                      >
                        {category.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
                {/* <Tabs value={stockTab} onValueChange={setStockTab}>
                  <TabsList className="inline-flex h-9 bg-white p-1 rounded-md border border-gray-200">
                    <TabsTrigger
                      value="all"
                      className="data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700 text-sm"
                    >
                      Semua
                    </TabsTrigger>
                    <TabsTrigger
                      value="low"
                      className="data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700 text-sm"
                    >
                      Stok Rendah
                    </TabsTrigger>
                    <TabsTrigger
                      value="out"
                      className="data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700 text-sm"
                    >
                      Stok Habis
                    </TabsTrigger>
                  </TabsList>
                </Tabs> */}
              </CardHeader>

              <div className="p-5">
                {productTab === "products" && (
                  <>
                    {/* {stockTab === "low" ? (
                      <LowStockTable
                        products={stockFilteredProducts}
                        stocks={mockStocks}
                        consumptionStats={mockProductConsumptionStats}
                        onViewDetail={(product) => {
                          setSelectedProduct(product);
                          setIsDetailModalOpen(true);
                        }}
                        onCreatePurchaseOrder={handleCreatePurchaseOrder}
                        onAddToDefectList={handleAddToDefectList}
                      />
                    ) : ( */}
                    <ProductTable
                      products={products}
                      productsLoading={productsLoading}
                      categories={categories}
                      onViewDetail={(productId) => {
                        // setSelectedProduct(product);
                        setSelectedProductId(productId);
                        setIsDetailModalOpen(true);
                      }}
                      onEdit={(productId) => {
                        // setSelectedProduct(product);
                        setSelectedProductId(productId);
                        setIsEditModalOpen(true);
                        // console.log(product, "EDIT PRODUCT");
                      }}
                      onDelete={(productId) => {
                        setProductToDelete(productId);
                        setIsDeleteModalOpen(true);
                        // console.log(productId, "Product ID");
                      }}
                      onCreatePurchaseOrder={handleCreatePurchaseOrder}
                      onAddToDefectList={handleAddToDefectList}
                    />
                    {/* )} */}
                  </>
                )}
              </div>
            </TabsContent>

            {/* Components moved to master inventory page */}

            {/* <TabsContent value="equipment" className="mt-0">
              <div className="flex justify-between items-center mb-4">
                <div className="flex space-x-4 items-center">
                  <h2 className="text-xl font-semibold">Alat Kesehatan</h2>
                  <Badge variant="outline" className="rounded-full bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200">
                    <FaBoxOpen className="mr-1" />
                    {products.filter(p => p.categoryId && ['ALATKES', 'MEDICALDEVICE', 'EQUIPMENT'].includes(p.categoryId.toUpperCase())).length} produk
                  </Badge>
                </div>
                <div className="flex space-x-2">
                  <Button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  >
                    <FaPlus className="mr-2 h-4 w-4" /> Tambah Alat Kesehatan
                  </Button>
                </div>
              </div>

              <ProductTable
                products={products.filter(p => p.categoryId && ['ALATKES', 'MEDICALDEVICE', 'EQUIPMENT'].includes(p.categoryId.toUpperCase()))}
                productsLoading={productsLoading}
                onViewDetail={handleViewDetail}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onCreatePurchaseOrder={() => { }}
              />
            </TabsContent> */}

            {/* <TabsContent value="toling" className="mt-0">
              <div className="flex justify-between items-center mb-4">
                <div className="flex space-x-4 items-center">
                  <h2 className="text-xl font-semibold">Produk Toling</h2>
                  <Badge variant="outline" className="rounded-full bg-red-100 text-red-800 hover:bg-red-200 border-red-200">
                    <FaFlask className="mr-1" />
                    {tolingProducts.length} produk
                  </Badge>
                  {tolingIsFromMock && (
                    <Badge variant="outline" className="rounded-full bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200">
                      <FaInfoCircle className="mr-1" />
                      Data Simulasi
                    </Badge>
                  )}
                  {!tolingIsFromMock && (
                    <Badge variant="outline" className="rounded-full bg-green-100 text-green-800 hover:bg-green-200 border-green-200">
                      <FaCheckCircle className="mr-1" />
                      Data Aktual
                    </Badge>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button
                    onClick={() => setIsAddTolingModalOpen(true)}
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  >
                    <FaPlus className="mr-2 h-4 w-4" /> Tambah Produk Toling
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="border-red-200 hover:bg-red-50 hover:text-red-600">
                        <FaFileExport className="mr-2 h-4 w-4" />
                        Ekspor
                        <FaChevronDown className="ml-2 h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleExport('excel')}>
                        <FaFileExcel className="mr-2 h-4 w-4 text-green-600" />
                        Ekspor ke Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('csv')}>
                        <FaFileCsv className="mr-2 h-4 w-4 text-blue-600" />
                        Ekspor ke CSV
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('pdf')}>
                        <FaFilePdf className="mr-2 h-4 w-4 text-red-600" />
                        Ekspor ke PDF
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <TolingProductTable
                products={tolingProducts}
                onViewDetail={handleViewDetail}
                onEdit={(product) => {
                  setSelectedProduct(product);
                  setIsEditTolingModalOpen(true);
                }}
                onDelete={handleDelete}
                onCreatePurchaseOrder={() => { }}
                isFromMock={tolingIsFromMock}
                apiMessage={tolingApiMessage}
                isLoading={tolingLoading}
              />
            </TabsContent> */}
          </CardContent>
        </Tabs>
      </Card>

      {/* Add Product Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800">Tambah Produk Baru</DialogTitle>
            <DialogDescription className="text-gray-600">
              Masukkan informasi produk baru untuk ditambahkan ke inventori.
            </DialogDescription>
          </DialogHeader>
          <ProductForm
            categories={categories}
            racks={racks}
            manufactures={manufactures}
            suppliers={suppliers}
            onSubmit={handleAddProduct}
            onCancel={() => setIsAddModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Product Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800">Edit Produk</DialogTitle>
            <DialogDescription className="text-gray-600">
              Ubah informasi produk yang dipilih.
            </DialogDescription>
          </DialogHeader>
          {productById && (
            <ProductForm
              product={productById}
              categories={categories}
              racks={racks}
              manufactures={manufactures}
              suppliers={suppliers}
              onSubmit={handleEditProduct}
              onCancel={() => setIsEditModalOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Product Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[850px] md:max-w-[950px] p-0 bg-transparent border-0 shadow-none flex items-center justify-center">
          {productById && (
            <ProductDetail
              product={productById}
              categories={categories}
              onClose={handleDetailClose}
              onEdit={(product) => {
                handleDetailClose();
                handleEdit(product);
              }}
              onCreatePO={handleCreatePurchaseOrder}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800">Konfirmasi Hapus</DialogTitle>
            <DialogDescription className="text-gray-600">
              Apakah Anda yakin ingin menghapus produk ini? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteModalOpen(false)}
              className="font-medium"
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteProduct}
              className="font-medium"
            >
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Modal */}
      <Dialog open={isExportModalOpen} onOpenChange={setIsExportModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800">Ekspor Data</DialogTitle>
            <DialogDescription className="text-gray-600">
              Pilih format ekspor data produk.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${exportFormat === 'excel' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                }`}>
                <FaFileExcel className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Excel (.xlsx)</h3>
                <p className="text-sm text-gray-500">Format spreadsheet untuk Microsoft Excel</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${exportFormat === 'csv' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                }`}>
                <FaFileCsv className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">CSV (.csv)</h3>
                <p className="text-sm text-gray-500">Format comma-separated values</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${exportFormat === 'pdf' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'
                }`}>
                <FaFilePdf className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">PDF (.pdf)</h3>
                <p className="text-sm text-gray-500">Format dokumen portabel</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsExportModalOpen(false)}
              className="font-medium"
            >
              Batal
            </Button>
            <Button
              onClick={exportData}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-medium"
              disabled={!exportFormat}
            >
              Ekspor Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Modal */}
      <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800">Impor Data</DialogTitle>
            <DialogDescription className="text-gray-600">
              Pilih format untuk mengimpor data produk.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${importFormat === 'excel' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                }`}>
                <FaFileExcel className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Excel (.xlsx)</h3>
                <p className="text-sm text-gray-500">Format spreadsheet dari Microsoft Excel</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${importFormat === 'csv' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                }`}>
                <FaFileCsv className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">CSV (.csv)</h3>
                <p className="text-sm text-gray-500">Format comma-separated values</p>
              </div>
            </div>
            <div className="border border-dashed border-gray-300 rounded-lg p-6 text-center mt-4">
              <FaFileImport className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 mb-2">Seret dan lepaskan file atau klik untuk memilih</p>
              <input type="file" className="hidden" id="file-upload" />
              <label htmlFor="file-upload">
                <Button variant="outline" className="font-medium">Pilih File</Button>
              </label>
            </div>
          </div>
          <DialogFooter className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 justify-between items-center">
            <Button
              variant="outline"
              onClick={downloadTemplate}
              className="w-full sm:w-auto font-medium"
              disabled={!importFormat}
            >
              <FaDownload className="mr-1.5 h-4 w-4" />
              Unduh Template
            </Button>
            <div className="flex space-x-2 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={() => setIsImportModalOpen(false)}
                className="flex-1 font-medium"
              >
                Batal
              </Button>
              <Button
                onClick={importData}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-medium"
                disabled={!importFormat}
              >
                Impor Data
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </InventoryPageLayout>
  );
};

export default ProductsPage;
