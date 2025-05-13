import React, { useState, useEffect, useRef } from 'react'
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
  FaTruck, FaFileInvoiceDollar, FaChartLine, FaFilePdf,
  FaCheckCircle, FaTimesCircle, FaExclamationTriangle,
  FaArrowRight, FaShoppingCart, FaRandom, FaKeyboard
} from 'react-icons/fa'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { generatePrecursorOrderForm, getMockPharmacyData } from '../utils/export-precursor-form'
import axios from 'axios'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { ProductCatalog } from './product-catalog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'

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
  const [supplierSearchQuery, setSupplierSearchQuery] = useState<string>("");
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [recentlySelectedSuppliers, setRecentlySelectedSuppliers] = useState<Supplier[]>([]);
  const [isLoadingSuppliers, setIsLoadingSuppliers] = useState<boolean>(false);
  const [poNumberFormat, setPONumberFormat] = useState<"standard" | "short" | "detailed">("standard");
  const [isPrecursorPO, setIsPrecursorPO] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPrecursorToggle, setShowPrecursorToggle] = useState(false);
  const [showAdditionalFields, setShowAdditionalFields] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmationData, setConfirmationData] = useState<z.infer<typeof formSchema> | null>(null);
  const [isProcessSuccess, setIsProcessSuccess] = useState<boolean | null>(null);
  const [processingComplete, setProcessingComplete] = useState(false);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [selectedProductForDragDrop, setSelectedProductForDragDrop] = useState<Product | null>(null);
  const [selectedProductForAnalysis, setSelectedProductForAnalysis] = useState<Product | null>(null);
  const [showPriceAnalysis, setShowPriceAnalysis] = useState(false);
  
  // Fetch suppliers and products from API
  useEffect(() => {
    // Inicializar con datos mock primero (Data Mock First pattern)
    setSuppliers(mockSuppliers);
    setFilteredSuppliers(mockSuppliers);
    
    // Fetch suppliers con mejor manejo de errores
    const fetchSuppliers = async () => {
      setIsLoadingSuppliers(true);
      try {
        const response = await axios.get('/api/suppliers', {
          timeout: 5000,
          validateStatus: (status) => status < 500
        });
        if (response.status === 200 && response.data && Array.isArray(response.data)) {
          setSuppliers(response.data);
          setFilteredSuppliers(response.data);
        } else {
          console.warn('API returned invalid data format, using mock data');
          toast({
            title: "Menggunakan data supplier lokal",
            description: "Format data dari server tidak valid",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error('Error fetching suppliers:', error);
        // Ya estamos usando datos mock, solo notificar al usuario
        toast({
          title: "Menggunakan data supplier lokal",
          description: "Tidak dapat terhubung ke server. Menampilkan data supplier lokal.",
          variant: "destructive"
        });
      } finally {
        setIsLoadingSuppliers(false);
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
  
  // Add supplier to recently selected list when chosen
  const addToRecentlySelected = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    if (supplier) {
      // Add to the beginning of recently selected and limit to 5 recent suppliers
      setRecentlySelectedSuppliers(prev => {
        const filtered = prev.filter(s => s.id !== supplierId);
        return [supplier, ...filtered].slice(0, 5);
      });
    }
  };
  
  // Set default PO number when form is initialized
  useEffect(() => {
    // Generate a default PO number when the component mounts
    form.setValue('poNumber', generatePONumber());
  }, []);
  
  // Filter suppliers when user types in search input
  useEffect(() => {
    if (supplierSearchQuery && supplierSearchQuery.length >= 2) {
      setIsLoadingSuppliers(true);
      // Add a small delay to simulate real-time searching and avoid excessive filtering
      const timer = setTimeout(() => {
        const query = supplierSearchQuery.toLowerCase();
        // Enhanced search that can handle partial matches
        const filtered = suppliers.filter(supplier => {
          const nameMatch = supplier.name.toLowerCase().includes(query);
          const addressMatch = supplier.address ? supplier.address.toLowerCase().includes(query) : false;
          const contactMatch = supplier.contact ? supplier.contact.toLowerCase().includes(query) : false;
          
          // Check for matches in name, address, or contact
          return nameMatch || addressMatch || contactMatch;
        });
        
        setFilteredSuppliers(filtered);
        setIsLoadingSuppliers(false);
      }, 250);
      
      return () => clearTimeout(timer);
    } else {
      // When query is empty or too short, show recently selected suppliers first, then all
      const combinedList = [...recentlySelectedSuppliers, ...suppliers.filter(s => 
        !recentlySelectedSuppliers.some(recent => recent.id === s.id)
      )];
      
      setFilteredSuppliers(combinedList);
      setIsLoadingSuppliers(false);
    }
  }, [supplierSearchQuery, suppliers, recentlySelectedSuppliers]);
  
  // Generate a PO number with different format options
  const generatePONumber = (format: "standard" | "short" | "detailed" = poNumberFormat) => {
    const today = new Date();
    const year = today.getFullYear().toString();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    const hours = today.getHours().toString().padStart(2, '0');
    const minutes = today.getMinutes().toString().padStart(2, '0');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    
    // Si es pedido de precursor, añadir prefijo especial
    const prefix = isPrecursorPO ? "PREC" : "PO";
    
    switch(format) {
      case "short":
        // Format: PO/YYMM/XXXX (or PREC/YYMM/XXXX)
        return `${prefix}/${year.slice(2)}${month}/${randomNum}`;
      case "detailed":
        // Format: PO/YYYYMMDD/HHMM/XXXX (or PREC/YYYYMMDD/HHMM/XXXX)
        return `${prefix}/${year}${month}${day}/${hours}${minutes}/${randomNum}`;
      case "standard":
      default:
        // Format: PO/YYYYMMDD/XXXX (or PREC/YYYYMMDD/XXXX)
        return `${prefix}/${year}${month}${day}/${randomNum}`;
    }
  };
  
  // Filtrar productos basados en el proveedor seleccionado
  const filterProductsBySupplier = (supplierId: string) => {
    if (!supplierId) {
      return productOptions; // Devolver todos los productos si no hay proveedor seleccionado
    }
    
    // Filtrar productos que tienen historial de precios con este proveedor
    return productOptions.filter(product => 
      product.priceHistory?.some(ph => ph.supplier === supplierId)
    );
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      supplier: "",
      poNumber: "", // Empty by default, user can generate or enter manually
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
    
    const lastPrice = product.priceHistory && product.priceHistory.length > 0 ? 
      product.priceHistory[0].price : 0;
    const lastSupplier = product.priceHistory && product.priceHistory.length > 0 ? 
      product.priceHistory[0].supplier : '';
    
    const updatedItems = [...orderItems];
    updatedItems[index] = {
      ...updatedItems[index],
      productId,
      productName: product.name,
      unitPrice: lastPrice,
      priceSource: lastSupplier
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

  // Handle showing confirmation dialog
  const handleShowConfirmation = (values: z.infer<typeof formSchema>) => {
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
    
    // Store data for confirmation
    setConfirmationData(values);
    setShowConfirmDialog(true);
  };
  
  // Handle form submission
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Show confirmation dialog
    handleShowConfirmation(values);
  };
  
  // Handle confirmed submission
  const handleConfirmedSubmit = async () => {
    if (!confirmationData) return;
    
    setIsSubmitting(true);
    setProcessingComplete(false);
    setIsProcessSuccess(null);
    setProcessingError(null);
    
    // Map orderItems to the format expected by the API
    const formattedItems = orderItems.map((item) => ({
      productId: item.productId,
      itemName: item.productName,
      quantity: item.quantity,
      unit: productOptions.find((p) => p.id === item.productId)?.uom || 'Tab',
      unitPrice: item.unitPrice,
      totalPrice: item.quantity * item.unitPrice
    }));
    
    // Create the submission data for the API
    const submissionData = {
      supplierId: confirmationData.supplier,
      expectedDelivery: confirmationData.expectedDelivery,
      notes: confirmationData.notes,
      items: formattedItems,
      poNumber: confirmationData.poNumber,
      currency: 'IDR',
      defectaSource: false,
      isPrecursor: isPrecursorPO
    };
    
    // Simulate delay for API call
    setTimeout(() => {
      try {
        // MOCK RESPONSE: Di sini kita langsung set state sukses karena API tidak berfungsi
        // Pada implementasi sebenarnya, gunakan axios.post('/api/purchasing/orders', submissionData) 
        // dan tangani response-nya
        
        // Set success state for popup
        setIsProcessSuccess(true);
        setProcessingComplete(true);
        
        // Reset form but keep dialog open - user must explicitly close it
        form.reset();
        setOrderItems([]);
        
        // Show toast notification
        toast({
          title: isPrecursorPO ? "Pemesanan Prekursor berhasil dibuat" : "Pemesanan berhasil dibuat",
          description: `Order ${confirmationData.poNumber} telah berhasil dibuat dan menunggu persetujuan`,
          variant: "default"
        });
      } catch (error: any) {
        // Set error state for popup
        setIsProcessSuccess(false);
        setProcessingComplete(true);
        setProcessingError("Gagal membuat pesanan. Silakan coba lagi.");
        
        console.error('Error creating purchase order:', error);
      } finally {
        setIsSubmitting(false);
      }
    }, 1500); // Simulate API delay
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

  // Handle adding product from catalog to order
  const handleAddProductFromCatalog = (product: Product) => {
    let lastPrice = 0;
    let lastSupplier = 'catalog';
    
    if (product.priceHistory && product.priceHistory.length > 0) {
      // Sort by date (newest first) and get most recent price
      const sortedHistory = [...product.priceHistory].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      lastPrice = sortedHistory[0].price;
      lastSupplier = sortedHistory[0].supplier || 'catalog';
    }

    const newItem = {
      id: `item-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      quantity: 1,
      unitPrice: lastPrice,
      priceSource: lastSupplier
    };

    setOrderItems([...orderItems, newItem]);

    toast({
      title: "Produk ditambahkan",
      description: `${product.name} telah ditambahkan ke pesanan`,
      variant: "default"
    });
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
              {isPrecursorPO ? "Pemesanan Produk Prekursor" : "Pemesanan Produk Baru"}
            </h2>
            <p className="text-gray-500 mt-0.5">
              {isPrecursorPO ? 
                "Buat pesanan pembelian untuk produk prekursor/narkotika" : 
                "Buat pesanan pembelian baru ke supplier"}
            </p>
          </div>
        </div>
        <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-3 py-1.5 text-xs font-medium">
          New Order
        </Badge>
      </div>

      {/* Precursor warning notice */}
      {isPrecursorPO && (
        <div className="px-4 py-3 bg-red-50 border-l-4 border-red-500 rounded-md text-sm text-red-700 flex items-start space-x-3">
          <FaExclamationTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="font-medium">Perhatian:</strong> Pesanan produk prekursor memerlukan persetujuan khusus dan dokumentasi tambahan sesuai peraturan BPOM.
          </div>
        </div>
      )}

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
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Top Section - Order Details */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Supplier Selection with Enhanced Visual Feedback */}
                <div className="md:col-span-4">
                  <FormField
                    control={form.control}
                    name="poNumber"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Nomor PO <span className="text-red-500">*</span></FormLabel>
                        <div className="flex gap-2">
                          <FormControl>
                            <Input 
                              placeholder="Masukkan Nomor PO" 
                              {...field} 
                              className="flex-1"
                            />
                          </FormControl>
                          <div className="flex gap-1">
                            <Button 
                              variant="outline" 
                              size="icon" 
                              type="button"
                              title="Generate PO Number"
                              onClick={() => {
                                field.onChange(generatePONumber());
                              }}
                            >
                              <FaRandom className="h-4 w-4" />
                            </Button>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="icon" 
                                  type="button"
                                  title="Format Options"
                                >
                                  <FaKeyboard className="h-4 w-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[200px] p-0">
                                <Command>
                                  <CommandList>
                                    <CommandGroup heading="Format Nomor PO">
                                      <CommandItem
                                        onSelect={() => {
                                          setPONumberFormat("standard");
                                          field.onChange(generatePONumber("standard"));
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
                                          field.onChange(generatePONumber("short"));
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
                                          field.onChange(generatePONumber("detailed"));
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
                          </div>
                        </div>
                        <FormDescription className="text-xs text-gray-500">
                          Input manual atau dibuat otomatis dengan klik tombol acak.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="md:col-span-4">
                  <FormField
                    control={form.control}
                    name="supplier"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Supplier <span className="text-red-500">*</span></FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-full justify-between border",
                                  field.value ? "border-red-200" : "border-input",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {isLoadingSuppliers ? (
                                  <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4 mr-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Loading suppliers...
                                  </span>
                                ) : (
                                  field.value
                                    ? suppliers.find((supplier) => supplier.id === field.value)?.name
                                    : "Pilih supplier"
                                )}
                                <FaChartLine className="ml-auto h-4 w-4 shrink-0 mt-0.5" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[320px] p-0" align="start">
                            <Command>
                              <div className="relative">
                                <CommandInput 
                                  placeholder="Ketik minimal 2 huruf untuk mencari..." 
                                  className="h-10"
                                  onValueChange={(value) => {
                                    setSupplierSearchQuery(value);
                                    if (value.length >= 2) {
                                      // Filtrar proveedores basado en la consulta
                                      const filtered = suppliers.filter(supplier => 
                                        supplier.name.toLowerCase().includes(value.toLowerCase()) || 
                                        supplier.id.toLowerCase().includes(value.toLowerCase()) ||
                                        (supplier.contact && supplier.contact.toLowerCase().includes(value.toLowerCase()))
                                      );
                                      setFilteredSuppliers(filtered);
                                    } else {
                                      // Si la consulta es muy corta, mostrar todos o los recientes
                                      setFilteredSuppliers(
                                        recentlySelectedSuppliers.length > 0 
                                          ? recentlySelectedSuppliers 
                                          : suppliers
                                      );
                                    }
                                  }}
                                />
                              </div>
                              <CommandEmpty className="py-6 text-center text-sm flex flex-col items-center space-y-1">
                                <div className="text-red-500">Supplier tidak ditemukan.</div>
                                <div className="text-xs text-gray-500">Coba kata kunci lain</div>
                              </CommandEmpty>
                              <CommandList>
                                {supplierSearchQuery.length > 0 && supplierSearchQuery.length < 2 && (
                                  <div className="py-6 px-2 text-center text-xs">
                                    <span className="text-red-600 font-medium">Ketik minimal 2 huruf</span> untuk mencari supplier
                                  </div>
                                )}
                                
                                <CommandGroup heading={supplierSearchQuery.length >= 2 ? "Hasil Pencarian" : 
                                  recentlySelectedSuppliers.length > 0 ? "Terakhir Dipilih" : "Semua Supplier"}>
                                  {filteredSuppliers.map((supplier) => (
                                    <CommandItem
                                      value={supplier.name}
                                      key={supplier.id}
                                      onSelect={() => {
                                        field.onChange(supplier.id);
                                        
                                        // Actualizar suppliers recientes
                                        if (!recentlySelectedSuppliers.some(s => s.id === supplier.id)) {
                                          setRecentlySelectedSuppliers(prev => 
                                            [supplier, ...prev].slice(0, 5) // Mantener solo los 5 más recientes
                                          );
                                        }
                                        
                                        // Filtrar productos de este proveedor
                                        const supplierProducts = filterProductsBySupplier(supplier.id);
                                        setProductOptions(productOptions.map(p => ({
                                          ...p,
                                          isFromCurrentSupplier: supplierProducts.some(sp => sp.id === p.id)
                                        })));
                                      }}
                                      className="text-sm"
                                    >
                                      <div className="flex items-center space-x-2 w-full">
                                        <FaCheckCircle
                                          className={cn(
                                            "h-4 w-4",
                                            supplier.id === field.value 
                                              ? "text-red-600" 
                                              : "text-gray-200"
                                          )}
                                        />
                                        <div className="flex flex-col">
                                          <div className="font-medium">{supplier.name}</div>
                                          {supplier.contact && (
                                            <div className="text-xs text-gray-500">{supplier.contact}</div>
                                          )}
                                        </div>
                                      </div>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormDescription className="text-xs mt-1 flex items-center">
                          <span>Ketik minimal 2 huruf untuk pencarian, atau pilih dari daftar</span>
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                {/* Enhanced PO Number with Format Options */}
                <div className="md:col-span-4">
                  <FormField
                    control={form.control}
                    name="poNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nomor PO</FormLabel>
                        <div className="flex flex-col space-y-2">
                          <div className="relative w-full">
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="Masukkan nomor PO"
                                className={cn(
                                  "pr-10",
                                  field.value ? "border-red-200" : "border-input"
                                )}
                              />
                            </FormControl>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="absolute right-0 top-0 h-full px-3 text-red-600 hover:text-red-700"
                                  title="Generate nomor PO otomatis"
                                  onClick={() => {
                                    const generatedPO = generatePONumber(poNumberFormat);
                                    field.onChange(generatedPO);
                                    toast({
                                      title: "Nomor PO Otomatis",
                                      description: `PO generated: ${generatedPO}`,
                                      variant: "default"
                                    });
                                  }}
                                >
                                  <FaRandom className="h-4 w-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-64 p-2" align="end">
                                <div className="flex flex-col space-y-2">
                                  <h4 className="font-medium text-sm px-1">Format Nomor PO</h4>
                                  <div className="grid grid-cols-1 gap-2">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className={cn(
                                        "h-auto py-2 justify-start text-left border",
                                        poNumberFormat === "standard" && "border-red-300 bg-red-50"
                                      )}
                                      onClick={() => {
                                        setPONumberFormat("standard");
                                        const generatedPO = generatePONumber("standard");
                                        field.onChange(generatedPO);
                                        toast({
                                          title: "Nomor PO dibuat",
                                          description: `Format: Standar (${generatedPO})`,
                                        });
                                      }}
                                    >
                                      <div className="flex flex-col">
                                        <span className="font-medium">Standar</span>
                                        <code className="text-xs bg-gray-100 rounded px-1 py-0.5 mt-1">
                                          PO/YYYYMMDD/XXXX
                                        </code>
                                      </div>
                                    </Button>
                                    
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className={cn(
                                        "h-auto py-2 justify-start text-left border",
                                        poNumberFormat === "short" && "border-red-300 bg-red-50"
                                      )}
                                      onClick={() => {
                                        setPONumberFormat("short");
                                        const generatedPO = generatePONumber("short");
                                        field.onChange(generatedPO);
                                        toast({
                                          title: "Nomor PO dibuat",
                                          description: `Format: Singkat (${generatedPO})`,
                                        });
                                      }}
                                    >
                                      <div className="flex flex-col">
                                        <span className="font-medium">Singkat</span>
                                        <code className="text-xs bg-gray-100 rounded px-1 py-0.5 mt-1">
                                          PO/YYMM/XXXX
                                        </code>
                                      </div>
                                    </Button>
                                    
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className={cn(
                                        "h-auto py-2 justify-start text-left border",
                                        poNumberFormat === "detailed" && "border-red-300 bg-red-50"
                                      )}
                                      onClick={() => {
                                        setPONumberFormat("detailed");
                                        const generatedPO = generatePONumber("detailed");
                                        field.onChange(generatedPO);
                                        toast({
                                          title: "Nomor PO dibuat",
                                          description: `Format: Detail (${generatedPO})`,
                                        });
                                      }}
                                    >
                                      <div className="flex flex-col">
                                        <span className="font-medium">Detail</span>
                                        <code className="text-xs bg-gray-100 rounded px-1 py-0.5 mt-1">
                                          PO/YYYYMMDD/HHMM/XXXX
                                        </code>
                                      </div>
                                    </Button>
                                  </div>
                                </div>
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>
                        <FormDescription className="text-xs mt-1 flex items-center justify-between">
                          <div className="flex items-center">
                            <FaKeyboard className="h-3 w-3 mr-1 text-gray-400" />
                            <span>Input manual atau generate otomatis</span>
                          </div>
                          {field.value && (
                            <Badge variant="outline" className="h-5 text-[10px] px-1 border-red-200 text-red-600">
                              {poNumberFormat === "standard" ? "Standar" : 
                               poNumberFormat === "short" ? "Singkat" : "Detail"}
                            </Badge>
                          )}
                        </FormDescription>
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
                        : "bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"}
                      disabled={isSubmitting || orderItems.length === 0}
                    >
                      <FaSave className="mr-2 h-4 w-4" /> {isPrecursorPO ? "Proses PO Prekursor" : "Proses PO"}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
    
    {/* Right Column - Product Catalog */}
    <div className="lg:col-span-5">
      <Card className="border-red-100 shadow-sm h-full overflow-hidden flex flex-col">
        {/* Card header gradient line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-red-600 to-orange-500"></div>
        
        <CardHeader className="border-b border-red-100 pb-4">
          <CardTitle className="text-lg flex items-center">
            <FaBoxes className="mr-2 h-5 w-5 text-red-600" />
            Katalog Produk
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
      </Card>
      
      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">
              {isProcessSuccess === null ? (
                // Confirmation mode
                <span className="text-red-600">Konfirmasi Pesanan</span>
              ) : isProcessSuccess ? (
                // Success mode
                <div className="flex items-center text-green-600">
                  <FaCheckCircle className="mr-2 h-5 w-5" />
                  <span>Pesanan Berhasil</span>
                </div>
              ) : (
                // Error mode
                <div className="flex items-center text-red-600">
                  <FaTimesCircle className="mr-2 h-5 w-5" />
                  <span>Pesanan Gagal</span>
                </div>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isProcessSuccess === null ? (
                // Confirmation mode
                <div className="space-y-4">
                  <p>Anda akan memproses Purchase Order dengan detail berikut:</p>
                  <div className="mt-2 bg-gray-50 p-4 rounded-md space-y-2 text-sm">
                    <p><span className="font-medium">Supplier:</span> {suppliers.find(s => s.id === confirmationData?.supplier)?.name}</p>
                    <p><span className="font-medium">Nomor PO:</span> {confirmationData?.poNumber}</p>
                    <p><span className="font-medium">Jumlah Item:</span> {orderItems.length} item</p>
                    <p><span className="font-medium">Total Nilai:</span> {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(calculateTotal())}</p>
                  </div>
                  <p>Pastikan semua data sudah benar sebelum melanjutkan.</p>
                </div>
              ) : isProcessSuccess ? (
                // Success mode
                <div className="space-y-3">
                  <p>Purchase Order telah berhasil diproses.</p>
                  <div className="text-sm bg-green-50 border border-green-200 rounded-md p-3 text-green-700">
                    <p><span className="font-medium">Nomor PO:</span> {confirmationData?.poNumber}</p>
                    <p><span className="font-medium">Status:</span> Menunggu persetujuan</p>
                  </div>
                </div>
              ) : (
                // Error mode
                <div className="space-y-3">
                  <p>Terjadi kesalahan saat memproses Purchase Order.</p>
                  <div className="text-sm bg-red-50 border border-red-200 rounded-md p-3 text-red-700">
                    <p><span className="font-medium">Error:</span> {processingError}</p>
                  </div>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {isProcessSuccess === null ? (
              // Confirmation mode buttons
              <>
                <AlertDialogCancel className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                  Batal
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmedSubmit}
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="animate-spin inline-block mr-2">⏳</span> Memproses...
                    </>
                  ) : (
                    <>Konfirmasi</>  
                  )}
                </AlertDialogAction>
              </>
            ) : (
              // Success or error mode button
              <AlertDialogAction 
                className={isProcessSuccess ? 
                  "bg-gradient-to-r from-green-600 to-emerald-500" : 
                  "bg-gradient-to-r from-red-600 to-orange-500"}
                onClick={() => {
                  setShowConfirmDialog(false);
                  if (!isProcessSuccess) {
                    setProcessingComplete(false);
                    setIsProcessSuccess(null);
                  }
                }}
              >
                {isProcessSuccess ? "Selesai" : "Tutup"}
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
