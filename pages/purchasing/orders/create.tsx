import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { GetServerSideProps } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FaPlus, FaTrash, FaTruck, FaArrowLeft, FaSave } from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';
import api from '@/utils/api-client';
import { formatCurrency } from '@/utils/format';
import { Skeleton } from '@/components/ui/skeleton';

// Mock data for fallback
const mockSuppliers = [
  { id: '1', name: 'PT. Kimia Farma', address: 'Jl. Veteran No. 10, Jakarta', phone: '021-5550123' },
  { id: '2', name: 'PT. Kalbe Farma', address: 'Jl. Jendral Sudirman No. 25, Jakarta', phone: '021-5521234' },
  { id: '3', name: 'PT. Sanbe Farma', address: 'Jl. Gatot Subroto No. 15, Bandung', phone: '022-7331234' },
];

const mockProducts = [
  { 
    id: '1', 
    name: 'Paracetamol 500mg', 
    sku: 'MED001',
    price: 15000, 
    category: { id: '1', name: 'Obat Bebas' },
    supplier: { id: '1', name: 'PT. Kimia Farma' }
  },
  { 
    id: '2', 
    name: 'Amoxicillin 500mg', 
    sku: 'MED002', 
    price: 25000, 
    category: { id: '2', name: 'Obat Resep' },
    supplier: { id: '2', name: 'PT. Kalbe Farma' }
  },
  { 
    id: '3', 
    name: 'Vitamin C 1000mg', 
    sku: 'VIT001', 
    price: 45000, 
    category: { id: '3', name: 'Vitamin & Suplemen' },
    supplier: { id: '1', name: 'PT. Kimia Farma' }
  },
];

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  category?: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface PurchaseOrderForm {
  id?: string;
  orderNumber: string;
  supplierId: string;
  orderDate: string;
  expectedDeliveryDate: string;
  status: 'draft' | 'sent' | 'received' | 'cancelled';
  notes: string;
  items: OrderItem[];
}

interface Supplier {
  id: string;
  name: string;
  address?: string;
  phone?: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  category?: {
    id: string;
    name: string;
  };
  supplier?: {
    id: string;
    name: string;
  };
}

