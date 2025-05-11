import axios from 'axios';
import { useToast } from '@/components/ui/use-toast';

// Temporary solution for toast outside of component
const showToast = (props: any) => {
  // In a component the toast would be called directly
  console.log('Toast:', props);
  // This will at least log the toast messages to console when not in a component
};

// Definisi tipe untuk Faktur Pembelian
export interface PurchaseInvoice {
  id: string;
  poNumber: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  date: Date;
  dueDate: Date;
  totalAmount: number;
  paidAmount: number;
  status: 'unpaid' | 'partial' | 'paid';
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
}

// Mock data untuk integrasi finance (Data Mock First pattern)
const mockPurchaseInvoices: PurchaseInvoice[] = [
  {
    id: "inv001",
    poNumber: "PO/20250501/1234",
    invoiceNumber: "INV/2025/001",
    supplierId: "sup001",
    supplierName: "PT Kimia Farma",
    date: new Date("2025-05-01"),
    dueDate: new Date("2025-06-01"),
    totalAmount: 5000000,
    paidAmount: 0,
    status: 'unpaid',
    items: [
      {
        productId: "prod001",
        productName: "Paracetamol 500mg",
        quantity: 10000,
        unitPrice: 250,
        total: 2500000
      },
      {
        productId: "prod002",
        productName: "Amoxicillin 500mg",
        quantity: 3000,
        unitPrice: 750,
        total: 2250000
      }
    ]
  },
  {
    id: "inv002",
    poNumber: "PO/20250415/5678",
    invoiceNumber: "INV/2025/002",
    supplierId: "sup002",
    supplierName: "PT Phapros",
    date: new Date("2025-04-15"),
    dueDate: new Date("2025-04-29"),
    totalAmount: 1800000,
    paidAmount: 1800000,
    status: 'paid',
    items: [
      {
        productId: "prod003",
        productName: "Codeine 15mg",
        quantity: 500,
        unitPrice: 2500,
        total: 1250000
      },
      {
        productId: "prod005",
        productName: "Pseudoephedrine 30mg",
        quantity: 550,
        unitPrice: 1000,
        total: 550000
      }
    ]
  }
];

// Fungsi untuk membuat faktur pembelian dari Purchase Order
export const createPurchaseInvoice = async (purchaseOrderData: any): Promise<PurchaseInvoice | null> => {
  try {
    // Struktur pengiriman data untuk membuat faktur pembelian
    const invoiceData = {
      poId: purchaseOrderData.id,
      poNumber: purchaseOrderData.poNumber,
      supplierId: purchaseOrderData.supplierId,
      supplierName: purchaseOrderData.supplierName,
      invoiceDate: new Date(),
      dueDate: new Date(new Date().setDate(new Date().getDate() + 30)), // Default 30 hari
      items: purchaseOrderData.items.map((item: any) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.quantity * item.unitPrice
      })),
      notes: purchaseOrderData.notes,
      totalAmount: purchaseOrderData.items.reduce(
        (sum: number, item: any) => sum + (item.quantity * item.unitPrice), 0
      )
    };
    
    const response = await axios.post('/api/finance/purchase-invoices', invoiceData, {
      timeout: 8000
    });
    
    if (response.status === 201 && response.data) {
      showToast({
        title: "Faktur Pembelian Dibuat",
        description: `Faktur untuk PO ${purchaseOrderData.poNumber} berhasil dibuat`,
        variant: "default"
      });
      return response.data;
    } else {
      throw new Error('Gagal membuat faktur pembelian');
    }
  } catch (error) {
    console.error('Error saat membuat faktur pembelian:', error);
    showToast({
      title: "Faktur Pembelian Gagal Dibuat",
      description: "Terjadi kesalahan saat membuat faktur. Silakan coba lagi nanti.",
      variant: "destructive"
    });
    
    // Buat mock invoice jika API gagal (untuk testing)
    const mockInvoice: PurchaseInvoice = {
      id: `inv-${Date.now()}`,
      poNumber: purchaseOrderData.poNumber,
      invoiceNumber: `INV/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`,
      supplierId: purchaseOrderData.supplierId,
      supplierName: purchaseOrderData.supplierName || "Unknown Supplier",
      date: new Date(),
      dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
      totalAmount: purchaseOrderData.items.reduce(
        (sum: number, item: any) => sum + (item.quantity * item.unitPrice), 0
      ),
      paidAmount: 0,
      status: 'unpaid',
      items: purchaseOrderData.items.map((item: any) => ({
        productId: item.productId,
        productName: item.productName || "Unknown Product",
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.quantity * item.unitPrice
      }))
    };
    
    console.log('Created mock invoice for testing:', mockInvoice);
    return mockInvoice;
  }
};

