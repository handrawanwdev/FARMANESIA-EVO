import React, { useState, useEffect } from 'react'
import { useAppSelector, useAppDispatch } from '../redux/hooks'
import { fetchPurchaseOrders, updatePurchaseOrderStatus, PurchaseOrder } from '../redux/purchaseOrdersSlice'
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
  FaClock, FaCheck, FaShippingFast, FaFilePdf, FaFileAlt, FaInfoCircle
} from 'react-icons/fa'
import { useToast } from '@/components/ui/use-toast'
import { format, addDays, subDays } from 'date-fns'
import { id } from 'date-fns/locale'
import { DateRange } from 'react-day-picker'
import { DateRangePickerInput } from '@/components/ui/date-range-picker'

// Mock data for purchase orders will be used as fallback if Redux state is empty
// The actual data will come from the Redux store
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
      id: "sup001",
      name: "PT Kimia Farma"
    },
    totalItems: 4,
    totalValue: 16800000,
    status: "returned",
    paymentStatus: "refunded",
    paymentDate: "2025-03-10",
    returnReason: "Produk diterima dalam kondisi rusak",
    invoiceNumber: "INV-KF-25030201",
    items: [
      { id: "item119", product: "Paracetamol 500mg", quantity: 3000, unitPrice: 1200, subtotal: 3600000 },
      { id: "item120", product: "Amoxicillin 500mg", quantity: 2000, unitPrice: 2500, subtotal: 5000000 },
      { id: "item121", product: "Omeprazole 20mg", quantity: 1500, unitPrice: 3200, subtotal: 4800000 },
      { id: "item122", product: "Cetirizine 10mg", quantity: 1900, unitPrice: 1800, subtotal: 3420000 }
    ]
  }
];
export function OrderHistory() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const { orders, loading, error } = useAppSelector(state => state.purchaseOrders);
  
  const [orderDetailOpen, setOrderDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>("details");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [poDocumentOpen, setPoDocumentOpen] = useState(false);
  const [invoiceDocumentOpen, setInvoiceDocumentOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  
  // Fetch purchase orders from Redux store/API when component mounts
  useEffect(() => {
    dispatch(fetchPurchaseOrders());
  }, [dispatch]);
  
  // Log any errors from Redux
  useEffect(() => {
    if (error) {
      console.error('Error fetching purchase orders:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data pesanan. Menggunakan data lokal.",
        variant: "destructive"
      });
    }
  }, [error, toast]);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
  };

  // Function to handle viewing order details
  const handleViewOrder = (orderId: string) => {
    // First check Redux store, then fallback to mock data
    const order = orders.find(o => o.id === orderId) || mockOrders.find(o => o.id === orderId);
    if (order) {
      setSelectedOrder(order);
      setOrderDetailOpen(true);
    } else {
      toast({
        title: "Order tidak ditemukan",
        description: "Detail order tidak dapat ditampilkan",
        variant: "destructive"
      });
    }
  };
  
  // Function to handle order approval
  const handleOrderApproval = (orderId: string) => {
    handleStatusChange(orderId, "approved");
  };

  // Function to handle printing invoice
  const handlePrintInvoice = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    
    // Only allow printing for completed orders
    if (order && (order.status === 'completed' || order.status === 'partial_delivery')) {
      setSelectedOrder(order);
      setInvoiceDocumentOpen(true);
      
      toast({
        title: "Mencetak Faktur",
        description: `Sedang menyiapkan faktur untuk pesanan ${orderId}`,
      });
    } else {
      toast({
        title: "Tidak dapat mencetak",
        description: "Faktur hanya dapat dicetak setelah pesanan diterima",
        variant: "destructive"
      });
    }
  };
  
  // Function to handle downloading invoice
  const handleDownloadInvoice = (orderId: string) => {
    const order = mockOrders.find(o => o.id === orderId);
    
    // Only allow downloading for completed orders
    if (order && (order.status === 'completed' || order.status === 'partial_delivery')) {
      setSelectedOrder(order);
      setInvoiceDocumentOpen(true);
      
      toast({
        title: "Mengunduh Faktur",
        description: `Mulai mengunduh faktur untuk pesanan ${orderId}`,
      });
    } else {
      toast({
        title: "Tidak dapat mengunduh",
        description: "Faktur hanya dapat diunduh setelah pesanan diterima",
        variant: "destructive"
      });
    }
  };
  
  // Function to print invoice document from the dialog
  const printInvoiceDocument = () => {
    const printContents = document.getElementById('invoice-document-content')?.innerHTML;
    const originalContents = document.body.innerHTML;
    
    if (printContents) {
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      // Restore dialog state
      setInvoiceDocumentOpen(true);
    }
  };
  
  // Function to download invoice document as PDF
  const downloadInvoiceDocument = () => {
    if (!selectedOrder) return;
    
    toast({
      title: "Mengunduh Faktur",
      description: `Mengunduh faktur pembelian ${selectedOrder.poNumber}`,
    });
    
    // Create a hidden element to contain the content to download
    const printContents = document.getElementById('invoice-document-content')?.innerHTML;
    if (!printContents) return;
    
    // Create a new window
    const documentTitle = `INVOICE_${selectedOrder.invoiceNumber}_${format(new Date(selectedOrder.deliveryDate), 'yyyyMMdd')}`;
    
    // Create a hidden iframe to handle the print/save
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    
    // Add content and styling to the new document
    const iframeDocument = iframe.contentWindow?.document;
    if (iframeDocument) {
      iframeDocument.open();
      iframeDocument.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${documentTitle}</title>
          <style>
            body { font-family: Arial, sans-serif; }
            .border-amber-200 { border-color: #fde68a; }
            .border-amber-500 { border-color: #f59e0b; }
            .bg-amber-50 { background-color: #fffbeb; }
            .bg-amber-50\/30 { background-color: rgba(255, 251, 235, 0.3); }
            .text-amber-700 { color: #b45309; }
            .text-gray-500 { color: #6b7280; }
            .text-gray-600 { color: #4b5563; }
            .font-bold { font-weight: 700; }
            .font-medium { font-weight: 500; }
            .text-2xl { font-size: 1.5rem; }
            .text-xl { font-size: 1.25rem; }
            .bg-gradient-to-r { background-image: linear-gradient(to right, var(--tw-gradient-stops)); }
            .from-orange-400 { --tw-gradient-from: #fb923c; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to, rgba(251, 146, 60, 0)); }
            .to-amber-500 { --tw-gradient-to: #f59e0b; }
            .border { border-width: 1px; }
            .border-b { border-bottom-width: 1px; }
            .border-b-2 { border-bottom-width: 2px; }
            .rounded-full { border-radius: 9999px; }
            .rounded-lg { border-radius: 0.5rem; }
            .p-2 { padding: 0.5rem; }
            .p-6 { padding: 1.5rem; }
            .mb-2 { margin-bottom: 0.5rem; }
            .mb-4 { margin-bottom: 1rem; }
            .mb-6 { margin-bottom: 1.5rem; }
            .mb-8 { margin-bottom: 2rem; }
            .mb-12 { margin-bottom: 3rem; }
            .mt-12 { margin-top: 3rem; }
            .w-full { width: 100%; }
            .h-20 { height: 5rem; }
            .w-20 { width: 5rem; }
            .flex { display: flex; }
            .items-center { align-items: center; }
            .items-start { align-items: flex-start; }
            .justify-center { justify-content: center; }
            .justify-between { justify-content: space-between; }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .text-left { text-align: left; }
            .text-white { color: #ffffff; }
            .grid { display: grid; }
            .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
            .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
            .gap-4 { gap: 1rem; }
            .gap-8 { gap: 2rem; }
            table { border-collapse: collapse; width: 100%; }
            th, td { padding: 8px; border: 1px solid #fde68a; }
            th { background-color: #fffbeb; text-align: left; }
            tr:nth-child(even) { background-color: rgba(255, 251, 235, 0.3); }
            @media print { body { -webkit-print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div style="padding: 20px;">
            ${printContents}
          </div>
        </body>
        </html>
      `);
      iframeDocument.close();
      
      // Wait for content to load, then trigger download
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          
          // Remove iframe after printing is done/cancelled
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        } catch (err) {
          console.error('Error printing document:', err);
          document.body.removeChild(iframe);
          toast({
            title: "Error",
            description: `Terjadi kesalahan saat mengunduh dokumen`,
          });
        }
      }, 1000);
    }
  };
  
  // Function to handle viewing PO document
  const handleViewPoDocument = (orderId: string) => {
    // First check Redux store, then fallback to mock data
    const order = orders.find(o => o.id === orderId) || mockOrders.find(o => o.id === orderId);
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
    if (!selectedOrder) return;
    
    toast({
      title: "Mengunduh Dokumen PO",
      description: `Mengunduh dokumen Purchase Order ${selectedOrder.poNumber}`,
    });
    
    // Create a hidden element to contain the content to download
    const printContents = document.getElementById('po-document-content')?.innerHTML;
    if (!printContents) return;
    
    // Create a new window
    const documentTitle = `PO_${selectedOrder.poNumber}_${format(new Date(selectedOrder.date), 'yyyyMMdd')}`;
    
    // Create a hidden iframe to handle the print/save
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    
    // Add content and styling to the new document
    const iframeDocument = iframe.contentWindow?.document;
    if (iframeDocument) {
      iframeDocument.open();
      iframeDocument.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${documentTitle}</title>
          <style>
            body { font-family: Arial, sans-serif; }
            .border-amber-200 { border-color: #fde68a; }
            .border-amber-500 { border-color: #f59e0b; }
            .bg-amber-50 { background-color: #fffbeb; }
            .bg-amber-50\/30 { background-color: rgba(255, 251, 235, 0.3); }
            .text-amber-700 { color: #b45309; }
            .text-gray-500 { color: #6b7280; }
            .text-gray-600 { color: #4b5563; }
            .font-bold { font-weight: 700; }
            .font-medium { font-weight: 500; }
            .text-2xl { font-size: 1.5rem; }
            .text-xl { font-size: 1.25rem; }
            .bg-gradient-to-r { background-image: linear-gradient(to right, var(--tw-gradient-stops)); }
            .from-orange-400 { --tw-gradient-from: #fb923c; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to, rgba(251, 146, 60, 0)); }
            .to-amber-500 { --tw-gradient-to: #f59e0b; }
            .border { border-width: 1px; }
            .border-b { border-bottom-width: 1px; }
            .border-b-2 { border-bottom-width: 2px; }
            .rounded-full { border-radius: 9999px; }
            .rounded-lg { border-radius: 0.5rem; }
            .p-2 { padding: 0.5rem; }
            .p-6 { padding: 1.5rem; }
            .mb-2 { margin-bottom: 0.5rem; }
            .mb-4 { margin-bottom: 1rem; }
            .mb-6 { margin-bottom: 1.5rem; }
            .mb-8 { margin-bottom: 2rem; }
            .mb-12 { margin-bottom: 3rem; }
            .mt-12 { margin-top: 3rem; }
            .w-full { width: 100%; }
            .h-20 { height: 5rem; }
            .w-20 { width: 5rem; }
            .flex { display: flex; }
            .items-center { align-items: center; }
            .items-start { align-items: flex-start; }
            .justify-center { justify-content: center; }
            .justify-between { justify-content: space-between; }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .text-left { text-align: left; }
            .text-white { color: #ffffff; }
            .grid { display: grid; }
            .grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
            .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .gap-4 { gap: 1rem; }
            .gap-8 { gap: 2rem; }
            table { border-collapse: collapse; width: 100%; }
            th, td { padding: 8px; border: 1px solid #fde68a; }
            th { background-color: #fffbeb; text-align: left; }
            tr:nth-child(even) { background-color: rgba(255, 251, 235, 0.3); }
            @media print { body { -webkit-print-color-adjust: exact; } }
          </style>
        </head>
        <body>
          <div style="padding: 20px;">
            ${printContents}
          </div>
        </body>
        </html>
      `);
      iframeDocument.close();
      
      // Wait for content to load, then trigger download
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          
          // Remove iframe after printing is done/cancelled
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        } catch (err) {
          console.error('Error printing document:', err);
          document.body.removeChild(iframe);
          toast({
            title: "Error",
            description: `Terjadi kesalahan saat mengunduh dokumen`,
          });
        }
      }, 1000);
    }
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

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden">
        {/* Decorative header element */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 to-amber-400"></div>
        
        {/* Decorative blurred circles */}
        <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-orange-500/20 blur-xl"></div>
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-amber-500/20 blur-xl"></div>
        
        <CardHeader>
          <CardTitle className="text-2xl flex items-center">
            <FaHistory className="mr-2 h-6 w-6 text-orange-500" />
            Riwayat Pesanan
          </CardTitle>
          <CardDescription>
            Lihat riwayat semua pesanan, termasuk pesanan tertunda dan yang telah selesai
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-6">
            {/* Filter and search */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Input 
                    placeholder="Cari berdasarkan nomor PO, supplier, atau nomor faktur" 
                    className="pl-10" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <FaSearch className="absolute left-3 top-3 text-gray-400" />
                </div>
                <div className="flex gap-2">
                  <Select defaultValue="all" onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="awaiting_approval">Menunggu Persetujuan</SelectItem>
                      <SelectItem value="approved">Disetujui</SelectItem>
                      <SelectItem value="shipped">Dikirim</SelectItem>
                      <SelectItem value="partial_delivery">Pengiriman Sebagian</SelectItem>
                      <SelectItem value="completed">Selesai</SelectItem>
                      <SelectItem value="returned">Dikembalikan</SelectItem>
                      <SelectItem value="partial">Sebagian</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex justify-start">
                <DateRangePickerInput 
                  value={dateRange || { from: undefined, to: undefined }}
                  onChange={setDateRange}
                  locale={id}
                />
              </div>
            </div>
            
            {/* List of completed orders */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>No. PO</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>No. Faktur</TableHead>
                    <TableHead className="text-center">Jumlah Item</TableHead>
                    <TableHead className="text-right">Nilai Total</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Pembayaran</TableHead>
                    <TableHead className="text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-4 text-muted-foreground">
                        Tidak ada pesanan yang ditemukan
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => {
                      const statusBadge = getStatusBadge(order.status);
                      const paymentStatusBadge = getPaymentStatusBadge(order.paymentStatus);
                      
                      return (
                        <TableRow key={order.id} className="border-b border-gray-200 hover:bg-gray-50">
                          <TableCell className="font-medium">{new Date(order.date).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}</TableCell>
                          <TableCell>{order.poNumber}</TableCell>
                          <TableCell>{order.supplier.name}</TableCell>
                          <TableCell>{order.invoiceNumber}</TableCell>
                          <TableCell className="text-center">{order.totalItems}</TableCell>
                          <TableCell className="text-right">{formatCurrency(order.totalValue)}</TableCell>
                          <TableCell className="text-center">
                            <Badge variant={statusBadge.variant} className={statusBadge.className}>
                              {statusBadge.icon}
                              {statusBadge.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={paymentStatusBadge.variant} className={paymentStatusBadge.className}>
                              {paymentStatusBadge.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-center space-x-1">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 h-8 w-8 p-0"
                                onClick={() => handleViewOrder(order.id)}
                                title="Lihat Detail"
                              >
                                <FaEye className="h-4 w-4" />
                              </Button>
                              
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-orange-500 hover:text-orange-700 hover:bg-orange-50 h-8 w-8 p-0"
                                onClick={() => handlePrintInvoice(order.id)}
                                title="Cetak Faktur"
                              >
                                <FaPrint className="h-4 w-4" />
                              </Button>
                              
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-green-500 hover:text-green-700 hover:bg-green-50 h-8 w-8 p-0"
                                onClick={() => handleDownloadInvoice(order.id)}
                                title="Unduh Faktur"
                              >
                                <FaFileDownload className="h-4 w-4" />
                              </Button>
                              
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-green-600 hover:text-green-800 hover:bg-green-50 h-8 w-8 p-0"
                                onClick={() => handleViewPoDocument(order.id)}
                                title="Dokumen PO"
                              >
                                <FaFileAlt className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Order Detail Dialog */}
      <Dialog open={orderDetailOpen} onOpenChange={setOrderDetailOpen}>
        <DialogContent className="max-w-4xl overflow-hidden">
          {/* Decorative header element */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 to-amber-400"></div>
          
          {/* Decorative blurred circles */}
          <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-orange-500/20 blur-xl"></div>
          <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-amber-500/20 blur-xl"></div>
          
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center">
              <FaFileInvoice className="mr-2 h-6 w-6 text-orange-500" />
              Detail Pesanan: {selectedOrder?.poNumber}
            </DialogTitle>
            <DialogDescription>
              Informasi lengkap tentang pesanan
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="py-4">
              <Tabs defaultValue="details" value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="details" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
                    Detail Pesanan
                  </TabsTrigger>
                  <TabsTrigger value="items" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white">
                    Daftar Produk
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="details" className="mt-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Nomor PO</p>
                      <p className="font-medium">{selectedOrder.poNumber}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Tanggal Pesanan</p>
                      <p className="font-medium">{new Date(selectedOrder.date).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Tanggal Pengiriman</p>
                      <p className="font-medium">{new Date(selectedOrder.deliveryDate).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Supplier</p>
                      <p className="font-medium">{selectedOrder.supplier.name}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Nomor Faktur</p>
                      <p className="font-medium">{selectedOrder.invoiceNumber}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Status</p>
                      <Badge variant={getStatusBadge(selectedOrder.status).variant} className={getStatusBadge(selectedOrder.status).className}>
                        {getStatusBadge(selectedOrder.status).icon}
                        {getStatusBadge(selectedOrder.status).label}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Status Pembayaran</p>
                      <Badge variant={getPaymentStatusBadge(selectedOrder.paymentStatus).variant} className={getPaymentStatusBadge(selectedOrder.paymentStatus).className}>
                        {getPaymentStatusBadge(selectedOrder.paymentStatus).label}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Tanggal Pembayaran</p>
                      <p className="font-medium">{new Date(selectedOrder.paymentDate).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500">Total Nilai</p>
                      <p className="font-medium text-lg">{formatCurrency(selectedOrder.totalValue)}</p>
                    </div>
                    
                    {selectedOrder.returnReason && (
                      <div className="col-span-3 space-y-2 mt-2 p-3 bg-red-50 border border-red-100 rounded-md">
                        <p className="text-sm text-red-700 font-medium">Alasan Pengembalian</p>
                        <p className="text-red-600">{selectedOrder.returnReason}</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="items" className="mt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produk</TableHead>
                        <TableHead className="text-center">Kuantitas</TableHead>
                        <TableHead className="text-right">Harga Satuan</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.items.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.product}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.subtotal)}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="border-t-2 border-gray-300">
                        <TableCell colSpan={3} className="text-right font-bold">
                          Total
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {formatCurrency(selectedOrder.totalValue)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TabsContent>
              </Tabs>
            </div>
          )}
          
          <DialogFooter className="flex gap-2">
            {(selectedOrder?.status === 'completed' || selectedOrder?.status === 'partial_delivery') && (
              <>
                <Button 
                  variant="outline"
                  onClick={() => handleDownloadInvoice(selectedOrder?.id)}
                  className="border-green-200 text-green-700 hover:bg-green-50"
                >
                  <FaFileDownload className="mr-2 h-4 w-4" />
                  Unduh Faktur
                </Button>
                <Button 
                  onClick={() => handlePrintInvoice(selectedOrder?.id)}
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                >
                  <FaPrint className="mr-2 h-4 w-4" />
                  Cetak Faktur
                </Button>
              </>
            )}
            {!(selectedOrder?.status === 'completed' || selectedOrder?.status === 'partial_delivery') && (
              <div className="flex items-center text-amber-600 italic text-sm">
                <FaInfoCircle className="mr-2 h-4 w-4" />
                Faktur dapat diunduh/dicetak setelah pesanan diterima
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* PO Document Dialog */}
      <Dialog open={poDocumentOpen} onOpenChange={setPoDocumentOpen}>
        <DialogContent className="max-w-4xl overflow-y-auto max-h-[90vh]">
          {/* Decorative header element */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 to-amber-400"></div>
          
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <FaFilePdf className="h-5 w-5 text-orange-500" />
              Dokumen Purchase Order
            </DialogTitle>
            <DialogDescription>
              Cetak atau unduh dokumen Purchase Order ini
            </DialogDescription>
          </DialogHeader>
          
          <div id="po-document-content" className="p-6 bg-white rounded-lg border border-gray-200 mb-4 print:shadow-none">
            {selectedOrder && (
              <div className="space-y-6">
                {/* Pharmacy Header / Kop Surat */}
                <div className="text-center border-b pb-4 mb-6">
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 flex items-center justify-center">
                      <span className="text-white font-bold text-lg">F</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800 mt-1">APOTEK FARMAX</h1>
                  </div>
                  <p className="text-gray-600">Jl. Kesehatan No. 123, Jakarta Selatan, 12345</p>
                  <p className="text-gray-600">Telp: (021) 555-7890 | Email: info@apotekfarmax.com</p>
                </div>
                
                {/* PO Header */}
                <div className="flex justify-between border-b pb-4">
                  <div>
                    <h2 className="text-xl font-bold">PURCHASE ORDER</h2>
                    <p className="text-gray-600">Nomor: {selectedOrder.poNumber}</p>
                    <p className="text-gray-600">Tanggal: {new Date(selectedOrder.date).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}</p>
                  </div>
                  <div className="text-right">
                    <h3 className="font-semibold">Supplier:</h3>
                    <p className="font-medium">{selectedOrder.supplier.name}</p>
                    <p className="text-sm text-gray-600">ID: {selectedOrder.supplier.id}</p>
                  </div>
                </div>
                
                {/* PO Items */}
                <div>
                  <h3 className="font-semibold mb-2">Daftar Item:</h3>
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left">No.</th>
                        <th className="px-4 py-2 text-left">Produk</th>
                        <th className="px-4 py-2 text-right">Qty</th>
                        <th className="px-4 py-2 text-right">Harga Satuan</th>
                        <th className="px-4 py-2 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item: any, index: number) => (
                        <tr key={item.id} className="border-b border-gray-200">
                          <td className="px-4 py-2">{index + 1}</td>
                          <td className="px-4 py-2">{item.product}</td>
                          <td className="px-4 py-2 text-right">{item.quantity}</td>
                          <td className="px-4 py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                          <td className="px-4 py-2 text-right">{formatCurrency(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="font-medium">
                      <tr>
                        <td colSpan={4} className="px-4 py-2 text-right">Total</td>
                        <td className="px-4 py-2 text-right">{formatCurrency(selectedOrder.totalValue)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                
                {/* PO Notes */}
                <div>
                  <h3 className="font-semibold mb-1">Catatan:</h3>
                  <p className="text-sm text-gray-600">1. Harap cantumkan nomor PO pada semua korespondensi dan faktur.</p>
                  <p className="text-sm text-gray-600">2. Pengiriman sesuai jadwal yang telah disepakati.</p>
                  <p className="text-sm text-gray-600">3. Pembayaran akan dilakukan sesuai dengan syarat yang berlaku.</p>
                </div>
                
                {/* Signatures */}
                <div className="grid grid-cols-2 gap-12 mt-12">
                  <div className="text-center">
                    <p className="font-semibold mb-8">Dibuat oleh:</p>
                    <div className="border-b border-gray-400 pb-1 mb-1 mx-auto w-48"></div>
                    <p className="font-medium">Nurul Hidayah</p>
                    <p className="text-sm text-gray-600">Staff Purchasing</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold mb-8">Disetujui oleh:</p>
                    <div className="border-b border-gray-400 pb-1 mb-1 mx-auto w-48"></div>
                    <p className="font-medium">Budi Santoso, S.Farm, Apt</p>
                    <p className="text-sm text-gray-600">Apoteker Penanggung Jawab</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setPoDocumentOpen(false)}>
                Tutup
              </Button>
              <Button 
                variant="outline" 
                className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                onClick={printPoDocument}
              >
                <FaPrint className="mr-2 h-4 w-4" />
                Print
              </Button>
              <Button 
                className="bg-gradient-to-r from-orange-500 to-amber-400 text-white hover:from-orange-600 hover:to-amber-500"
                onClick={downloadPoDocument}
              >
                <FaFileDownload className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Invoice Document Dialog */}
      <Dialog open={invoiceDocumentOpen} onOpenChange={setInvoiceDocumentOpen}>
        <DialogContent className="max-w-4xl overflow-y-auto max-h-[90vh]">
          {/* Decorative header element */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 to-amber-400"></div>
          
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <FaFileInvoice className="h-5 w-5 text-orange-500" />
              Faktur Pembelian
            </DialogTitle>
            <DialogDescription>
              Cetak atau unduh faktur pembelian ini
            </DialogDescription>
          </DialogHeader>
          
          <div id="invoice-document-content" className="p-6 bg-white rounded-lg border border-gray-200 mb-4 print:shadow-none">
            {selectedOrder && (
              <div className="space-y-6">
                {/* Pharmacy Header / Kop Surat */}
                <div className="text-center border-b pb-4 mb-6">
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 flex items-center justify-center">
                      <span className="text-white font-bold text-lg">F</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800 mt-1">APOTEK FARMAX</h1>
                  </div>
                  <p className="text-gray-600">Jl. Kesehatan No. 123, Jakarta Selatan, 12345</p>
                  <p className="text-gray-600">Telp: (021) 555-7890 | Email: info@apotekfarmax.com</p>
                </div>
                
                {/* Invoice Header */}
                <div className="flex justify-between border-b pb-4">
                  <div>
                    <h2 className="text-xl font-bold">FAKTUR PEMBELIAN</h2>
                    <p className="text-gray-600">Nomor: {selectedOrder.invoiceNumber}</p>
                    <p className="text-gray-600">Tanggal Faktur: {new Date(selectedOrder.deliveryDate).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}</p>
                    <p className="text-gray-600">Nomor PO: {selectedOrder.poNumber}</p>
                  </div>
                  <div className="text-right">
                    <h3 className="font-semibold">Supplier:</h3>
                    <p className="font-medium">{selectedOrder.supplier.name}</p>
                    <p className="text-sm text-gray-600">ID: {selectedOrder.supplier.id}</p>
                  </div>
                </div>
                
                {/* Invoice Items */}
                <div>
                  <h3 className="font-semibold mb-2">Detail Produk:</h3>
                  <table className="w-full text-sm">
                    <thead className="bg-amber-50">
                      <tr>
                        <th className="px-4 py-2 text-left">No.</th>
                        <th className="px-4 py-2 text-left">Produk</th>
                        <th className="px-4 py-2 text-right">Qty</th>
                        <th className="px-4 py-2 text-right">Harga Satuan</th>
                        <th className="px-4 py-2 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item: any, index: number) => (
                        <tr key={item.id} className="border-b border-gray-200">
                          <td className="px-4 py-2">{index + 1}</td>
                          <td className="px-4 py-2">{item.product}</td>
                          <td className="px-4 py-2 text-right">{item.quantity}</td>
                          <td className="px-4 py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                          <td className="px-4 py-2 text-right">{formatCurrency(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="font-medium">
                      <tr>
                        <td colSpan={4} className="px-4 py-2 text-right">Total</td>
                        <td className="px-4 py-2 text-right">{formatCurrency(selectedOrder.totalValue)}</td>
                      </tr>
                      {selectedOrder.status === 'partial_delivery' && (
                        <tr>
                          <td colSpan={5} className="px-4 py-2 text-left italic text-amber-700 bg-amber-50/30">
                            Catatan: Pengiriman sebagian, beberapa item masih dalam proses pengiriman
                          </td>
                        </tr>
                      )}
                    </tfoot>
                  </table>
                </div>
                
                {/* Payment Info */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-2">Informasi Pembayaran:</h3>
                    <table className="w-full text-sm">
                      <tbody>
                        <tr className="border-b border-gray-200">
                          <td className="px-4 py-2 font-medium">Status Pembayaran</td>
                          <td className="px-4 py-2">{getPaymentStatusBadge(selectedOrder.paymentStatus).label}</td>
                        </tr>
                        {selectedOrder.paymentDate && (
                          <tr className="border-b border-gray-200">
                            <td className="px-4 py-2 font-medium">Tanggal Pembayaran</td>
                            <td className="px-4 py-2">{new Date(selectedOrder.paymentDate).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}</td>
                          </tr>
                        )}
                        <tr className="border-b border-gray-200">
                          <td className="px-4 py-2 font-medium">Metode Pembayaran</td>
                          <td className="px-4 py-2">Transfer Bank</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-2">Informasi Pengiriman:</h3>
                    <table className="w-full text-sm">
                      <tbody>
                        <tr className="border-b border-gray-200">
                          <td className="px-4 py-2 font-medium">Tanggal Pesanan</td>
                          <td className="px-4 py-2">{new Date(selectedOrder.date).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                          <td className="px-4 py-2 font-medium">Tanggal Terima</td>
                          <td className="px-4 py-2">{new Date(selectedOrder.deliveryDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                          <td className="px-4 py-2 font-medium">Status Pengiriman</td>
                          <td className="px-4 py-2">{getStatusBadge(selectedOrder.status).label}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                
                {/* Signatures */}
                <div className="grid grid-cols-3 gap-8 mt-12">
                  <div className="text-center">
                    <p className="font-semibold mb-8">Dibuat Oleh:</p>
                    <div className="border-b border-gray-400 pb-1 mb-1 mx-auto w-48"></div>
                    <p className="font-medium">Nurul Hidayah</p>
                    <p className="text-sm text-gray-600">Staff Purchasing</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold mb-8">Mengetahui:</p>
                    <div className="border-b border-gray-400 pb-1 mb-1 mx-auto w-48"></div>
                    <p className="font-medium">Rina Wulandari</p>
                    <p className="text-sm text-gray-600">Kepala Farmasi</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold mb-8">Disetujui Oleh:</p>
                    <div className="border-b border-gray-400 pb-1 mb-1 mx-auto w-48"></div>
                    <p className="font-medium">Budi Santoso, S.Farm, Apt</p>
                    <p className="text-sm text-gray-600">Apoteker Penanggung Jawab</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setInvoiceDocumentOpen(false)}>
                Tutup
              </Button>
              <Button 
                variant="outline" 
                className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                onClick={printInvoiceDocument}
              >
                <FaPrint className="mr-2 h-4 w-4" />
                Print
              </Button>
              <Button 
                className="bg-gradient-to-r from-orange-500 to-amber-400 text-white hover:from-orange-600 hover:to-amber-500"
                onClick={downloadInvoiceDocument}
              >
                <FaFileDownload className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
