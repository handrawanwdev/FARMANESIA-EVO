import React, { useState } from 'react'
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card'
import { 
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select'
import { 
  FaSearch, FaEye, FaFileInvoice, FaFileDownload,
  FaCheckDouble, FaTimesCircle, FaPrint, FaBoxOpen, FaHistory,
  FaClock, FaCheck, FaShippingFast, FaFilePdf, FaFileAlt
} from 'react-icons/fa'
import { useToast } from '@/components/ui/use-toast'
import { format, addDays, subDays } from 'date-fns'
import { DateRange } from 'react-day-picker'
import { DateRangePicker } from '@/components/ui/date-range-picker'

// Mock data for purchase orders - now includes both completed and pending orders
const mockOrders = [
  // Pending orders
  {
    id: "po001",
    poNumber: "PO-20250330-001",
    date: "2025-03-30",
    supplier: {
      id: "sup001",
      name: "PT Kimia Farma"
    },
    expectedDelivery: "2025-04-10",
    totalItems: 5,
    totalValue: 12500000,
    status: "awaiting_approval",
    paymentStatus: "unpaid",
    invoiceNumber: "-",
    items: [
      { id: "item001", product: "Paracetamol 500mg", quantity: 1000, unitPrice: 1200, subtotal: 1200000 },
      { id: "item002", product: "Amoxicillin 500mg", quantity: 500, unitPrice: 2500, subtotal: 1250000 },
      { id: "item003", product: "Omeprazole 20mg", quantity: 300, unitPrice: 3200, subtotal: 960000 },
      { id: "item004", product: "Cetirizine 10mg", quantity: 800, unitPrice: 1800, subtotal: 1440000 },
      { id: "item005", product: "Vitamin C 500mg", quantity: 2000, unitPrice: 950, subtotal: 1900000 }
    ]
  },
  {
    id: "po002",
    poNumber: "PO-20250328-002",
    date: "2025-03-28",
    supplier: {
      id: "sup002",
      name: "PT Phapros"
    },
    expectedDelivery: "2025-04-15",
    totalItems: 3,
    totalValue: 8750000,
    status: "approved",
    paymentStatus: "unpaid",
    invoiceNumber: "-",
    items: [
      { id: "item006", product: "Captopril 25mg", quantity: 1500, unitPrice: 1800, subtotal: 2700000 },
      { id: "item007", product: "Metformin 500mg", quantity: 1200, unitPrice: 2250, subtotal: 2700000 },
      { id: "item008", product: "Simvastatin 20mg", quantity: 1000, unitPrice: 3350, subtotal: 3350000 }
    ]
  },
  {
    id: "po003",
    poNumber: "PO-20250325-003",
    date: "2025-03-25",
    supplier: {
      id: "sup003",
      name: "PT Kalbe Farma"
    },
    expectedDelivery: "2025-04-05",
    totalItems: 4,
    totalValue: 15200000,
    status: "shipped",
    paymentStatus: "unpaid",
    invoiceNumber: "INV-KLB-25040501",
    items: [
      { id: "item009", product: "Lansoprazole 30mg", quantity: 800, unitPrice: 4200, subtotal: 3360000 },
      { id: "item010", product: "Amlodipine 10mg", quantity: 1000, unitPrice: 3800, subtotal: 3800000 },
      { id: "item011", product: "Cefalexin 500mg", quantity: 600, unitPrice: 5900, subtotal: 3540000 },
      { id: "item012", product: "Loperamide 2mg", quantity: 1500, unitPrice: 3000, subtotal: 4500000 }
    ]
  },
  {
    id: "po004",
    poNumber: "PO-20250323-004",
    date: "2025-03-23",
    supplier: {
      id: "sup004",
      name: "PT Dexa Medica"
    },
    expectedDelivery: "2025-04-03",
    totalItems: 2,
    totalValue: 9500000,
    status: "partial_delivery",
    paymentStatus: "partial",
    invoiceNumber: "INV-DXM-25040301",
    items: [
      { id: "item013", product: "Ibuprofen 400mg", quantity: 1200, unitPrice: 3500, subtotal: 4200000 },
      { id: "item014", product: "Ranitidine 150mg", quantity: 1500, unitPrice: 3500, subtotal: 5250000 }
    ]
  },
  
  // Completed orders
  {
    id: "po101",
    poNumber: "PO-20250315-101",
    date: "2025-03-15",
    deliveryDate: "2025-03-25",
    supplier: {
      id: "sup001",
      name: "PT Kimia Farma"
    },
    totalItems: 6,
    totalValue: 18750000,
    status: "completed",
    paymentStatus: "paid",
    paymentDate: "2025-04-01",
    invoiceNumber: "INV-KF-25032501",
    items: [
      { id: "item101", product: "Paracetamol 500mg", quantity: 2000, unitPrice: 1200, subtotal: 2400000 },
      { id: "item102", product: "Amoxicillin 500mg", quantity: 1500, unitPrice: 2500, subtotal: 3750000 },
      { id: "item103", product: "Omeprazole 20mg", quantity: 1000, unitPrice: 3200, subtotal: 3200000 },
      { id: "item104", product: "Cetirizine 10mg", quantity: 1200, unitPrice: 1800, subtotal: 2160000 },
      { id: "item105", product: "Vitamin C 500mg", quantity: 3000, unitPrice: 950, subtotal: 2850000 },
      { id: "item106", product: "Ranitidine 150mg", quantity: 1200, unitPrice: 3250, subtotal: 3900000 }
    ]
  },
  {
    id: "po102",
    poNumber: "PO-20250310-102",
    date: "2025-03-10",
    deliveryDate: "2025-03-20",
    supplier: {
      id: "sup002",
      name: "PT Phapros"
    },
    totalItems: 4,
    totalValue: 15620000,
    status: "completed",
    paymentStatus: "paid",
    paymentDate: "2025-03-25",
    invoiceNumber: "INV-PHP-25032001",
    items: [
      { id: "item107", product: "Captopril 25mg", quantity: 1800, unitPrice: 1800, subtotal: 3240000 },
      { id: "item108", product: "Metformin 500mg", quantity: 1600, unitPrice: 2250, subtotal: 3600000 },
      { id: "item109", product: "Simvastatin 20mg", quantity: 1400, unitPrice: 3350, subtotal: 4690000 },
      { id: "item110", product: "Diclofenac Sodium 50mg", quantity: 1200, unitPrice: 3400, subtotal: 4080000 },
    ]
  },
  {
    id: "po103",
    poNumber: "PO-20250305-103",
    date: "2025-03-05",
    deliveryDate: "2025-03-15",
    supplier: {
      id: "sup003",
      name: "PT Kalbe Farma"
    },
    totalItems: 5,
    totalValue: 23750000,
    status: "completed",
    paymentStatus: "paid",
    paymentDate: "2025-03-20",
    invoiceNumber: "INV-KLB-25031501",
    items: [
      { id: "item111", product: "Lansoprazole 30mg", quantity: 1200, unitPrice: 4200, subtotal: 5040000 },
      { id: "item112", product: "Amlodipine 10mg", quantity: 1500, unitPrice: 3800, subtotal: 5700000 },
      { id: "item113", product: "Cefalexin 500mg", quantity: 900, unitPrice: 5900, subtotal: 5310000 },
      { id: "item114", product: "Loperamide 2mg", quantity: 2000, unitPrice: 3000, subtotal: 6000000 },
      { id: "item115", product: "Loratadine 10mg", quantity: 1000, unitPrice: 1700, subtotal: 1700000 }
    ]
  },
  {
    id: "po104",
    poNumber: "PO-20250225-104",
    date: "2025-02-25",
    deliveryDate: "2025-03-07",
    supplier: {
      id: "sup005",
      name: "PT Sanbe Farma"
    },
    totalItems: 3,
    totalValue: 14250000,
    status: "completed",
    paymentStatus: "paid",
    paymentDate: "2025-03-15",
    invoiceNumber: "INV-SBF-25030701",
    items: [
      { id: "item116", product: "Ciprofloxacin 500mg", quantity: 1000, unitPrice: 4500, subtotal: 4500000 },
      { id: "item117", product: "Mefenamic Acid 500mg", quantity: 1500, unitPrice: 2500, subtotal: 3750000 },
      { id: "item118", product: "Fluoxetine 20mg", quantity: 1200, unitPrice: 5000, subtotal: 6000000 }
    ]
  },
  {
    id: "po105",
    poNumber: "PO-20250220-105",
    date: "2025-02-20",
    deliveryDate: "2025-03-02",
    supplier: {
      id: "sup004",
      name: "PT Dexa Medica"
    },
    totalItems: 3,
    totalValue: 13220000,
    status: "completed",
    paymentStatus: "paid",
    paymentDate: "2025-03-10",
    invoiceNumber: "INV-DXM-25030201",
    items: [
      { id: "item119", product: "Ibuprofen 400mg", quantity: 1600, unitPrice: 3500, subtotal: 5600000 },
      { id: "item120", product: "Amoxicillin 500mg", quantity: 2000, unitPrice: 2500, subtotal: 5000000 },
      { id: "item121", product: "Omeprazole 20mg", quantity: 1500, unitPrice: 3200, subtotal: 4800000 },
      { id: "item122", product: "Cetirizine 10mg", quantity: 1900, unitPrice: 1800, subtotal: 3420000 }
    ]
  }
];

export function OrderHistory() {
  const { toast } = useToast();
  const [orderDetailOpen, setOrderDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>("details");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [poDocumentOpen, setPoDocumentOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
  };

  // Function to handle viewing order details
  const handleViewOrder = (orderId: string) => {
    const order = mockOrders.find(o => o.id === orderId);
    setSelectedOrder(order);
    setOrderDetailOpen(true);
  };
  
  // Function to handle printing invoice
  const handlePrintInvoice = (orderId: string) => {
    toast({
      title: "Mencetak Faktur",
      description: `Sedang menyiapkan faktur untuk pesanan ${orderId}`,
    });
    // Logic to print invoice would go here
  };
  
  // Function to handle downloading invoice
  const handleDownloadInvoice = (orderId: string) => {
    toast({
      title: "Mengunduh Faktur",
      description: `Mulai mengunduh faktur untuk pesanan ${orderId}`,
    });
    // Logic to download invoice would go here
  };
  
  // Function to handle viewing PO document
  const handleViewPoDocument = (orderId: string) => {
    const order = mockOrders.find(o => o.id === orderId);
    setSelectedOrder(order);
    setPoDocumentOpen(true);
  };
  
  // Function to print PO document from the dialog
  const printPoDocument = () => {
    const printContents = document.getElementById('po-document-content')?.innerHTML;
    const originalContents = document.body.innerHTML;
    
    if (printContents) {
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      // Restore dialog state
      setPoDocumentOpen(true);
    }
  };
  
  // Function to download PO document as PDF
  const downloadPoDocument = () => {
    toast({
      title: "Mengunduh Dokumen PO",
      description: `Mengunduh dokumen Purchase Order sebagai PDF`,
    });
    // In real implementation, would use a PDF generation library
  };

  // Filter orders based on search query, status, and date range
  const filteredOrders = mockOrders.filter(order => {
    const matchesSearch = 
      order.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    const orderDate = new Date(order.date);
    const matchesDateRange = 
      (!dateRange?.from || orderDate >= dateRange.from) &&
      (!dateRange?.to || orderDate <= dateRange.to);
    
    return matchesSearch && matchesStatus && matchesDateRange;
  });

  // Get status badge details
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return { 
          label: "Selesai", 
          variant: "outline" as const,
          icon: <FaCheckDouble className="mr-1 h-3 w-3" />,
          className: "border-green-200 text-green-700 bg-green-50"
        };
      case "returned":
        return { 
          label: "Dikembalikan", 
          variant: "outline" as const,
          icon: <FaTimesCircle className="mr-1 h-3 w-3" />,
          className: "border-red-200 text-red-700 bg-red-50"
        };
      case "partial":
        return { 
          label: "Sebagian", 
          variant: "outline" as const,
          icon: <FaBoxOpen className="mr-1 h-3 w-3" />,
          className: "border-orange-200 text-orange-700 bg-orange-50"
        };
      case "awaiting_approval":
        return { 
          label: "Menunggu Persetujuan", 
          variant: "outline" as const,
          icon: <FaClock className="mr-1 h-3 w-3" />,
          className: "border-amber-200 text-amber-700 bg-amber-50"
        };
      case "approved":
        return { 
          label: "Disetujui", 
          variant: "outline" as const,
          icon: <FaCheck className="mr-1 h-3 w-3" />,
          className: "border-blue-200 text-blue-700 bg-blue-50"
        };
      case "shipped":
        return { 
          label: "Dikirim", 
          variant: "outline" as const,
          icon: <FaShippingFast className="mr-1 h-3 w-3" />,
          className: "border-purple-200 text-purple-700 bg-purple-50"
        };
      case "partial_delivery":
        return { 
          label: "Pengiriman Sebagian", 
          variant: "outline" as const,
          icon: <FaBoxOpen className="mr-1 h-3 w-3" />,
          className: "border-orange-200 text-orange-700 bg-orange-50"
        };
      default:
        return { 
          label: "Unknown", 
          variant: "outline" as const,
          icon: <FaHistory className="mr-1 h-3 w-3" />,
          className: "border-gray-200 text-gray-700 bg-gray-50"
        };
    }
  };

  // Get payment status badge
  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return { 
          label: "Lunas", 
          variant: "outline" as const,
          className: "border-green-200 text-green-700 bg-green-50"
        };
      case "partial":
        return { 
          label: "Sebagian", 
          variant: "outline" as const,
          className: "border-orange-200 text-orange-700 bg-orange-50"
        };
      case "unpaid":
        return { 
          label: "Belum Bayar", 
          variant: "outline" as const,
          className: "border-red-200 text-red-700 bg-red-50"
        };
      case "refunded":
        return { 
          label: "Dikembalikan", 
          variant: "outline" as const,
          className: "border-purple-200 text-purple-700 bg-purple-50"
        };
      default:
        return { 
          label: "Unknown", 
          variant: "outline" as const,
          className: "border-gray-200 text-gray-700 bg-gray-50"
        };
    }
  };
