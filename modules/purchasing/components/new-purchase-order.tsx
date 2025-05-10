import React, { useState, useEffect } from 'react'
import { 
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage 
} from '@/components/ui/form'
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select'
import { 
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { 
  FaPlus, FaTrash, FaSave, FaRegClock, FaBoxes, 
  FaTruck, FaFileInvoiceDollar, FaChartLine, FaFilePdf 
} from 'react-icons/fa'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { generatePrecursorOrderForm, getMockPharmacyData } from '../utils/export-precursor-form'
import axios from 'axios'

// Define supplier type
interface Supplier {
  id: string;
  name: string;
  address?: string;
  contact?: string;
  terms?: string;
}

// Define product type
interface Product {
  id: string;
  name: string;
  category?: string;
  uom?: string;
  stock?: number;
  reorderLevel?: number;
  isPrecursor?: boolean;
  priceHistory?: {
    date: string;
    supplier: string;
    price: number;
    quantity: number;
  }[];
}

// Mock data for suppliers - will be replaced with API data when available
const mockSuppliers = [
  { id: "sup001", name: "PT Kimia Farma", address: "Jakarta", contact: "021-5555-1234", terms: "Net 30" },
  { id: "sup002", name: "PT Phapros", address: "Semarang", contact: "024-7777-5678", terms: "Net 14" },
  { id: "sup003", name: "PT Kalbe Farma", address: "Jakarta", contact: "021-4444-9012", terms: "COD" },
  { id: "sup004", name: "PT Dexa Medica", address: "Palembang", contact: "0711-333-3456", terms: "Net 45" },
  { id: "sup005", name: "PT Sanbe Farma", address: "Bandung", contact: "022-6666-7890", terms: "Net 30" },
];

// Mock data for products with price history
const mockProducts = [
  { 
    id: "prod001", 
    name: "Paracetamol 500mg", 
    category: "Analgesic", 
    uom: "Tab", 
    stock: 1500,
    reorderLevel: 300,
    isPrecursor: false,
    priceHistory: [
      { date: "2025-01-10", supplier: "sup001", price: 1200, quantity: 1000 },
      { date: "2025-02-15", supplier: "sup002", price: 1250, quantity: 2000 },
      { date: "2025-03-05", supplier: "sup001", price: 1180, quantity: 1500 }
    ]
  },
  { 
    id: "prod002", 
    name: "Amoxicillin 500mg", 
    category: "Antibiotic", 
    uom: "Cap", 
    stock: 800,
    reorderLevel: 200,
    isPrecursor: false,
    priceHistory: [
      { date: "2025-01-05", supplier: "sup003", price: 2500, quantity: 500 },
      { date: "2025-02-10", supplier: "sup002", price: 2450, quantity: 1000 },
      { date: "2025-03-15", supplier: "sup003", price: 2550, quantity: 800 }
    ]
  },
  { 
    id: "prod003", 
    name: "Omeprazole 20mg", 
    category: "Antacid", 
    uom: "Cap", 
    stock: 600,
    reorderLevel: 150,
    isPrecursor: false,
    priceHistory: [
      { date: "2025-01-20", supplier: "sup001", price: 3200, quantity: 400 },
      { date: "2025-02-25", supplier: "sup004", price: 3150, quantity: 600 },
      { date: "2025-03-20", supplier: "sup001", price: 3250, quantity: 500 }
    ]
  },
  { 
    id: "prod004", 
    name: "Codeine 15mg", 
    category: "Narcotic Analgesic", 
    uom: "Tab", 
    stock: 250,
    reorderLevel: 100,
    isPrecursor: true,
    priceHistory: [
      { date: "2025-01-15", supplier: "sup001", price: 5500, quantity: 200 },
      { date: "2025-02-20", supplier: "sup005", price: 5600, quantity: 300 },
      { date: "2025-03-25", supplier: "sup001", price: 5450, quantity: 250 }
    ]
  },
  { 
    id: "prod005", 
    name: "Morphine 10mg", 
    category: "Narcotic Analgesic", 
    uom: "Amp", 
    stock: 120,
    reorderLevel: 50,
    isPrecursor: true,
    priceHistory: [
      { date: "2025-01-10", supplier: "sup003", price: 12000, quantity: 100 },
      { date: "2025-02-15", supplier: "sup005", price: 11800, quantity: 150 },
      { date: "2025-03-20", supplier: "sup003", price: 12200, quantity: 100 }
    ]
  },
  { 
    id: "prod006", 
    name: "Fentanyl 50mcg", 
    category: "Narcotic Analgesic", 
    uom: "Amp", 
    stock: 80,
    reorderLevel: 30,
    isPrecursor: true,
    priceHistory: [
      { date: "2025-01-05", supplier: "sup005", price: 18500, quantity: 50 },
      { date: "2025-02-10", supplier: "sup005", price: 18000, quantity: 75 },
      { date: "2025-03-15", supplier: "sup005", price: 18800, quantity: 60 }
    ]
  },
];

// Form schema
const formSchema = z.object({
  supplier: z.string().min(1, { message: "Supplier harus dipilih" }),
  poNumber: z.string().min(1, { message: "Nomor PO diperlukan" }),
  expectedDelivery: z.date({ required_error: "Tanggal pengiriman diperlukan" }),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      productId: z.string().min(1, { message: "Produk harus dipilih" }),
      quantity: z.number().min(1, { message: "Jumlah minimal 1" }),
      unitPrice: z.number().min(1, { message: "Harga harus diisi" })
    })
  ).min(1, { message: "Minimal satu produk harus dipilih" })
});

