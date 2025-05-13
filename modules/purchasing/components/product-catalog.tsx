import React, { useState, useEffect } from 'react'
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { FaSearch, FaFilter, FaPlus, FaBoxes, FaCapsules, FaSyringe } from 'react-icons/fa'
import { Badge } from '@/components/ui/badge'

// Define the Product type
interface Product {
  id: string;
  name: string;
  category?: string;
  uom?: string;
  stock?: number;
  reorderLevel?: number;
  isPrecursor?: boolean;
  lastPrice?: number;
  supplier?: string;
  isFromCurrentSupplier?: boolean; // Para marcar productos del proveedor seleccionado
  priceHistory?: {
    date: string;
    supplier: string;
    price: number;
    quantity: number;
  }[];
}

interface Supplier {
  id: string;
  name: string;
}

interface ProductCatalogProps {
  products: Product[];
  suppliers: Supplier[];
  onAddProduct: (product: Product) => void;
  selectedSupplierId?: string;
  enableProductSelection?: boolean;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({ 
  products, 
  suppliers,
  onAddProduct,
  selectedSupplierId,
  enableProductSelection = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSupplier, setSelectedSupplier] = useState<string>(selectedSupplierId || '');
  const [showPrecursorOnly, setShowPrecursorOnly] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  // Extract unique categories from products
  const categories = Array.from(new Set(products.map(p => p.category || 'Uncategorized')));

  // Filter products based on search query and filters
  const filteredProducts = products.filter(product => {
    // Apply search filter
    const matchesSearch = 
      searchQuery === '' || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Apply category filter
    const matchesCategory = 
      !selectedCategory ||
      (product.category || 'Uncategorized') === selectedCategory;
    
    // Apply supplier filter
    const matchesSupplier =
      !selectedSupplier || 
      product.supplier === selectedSupplier || 
      (product.priceHistory && product.priceHistory.some(h => h.supplier === selectedSupplier)) ||
      (product.isFromCurrentSupplier); // Propiedad añadida en new-purchase-order.tsx
      
    // Apply precursor filter
    const matchesPrecursor = 
      !showPrecursorOnly || product.isPrecursor;
    
    return matchesSearch && matchesCategory && matchesSupplier && matchesPrecursor;
  });

  // Toggle product selection
  const toggleProductSelection = (productId: string) => {
    if (selectedProducts.includes(productId)) {
      setSelectedProducts(selectedProducts.filter(id => id !== productId));
    } else {
      setSelectedProducts([...selectedProducts, productId]);
      // Also add to order if not already in order
      const product = products.find(p => p.id === productId);
      if (product) {
        onAddProduct(product);
      }
    }
  };

  // Get the latest price for a product from a specific supplier
  const getLatestPrice = (product: Product, supplierId?: string) => {
    if (!product.priceHistory || product.priceHistory.length === 0) return null;
    
    const sortedHistory = [...product.priceHistory]
      .filter(ph => !supplierId || ph.supplier === supplierId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return sortedHistory.length > 0 ? sortedHistory[0].price : null;
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { 
      style: 'currency', 
      currency: 'IDR',
      maximumFractionDigits: 0 
    }).format(amount);
  };

  // Handle adding a product to the order
  const handleAddProduct = (product: Product) => {
    onAddProduct({
      ...product,
      lastPrice: getLatestPrice(product, selectedSupplier) || 0,
      supplier: selectedSupplier || undefined
    });
  };

  // Get category icon
  const getCategoryIcon = (category?: string) => {
    switch(category?.toLowerCase()) {
      case 'analgesic':
      case 'antibiotic':
      case 'antacid':
        return <FaCapsules className="h-4 w-4 text-blue-500" />;
      case 'narcotic analgesic':
        return <FaSyringe className="h-4 w-4 text-red-500" />;
      default:
        return <FaBoxes className="h-4 w-4 text-gray-500" />;
    }
  };

  useEffect(() => {
    // Clear filter when products change
    setSelectedCategory('');
    if (!selectedSupplierId) {
      setSelectedSupplier('');
    } else {
      setSelectedSupplier(selectedSupplierId);
    }
  }, [products, selectedSupplierId]);

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-100">
        <CardTitle className="text-lg flex items-center">
          <FaBoxes className="mr-2 h-5 w-5 text-red-600" />
          Katalog Produk
        </CardTitle>
        <CardDescription>
          Cari dan tambahkan produk ke pesanan Anda
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {/* Search and Filters */}
        <div className="space-y-3 mb-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Cari nama produk atau ID..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={() => setShowPrecursorOnly(!showPrecursorOnly)}
            >
              <FaSyringe className={showPrecursorOnly ? "text-red-600" : "text-gray-400"} />
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-[180px] h-9 border-red-200">
                <div className="flex items-center gap-2">
                  <FaFilter className="h-3.5 w-3.5 text-gray-500" />
                  <span>{selectedCategory || "Semua Kategori"}</span>
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Semua Kategori</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select
              value={selectedSupplier}
              onValueChange={setSelectedSupplier}
            >
              <SelectTrigger className="w-[180px] h-9 border-red-200">
                <div className="flex items-center gap-2">
                  <FaFilter className="h-3.5 w-3.5 text-gray-500" />
                  <span>{suppliers.find(s => s.id === selectedSupplier)?.name || "Semua Supplier"}</span>
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Semua Supplier</SelectItem>
                {suppliers.map((supplier) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {(selectedCategory || selectedSupplier || showPrecursorOnly) && (
              <Button
                variant="ghost"
                size="sm"
                className="h-9 text-red-600 hover:text-red-800 hover:bg-red-50"
                onClick={() => {
                  setSelectedCategory('');
                  setSelectedSupplier('');
                  setShowPrecursorOnly(false);
                }}
              >
                Reset Filter
              </Button>
            )}
          </div>
        </div>
        
        {/* Products Table */}
        <div className="rounded-md border border-red-100 overflow-hidden">
          <Table>
            <TableHeader className="bg-red-50">
              <TableRow>
                <TableHead className="w-[40%]">Produk</TableHead>
                <TableHead>Stok</TableHead>
                <TableHead>Harga Terakhir</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const latestPrice = getLatestPrice(product, selectedSupplier);
                  
                  return (
                    <TableRow key={product.id} className="hover:bg-red-50/30">
                      <TableCell>
                        <div className="font-medium flex items-center">
                          {getCategoryIcon(product.category)}
                          <span className="ml-2">{product.name}</span>
                          {product.isPrecursor && (
                            <Badge className="ml-2 bg-red-100 text-red-800 hover:bg-red-200">Prekursor</Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {product.category} • {product.uom || 'Tab'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={`flex items-center ${product.stock && product.reorderLevel && product.stock < product.reorderLevel ? 'text-red-600' : ''}`}>
                          {product.stock || 0} {product.uom || 'Tab'}
                        </div>
                        {product.stock && product.reorderLevel && product.stock < product.reorderLevel && (
                          <div className="text-xs text-red-600 mt-1">
                            Di bawah minimum
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {latestPrice ? (
                          <div>
                            {formatCurrency(latestPrice)}
                            <div className="text-xs text-gray-500 mt-1">
                              {selectedSupplier ? 
                                suppliers.find(s => s.id === selectedSupplier)?.name : 
                                product.priceHistory && product.priceHistory.length > 0 ? 
                                  suppliers.find(s => s.id === product.priceHistory![0].supplier)?.name : 
                                  'Tidak ada harga'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-500">Tidak ada data</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div
                          key={product.id}
                          className={`bg-white rounded-md border p-3 shadow-sm hover:shadow transition-all ${
                            product.isPrecursor ? "border-red-300" : "border-gray-200"
                          } ${
                            enableProductSelection ? "cursor-pointer relative" : "cursor-pointer"
                          } ${
                            selectedProducts.includes(product.id) && "ring-2 ring-red-500 ring-opacity-50"
                          }`}
                          onClick={() =>
                            enableProductSelection
                              ? toggleProductSelection(product.id)
                              : onAddProduct(product)
                          }
                        >
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <FaPlus className="mr-1 h-3 w-3" /> Tambah
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                    Tidak ada produk yang sesuai dengan filter atau pencarian.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="border-t border-red-100 px-4 py-3 text-sm text-gray-500">
        Menampilkan {filteredProducts.length} dari {products.length} produk
      </CardFooter>
    </Card>
  );
};
