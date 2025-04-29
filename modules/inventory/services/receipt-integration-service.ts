import { Product } from "@/modules/inventory/types";
import { InventoryReturn } from "../types/return-types";
import { integratedReceiptService } from "./integrated-receipt-service";
import { inventoryReturnService as returnService } from "./return-service";
import { format as dateFormat, addDays, subDays } from "date-fns";

// Interface untuk penerimaan barang
export interface ReceiptItem {
  id: string;
  productId: string;
  productName: string;
  batch: string;
  expiryDate: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  taxPercentage: number;
  taxAmount: number;
  discountPercentage: number;
  discountAmount: number;
  total: number;
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  supplierId: string;
  supplierName: string;
  date: Date;
  dueDate: Date;
  notes: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'complete';
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  financeStatus: 'pending' | 'processed' | 'paid';
  paymentMethod?: string;
  paymentReference?: string;
  paymentDate?: Date;
}

// Response interface
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  metadata?: any;
}

// Mock data untuk penerimaan barang
export const mockReceipts: Receipt[] = [
  {
    id: "r001",
    receiptNumber: "RCV-2025-04-0001",
    supplierId: "1",
    supplierName: "PT Pharma Utama",
    date: new Date(2025, 3, 20),
    dueDate: new Date(2025, 4, 20),
    notes: "Pesanan bulanan April 2025",
    status: "complete",
    items: [
      {
        id: "ri001",
        productId: "1",
        productName: "Paracetamol",
        batch: "PCM2504A",
        expiryDate: "2027-04-20",
        quantity: 100,
        unitPrice: 2500,
        subtotal: 250000,
        taxPercentage: 11,
        taxAmount: 27500,
        discountPercentage: 0,
        discountAmount: 0,
        total: 277500
      },
      {
        id: "ri002",
        productId: "2",
        productName: "Amoxicillin",
        batch: "AMX2504A",
        expiryDate: "2026-10-15",
        quantity: 50,
        unitPrice: 5000,
        subtotal: 250000,
        taxPercentage: 11,
        taxAmount: 27500,
        discountPercentage: 5,
        discountAmount: 12500,
        total: 265000
      }
    ],
    subtotal: 500000,
    tax: 55000,
    discount: 12500,
    total: 542500,
    createdBy: "Admin",
    createdAt: new Date(2025, 3, 20),
    updatedAt: new Date(2025, 3, 20),
    financeStatus: "paid",
    paymentMethod: "Bank Transfer",
    paymentReference: "BCA/20250420/001",
    paymentDate: new Date(2025, 3, 20)
  },
  {
    id: "r002",
    receiptNumber: "RCV-2025-04-0002",
    supplierId: "2",
    supplierName: "CV Medika Jaya",
    date: new Date(2025, 3, 22),
    dueDate: new Date(2025, 4, 22),
    notes: "Pesanan suplemen vitamin",
    status: "pending",
    items: [
      {
        id: "ri003",
        productId: "3",
        productName: "Vitamin C",
        batch: "VTC2504A",
        expiryDate: "2027-02-10",
        quantity: 75,
        unitPrice: 3500,
        subtotal: 262500,
        taxPercentage: 11,
        taxAmount: 28875,
        discountPercentage: 0,
        discountAmount: 0,
        total: 291375
      }
    ],
    subtotal: 262500,
    tax: 28875,
    discount: 0,
    total: 291375,
    createdBy: "Admin",
    createdAt: new Date(2025, 3, 22),
    updatedAt: new Date(2025, 3, 22),
    financeStatus: "pending"
  },
  {
    id: "r003",
    receiptNumber: "RCV-2025-04-0003",
    supplierId: "3",
    supplierName: "PT Farmasi Nusantara",
    date: new Date(2025, 3, 25),
    dueDate: new Date(2025, 4, 25),
    notes: "Pengiriman tahap pertama",
    status: "complete",
    items: [
      {
        id: "ri004",
        productId: "4",
        productName: "Ibuprofen",
        batch: "IBU2504A",
        expiryDate: "2027-05-15",
        quantity: 60,
        unitPrice: 3000,
        subtotal: 180000,
        taxPercentage: 11,
        taxAmount: 19800,
        discountPercentage: 2,
        discountAmount: 3600,
        total: 196200
      },
      {
        id: "ri005",
        productId: "5",
        productName: "Vitamin B Complex",
        batch: "VTB2504A",
        expiryDate: "2027-08-20",
        quantity: 40,
        unitPrice: 4500,
        subtotal: 180000,
        taxPercentage: 11,
        taxAmount: 19800,
        discountPercentage: 0,
        discountAmount: 0,
        total: 199800
      }
    ],
    subtotal: 360000,
    tax: 39600,
    discount: 3600,
    total: 396000,
    createdBy: "Admin",
    createdAt: new Date(2025, 3, 25),
    updatedAt: new Date(2025, 3, 25),
    financeStatus: "processed",
    paymentMethod: "Credit",
    paymentReference: "CR/20250425/001"
  },
  {
    id: "r004",
    receiptNumber: "RCV-2025-04-0004",
    supplierId: "4",
    supplierName: "PT Distributor Medis Indonesia",
    date: new Date(2025, 3, 28),
    dueDate: new Date(2025, 4, 28),
    notes: "Pengiriman alat kesehatan",
    status: "approved",
    items: [
      {
        id: "ri006",
        productId: "6",
        productName: "Tensimeter Digital",
        batch: "TDG2504A",
        expiryDate: "2030-04-28",
        quantity: 5,
        unitPrice: 250000,
        subtotal: 1250000,
        taxPercentage: 11,
        taxAmount: 137500,
        discountPercentage: 10,
        discountAmount: 125000,
        total: 1262500
      }
    ],
    subtotal: 1250000,
    tax: 137500,
    discount: 125000,
    total: 1262500,
    createdBy: "Admin",
    createdAt: new Date(2025, 3, 28),
    updatedAt: new Date(2025, 3, 28),
    financeStatus: "pending"
  }
];