const CreatePurchaseOrderPage = () => {
  const { user } = useAuth();
  const router = useRouter();
  
  // State variables
  const [orderForm, setOrderForm] = useState<PurchaseOrderForm>({
    orderNumber: `PO-${Date.now().toString().slice(-8)}`,
    supplierId: '',
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'draft',
    notes: '',
    items: []
  });
  
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLoadingFromLowStock, setIsLoadingFromLowStock] = useState<boolean>(true);

  // Fetch suppliers and products on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch suppliers
        const supplierResponse = await api.get('/api/purchasing/suppliers') as any;
        if (supplierResponse?.data?.success && Array.isArray(supplierResponse.data.data)) {
          setSuppliers(supplierResponse.data.data);
        } else {
          // Fallback to mock data
          setSuppliers(mockSuppliers);
        }
        
        // Fetch products
        const productResponse = await api.get('/api/inventory/products?limit=100') as any;
        if (productResponse?.data?.success && Array.isArray(productResponse.data.data)) {
          setProducts(productResponse.data.data);
        } else {
          // Fallback to mock data
          setProducts(mockProducts);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
        // Keep using mock data (already set as default state)
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Load low stock products from localStorage if available
  useEffect(() => {
    const checkForLowStockProducts = () => {
      try {
        const lowStockData = localStorage.getItem('lowStockProductsForOrder');
        if (lowStockData) {
          const productsBySupplier = JSON.parse(lowStockData);
          
          // If there are low stock products, set the first supplier as selected
          const firstSupplierId = Object.keys(productsBySupplier)[0];
          if (firstSupplierId) {
            // Set supplier
            setOrderForm(prev => ({
              ...prev,
              supplierId: firstSupplierId
            }));
            
            // Add items for this supplier
            const productsForSupplier = productsBySupplier[firstSupplierId];
            
            // Fetch full product details for each product
            const getProductDetails = async () => {
              const newItems: OrderItem[] = [];
              
              // First try to find products in our already loaded product list
              for (const item of productsForSupplier) {
                const productDetails = products.find(p => p.id === item.id);
                
                if (productDetails) {
                  newItems.push({
                    id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    productId: productDetails.id,
                    productName: productDetails.name,
                    sku: productDetails.sku,
                    category: productDetails.category?.name,
                    quantity: item.quantity,
                    price: productDetails.price || 0,
                    subtotal: (productDetails.price || 0) * item.quantity
                  });
                } else {
                  // If not found in our list, try to fetch it from API
                  try {
                    const response = await api.get(`/api/inventory/products/${item.id}`) as any;
                    const productDetails = response.data?.data || response.data;
                    
                    newItems.push({
                      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                      productId: productDetails.id,
                      productName: productDetails.name,
                      sku: productDetails.sku,
                      category: productDetails.category?.name,
                      quantity: item.quantity,
                      price: productDetails.price || 0,
                      subtotal: (productDetails.price || 0) * item.quantity
                    });
                  } catch (error) {
                    console.error(`Failed to fetch product details for ${item.id}:`, error);
                  }
                }
              }
              
              setOrderForm(prev => ({
                ...prev,
                items: [...prev.items, ...newItems]
              }));
            };
            
            getProductDetails();
          }
          
          // Clear localStorage after using the data
          localStorage.removeItem('lowStockProductsForOrder');
        }
      } catch (error) {
        console.error('Error loading low stock products:', error);
      } finally {
        setIsLoadingFromLowStock(false);
      }
    };
    
    if (!loading) {
      checkForLowStockProducts();
    }
  }, [loading, products]);

  // Filter products when supplier changes
  useEffect(() => {
    if (orderForm.supplierId) {
      const filtered = products.filter(
        product => product.supplier && product.supplier.id === orderForm.supplierId
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts([]);
    }
  }, [orderForm.supplierId, products]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setOrderForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle supplier selection
  const handleSupplierChange = (value: string) => {
    setOrderForm(prev => ({
      ...prev,
      supplierId: value,
      // Clear items if supplier changes
      items: []
    }));
  };

  // Add item to order
  const handleAddItem = () => {
    if (selectedProduct && quantity > 0) {
      const product = products.find(p => p.id === selectedProduct);
      if (product) {
        const newItem: OrderItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          category: product.category?.name,
          quantity: quantity,
          price: product.price || 0,
          subtotal: (product.price || 0) * quantity
        };
        
        setOrderForm(prev => ({
          ...prev,
          items: [...prev.items, newItem]
        }));
        
        // Reset selection
        setSelectedProduct('');
        setQuantity(1);
      }
    }
  };

  // Remove item from order
  const handleRemoveItem = (itemId: string) => {
    setOrderForm(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  };

  // Calculate order total
  const calculateTotal = () => {
    return orderForm.items.reduce((sum, item) => sum + item.subtotal, 0);
  };

  // Save purchase order
  const handleSavePurchaseOrder = async () => {
    try {
      // API call to save purchase order
      const orderData = {
        supplier_id: orderForm.supplierId,
        order_date: orderForm.orderDate,
        expected_delivery_date: orderForm.expectedDeliveryDate,
        status: orderForm.status,
        notes: orderForm.notes,
        items: orderForm.items.map(item => ({
          product_id: item.productId,
          quantity_ordered: item.quantity,
          unit_cost: item.price,
          total_cost: item.subtotal
        }))
      };
      
      await api.post('/api/purchasing/purchase-orders', orderData);
      
      // Navigate to purchase orders list
      router.push('/purchasing/orders');
    } catch (error) {
      console.error('Failed to save purchase order:', error);
      alert('Gagal menyimpan pesanan pembelian. Silakan coba lagi.');
    }
  };

  return (
    <div className="container py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Buat Pesanan Pembelian</h1>
        <p className="text-gray-600">Buat pesanan pembelian baru untuk supplier</p>
      </div>
      
      {/* Purchase Order Form */}
      <div className="space-y-6">
        {/* General Information */}
        <Card className="border-red-100 shadow-sm">
          <div className="h-1.5 bg-gradient-to-r from-red-600 to-orange-500"></div>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Informasi Pesanan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="orderNumber">Nomor Pesanan</Label>
                <Input
                  id="orderNumber"
                  name="orderNumber"
                  value={orderForm.orderNumber}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="supplier">Supplier</Label>
                <Select 
                  value={orderForm.supplierId} 
                  onValueChange={handleSupplierChange}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Pilih Supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="orderDate">Tanggal Pesanan</Label>
                <Input
                  id="orderDate"
                  name="orderDate"
                  type="date"
                  value={orderForm.orderDate}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="expectedDeliveryDate">Estimasi Tanggal Pengiriman</Label>
                <Input
                  id="expectedDeliveryDate"
                  name="expectedDeliveryDate"
                  type="date"
                  value={orderForm.expectedDeliveryDate}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              
              <div className="md:col-span-2">
                <Label htmlFor="notes">Catatan</Label>
                <textarea
                  id="notes"
                  name="notes"
                  value={orderForm.notes}
                  onChange={handleInputChange}
                  className="w-full mt-1 rounded-md border border-gray-300 p-2"
                  rows={3}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Order Items */}
        <Card className="border-red-100 shadow-sm">
          <div className="h-1.5 bg-gradient-to-r from-red-600 to-orange-500"></div>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Item Pesanan</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingFromLowStock ? (
              <div className="py-4">
                <Skeleton className="h-4 w-3/4 mb-4" />
                <Skeleton className="h-10 w-full mb-6" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : (
              <>
                {/* Add Item Form */}
                {orderForm.supplierId && (
                  <div className="mb-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-6">
                      <Label htmlFor="product">Produk</Label>
                      <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih Produk" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredProducts.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} - {product.sku}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="md:col-span-3">
                      <Label htmlFor="quantity">Jumlah</Label>
                      <Input
                        id="quantity"
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                        min="1"
                      />
                    </div>
                    
                    <div className="md:col-span-3">
                      <Button
                        onClick={handleAddItem}
                        disabled={!selectedProduct || quantity <= 0}
                        className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                      >
                        <FaPlus className="mr-2" /> Tambah Item
                      </Button>
                    </div>
                  </div>
                )}
                
                {/* Items Table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40%]">Produk</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Jumlah</TableHead>
                        <TableHead>Harga</TableHead>
                        <TableHead>Subtotal</TableHead>
                        <TableHead className="w-[80px]">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orderForm.items.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-4 text-gray-500">
                            {orderForm.supplierId ? 'Belum ada item. Tambahkan item di atas.' : 'Pilih supplier terlebih dahulu untuk menambahkan item.'}
                          </TableCell>
                        </TableRow>
                      ) : (
                        orderForm.items.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">
                              {item.productName}
                              {item.category && (
                                <div className="text-xs text-gray-500">{item.category}</div>
                              )}
                            </TableCell>
                            <TableCell>{item.sku}</TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>{formatCurrency(item.price)}</TableCell>
                            <TableCell>{formatCurrency(item.subtotal)}</TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveItem(item.id)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-800 hover:bg-red-50"
                              >
                                <FaTrash className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                
                {/* Order Summary */}
                {orderForm.items.length > 0 && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-md border border-gray-100">
                    <div className="flex justify-between">
                      <span className="font-medium">Total Pesanan:</span>
                      <span className="font-bold text-red-600">{formatCurrency(calculateTotal())}</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
        
        {/* Action Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <FaArrowLeft className="mr-2" /> Kembali
          </Button>
          
          <Button
            onClick={handleSavePurchaseOrder}
            disabled={!orderForm.supplierId || orderForm.items.length === 0}
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          >
            <FaSave className="mr-2" /> Simpan Pesanan
          </Button>
        </div>
      </div>
    </div>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions);

  if (!session) {
    return {
      redirect: {
        destination: '/auth/login?callbackUrl=/purchasing/orders/create',
        permanent: false,
      }
    };
  }

  return {
    props: {}
  };
};

export default CreatePurchaseOrderPage;