export function NewPurchaseOrder() {
  const { toast } = useToast();
  const [orderItems, setOrderItems] = useState<{
    id: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    priceSource?: string;
  }[]>([]);
  const [productOptions, setProductOptions] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [isPrecursorPO, setIsPrecursorPO] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPrecursorToggle, setShowPrecursorToggle] = useState(false);
  const [showAdditionalFields, setShowAdditionalFields] = useState(false);
  
  // Fetch suppliers and products from API
  useEffect(() => {
    // Fetch suppliers
    const fetchSuppliers = async () => {
      try {
        const response = await axios.get('/api/suppliers');
        if (response.data && Array.isArray(response.data)) {
          setSuppliers(response.data);
        }
      } catch (error) {
        console.error('Error fetching suppliers:', error);
        // Fallback to mock data if API fails
      }
    };
    
    // Fetch products
    const fetchProducts = async () => {
      try {
        const response = await axios.get('/api/inventory/products');
        if (response.data && Array.isArray(response.data)) {
          // Transform to match expected format if needed
          const formattedProducts = response.data.map((product: any) => ({
            id: product.id,
            name: product.name,
            category: product.category,
            uom: product.unit,
            stock: product.stock,
            reorderLevel: product.minStock,
            isPrecursor: product.isPrecursor || false
          }));
          setProductOptions(formattedProducts);
        } else {
          setProductOptions(mockProducts);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        // Fallback to mock data if API fails
        setProductOptions(mockProducts);
      }
    };
    
    fetchSuppliers();
    fetchProducts();
  }, []);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      supplier: "",
      poNumber: "",
      notes: "",
      items: []
    }
  });

  // Add new product row
  const addProductRow = () => {
    setOrderItems([...orderItems, { 
      id: `item-${Date.now()}`, 
      productId: "", 
      productName: "", 
      quantity: 0, 
      unitPrice: 0, 
      priceSource: undefined 
    }]);
  };

  // Remove product row
  const removeProductRow = (index: number) => {
    const updatedItems = [...orderItems];
    updatedItems.splice(index, 1);
    setOrderItems(updatedItems);
  };

  // Handle product selection
  const handleProductSelect = (index: number, productId: string) => {
    const product = productOptions.find(p => p.id === productId);
    if (!product) return;
    
    const updatedItems = [...orderItems];
    updatedItems[index] = {
      ...updatedItems[index],
      productId,
      productName: product.name,
      unitPrice: product.priceHistory?.[0]?.price || 0,
      priceSource: product.priceHistory?.[0]?.supplier
    };
    
    setOrderItems(updatedItems);
  };

  // Handle quantity change
  const handleQuantityChange = (index: number, quantity: number) => {
    const updatedItems = [...orderItems];
    updatedItems[index] = {
      ...updatedItems[index],
      quantity,
      unitPrice: updatedItems[index].unitPrice
    };
    
    setOrderItems(updatedItems);
  };

  // Handle price change
  const handlePriceChange = (index: number, price: number) => {
    const updatedItems = [...orderItems];
    updatedItems[index] = {
      ...updatedItems[index],
      unitPrice: price
    };
    
    setOrderItems(updatedItems);
  };

  // Calculate total order value
  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  };

  // Show price analysis for a product
  const showAnalysis = (productId: string) => {
    // Implement price analysis logic here
  };

  // Handle form submission
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Validate that we have items in the order
    if (orderItems.length === 0) {
      toast({
        title: "Error",
        description: isPrecursorPO
          ? "Harap tambahkan minimal satu produk prekursor"
          : "Harap tambahkan minimal satu produk",
        variant: "destructive"
      });
      return;
    }
    
    // Validate that all products have quantity and price
    const invalidItems = orderItems.filter(item => !item.productId || item.quantity <= 0 || item.unitPrice <= 0);
    if (invalidItems.length > 0) {
      toast({
        title: "Error",
        description: "Beberapa produk tidak memiliki ID, kuantitas, atau harga yang valid",
        variant: "destructive"
      });
      return;
    }
    
    // Map orderItems to the format expected by the API
    const formattedItems = orderItems.map(item => ({
      productId: item.productId,
      itemName: item.productName,
      quantity: item.quantity,
      unit: productOptions.find(p => p.id === item.productId)?.uom || 'Tab',
      unitPrice: item.unitPrice,
      totalPrice: item.quantity * item.unitPrice
    }));
    
    // Create the submission data for the API
    const submissionData = {
      supplierId: values.supplier,
      expectedDelivery: values.expectedDelivery,
      notes: values.notes,
      items: formattedItems,
      poNumber: values.poNumber,
      currency: 'IDR',
      defectaSource: false,
      isPrecursor: isPrecursorPO
    };
    
    setIsSubmitting(true);
    
    try {
      // Send the submission data to the API
      const response = await axios.post('/api/purchasing/orders', submissionData);
      
      // Handle successful response
      toast({
        title: isPrecursorPO ? "Pemesanan Prekursor berhasil dibuat" : "Pemesanan berhasil dibuat",
        description: `Order ${values.poNumber} telah berhasil dibuat dan menunggu persetujuan`,
        variant: "default"
      });
      
      // Reset form
      form.reset();
      setOrderItems([]);
      
      // Redirect to the purchase order detail page if needed
      if (response.data && response.data.id) {
        // Optional: navigate to order detail
        // window.location.href = `/purchasing/orders/${response.data.id}`;
      }
    } catch (error: any) {
      // Handle error
      console.error('Error creating purchase order:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Gagal membuat pesanan. Silakan coba lagi.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle creating a precursor PO
  const handleCreatePrecursorPO = () => {
    setIsPrecursorPO(true);
    setOrderItems([]);
  };
  
  // Export precursor order form
  const handleExportPrecursorForm = () => {
    if (orderItems.length === 0) {
      toast({
        title: "Tidak dapat mengekspor",
        description: "Harap tambahkan produk prekursor terlebih dahulu",
        variant: "destructive"
      });
      return;
    }
    
    // Check if all required data is available
    const invalidItems = orderItems.filter(item => !item.productId || item.quantity <= 0);
    if (invalidItems.length > 0) {
      toast({
        title: "Data tidak lengkap",
        description: "Pastikan semua produk memiliki nama dan jumlah yang valid",
        variant: "destructive"
      });
      return;
    }
    
    // Find the selected supplier data
    const supplier = suppliers.find(s => s.id === form.getValues('supplier'));
    if (!supplier) {
      toast({
        title: "Supplier tidak dipilih",
        description: "Harap pilih supplier untuk pesanan prekursor",
        variant: "destructive"
      });
      return;
    }
    
    // Format order items for the precursor form
    const formattedItems = orderItems.map(item => {
      const product = productOptions.find(p => p.id === item.productId);
      return {
        productId: item.productId,
        productName: product?.name || item.productName,
        quantity: item.quantity,
        uom: product?.uom || "Tab"
      };
    });
    
    // Get pharmacy data (in a real app, this would come from app settings/context)
    const pharmacyData = getMockPharmacyData();
    
    // Generate the precursor order form
    try {
      generatePrecursorOrderForm({
        poNumber: form.getValues('poNumber'),
        date: form.getValues('expectedDelivery'),
        pharmacy: pharmacyData,
        supplier: {
          name: supplier.name,
          address: supplier.address
        },
        items: formattedItems
      });
      
      // Show success message
      toast({
        title: "Ekspor berhasil",
        description: "Format Surat Pesanan Prekursor telah diunduh",
      });
    } catch (error) {
      console.error("Error generating precursor form:", error);
      toast({
        title: "Ekspor gagal",
        description: "Terjadi kesalahan saat mengekspor surat pesanan. Silakan coba lagi.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-red-100 shadow-md">
        {/* Decorative header element */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-600 to-orange-500"></div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-600/5 to-orange-500/20 rounded-bl-full blur-xl"></div>
        <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-gradient-to-tr from-red-500/10 to-orange-400/5 blur-xl"></div>
        <div className="absolute bottom-0 right-1/4 w-24 h-24 rounded-full bg-gradient-to-r from-orange-500/10 to-red-500/5 blur-lg"></div>
        
        <CardHeader className="pb-2 relative z-10">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl md:text-2xl font-bold flex items-center text-gray-800">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg mr-3 bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-sm">
                <FaBoxes className="h-5 w-5" />
              </div>
              {isPrecursorPO ? "Pemesanan Produk Prekursor" : "Pemesanan Produk Baru"}
            </CardTitle>
            <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-3 py-1 text-xs font-medium">
              New Order
            </Badge>
          </div>
          <CardDescription className="text-gray-600 ml-12 mt-0.5">
            {isPrecursorPO ? 
              "Buat pesanan pembelian untuk produk prekursor/narkotika" : 
              "Buat pesanan pembelian baru ke supplier"}
          </CardDescription>
          {isPrecursorPO && (
            <div className="mt-3 px-4 py-3 bg-red-50 border-l-4 border-red-500 rounded-md text-sm text-red-700 flex items-start space-x-3">
              <FaExclamationTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="font-medium">Perhatian:</strong> Pesanan produk prekursor memerlukan persetujuan khusus dan dokumentasi tambahan sesuai peraturan BPOM.
              </div>
            </div>
          )}
        </CardHeader>
        
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Top Section - Order Details */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Supplier Selection */}
                <div className="md:col-span-4">
                  <FormField
                    control={form.control}
                    name="supplier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Supplier</FormLabel>
                        <Select 
                          onValueChange={(value) => {
                            field.onChange(value);
                          }}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih supplier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {suppliers.map((supplier) => (
                              <SelectItem key={supplier.id} value={supplier.id}>
                                {supplier.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                {/* PO Number */}
                <div className="md:col-span-4">
                  <FormField
                    control={form.control}
                    name="poNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nomor PO</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                {/* Expected Delivery Date */}
                <div className="md:col-span-4">
                  <FormField
                    control={form.control}
                    name="expectedDelivery"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Tanggal Pengiriman</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className="w-full pl-3 text-left font-normal"
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: id })
                                ) : (
                                  <span>Pilih tanggal</span>
                                )}
                                <FaRegClock className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={(date) => {
                                field.onChange(date);
                              }}
                              initialFocus
                              locale={id}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              {/* Product Selection Section */}
              <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center">
                    <h3 className="font-medium text-lg">{isPrecursorPO ? "Daftar Produk Prekursor" : "Daftar Produk"}</h3>
                    {isPrecursorPO && (
                      <div className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded-md text-xs font-medium">
                        Prekursor/Narkotika
                      </div>
                    )}
                  </div>
                  <div className="space-x-2 flex items-center">
                    {!isPrecursorPO && (
                      <Button
                        type="button"
                        onClick={handleCreatePrecursorPO}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        <FaPlus className="mr-2 h-4 w-4" /> Buat PO Prekursor
                      </Button>
                    )}
                    {isPrecursorPO && (
                      <Button
                        type="button"
                        onClick={handleExportPrecursorForm}
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white transition duration-200 hover:scale-105"
                      >
                        <FaFilePdf className="mr-2 h-4 w-4" /> Export Surat Pesanan
                      </Button>
                    )}
                    <Button
                      type="button"
                      onClick={addProductRow}
                      className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                    >
                      <FaPlus className="mr-2 h-4 w-4" /> Tambah Produk
                    </Button>
                  </div>
                </div>
                
                {/* Products Table */}
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gradient-to-r from-orange-50 to-amber-50">
                        <TableHead className="w-[40%]">Produk</TableHead>
                        <TableHead>Kuantitas</TableHead>
                        <TableHead>Harga Satuan</TableHead>
                        <TableHead>Subtotal</TableHead>
                        <TableHead>Analisis</TableHead>
                        <TableHead>Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orderItems.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                            Belum ada produk. Klik tombol "Tambah Produk" untuk menambahkan.
                          </TableCell>
                        </TableRow>
                      ) : (
                        orderItems.map((item, index) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="space-y-2">
                                <Select
                                  value={item.productId}
                                  onValueChange={(value) => handleProductSelect(index, value)}
                                >
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Pilih produk" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {productOptions
                                      .filter(product => isPrecursorPO ? product.isPrecursor : true)
                                      .map((product) => (
                                        <SelectItem key={product.id} value={product.id}>
                                          {product.name}
                                          {product.isPrecursor && (
                                            <span className="ml-2 text-xs text-red-600">(Prekursor)</span>
                                          )}
                                        </SelectItem>
                                      ))}
                                  </SelectContent>
                                </Select>
                                
                                {/* Referensi Harga */}
                                {item.productId && (() => {
                                  const product = productOptions.find(p => p.id === item.productId);
                                  if (!product) return null;
                                  
                                  // Get last price from current supplier
                                  const lastPriceFromSupplier = suppliers.find(s => s.id === form.getValues('supplier')) ? 
                                    product.priceHistory
                                      .filter(ph => ph.supplier === form.getValues('supplier'))
                                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] : null;
                                  
                                  // Get overall last price (from any supplier)
                                  const lastPrice = product.priceHistory
                                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
                                  
                                  // Get supplier name
                                  const getSupplierName = (supplierId: string) => {
                                    const supplier = suppliers.find(s => s.id === supplierId);
                                    return supplier ? supplier.name : 'Unknown';
                                  };
                                  
                                  return (
                                    <div className="text-xs mt-1 space-y-1">
                                      {lastPriceFromSupplier && (
                                        <div className="bg-orange-50 border border-orange-100 rounded-sm p-1">
                                          <p className="font-medium text-orange-700">Harga terakhir dari {getSupplierName(lastPriceFromSupplier.supplier)}:</p>
                                          <p className="font-semibold text-orange-800">
                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(lastPriceFromSupplier.price)}
                                            <span className="text-orange-600 ml-1 font-normal">({format(new Date(lastPriceFromSupplier.date), 'dd-MM-yyyy')})</span>
                                          </p>
                                        </div>
                                      )}
                                      
                                      {(!lastPriceFromSupplier && lastPrice) && (
                                        <div className="bg-blue-50 border border-blue-100 rounded-sm p-1">
                                          <p className="font-medium text-blue-700">Referensi harga terakhir dari {getSupplierName(lastPrice.supplier)}:</p>
                                          <p className="font-semibold text-blue-800">
                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(lastPrice.price)}
                                            <span className="text-blue-600 ml-1 font-normal">({format(new Date(lastPrice.date), 'dd-MM-yyyy')})</span>
                                          </p>
                                        </div>
                                      )}
                                      
                                      {/* Reference prices from other suppliers */}
                                      {form.getValues('supplier') && product.priceHistory.filter(ph => ph.supplier !== form.getValues('supplier')).length > 0 && (
                                        <div className="bg-gray-50 border border-gray-100 rounded-sm p-1 mt-1">
                                          <p className="font-medium text-gray-700">Referensi harga supplier lain:</p>
                                          <div className="space-y-1 max-h-16 overflow-y-auto">
                                            {product.priceHistory
                                              .filter(ph => ph.supplier !== form.getValues('supplier'))
                                              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                                              .slice(0, 2) // Only show last 2 prices from other suppliers
                                              .map((ph, i) => (
                                                <p key={i} className="text-xs text-gray-800">
                                                  <span className="font-medium">{getSupplierName(ph.supplier)}:</span> {' '}
                                                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(ph.price)}
                                                  <span className="text-gray-500 ml-1">({format(new Date(ph.date), 'dd-MM-yyyy')})</span>
                                                </p>
                                              ))
                                            }
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                min="1"
                                value={item.quantity || ""}
                                onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 0)}
                                className="w-20"
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                min="0"
                                value={item.unitPrice || ""}
                                onChange={(e) => handlePriceChange(index, parseInt(e.target.value) || 0)}
                                className="w-28"
                              />
                            </TableCell>
                            <TableCell className="font-medium">
                              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.quantity * item.unitPrice || 0)}
                            </TableCell>
                            <TableCell>
                              {item.productId && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => showAnalysis(item.productId)}
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  <FaChartLine className="h-4 w-4" />
                                </Button>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeProductRow(index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <FaTrash className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                      
                      {/* Total Row */}
                      {orderItems.length > 0 && (
                        <TableRow className="border-t-2 border-gray-300">
                          <TableCell colSpan={3} className="text-right font-bold">
                            Total
                          </TableCell>
                          <TableCell className="font-bold text-lg">
                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(calculateTotal())}
                          </TableCell>
                          <TableCell colSpan={2}></TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
              
              {/* Notes Section */}
              <div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Catatan Pemesanan</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Tambahkan catatan atau instruksi khusus untuk pesanan ini" 
                          className="min-h-[100px]" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Catatan ini akan tercetak pada dokumen pemesanan
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Form Footer */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  {isPrecursorPO && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-800">
                      <p><strong>Perhatian:</strong> Pemesanan produk prekursor/narkotika memerlukan persetujuan khusus dari Apoteker Penanggung Jawab.</p>
                    </div>
                  )}
                  <div className="flex space-x-2 ml-auto">
                    {isPrecursorPO && (
                      <Button 
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsPrecursorPO(false);
                          setOrderItems([]);
                        }}
                        className="border-red-200 text-red-600 hover:bg-red-50"
                      >
                        Batal
                      </Button>
                    )}
                    <Button 
                      type="submit"
                      className={isPrecursorPO 
                        ? "bg-red-600 hover:bg-red-700 text-white" 
                        : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"}
                      disabled={isSubmitting || orderItems.length === 0}
                    >
                      <FaSave className="mr-2 h-4 w-4" /> {isPrecursorPO ? "Simpan Pesanan Prekursor" : "Simpan Pesanan"}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {/* Price Analysis Dialog - Would normally be implemented as a modal */}
      {/* <Card className="mt-4">
        <CardHeader className="bg-gradient-to-r from-orange-500/10 to-amber-500/10">
          <CardTitle className="text-xl">
            <FaChartLine className="inline-block mr-2 text-orange-500" />
            Analisis Harga Produk
          </CardTitle>
          <CardDescription>
            Riwayat harga dan perbandingan supplier untuk {mockProducts.find(p => p.id === selectedProductForAnalysis)?.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {mockProducts.find(p => p.id === selectedProductForAnalysis)?.priceHistory.map((ph, idx) => (
              <div key={idx} className="flex justify-between p-2 border-b border-gray-100">
                <div>{mockSuppliers.find(s => s.id === ph.supplier)?.name}</div>
                <div>{new Date(ph.date).toLocaleDateString('id-ID')}</div>
                <div>{ph.quantity} {mockProducts.find(p => p.id === selectedProductForAnalysis)?.uom}</div>
                <div className="font-medium">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(ph.price)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button
            variant="outline"
            onClick={() => {
              setShowPriceAnalysis(false);
              setSelectedProductForAnalysis(null);
            }}
          >
            Tutup
          </Button>
        </CardFooter>
      </Card> */}
    </div>
  );
}