// Service untuk integrasi penerimaan barang dengan inventory, finance, dan POS
export class ReceiptIntegrationService {
  // Metode untuk memperbarui stok inventory saat penerimaan barang
  updateInventory(receiptId: string): Promise<boolean> {
    // Simulasi update inventory
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Updating inventory for receipt: ${receiptId}`);
        resolve(true);
      }, 500);
    });
  }

  // Metode untuk menambahkan faktur ke finance
  createFinanceInvoice(receipt: Receipt): Promise<{invoiceId: string, invoiceNumber: string}> {
    // Simulasi create invoice di finance
    return new Promise((resolve) => {
      setTimeout(() => {
        const invoiceId = `INV-${receipt.receiptNumber.substring(4)}`;
        console.log(`Creating finance invoice for receipt: ${receipt.receiptNumber}`);
        resolve({
          invoiceId,
          invoiceNumber: invoiceId
        });
      }, 700);
    });
  }

  // Metode untuk memperbarui data harga jual di POS
  updatePOSPricing(products: {productId: string, purchasePrice: number}[]): Promise<boolean> {
    // Simulasi update harga jual di POS
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Updating POS pricing for ${products.length} products`);
        resolve(true);
      }, 600);
    });
  }

  // Metode untuk memproses penerimaan barang secara menyeluruh
  async processReceipt(receipt: Receipt): Promise<{success: boolean, messages: string[]}> {
    const messages: string[] = [];
    try {
      // 1. Update inventory
      const inventoryUpdated = await this.updateInventory(receipt.id);
      messages.push(inventoryUpdated 
        ? "✅ Berhasil memperbarui stok di inventory" 
        : "❌ Gagal memperbarui stok di inventory");

      // 2. Create finance invoice
      if (inventoryUpdated) {
        const invoice = await this.createFinanceInvoice(receipt);
        messages.push(invoice 
          ? `✅ Berhasil membuat invoice finance: ${invoice.invoiceNumber}` 
          : "❌ Gagal membuat invoice finance");
      }

      // 3. Update POS pricing
      const productUpdates = receipt.items.map(item => ({
        productId: item.productId,
        purchasePrice: item.unitPrice
      }));
      
      const posUpdated = await this.updatePOSPricing(productUpdates);
      messages.push(posUpdated 
        ? "✅ Berhasil memperbarui harga beli di POS" 
        : "❌ Gagal memperbarui harga beli di POS");

      return {
        success: inventoryUpdated && posUpdated,
        messages
      };
    } catch (error) {
      console.error("Error processing receipt:", error);
      messages.push(`❌ Terjadi kesalahan: ${error}`);
      return {
        success: false,
        messages
      };
    }
  }

  // Mendapatkan riwayat penerimaan barang
  async getReceiptHistory(
    filters?: {
      startDate?: Date,
      endDate?: Date,
      status?: string,
      supplierId?: string,
      searchQuery?: string
    }
  ): Promise<ApiResponse<Receipt[]>> {
    try {
      // Get data from the integrated receipt service first
      const integratedReceipts = await integratedReceiptService.getAllGoodsReceipts();
      
      // Map the integrated receipts to our format
      const mappedIntegratedReceipts = integratedReceipts.data.map((receipt: any) => ({
        id: receipt.id,
        receiptNumber: receipt.receiptNumber,
        supplierId: receipt.supplierId,
        supplierName: receipt.supplierName || '',
        date: new Date(receipt.date),
        dueDate: new Date(receipt.dueDate || ''),
        notes: receipt.notes || '',
        status: receipt.status || 'pending',
        items: receipt.items.map((item: any) => ({
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          batch: item.batch || '',
          expiryDate: item.expiryDate || '',
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
          taxPercentage: item.taxPercentage || 0,
          taxAmount: item.taxAmount || 0,
          discountPercentage: item.discountPercentage || 0,
          discountAmount: item.discountAmount || 0,
          total: item.total
        })),
        subtotal: receipt.subtotal,
        tax: receipt.tax || 0,
        discount: receipt.discount || 0,
        total: receipt.total,
        createdBy: receipt.createdBy || 'Admin',
        createdAt: new Date(receipt.createdAt),
        updatedAt: new Date(receipt.updatedAt),
        financeStatus: (receipt.financeStatus as 'pending' | 'processed' | 'paid') || 'pending',
        paymentMethod: receipt.paymentMethod,
        paymentReference: receipt.paymentReference,
        paymentDate: receipt.paymentDate ? new Date(receipt.paymentDate) : undefined
      }));
      
      // Combine with the mock data
      const allReceipts = [...mockReceipts, ...mappedIntegratedReceipts];
      
      // Apply filters if provided
      let filteredReceipts = [...allReceipts];
      
      if (filters) {
        if (filters.startDate) {
          filteredReceipts = filteredReceipts.filter(r => new Date(r.date) >= filters.startDate!);
        }
        
        if (filters.endDate) {
          filteredReceipts = filteredReceipts.filter(r => new Date(r.date) <= filters.endDate!);
        }
        
        if (filters.status && filters.status !== 'all') {
          filteredReceipts = filteredReceipts.filter(r => r.status === filters.status);
        }
        
        if (filters.supplierId && filters.supplierId !== 'all') {
          filteredReceipts = filteredReceipts.filter(r => r.supplierId === filters.supplierId);
        }
        
        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          filteredReceipts = filteredReceipts.filter(r => 
            r.receiptNumber.toLowerCase().includes(query) ||
            r.supplierName.toLowerCase().includes(query) ||
            r.notes.toLowerCase().includes(query)
          );
        }
      }
      
      // Sort by date (newest first)
      filteredReceipts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      return {
        success: true,
        data: filteredReceipts,
        message: "Riwayat penerimaan barang berhasil dimuat"
      };
    } catch (error) {
      console.error("Error getting receipt history:", error);
      return {
        success: false,
        data: mockReceipts,
        message: `Terjadi kesalahan: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }

  // Mendapatkan detail penerimaan barang berdasarkan ID
  async getReceiptById(receiptId: string): Promise<ApiResponse<Receipt | null>> {
    try {
      // First check in integrated service
      try {
        const integratedReceipt = await integratedReceiptService.getGoodsReceiptById(receiptId);
        if (integratedReceipt) {
          const receipt: Receipt = {
            id: integratedReceipt.id,
            receiptNumber: integratedReceipt.receiptNumber,
            supplierId: integratedReceipt.supplierId,
            supplierName: integratedReceipt.supplierName || '',
            date: new Date(integratedReceipt.date),
            dueDate: new Date(integratedReceipt.dueDate || ''),
            notes: integratedReceipt.notes || '',
            status: integratedReceipt.status || 'pending',
            items: integratedReceipt.items.map((item: any) => ({
              id: item.id,
              productId: item.productId,
              productName: item.productName,
              batch: item.batch || '',
              expiryDate: item.expiryDate || '',
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
              taxPercentage: item.taxPercentage || 0,
              taxAmount: item.taxAmount || 0,
              discountPercentage: item.discountPercentage || 0,
              discountAmount: item.discountAmount || 0,
              total: item.total
            })),
            subtotal: integratedReceipt.subtotal,
            tax: integratedReceipt.tax || 0,
            discount: integratedReceipt.discount || 0,
            total: integratedReceipt.total,
            createdBy: integratedReceipt.createdBy || 'Admin',
            createdAt: new Date(integratedReceipt.createdAt),
            updatedAt: new Date(integratedReceipt.updatedAt),
            financeStatus: (integratedReceipt.financeStatus as 'pending' | 'processed' | 'paid') || 'pending',
            paymentMethod: integratedReceipt.paymentMethod,
            paymentReference: integratedReceipt.paymentReference,
            paymentDate: integratedReceipt.paymentDate ? new Date(integratedReceipt.paymentDate) : undefined
          });
          
          return {
            success: true,
            data: receipt,
            message: "Detail penerimaan barang berhasil dimuat"
          };
        }
      } catch (integratedError) {
        console.error("Error fetching from integrated service:", integratedError);
        // Continue to check mock data if integrated service fails
      }
      
      // Then check in mock data
      const receipt = mockReceipts.find(r => r.id === receiptId);
      
      if (receipt) {
        return {
          success: true,
          data: receipt,
          message: "Detail penerimaan barang berhasil dimuat"
        };
      }
      
      return {
        success: false,
        data: null,
        message: "Penerimaan barang tidak ditemukan"
      };
    } catch (error) {
      console.error("Error getting receipt by ID:", error);
      return {
        success: false,
        data: null,
        message: `Terjadi kesalahan: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }
  
  // Mendapatkan riwayat retur barang
  async getReturnHistory(
    filters?: {
      startDate?: Date,
      endDate?: Date,
      status?: string,
      supplierId?: string,
      searchQuery?: string
    }
  ): Promise<ApiResponse<InventoryReturn[]>> {
    try {
      // Get data from the return service
      const returnResponse = await returnService.getReturns();
      
      let returns = returnResponse.data || [];
      
      // Apply filters if provided
      if (filters) {
        if (filters.startDate) {
          returns = returns.filter((r: any) => new Date(r.date) >= filters.startDate!);
        }
        
        if (filters.endDate) {
          returns = returns.filter((r: any) => new Date(r.date) <= filters.endDate!);
        }
        
        if (filters.status && filters.status !== 'all') {
          returns = returns.filter((r: any) => r.status === filters.status);
        }
        
        if (filters.supplierId && filters.supplierId !== 'all') {
          returns = returns.filter((r: any) => r.supplierId === filters.supplierId);
        }
        
        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          returns = returns.filter((r: any) => 
            r.returnNumber.toLowerCase().includes(query) ||
            (r.supplierName && r.supplierName.toLowerCase().includes(query)) ||
            (r.referenceNumber && r.referenceNumber.toLowerCase().includes(query)) ||
            (r.notes && r.notes.toLowerCase().includes(query))
          );
        }
      }
      
      // Sort by date (newest first)
      returns.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      return {
        success: true,
        data: returns,
        message: "Riwayat retur barang berhasil dimuat"
      };
    } catch (error) {
      console.error("Error getting return history:", error);
      return {
        success: false,
        data: [],
        message: `Terjadi kesalahan: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }
  
  // Mendapatkan detail retur barang berdasarkan ID
  async getReturnById(returnId: string): Promise<ApiResponse<InventoryReturn | null>> {
    try {
      const returnDetail = await returnService.getReturnById(returnId);
      
      if (returnDetail) {
        return {
          success: true,
          data: returnDetail,
          message: "Detail retur barang berhasil dimuat"
        };
      }
      
      return {
        success: false,
        data: null,
        message: "Retur barang tidak ditemukan"
      };
    } catch (error) {
      console.error("Error getting return by ID:", error);
      return {
        success: false,
        data: null,
        message: `Terjadi kesalahan: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }
  
  // Generate laporan untuk finance
  async generateFinanceReport(
    startDate: Date,
    endDate: Date,
    format: 'pdf' | 'excel' = 'pdf'
  ): Promise<ApiResponse<string>> {
    try {
      // Simulasi generate report
      return new Promise(resolve => {
        setTimeout(() => {
          const reportId = `RPT-${format.toUpperCase()}-${dateFormat(startDate, 'yyyyMMdd')}-${dateFormat(endDate, 'yyyyMMdd')}`;
          console.log(`Generating ${format.toUpperCase()} finance report from ${dateFormat(startDate, 'yyyy-MM-dd')} to ${dateFormat(endDate, 'yyyy-MM-dd')}`);
          
          resolve({
            success: true,
            data: reportId,
            message: `Laporan berhasil dibuat dalam format ${format.toUpperCase()}`
          });
        }, 1500);
      });
    } catch (error) {
      console.error("Error generating finance report:", error);
      return {
        success: false,
        data: '',
        message: `Terjadi kesalahan: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }
  
  // Sinkronisasi dengan sistem akuntansi eksternal
  async syncWithExternalAccounting(): Promise<ApiResponse<boolean>> {
    try {
      // Simulasi sinkronisasi dengan sistem akuntansi eksternal
      return new Promise(resolve => {
        setTimeout(() => {
          console.log(`Syncing inventory data with external accounting system`);
          resolve({
            success: true,
            data: true,
            message: "Sinkronisasi dengan sistem akuntansi eksternal berhasil"
          });
        }, 2000);
      });
    } catch (error) {
      console.error("Error syncing with external accounting:", error);
      return {
        success: false,
        data: false,
        message: `Terjadi kesalahan: ${error instanceof Error ? error.message : String(error)}`
      };
    }
  }
}

// Instance service yang dapat digunakan di komponen
export const receiptIntegrationService = new ReceiptIntegrationService();
