import React, { useState, useEffect } from 'react'
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
// Redux imports
import { useAppDispatch } from '../redux/hooks'
import { createPurchaseOrder, PurchaseOrder, PurchaseOrderItem } from '../redux/purchaseOrdersSlice'
import { 
  FaShoppingCart, 
  FaBoxes, 
  FaFileInvoiceDollar, 
  FaRandom, 
  FaKeyboard,
  FaQuestionCircle,
  FaSearch,
  FaPlus
} from 'react-icons/fa'
import { Label } from '@/components/ui/label'
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Mock data untuk supplier
const mockSuppliers = [
  { id: "sup001", name: "PT Kimia Farma", address: "Jakarta", contact: "021-5555-1234" },
  { id: "sup002", name: "PT Phapros", address: "Semarang", contact: "024-7777-5678" },
  { id: "sup003", name: "PT Kalbe Farma", address: "Jakarta", contact: "021-4444-9012" },
  { id: "sup004", name: "PT Dexa Medica", address: "Palembang", contact: "0711-333-3456" },
  { id: "sup005", name: "PT Sanbe Farma", address: "Bandung", contact: "022-6666-7890" },
  { id: "sup006", name: "PT Tempo Scan Pacific", address: "Jakarta", contact: "021-2222-5678" },
  { id: "sup007", name: "PT Guardian Pharmatama", address: "Surabaya", contact: "031-8888-1234" },
  { id: "sup008", name: "PT Lapi Laboratories", address: "Bandung", contact: "022-3333-4567" },
  { id: "sup009", name: "PT Interbat", address: "Jakarta", contact: "021-7777-8901" },
  { id: "sup010", name: "PT Novell Pharmaceutical", address: "Surabaya", contact: "031-5555-6789" }
];

// Mock data untuk produk per supplier
const mockProducts = {
  "sup001": [ // PT Kimia Farma
    { id: "prod001", name: "Paracetamol 500mg", category: "Analgesik", uom: "Tab", stock: 1500, price: 1200 },
    { id: "prod002", name: "Amoxicillin 500mg", category: "Antibiotik", uom: "Cap", stock: 800, price: 2500 },
    { id: "prod003", name: "Vitamin C 500mg", category: "Vitamin", uom: "Tab", stock: 1200, price: 1000 },
    { id: "prod004", name: "OBH Combi 100ml", category: "Batuk", uom: "Btl", stock: 300, price: 15000 }
  ],
  "sup002": [ // PT Phapros
    { id: "prod005", name: "Ciprofloxacin 500mg", category: "Antibiotik", uom: "Tab", stock: 600, price: 3000 },
    { id: "prod006", name: "Antasida Doen", category: "Antasida", uom: "Tab", stock: 1000, price: 800 },
    { id: "prod007", name: "Vitamin B Complex", category: "Vitamin", uom: "Tab", stock: 900, price: 1500 }
  ],
  "sup003": [ // PT Kalbe
    { id: "prod008", name: "Promag Tablet", category: "Antasida", uom: "Tab", stock: 1200, price: 1800 },
    { id: "prod009", name: "Neurobion Forte", category: "Vitamin", uom: "Tab", stock: 700, price: 3500 },
    { id: "prod010", name: "Procold", category: "Flu dan Batuk", uom: "Tab", stock: 800, price: 2200 },
    { id: "prod011", name: "Entrostop", category: "Antidiare", uom: "Tab", stock: 600, price: 1900 }
  ],
  "sup004": [ // PT Dexa
    { id: "prod012", name: "Bodrex Extra", category: "Analgesik", uom: "Tab", stock: 900, price: 1600 },
    { id: "prod013", name: "Decolgen Forte", category: "Flu dan Batuk", uom: "Tab", stock: 750, price: 1800 }
  ],
  "sup005": [ // PT Sanbe
    { id: "prod014", name: "Metformin 500mg", category: "Antidiabetes", uom: "Tab", stock: 450, price: 2800 },
    { id: "prod015", name: "Captopril 25mg", category: "Antihipertensi", uom: "Tab", stock: 500, price: 3200 },
    { id: "prod016", name: "Simvastatin 20mg", category: "Antilipemik", uom: "Tab", stock: 350, price: 3500 }
  ]
};