// Fungsi untuk mendapatkan daftar faktur pembelian
export const getPurchaseInvoices = async (filters?: any): Promise<PurchaseInvoice[]> => {
  try {
    let endpoint = '/api/finance/purchase-invoices';
    
    // Tambahkan parameter filter jika ada
    if (filters) {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value as string);
      });
      
      if (queryParams.toString()) {
        endpoint += `?${queryParams.toString()}`;
      }
    }
    
    const response = await axios.get(endpoint, {
      timeout: 5000,
      validateStatus: (status) => status < 500
    });
    
    if (response.status === 200 && Array.isArray(response.data)) {
      return response.data;
    } else {
      console.warn('API finance mengembalikan format data yang tidak valid, menggunakan data mock');
      
      // Filter mock data jika ada filter
      if (filters) {
        return mockPurchaseInvoices.filter(invoice => {
          let match = true;
          
          if (filters.supplierId && invoice.supplierId !== filters.supplierId) match = false;
          if (filters.status && invoice.status !== filters.status) match = false;
          if (filters.poNumber && !invoice.poNumber.includes(filters.poNumber)) match = false;
          if (filters.invoiceNumber && !invoice.invoiceNumber.includes(filters.invoiceNumber)) match = false;
          
          // Filter berdasarkan tanggal
          if (filters.fromDate) {
            const fromDate = new Date(filters.fromDate);
            if (invoice.date < fromDate) match = false;
          }
          
          if (filters.toDate) {
            const toDate = new Date(filters.toDate);
            if (invoice.date > toDate) match = false;
          }
          
          return match;
        });
      }
      
      return mockPurchaseInvoices;
    }
  } catch (error) {
    console.error('Error saat mengambil faktur pembelian:', error);
    toast({
      title: "Menggunakan data faktur lokal",
      description: "Tidak dapat terhubung ke server finance. Menampilkan data faktur lokal.",
      variant: "destructive"
    });
    
    return mockPurchaseInvoices;
  }
};

// Fungsi untuk mendapatkan faktur yang belum dibayar
export const getUnpaidInvoices = async (limit: number = 5): Promise<PurchaseInvoice[]> => {
  try {
    const response = await axios.get(`/api/finance/purchase-invoices/unpaid?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error saat mengambil faktur belum dibayar:', error);
    
    // Jika API gagal, gunakan mock data
    return mockPurchaseInvoices
      .filter(inv => inv.status === 'unpaid' || inv.status === 'partial')
      .slice(0, limit);
  }
};

// Fungsi untuk mendapatkan ringkasan keuangan untuk dashboard
export const getFinancialSummary = async (): Promise<{
  totalPayable: number;
  unpaidInvoicesCount: number;
  monthlySpending: number;
  budgetRemaining: number;
  budgetPercentage: number;
}> => {
  try {
    const response = await axios.get('/api/finance/summary');
    return response.data;
  } catch (error) {
    console.error('Error saat mengambil ringkasan keuangan:', error);
    
    // Jika API gagal, gunakan mock data
    const totalPayable = mockPurchaseInvoices
      .filter(inv => inv.status === 'unpaid' || inv.status === 'partial')
      .reduce((sum, inv) => sum + (inv.totalAmount - inv.paidAmount), 0);
    
    return {
      totalPayable,
      unpaidInvoicesCount: mockPurchaseInvoices.filter(inv => inv.status === 'unpaid' || inv.status === 'partial').length,
      monthlySpending: 25600000,
      budgetRemaining: 45000000,
      budgetPercentage: 64
    };
  }
};

// Fungsi untuk mencatat pembayaran faktur
export const recordInvoicePayment = async (invoiceId: string, paymentData: any): Promise<boolean> => {
  try {
    const response = await axios.post(`/api/finance/purchase-invoices/${invoiceId}/payments`, paymentData, {
      timeout: 8000
    });
    
    if (response.status === 200 || response.status === 201) {
      showToast({
        title: "Pembayaran Berhasil Dicatat",
        description: `Pembayaran sebesar ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(paymentData.amount)} telah dicatat`,
        variant: "default"
      });
      return true;
    } else {
      throw new Error('Gagal mencatat pembayaran');
    }
  } catch (error) {
    console.error('Error saat mencatat pembayaran faktur:', error);
    showToast({
      title: "Gagal Mencatat Pembayaran",
      description: "Terjadi kesalahan saat mencatat pembayaran. Silakan coba lagi nanti.",
      variant: "destructive"
    });
    return false;
  }
};