// Interface untuk tipe data
interface Supplier {
  id: string;
  name: string;
  address?: string;
  contact?: string;
}

interface Product {
  id: string;
  name: string;
  category?: string;
  uom?: string;
  stock?: number;
  price?: number;
  selected?: boolean;
  quantity?: number;
}

// Komponen dasar NewPurchaseOrderFixed untuk menggantikan komponen yang rusak
export function NewPurchaseOrderFixed() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const [poNumber, setPONumber] = useState<string>("");
  const [poNumberFormat, setPONumberFormat] = useState<"standard" | "short" | "detailed">("standard");
  const [supplierSearch, setSupplierSearch] = useState<string>("");
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>([]);
  const [supplierProducts, setSupplierProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [productSearchTerm, setProductSearchTerm] = useState<string>("");
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean | null>(null);
  
  // Generate a PO number with different format options
  const generatePONumber = (format: "standard" | "short" | "detailed" = poNumberFormat) => {
    const today = new Date();
    const year = today.getFullYear().toString();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    const hours = today.getHours().toString().padStart(2, '0');
    const minutes = today.getMinutes().toString().padStart(2, '0');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    
    // Format prefix
    const prefix = "PO";
    
    switch(format) {
      case "short":
        // Format: PO/YYMM/XXXX
        return `${prefix}/${year.slice(2)}${month}/${randomNum}`;
      case "detailed":
        // Format: PO/YYYYMMDD/HHMM/XXXX
        return `${prefix}/${year}${month}${day}/${hours}${minutes}/${randomNum}`;
      case "standard":
      default:
        // Format: PO/YYYYMMDD/XXXX
        return `${prefix}/${year}${month}${day}/${randomNum}`;
    }
  };
  
  // Set default PO number when component mounts
  useEffect(() => {
    setPONumber(generatePONumber());
  }, []);
  
  // Function to handle supplier search
  useEffect(() => {
    if (supplierSearch.length >= 3) {
      const filtered = mockSuppliers.filter(supplier => 
        supplier.name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        supplier.address?.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        supplier.contact?.toLowerCase().includes(supplierSearch.toLowerCase())
      );
      setFilteredSuppliers(filtered);
    } else {
      setFilteredSuppliers([]);
    }
  }, [supplierSearch]);
  
  // Function to handle supplier selection
  const handleSelectSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setSupplierSearch(""); // Clear search after selection
    setFilteredSuppliers([]);
    
    // Load supplier products with loading state
    setIsLoadingProducts(true);
    
    // Simulate API call with timeout
    setTimeout(() => {
      if (mockProducts[supplier.id as keyof typeof mockProducts]) {
        // Add selected property to each product
        const productsWithSelection = mockProducts[supplier.id as keyof typeof mockProducts].map(p => ({
          ...p,
          selected: false,
          quantity: 1
        }));
        setSupplierProducts(productsWithSelection);
      } else {
        setSupplierProducts([]);
        toast({
          title: "Tidak ada produk",
          description: `Tidak ada produk yang tersedia dari ${supplier.name}`,
          variant: "destructive"
        });
      }
      setIsLoadingProducts(false);
    }, 500);
  };
  
  // Function to handle product selection
  const handleToggleProduct = (productId: string, checked: boolean) => {
    setSupplierProducts(prevProducts => 
      prevProducts.map(product => 
        product.id === productId 
          ? { ...product, selected: checked } 
          : product
      )
    );
    
    if (checked) {
      const product = supplierProducts.find(p => p.id === productId);
      if (product) {
        setSelectedProducts(prev => [...prev, {...product, selected: true}]);
        toast({
          title: "Produk ditambahkan",
          description: `${product.name} ditambahkan ke daftar pesanan`,
          duration: 2000
        });
      }
    } else {
      setSelectedProducts(prev => prev.filter(p => p.id !== productId));
    }
  };
  
  // Filter products based on search term
  const filteredProducts = productSearchTerm.length > 0
    ? supplierProducts.filter(product =>
        product.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
        product.category?.toLowerCase().includes(productSearchTerm.toLowerCase())
      )
    : supplierProducts;
    
  // Handle processing PO with Redux integration
  const handleProcessPO = async () => {
    if (!selectedSupplier || selectedProducts.length === 0 || !poNumber) {
      toast({
        title: "Data tidak lengkap",
        description: "Pastikan supplier, nomor PO dan produk telah dipilih",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    setSubmissionSuccess(null);
    
    try {
      // Format order items for Redux/API
      const orderItems: PurchaseOrderItem[] = selectedProducts.map(product => ({
        id: `item-${Date.now()}-${product.id}`,
        productId: product.id,
        productName: product.name,
        quantity: product.quantity || 1,
        unitPrice: product.price || 0,
        totalPrice: (product.quantity || 1) * (product.price || 0),
        uom: product.uom
      }));
      
      // Calculate total amount
      const totalAmount = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
      
      // Create PO data structure for Redux
      const purchaseOrderData = {
        poNumber: poNumber,
        supplierId: selectedSupplier.id,
        supplierName: selectedSupplier.name,
        orderDate: new Date().toISOString(),
        expectedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        status: 'pending' as const,
        totalAmount,
        items: orderItems,
        notes: "",
        isPrecursor: false
      };
      
      // Dispatch Redux action to create PO
      const resultAction = await dispatch(createPurchaseOrder(purchaseOrderData));
      
      if (createPurchaseOrder.fulfilled.match(resultAction)) {
        // Success! PO is now in Redux store and will appear in order history
        setSubmissionSuccess(true);
        toast({
          title: "Pemesanan berhasil dibuat",
          description: `Order ${poNumber} telah berhasil dibuat dan menunggu persetujuan`,
          variant: "default"
        });
        
        // Reset form
        setPONumber(generatePONumber());
        setSelectedProducts([]);
        setSupplierProducts(prev => prev.map(p => ({ ...p, selected: false })));
        setSelectedSupplier(null);
      } else {
        // Handle error
        setSubmissionSuccess(false);
        toast({
          title: "Gagal membuat pesanan",
          description: "Terjadi kesalahan saat memproses PO",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error creating purchase order:', error);
      setSubmissionSuccess(false);
      toast({
        title: "Gagal membuat pesanan",
        description: "Terjadi kesalahan saat memproses PO",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Header with title and badge */}
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <div className="flex items-center justify-center h-12 w-12 rounded-lg mr-3 bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-sm">
            <FaShoppingCart className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Pemesanan Produk Baru
            </h2>
            <p className="text-gray-500 mt-0.5">
              Buat pesanan pembelian baru ke supplier
            </p>
          </div>
        </div>
        <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-3 py-1.5 text-xs font-medium">
          New Order
        </Badge>
      </div>

      {/* Two-column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Purchase Order Form */}
        <div className="lg:col-span-7">
          <Card className="border-red-100 shadow-sm overflow-hidden">
            {/* Card header gradient line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-red-600 to-orange-500"></div>
            
            <CardHeader className="border-b border-red-100 pb-4">
              <CardTitle className="text-lg flex items-center">
                <FaFileInvoiceDollar className="mr-2 h-5 w-5 text-red-600" />
                Form Pemesanan
              </CardTitle>
              <CardDescription>
                Isi informasi detail pesanan
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Supplier <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Input 
                      placeholder="Ketik minimal 3 huruf untuk mencari supplier" 
                      value={supplierSearch}
                      onChange={e => setSupplierSearch(e.target.value)}
                    />
                    <FaSearch className="absolute right-3 top-2.5 text-gray-400" />
                    
                    {/* Selected supplier preview */}
                    {selectedSupplier && supplierSearch.length === 0 && (
                      <div className="mt-2 p-3 border border-red-100 rounded-md bg-red-50 flex items-center justify-between">
                        <div>
                          <div className="font-medium text-red-700">{selectedSupplier.name}</div>
                          <div className="text-sm text-red-600">{selectedSupplier.address} • {selectedSupplier.contact}</div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-100"
                          onClick={() => {
                            setSelectedSupplier(null);
                            setSupplierProducts([]);
                            setSelectedProducts([]);
                          }}
                        >
                          Ganti
                        </Button>
                      </div>
                    )}
                    
                    {/* Supplier suggestion list */}
                    {supplierSearch.length >= 3 && filteredSuppliers.length > 0 && (
                      <div className="absolute z-50 left-0 right-0 mt-1 border border-gray-200 rounded-md shadow-lg bg-white max-h-60 overflow-y-auto">
                        {filteredSuppliers.map(supplier => (
                          <div 
                            key={supplier.id}
                            className="p-2 hover:bg-red-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                            onClick={() => handleSelectSupplier(supplier)}
                          >
                            <div className="font-medium">{supplier.name}</div>
                            <div className="text-sm text-gray-500">{supplier.address} • {supplier.contact}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {supplierSearch.length >= 3 && filteredSuppliers.length === 0 && (
                      <div className="absolute z-50 left-0 right-0 mt-1 border border-gray-200 rounded-md shadow-lg bg-white p-4 text-center text-gray-500">
                        Tidak ada supplier yang sesuai
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Pilih supplier untuk melihat daftar produk yang tersedia</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nomor PO <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Masukkan Nomor PO" 
                      value={poNumber}
                      onChange={(e) => setPONumber(e.target.value)}
                      className="flex-1"
                    />
                    <div className="flex gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              type="button"
                              onClick={() => {
                                setPONumber(generatePONumber());
                                toast({
                                  title: "Nomor PO dibuat",
                                  description: "Nomor PO otomatis telah dibuat",
                                  duration: 2000
                                });
                              }}
                            >
                              <FaRandom className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Generate Nomor PO otomatis</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            type="button"
                          >
                            <FaKeyboard className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[270px] p-0">
                          <Command>
                            <CommandList>
                              <CommandGroup heading="Format Nomor PO">
                                <CommandItem
                                  onSelect={() => {
                                    setPONumberFormat("standard");
                                    setPONumber(generatePONumber("standard"));
                                  }}
                                >
                                  <span className={cn(
                                    "mr-2 h-4 w-4",
                                    poNumberFormat === "standard" ? "text-red-600" : "text-transparent"
                                  )}>
                                    ✓
                                  </span>
                                  <span>Standar</span>
                                  <span className="text-xs text-muted-foreground ml-auto">
                                    PO/YYYYMMDD/XXXX
                                  </span>
                                </CommandItem>
                                <CommandItem
                                  onSelect={() => {
                                    setPONumberFormat("short");
                                    setPONumber(generatePONumber("short"));
                                  }}
                                >
                                  <span className={cn(
                                    "mr-2 h-4 w-4",
                                    poNumberFormat === "short" ? "text-red-600" : "text-transparent"
                                  )}>
                                    ✓
                                  </span>
                                  <span>Pendek</span>
                                  <span className="text-xs text-muted-foreground ml-auto">
                                    PO/YYMM/XXXX
                                  </span>
                                </CommandItem>
                                <CommandItem
                                  onSelect={() => {
                                    setPONumberFormat("detailed");
                                    setPONumber(generatePONumber("detailed"));
                                  }}
                                >
                                  <span className={cn(
                                    "mr-2 h-4 w-4",
                                    poNumberFormat === "detailed" ? "text-red-600" : "text-transparent"
                                  )}>
                                    ✓
                                  </span>
                                  <span>Detail</span>
                                  <span className="text-xs text-muted-foreground ml-auto">
                                    PO/YYYYMMDD/HHMM/XXXX
                                  </span>
                                </CommandItem>
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              type="button"
                            >
                              <FaQuestionCircle className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[250px]">
                            <p>Nomor PO dapat diisi manual atau dibuat otomatis dengan tombol generator. Pilih format yang sesuai dengan kebijakan apotek.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Nomor ini akan tercantum pada dokumen PO dan faktur</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tanggal Pengiriman</label>
                  <Input type="date" className="form-control" placeholder="Pilih tanggal" />
                </div>
                
                <div className="pt-4">
                  <Button 
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                    onClick={handleProcessPO}
                    disabled={isSubmitting || !selectedSupplier || selectedProducts.length === 0 || !poNumber}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-current border-r-transparent align-[-0.125em] mr-2"></span>
                        Memproses...
                      </>
                    ) : 'Proses PO'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Right Column - Product Catalog */}
        <div className="lg:col-span-5">
          <Card className="border-red-100 shadow-sm overflow-hidden">
            {/* Card header gradient line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-red-600 to-orange-500"></div>
            
            <CardHeader className="border-b border-red-100 pb-4">
              <CardTitle className="text-lg flex items-center">
                <FaBoxes className="mr-2 h-5 w-5 text-red-600" />
                Katalog Produk
              </CardTitle>
              <CardDescription>
                {selectedSupplier ? `Daftar produk dari ${selectedSupplier.name}` : 'Pilih supplier untuk melihat produk'}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-4">
              <div className="space-y-4">
                {selectedSupplier ? (
                  <>
                    <div className="relative">
                      <Input 
                        placeholder="Cari produk..." 
                        value={productSearchTerm}
                        onChange={(e) => setProductSearchTerm(e.target.value)}
                      />
                      <FaSearch className="absolute right-3 top-2.5 text-gray-400" />
                    </div>
                    
                    {isLoadingProducts ? (
                      <div className="py-8 text-center">
                        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-red-500 border-r-transparent"></div>
                        <p className="mt-2 text-sm text-gray-500">Memuat daftar produk...</p>
                      </div>
                    ) : filteredProducts.length > 0 ? (
                      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                        {filteredProducts.map((product) => (
                          <div 
                            key={product.id} 
                            className={`border rounded-md p-3 ${product.selected ? 'bg-red-50 border-red-200' : 'border-gray-200'}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="pt-1">
                                <Checkbox 
                                  id={`product-${product.id}`} 
                                  checked={product.selected} 
                                  onCheckedChange={(checked) => handleToggleProduct(product.id, checked as boolean)}
                                  className="data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
                                />
                              </div>
                              <div className="flex-1">
                                <Label 
                                  htmlFor={`product-${product.id}`}
                                  className="font-medium cursor-pointer"
                                >
                                  {product.name}
                                </Label>
                                <div className="text-sm text-gray-500 mt-0.5">
                                  {product.category} • {product.uom} • Stok: {product.stock}
                                </div>
                                <div className="text-sm font-medium text-red-600 mt-1">
                                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.price || 0)}
                                </div>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-red-600 hover:text-red-800 hover:bg-red-100"
                                onClick={() => handleToggleProduct(product.id, !product.selected)}
                              >
                                {product.selected ? 'Batal' : <FaPlus className="h-3 w-3" />}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="border rounded-md p-6 text-center">
                        {productSearchTerm ? 
                          `Tidak ada produk yang sesuai dengan pencarian "${productSearchTerm}"` : 
                          `Tidak ada produk yang tersedia dari ${selectedSupplier.name}`
                        }
                      </div>
                    )}
                    
                    {selectedProducts.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">Produk Terpilih ({selectedProducts.length})</h3>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-red-600 hover:text-red-800 hover:bg-red-50 text-xs"
                            onClick={() => {
                              setSupplierProducts(prev => prev.map(p => ({ ...p, selected: false })));
                              setSelectedProducts([]);
                            }}
                          >
                            Hapus Semua
                          </Button>
                        </div>
                        <div className="space-y-2 max-h-[200px] overflow-y-auto">
                          {selectedProducts.map(product => (
                            <div key={product.id} className="bg-red-50 border border-red-100 rounded-md p-2 text-sm flex justify-between items-center">
                              <span className="font-medium">{product.name}</span>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 w-7 p-0 text-red-600 hover:text-red-800 hover:bg-red-100"
                                onClick={() => handleToggleProduct(product.id, false)}
                              >
                                &times;
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="border rounded-md p-8 text-center">
                    <FaBoxes className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">Pilih supplier terlebih dahulu untuk melihat produk</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
