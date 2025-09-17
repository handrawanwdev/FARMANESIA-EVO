import React, { useState, useCallback, useEffect, useRef } from 'react';
import Head from 'next/head';
import { NextPage } from 'next';
import axios from 'axios';
import InventoryLayout from '@/components/layouts/inventory-layout';
import { FaClipboardCheck, FaTrash, FaHistory, FaArrowRight, FaSearch, FaFilePdf, FaPrint, FaEye, FaEllipsisV, FaExchangeAlt, FaChevronLeft, FaChevronRight, FaArrowLeft, FaClipboardList, FaSyncAlt, FaMoneyBillWave, FaChartPie, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';
import { useReactToPrint } from 'react-to-print';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import {
  Select, SelectContent, SelectGroup, SelectItem,
  SelectLabel, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  Card, CardContent, CardDescription,
  CardFooter, CardHeader, CardTitle
} from '@/components/ui/card';
import {
  Tabs, TabsContent, TabsList, TabsTrigger
} from '@/components/ui/tabs';
import {
  AlertDialog as Dialog, 
  AlertDialogAction as DialogAction,
  AlertDialogCancel as DialogCancel,
  AlertDialogContent as DialogContent,
  AlertDialogDescription as DialogDescription,
  AlertDialogFooter as DialogFooter,
  AlertDialogHeader as DialogHeader,
  AlertDialogTitle as DialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { v4 as uuidv4 } from 'uuid';

// Import components for module integration
import StocktakePosIntegration from '@/modules/inventory/components/StocktakePosIntegration';
import StocktakeFinanceIntegration from '@/modules/inventory/components/StocktakeFinanceIntegration';
import StocktakeAnalyticsIntegration from '@/modules/inventory/components/StocktakeAnalyticsIntegration';

// Interface untuk item stocktake
interface StocktakeItem {
  id: string;
  productName: string;
  sku: string;
  unit: string;
  systemStock: number;
  physicalStock: number;
  variance: number;
  hasVariance: boolean;
  reasonType?: string;
  reason?: string;
  batchNumber?: string;
  manufacturer?: string;
  supplierId?: string;
  supplierName?: string;
  principalId?: string;
  principalName?: string;
  expiryDate?: Date | null;
  location?: string;
  shelf?: string;
  isManualEntry?: boolean; // Flag untuk menandai produk yang diinput manual
}

// Interface untuk riwayat stock opname
interface StocktakeHistory {
  id: string;
  date: Date;
  location: string;
  stocktakeBy: string;
  approvedBy?: string;
  totalItems: number;
  itemsWithVariance: number;
  status: 'completed' | 'investigation' | 'pending' | 'cancelled';
  lastUpdatedBy?: string;
  lastUpdatedAt?: Date;
  notes?: string;
  items?: StocktakeItem[];
}

// Opsi alasan selisih
const reasonOptions = [
  { id: 'damaged', name: 'Barang Rusak', label: 'Barang Rusak' },
  { id: 'theft', name: 'Pencurian/Hilang', label: 'Pencurian/Hilang' },
  { id: 'expired', name: 'Kadaluarsa', label: 'Kadaluarsa' },
  { id: 'wrong-entry', name: 'Kesalahan Input', label: 'Kesalahan Input' },
  { id: 'return', name: 'Pengembalian', label: 'Pengembalian' },
  { id: 'sample', name: 'Sampel', label: 'Sampel' },
  { id: 'custom', name: 'Lainnya (Custom)', label: 'Lainnya' },
];

// Komponen tampilan paper untuk cetak dan export PDF
const StockOpnamePaper = React.forwardRef<HTMLDivElement, {
  stocktakeId: string;
  stocktakeDate: Date;
  stocktakeBy: string;
  approvedBy?: string;
  location: string;
  items: StocktakeItem[];
  notes?: string;
  pharmacyName?: string;
}>(({
  stocktakeId,
  stocktakeDate,
  stocktakeBy,
  approvedBy = '-',
  location,
  items,
  notes,
  pharmacyName = 'Apotek FARMAX'
}, ref) => {
  const totalItems = items.length;
  const itemsWithVariance = items.filter(item => item.hasVariance).length;
  const manualItems = items.filter(item => item.isManualEntry).length;
  
  // Get unique product categories/types
  const productTypes = [...new Set(items.map(item => {
    // This is a placeholder - in a real app you would have product categories
    return item.isManualEntry ? 'Produk Temuan Fisik' : 'Produk Terdaftar';
  }))].join(', ');
  
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div ref={ref} className="bg-white p-8 max-w-[210mm] mx-auto shadow-none print:shadow-none">
      {/* Header */}
      <div className="border-b-2 border-orange-500 pb-4 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-orange-600">{pharmacyName}</h1>
            <p className="text-gray-600">{location}</p>
          </div>
          <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-3 rounded-lg">
            <h2 className="text-xl font-bold">LAPORAN STOCK OPNAME</h2>
            <p className="text-sm font-medium">No. {stocktakeId}</p>
          </div>
        </div>
      </div>
      
      {/* Info Section */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        <div>
          <h3 className="text-lg font-semibold mb-2 text-orange-600">Informasi Stock Opname</h3>
          <table className="w-full">
            <tbody>
              <tr>
                <td className="py-1 text-gray-600">Tanggal</td>
                <td className="py-1 font-medium">: {formatDate(stocktakeDate)}</td>
              </tr>
              <tr>
                <td className="py-1 text-gray-600">Lokasi</td>
                <td className="py-1 font-medium">: {location}</td>
              </tr>
              <tr>
                <td className="py-1 text-gray-600">Jenis Produk</td>
                <td className="py-1 font-medium">: {productTypes}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div>
          <h3 className="text-lg font-semibold mb-2 text-orange-600">Ringkasan</h3>
          <table className="w-full">
            <tbody>
              <tr>
                <td className="py-1 text-gray-600">Total Item</td>
                <td className="py-1 font-medium">: {totalItems} produk</td>
              </tr>
              <tr>
                <td className="py-1 text-gray-600">Item dengan Selisih</td>
                <td className="py-1 font-medium text-red-600">: {itemsWithVariance} produk</td>
              </tr>
              <tr>
                <td className="py-1 text-gray-600">Produk Temuan Fisik</td>
                <td className="py-1 font-medium text-blue-600">: {manualItems} produk</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Items Table */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2 text-orange-600">Daftar Produk</h3>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-orange-100">
              <th className="border border-orange-200 p-2 text-left">No</th>
              <th className="border border-orange-200 p-2 text-left">Nama Produk</th>
              <th className="border border-orange-200 p-2 text-left">SKU</th>
              <th className="border border-orange-200 p-2 text-left">Satuan</th>
              <th className="border border-orange-200 p-2 text-right">Stok Sistem</th>
              <th className="border border-orange-200 p-2 text-right">Stok Fisik</th>
              <th className="border border-orange-200 p-2 text-right">Selisih</th>
              <th className="border border-orange-200 p-2 text-left">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className={item.hasVariance ? 'bg-red-50' : (item.isManualEntry ? 'bg-blue-50' : '')}>
                <td className="border border-orange-200 p-2 text-center">{index + 1}</td>
                <td className="border border-orange-200 p-2">
                  {item.productName}
                  {item.isManualEntry && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      Temuan Fisik
                    </span>
                  )}
                </td>
                <td className="border border-orange-200 p-2">{item.sku}</td>
                <td className="border border-orange-200 p-2">{item.unit}</td>
                <td className="border border-orange-200 p-2 text-right">
                  {item.isManualEntry ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      Produk Baru
                    </span>
                  ) : item.systemStock}
                </td>
                <td className="border border-orange-200 p-2 text-right">{item.physicalStock}</td>
                <td className="border border-orange-200 p-2 text-right font-medium">
                  {item.hasVariance ? (
                    <span className={`${item.variance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {item.variance > 0 ? `+${item.variance}` : item.variance}
                    </span>
                  ) : '-'}
                </td>
                <td className="border border-orange-200 p-2">
                  {item.reasonType === 'custom' ? item.reason : (
                    reasonOptions.find(option => option.id === item.reasonType)?.label || '-'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Notes */}
      {notes && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2 text-orange-600">Catatan</h3>
          <div className="p-3 border border-orange-200 rounded-md bg-orange-50">
            {notes}
          </div>
        </div>
      )}
      
      {/* Signatures */}
      <div className="grid grid-cols-2 gap-8 mt-10">
        <div className="text-center">
          <p className="font-medium">Dilakukan Oleh:</p>
          <div className="h-20 my-2 border-b border-gray-400"></div>
          <p className="font-bold">{stocktakeBy}</p>
          <p className="text-sm text-gray-600">Petugas Stock Opname</p>
        </div>
        <div className="text-center">
          <p className="font-medium">Disetujui Oleh:</p>
          <div className="h-20 my-2 border-b border-gray-400"></div>
          <p className="font-bold">{approvedBy}</p>
          <p className="text-sm text-gray-600">Apoteker Penanggung Jawab</p>
        </div>
      </div>
      
      {/* Footer */}
      <div className="mt-8 pt-4 border-t text-center text-sm text-gray-500">
        <p suppressHydrationWarning>Dokumen ini dicetak pada {new Date().toLocaleString('id-ID')} | FARMAX Pharmacy Management System</p>
      </div>
    </div>
  );
});

StockOpnamePaper.displayName = 'StockOpnamePaper';

// Alert dialog component untuk validasi



// Data dummy untuk produk berdasarkan lokasi/rak
const productsByShelf = {
  'gu-a1': [
    {
      id: '1',
      productName: 'Paracetamol 500mg',
      sku: 'PCM-500-01',
      unit: 'Tablet',
      systemStock: 100,
      batchNumber: 'B12345',
      manufacturer: 'Kimia Farma',
      expiryDate: new Date('2025-12-31'),
      location: 'gudang-utama',
      shelf: 'gu-a1'
    },
    {
      id: '2',
      productName: 'Amoxicillin 500mg',
      sku: 'AMX-500-01',
      unit: 'Kapsul',
      systemStock: 50,
      batchNumber: 'B67890',
      manufacturer: 'Dexa Medica',
      expiryDate: new Date('2026-06-30'),
      location: 'gudang-utama',
      shelf: 'gu-a1'
    }
  ],
  'gu-a2': [
    {
      id: '3',
      productName: 'Captopril 25mg',
      sku: 'CPT-25-01',
      unit: 'Tablet',
      systemStock: 75,
      batchNumber: 'B45678',
      manufacturer: 'Indofarma',
      expiryDate: new Date('2026-02-15'),
      location: 'gudang-utama',
      shelf: 'gu-a2'
    }
  ],
  'rd-1': [
    {
      id: '4',
      productName: 'Vitamin C 500mg',
      sku: 'VTC-500-01',
      unit: 'Tablet',
      systemStock: 120,
      batchNumber: 'B78901',
      manufacturer: 'Kalbe Farma',
      expiryDate: new Date('2026-08-20'),
      location: 'rak-display',
      shelf: 'rd-1'
    }
  ]
};

// Data dummy untuk riwayat stock opname
const mockStocktakeHistoryData: StocktakeHistory[] = [
  {
    id: 'SO-2025-001',
    date: new Date('2025-03-25'),
    location: 'Gudang Utama',
    stocktakeBy: 'Ahmad Rizki',
    approvedBy: 'Budi Santoso',
    totalItems: 45,
    itemsWithVariance: 8,
    status: 'completed',
    lastUpdatedBy: 'Budi Santoso',
    lastUpdatedAt: new Date('2025-03-26'),
    notes: 'Stock opname berhasil dilakukan pada semua item di Gudang Utama.',
    items: [
      {
        id: '1',
        productName: 'Paracetamol 500mg',
        sku: 'PCM-500-01',
        unit: 'Tablet',
        systemStock: 100,
        physicalStock: 95,
        variance: -5,
        hasVariance: true,
        reasonType: 'damaged',
        batchNumber: 'B12345',
        manufacturer: 'Kimia Farma',
        expiryDate: new Date('2025-12-31'),
        location: 'gudang-utama',
        shelf: 'gu-a1'
      },
      // Additional items would be here
    ]
  },
  {
    id: 'SO-2025-002',
    date: new Date('2025-04-02'),
    location: 'Rak Display',
    stocktakeBy: 'Dewi Lestari',
    approvedBy: 'Budi Santoso',
    totalItems: 23,
    itemsWithVariance: 3,
    status: 'completed',
    lastUpdatedBy: 'Budi Santoso',
    lastUpdatedAt: new Date('2025-04-03'),
    notes: 'Stock opname pada Rak Display telah selesai.'
  },
  {
    id: 'SO-2025-003',
    date: new Date('2025-04-05'),
    location: 'Lemari Obat',
    stocktakeBy: 'Ahmad Rizki',
    totalItems: 18,
    itemsWithVariance: 6,
    status: 'investigation',
    lastUpdatedBy: 'Dewi Lestari',
    lastUpdatedAt: new Date('2025-04-06'),
    notes: 'Ada selisih signifikan pada beberapa obat keras. Sedang dalam investigasi.'
  },
  {
    id: 'SO-2025-004',
    date: new Date('2025-04-07'),
    location: 'Kabinet Khusus',
    stocktakeBy: 'Dewi Lestari',
    totalItems: 12,
    itemsWithVariance: 0,
    status: 'pending',
    lastUpdatedBy: 'Ahmad Rizki',
    lastUpdatedAt: new Date('2025-04-07')
  }
];

// Alert dialog component untuk validasi
const AlertDialog = ({ open, onClose, title, message }: { open: boolean; onClose: () => void; title: string; message: string }) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <div className="absolute -right-3 -top-3 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-red-400/40 to-orange-400/40 blur-xl"></div>
        <div className="absolute -left-5 -bottom-5 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-red-400/40 to-orange-400/40 blur-xl"></div>
        
        <DialogHeader className="relative">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-orange-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <DialogTitle className="text-center text-xl">{title}</DialogTitle>
          <DialogDescription className="text-center">
            {message}
          </DialogDescription>
        </DialogHeader>
        
        <DialogFooter className="mt-4">
          <Button 
            onClick={onClose} 
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600"
          >
            Mengerti
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const StocktakePage: NextPage = () => {
  const { toast } = useToast();
  const stocktakePaperRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<string>('new');
  
  // Lokasi penyimpanan produk
  const [locations, setLocations] = useState<Record<string, string>>({});
  const [shelves, setShelves] = useState<Record<string, Array<{id: string, name: string}>>>({});

  // State untuk mengelola status data
  const [isLocationsLoading, setIsLocationsLoading] = useState<boolean>(false);
  const [isShelvesLoading, setIsShelvesLoading] = useState<boolean>(false);
  const [isProductsLoading, setIsProductsLoading] = useState<boolean>(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(false);

  // State untuk menandai sumber data (API atau mock)
  const [isLocationsFromMock, setIsLocationsFromMock] = useState<boolean>(false);
  const [isShelvesFromMock, setIsShelvesFromMock] = useState<boolean>(false);
  const [isProductsFromMock, setIsProductsFromMock] = useState<boolean>(false);
  const [isHistoryFromMock, setIsHistoryFromMock] = useState<boolean>(false);
  
  // State untuk pesan API
  const [locationsApiMessage, setLocationsApiMessage] = useState<string | null>(null);
  const [shelvesApiMessage, setShelvesApiMessage] = useState<string | null>(null);
  const [productsApiMessage, setProductsApiMessage] = useState<string | null>(null);
  const [historyApiMessage, setHistoryApiMessage] = useState<string | null>(null);
  const [stocktakeHistoryData, setStocktakeHistoryData] = useState<StocktakeHistory[]>(mockStocktakeHistoryData);

  // State untuk dialog & fitur lihat dan cetak riwayat
  const [showHistoryDetailDialog, setShowHistoryDetailDialog] = useState(false);
  const [showStatusUpdateDialog, setShowStatusUpdateDialog] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<StocktakeHistory | null>(null);
  const [statusUpdateNote, setStatusUpdateNote] = useState('');
  const [pharmacyName, setPharmacyName] = useState('FARMAX Pharmacy');
  
  // State untuk pemilihan lokasi dan rak
  const [selectedLocation, setSelectedLocation] = useState<string>("");
  const [selectedShelf, setSelectedShelf] = useState<string>("");
  const [availableShelves, setAvailableShelves] = useState<{id: string, name: string}[]>([]);
  
  // State untuk produk dan stocktake
  const [productsInShelf, setProductsInShelf] = useState<any[]>([]);
  const [stocktakeItems, setStocktakeItems] = useState<StocktakeItem[]>([]);
  const [stocktakeDate, setStocktakeDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  // Auto-fill stocktakeBy dengan nama user yang login
  const [stocktakeBy, setStocktakeBy] = useState<string>("Admin User"); // Default user
  const [approvedBy, setApprovedBy] = useState<string>("");
  const [stocktakeNotes, setStocktakeNotes] = useState<string>("");

  // State untuk konfirmasi dan dialog
  const [showSaveConfirmation, setShowSaveConfirmation] = useState<boolean>(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState<boolean>(false);
  const [savedStocktakeId, setSavedStocktakeId] = useState("");
  
  // State untuk integrasi dengan modul lain
  const [showIntegrationPanel, setShowIntegrationPanel] = useState<boolean>(false);
  const [activeIntegrationTab, setActiveIntegrationTab] = useState<string>('pos');
  const [isStocktakeCompleted, setIsStocktakeCompleted] = useState<boolean>(false);
  const [currentStocktakeSession, setCurrentStocktakeSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // State untuk status validasi
  const [alertOpen, setAlertOpen] = useState<boolean>(false);
  const [alertTitle, setAlertTitle] = useState<string>('');
  const [alertMessage, setAlertMessage] = useState<string>('');

  // Fungsi untuk print dokumen
  const handlePrint = useReactToPrint({
    content: () => stocktakePaperRef.current,
    documentTitle: `Stock-Opname-${selectedHistoryItem?.id || savedStocktakeId || 'report'}`,
    onAfterPrint: () => {
      toast({
        title: "Dokumen dicetak",
        description: "Dokumen stock opname berhasil dicetak",
      });
      // Jika dalam mode preview, kembalikan ke mode detail
      if (isPreviewMode) {
        setIsPreviewMode(false);
      }
    },
  });

  // Fungsi untuk export ke PDF
  const handleExportPDF = async () => {
    if (!stocktakePaperRef.current) return;
    
    toast({
      title: "Memproses PDF",
      description: "Sedang membuat file PDF, mohon tunggu...",
    });
    
    try {
      const canvas = await html2canvas(stocktakePaperRef.current, {
        scale: 2,
        logging: false,
        useCORS: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgWidth = 210;
      const imgHeight = canvas.height * imgWidth / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Stock-Opname-${selectedHistoryItem?.id || savedStocktakeId || 'report'}.pdf`);
      
      toast({
        title: "PDF Berhasil Dibuat",
        description: "File PDF telah berhasil dibuat dan diunduh",
      });
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast({
        title: "Gagal Membuat PDF",
        description: "Terjadi kesalahan saat membuat file PDF",
        variant: "destructive"
      });
    }
  };

  // State untuk melihat dokumen riwayat dan status dialog
  // Fungsi print dan export PDF sudah didefinisikan di atas
  
  // State untuk filter dan tampilan
  const [showOnlyVariance, setShowOnlyVariance] = useState<boolean>(false);
  
  // Effect untuk memperbarui rak yang tersedia berdasarkan lokasi
  // Effect untuk mengambil data lokasi saat pertama kali halaman dimuat
  useEffect(() => {
    fetchLocations();
    fetchStocktakeHistory();
  }, []);

  // Effect untuk mengambil data rak berdasarkan lokasi terpilih
  useEffect(() => {
    if (selectedLocation && selectedLocation !== 'all') {
      fetchShelves(selectedLocation);
    } else {
      setAvailableShelves([]);
    }
    setSelectedShelf("");
    setProductsInShelf([]);
  }, [selectedLocation]);
  
  // Effect untuk mengambil produk berdasarkan rak terpilih
  useEffect(() => {
    if (selectedShelf) {
      fetchProducts(selectedShelf);
    } else {
      setProductsInShelf([]);
    }
  }, [selectedShelf]);
  
  // Fungsi untuk mengambil data lokasi dari API
  const fetchLocations = async () => {
    console.log('Mencoba mengambil data lokasi...');
    setIsLocationsLoading(true);
    try {
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await axios.get('/api/inventory/stocktake', {
        signal: controller.signal,
        params: { dataType: 'locations' }
      });
      
      clearTimeout(timeoutId);
      console.log('Response API lokasi:', response.data);
      
      if (response.data.success) {
        console.log('Data lokasi berhasil diambil:', response.data.data);
        setLocations(response.data.data);
        setIsLocationsFromMock(response.data.isFromMock || false);
        setLocationsApiMessage(response.data.message || null);
      } else {
        console.warn('API response success=false:', response.data);
        // Tetap gunakan data mock jika API tidak sukses
        setIsLocationsFromMock(true);
        setLocationsApiMessage('Respons API tidak sukses, menggunakan data sementara');
      }
    } catch (error) {
      console.error('Error fetching locations:', error);
      // Data mock tetap digunakan jika terjadi error
      setIsLocationsFromMock(true);
      setLocationsApiMessage('Gagal terhubung ke server, menggunakan data sementara');
    } finally {
      setIsLocationsLoading(false);
    }
  };
  
  // Fungsi untuk mengambil data rak berdasarkan lokasi dari API
  const fetchShelves = async (location: string) => {
    console.log(`Mencoba mengambil data rak untuk lokasi: ${location}...`);
    setIsShelvesLoading(true);
    try {
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await axios.get('/api/inventory/stocktake', {
        signal: controller.signal,
        params: { dataType: 'shelves', location }
      });
      
      clearTimeout(timeoutId);
      console.log('Response API rak:', response.data);
      
      if (response.data.success) {
        console.log('Data rak berhasil diambil:', response.data.data);
        setAvailableShelves(response.data.data);
        setIsShelvesFromMock(response.data.isFromMock || false);
        setShelvesApiMessage(response.data.message || null);
      } else {
        console.warn('API response success=false:', response.data);
        // Tetap gunakan data mock jika API tidak sukses
        setIsShelvesFromMock(true);
        setShelvesApiMessage('Respons API tidak sukses, menggunakan data sementara');
      }
    } catch (error) {
      console.error('Error fetching shelves:', error);
      // Data mock tetap digunakan jika terjadi error
      setIsShelvesFromMock(true);
      setShelvesApiMessage('Gagal terhubung ke server, menggunakan data sementara');
    } finally {
      setIsShelvesLoading(false);
    }
  };
  
  // Fungsi untuk mengambil data produk berdasarkan rak dari API
  const fetchProducts = async (shelf: string) => {
    console.log(`Mencoba mengambil data produk untuk rak: ${shelf}...`);
    setIsProductsLoading(true);
    try {
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await axios.get('/api/inventory/stocktake', {
        signal: controller.signal,
        params: { dataType: 'products', shelf }
      });
      
      clearTimeout(timeoutId);
      console.log('Response API produk:', response.data);
      
      if (response.data.success) {
        console.log('Data produk berhasil diambil:', response.data.data);
        setProductsInShelf(response.data.data);
        setIsProductsFromMock(response.data.isFromMock || false);
        setProductsApiMessage(response.data.message || null);
      } else {
        console.warn('API response success=false:', response.data);
        // Tetap gunakan data mock jika API tidak sukses
        setIsProductsFromMock(true);
        setProductsApiMessage('Respons API tidak sukses, menggunakan data sementara');
        // Gunakan data mock sebagai fallback
        setProductsInShelf(productsByShelf[shelf as keyof typeof productsByShelf] || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      // Data mock tetap digunakan jika terjadi error
      setIsProductsFromMock(true);
      setProductsApiMessage('Gagal terhubung ke server, menggunakan data sementara');
      // Gunakan data mock sebagai fallback
      setProductsInShelf(productsByShelf[shelf as keyof typeof productsByShelf] || []);
    } finally {
      setIsProductsLoading(false);
    }
  };
  
  // Fungsi untuk mengambil riwayat stock opname dari API
  const fetchStocktakeHistory = async () => {
    console.log('Mencoba mengambil data riwayat stock opname...');
    setIsHistoryLoading(true);
    try {
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await axios.get('/api/inventory/stocktake', {
        signal: controller.signal,
        params: { dataType: 'history' }
      });
      
      clearTimeout(timeoutId);
      console.log('Response API riwayat:', response?.data);
      
      if (response?.data?.success && Array.isArray(response?.data?.data)) {
        console.log('Data riwayat berhasil diambil:', response.data.data);
        
        // Ensure all dates are properly converted to Date objects
        const formattedData = response.data.data.map((item: any) => {
          if (!item) return null; // Skip null items
          
          // Process nested items array if it exists
          const processedItems = item.items && Array.isArray(item.items) 
            ? item.items
              .filter((nestedItem: any) => nestedItem != null) // Filter out null/undefined items
              .map((nestedItem: any) => ({
                ...nestedItem,
                expiryDate: nestedItem.expiryDate ? new Date(nestedItem.expiryDate) : null
              })) 
            : undefined;
          
          return {
            ...item,
            date: item.date ? new Date(item.date) : new Date(), // Default to current date if missing
            lastUpdatedAt: item.lastUpdatedAt ? new Date(item.lastUpdatedAt) : null,
            items: processedItems
          };
        }).filter((item: any) => item !== null); // Filter out any null results
        
        setStocktakeHistoryData(formattedData);
        setIsHistoryFromMock(response.data.isFromMock || false);
        setHistoryApiMessage(response.data.message || null);
      } else {
        console.warn('API response invalid structure:', response?.data);
        // Don't change existing data if API response is invalid
        setIsHistoryFromMock(true);
        setHistoryApiMessage('Respons API tidak valid, menggunakan data sementara');
      }
    } catch (error) {
      console.error('Error fetching history data:', error);
      // Data mock tetap digunakan jika terjadi error
      setIsHistoryFromMock(true);
      setHistoryApiMessage('Gagal terhubung ke server, menggunakan data sementara');
    } finally {
      setIsHistoryLoading(false);
    }
  };
  
  // Handler untuk menambahkan produk ke stocktake
  const handleAddProductsToStocktake = useCallback(() => {
    if (productsInShelf.length === 0) {
      toast({
        title: "Tidak ada produk",
        description: "Tidak ada produk di rak yang dipilih",
        variant: "destructive"
      });
      return;
    }
    
    // Mengonversi produk dari rak ke format item stocktake
    const newItems = productsInShelf.map(product => ({
      id: product.id,
      productName: product.productName,
      sku: product.sku,
      unit: product.unit,
      systemStock: product.systemStock,
      physicalStock: product.systemStock, // Default ke nilai yang sama dengan sistem
      variance: 0,
      hasVariance: false,
      batchNumber: product.batchNumber,
      manufacturer: product.manufacturer,
      expiryDate: product.expiryDate,
      location: product.location,
      shelf: product.shelf
    }));
    
    // Menambahkan ke state stocktakeItems, menghindari duplikasi
    setStocktakeItems(prev => {
      const existingIds = new Set(prev.map(item => item.id));
      const uniqueNewItems = newItems.filter(item => !existingIds.has(item.id));
      
      if (uniqueNewItems.length === 0) {
        toast({
          title: "Informasi",
          description: "Semua produk dari rak ini sudah ditambahkan sebelumnya",
        });
        return prev;
      }
      
      toast({
        title: "Produk Ditambahkan",
        description: `${uniqueNewItems.length} produk telah ditambahkan ke form stock opname`,
      });
      
      return [...prev, ...uniqueNewItems];
    });
  }, [productsInShelf, toast]);
  
  // Handler untuk memperbarui stok fisik
  const handleUpdatePhysicalStock = useCallback((itemId: string, value: number) => {
    setStocktakeItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const variance = value - item.systemStock;
        return {
          ...item,
          physicalStock: value,
          variance,
          hasVariance: variance !== 0
        };
      }
      return item;
    }));
  }, []);
  
  // Handler untuk memperbarui jenis alasan selisih
  const handleUpdateReasonType = useCallback((itemId: string, reasonType: string) => {
    setStocktakeItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          reasonType,
          // Reset reason jika tipe bukan custom
          reason: reasonType !== 'custom' ? '' : item.reason
        };
      }
      return item;
    }));
  }, []);

  // Handler untuk memperbarui alasan selisih custom
  const handleUpdateReason = useCallback((itemId: string, reason: string) => {
    setStocktakeItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          reason
        };
      }
      return item;
    }));
  }, []);
  
  // Handler untuk menghapus item dari stocktake
  const handleRemoveItem = useCallback((itemId: string) => {
    setStocktakeItems(prev => prev.filter(item => item.id !== itemId));
    toast({
      title: "Item Dihapus",
      description: "Item telah dihapus dari stock opname."
    });
  }, [toast]);
  
  // Handler untuk menambahkan produk baru yang tidak ada di sistem
  const handleAddNewProduct = useCallback(() => {
    const newProduct: StocktakeItem = {
      id: `manual-${uuidv4()}`,
      productName: "",
      sku: "",
      unit: "",
      systemStock: 0,
      physicalStock: 0,
      variance: 0,
      hasVariance: false,
      batchNumber: "",
      manufacturer: "",
      expiryDate: null,
      location: selectedLocation || "",
      shelf: selectedShelf || "",
      isManualEntry: true // Flag untuk menandai produk yang diinput manual
    };
    
    setStocktakeItems(prev => [...prev, newProduct]);
    
    toast({
      title: "Produk Manual Ditambahkan",
      description: "Silakan lengkapi data produk yang ditemukan secara fisik"
    });
  }, [selectedLocation, selectedShelf, toast]);
  
  // Handler untuk menyimpan stocktake
  const handleSaveStocktake = useCallback(() => {
    if (stocktakeItems.length === 0) {
      // Show alert if there are no products
      setAlertTitle('Tidak Ada Produk');
      setAlertMessage('Harap tambahkan produk ke dalam daftar stock opname.');
      setAlertOpen(true);
      return;
    }
    
    if (!stocktakeBy) {
      // Show alert if stocktakeBy is empty
      setAlertTitle('Operator Tidak Ada');
      setAlertMessage('Harap isi nama petugas stock opname.');
      setAlertOpen(true);
      return;
    }
    
    // Check items with variance but no reason type
    const itemsWithVarianceWithoutReasonType = stocktakeItems.filter(
      item => item.hasVariance && (!item.reasonType || item.reasonType.trim() === '')
    );
    
    if (itemsWithVarianceWithoutReasonType.length > 0) {
      setAlertTitle("Alasan Diperlukan");
      setAlertMessage(`Ada ${itemsWithVarianceWithoutReasonType.length} item dengan selisih tapi tanpa alasan`);
      setAlertOpen(true);
      return;
    }
    
    // Cek jika ada item dengan alasan custom tapi tanpa detail
    const itemsWithCustomReasonWithoutDetail = stocktakeItems.filter(
      item => item.hasVariance && item.reasonType === 'custom' && (!item.reason || item.reason.trim() === '')
    );
    
    if (itemsWithCustomReasonWithoutDetail.length > 0) {
      setAlertTitle("Detail Alasan Diperlukan");
      setAlertMessage(`Ada ${itemsWithCustomReasonWithoutDetail.length} item dengan alasan kustom tapi tanpa detail`);
      setAlertOpen(true);
      return;
    }
    
    // Generate stock opname ID
    const newStocktakeId = `SO-${new Date().getFullYear()}-${String(stocktakeHistoryData.length + 1).padStart(3, '0')}`;
    setSavedStocktakeId(newStocktakeId);
    
    // Menampilkan dialog konfirmasi
    setShowSaveConfirmation(true);
  }, [stocktakeDate, stocktakeBy, stocktakeItems, toast, stocktakeHistoryData.length]);

  // Handler untuk mengonfirmasi penyimpanan stocktake ke database melalui API
  const confirmSaveStocktake = useCallback(async () => {
    setShowSaveConfirmation(false);
    setIsLoading(true);
    
    try {
      // Siapkan data untuk dikirim ke API
      const stocktakeData = {
        date: stocktakeDate,
        location: selectedLocation === 'all' ? 'Semua Lokasi' : (locations[selectedLocation] || selectedLocation),
        stocktakeBy: stocktakeBy,
        approvedBy: approvedBy || null,
        notes: stocktakeNotes,
        items: stocktakeItems.map(item => ({
          id: item.id,
          productName: item.productName,
          sku: item.sku,
          unit: item.unit,
          systemStock: item.systemStock,
          physicalStock: item.physicalStock,
          variance: item.variance,
          hasVariance: item.hasVariance,
          reasonType: item.reasonType || null,
          reason: item.reason || null,
          batchNumber: item.batchNumber || null,
          manufacturer: item.manufacturer || null,
          expiryDate: item.expiryDate || null,
          location: item.location || null,
          shelf: item.shelf || null,
          isManualEntry: item.isManualEntry || false
        }))
      };
      
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      console.log('Mengirim data stock opname ke API...', stocktakeData);
      
      const response = await axios.post('/api/inventory/stocktake', stocktakeData, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Response API stock opname:', response.data);
      
      if (response.data.success) {
        console.log('Stock opname berhasil disimpan:', response.data.data);
        setShowSaveSuccess(true);
        setSavedStocktakeId(response.data.data.id);
        
        toast({
          title: "Stock Opname Tersimpan",
          description: `Stock Opname dengan ID ${response.data.data.id} berhasil disimpan${response.data.isFromMock ? ' (simulasi)' : ''}.`,
        });
        
        // Refresh data riwayat stock opname
        fetchStocktakeHistory();
      } else {
        console.warn('API response success=false:', response.data);
        toast({
          title: "Gagal Menyimpan",
          description: response.data.message || 'Terjadi kesalahan saat menyimpan stock opname.',
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error saving stocktake data:', error);
      toast({
        title: "Gagal Menyimpan",
        description: "Terjadi kesalahan saat menyimpan stock opname. Silakan coba lagi.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [savedStocktakeId, toast, stocktakeDate, stocktakeBy, approvedBy, stocktakeNotes, stocktakeItems, selectedLocation, locations, fetchStocktakeHistory]);
  
  // Fungsi untuk filter items berdasarkan toggle "Tampilkan hanya selisih"
  const filteredItems = showOnlyVariance 
    ? stocktakeItems.filter(item => item.hasVariance) 
    : stocktakeItems;

  // Fungsi untuk update status stock opname melalui API
  const updateStocktakeStatus = useCallback(async () => {
    if (!selectedHistoryItem || !selectedHistoryItem.id) {
      toast({
        title: "Error",
        description: "Item stock opname tidak ditemukan",
        variant: "destructive",
      });
      return;
    }
    
    const statusElement = document.getElementById('update-status') as HTMLSelectElement;
    const newStatus = statusElement ? statusElement.value : null;
    
    if (!newStatus) {
      toast({
        title: "Error",
        description: "Status baru harus dipilih",
        variant: "destructive"
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Siapkan data untuk dikirim ke API
      const updateData = {
        id: selectedHistoryItem.id,
        status: newStatus,
        notes: statusUpdateNote,
        approvedBy: stocktakeBy
      };
      
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      console.log('Mengirim update status stock opname ke API...', updateData);
      
      const response = await axios.put('/api/inventory/stocktake', updateData, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Response API update status:', response.data);
      
      if (response.data.success) {
        console.log('Status stock opname berhasil diperbarui');
        
        toast({
          title: "Status Diperbarui",
          description: `Status stock opname ${selectedHistoryItem?.id} telah diubah${response.data.isFromMock ? ' (simulasi)' : ''}.`,
        });
        
        // Refresh data riwayat stock opname
        fetchStocktakeHistory();
        setShowStatusUpdateDialog(false);
      } else {
        console.warn('API response success=false:', response.data);
        toast({
          title: "Gagal Mengupdate Status",
          description: response.data.message || 'Terjadi kesalahan saat mengupdate status stock opname.',
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error updating stocktake status:', error);
      toast({
        title: "Gagal Mengupdate Status",
        description: "Terjadi kesalahan saat mengupdate status stock opname. Silakan coba lagi.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [selectedHistoryItem, statusUpdateNote, stocktakeBy, toast, fetchStocktakeHistory]);

  // Handler untuk menyelesaikan stocktake dan mengintegrasikan dengan modul lain
  const handleCompleteStocktake = useCallback(() => {
    if (!savedStocktakeId) {
      setAlertTitle("Stock Opname Belum Disimpan");
      setAlertMessage("Harap simpan stock opname terlebih dahulu sebelum integrasi dengan modul lain.");
      setAlertOpen(true);
      return;
    }

    // Setting loading state
    setIsLoading(true);

    // Simulate API call for integrating with other modules
    setTimeout(() => {
      setIsStocktakeCompleted(true);
      setIsLoading(false);

      toast({
        title: "Integrasi Berhasil",
        description: "Data stock opname berhasil diintegrasikan ke modul POS, Finance, dan Analytics."
      });

      // Simulate navigation to stocktake analytics page
      // In a real implementation, you would navigate to the analytics page
      setActiveTab('analitik');
    }, 1500);
  }, [savedStocktakeId, toast, setActiveTab]);

  // Hitung statistik
  const totalItems = stocktakeItems.length;
  const itemsWithVariance = stocktakeItems.filter(item => item.hasVariance).length;
  
  return (
    <InventoryLayout>
      <Head>
        <title>Stock Opname | Farmanesia</title>
      </Head>
      
      {/* Alert Dialog untuk validasi */}
      <AlertDialog
        open={alertOpen}
        onClose={() => setAlertOpen(false)}
        title={alertTitle}
        message={alertMessage}
      />

      {/* Dialog untuk melihat detail dan cetak riwayat stock opname */}
      <Dialog open={showHistoryDetailDialog} onOpenChange={setShowHistoryDetailDialog}>
        <DialogContent className={isPreviewMode ? "sm:max-w-[90vw] max-h-[90vh] overflow-y-auto" : "sm:max-w-[600px]"}>
          {isPreviewMode && selectedHistoryItem ? (
            <>
              <div className="flex justify-end mb-4 space-x-2">
                <Button variant="outline" onClick={() => setIsPreviewMode(false)} className="text-sm px-2 h-8">
                  <FaArrowLeft className="mr-1 h-3 w-3" />
                  Kembali ke Detail
                </Button>
                <Button variant="outline" onClick={handlePrint} className="text-sm px-2 h-8 border-orange-200 text-orange-700">
                  <FaPrint className="mr-1 h-3 w-3" />
                  Print
                </Button>
                <Button variant="outline" onClick={handleExportPDF} className="text-sm px-2 h-8 border-orange-200 text-orange-700">
                  <FaFilePdf className="mr-1 h-3 w-3" />
                  Export PDF
                </Button>
              </div>
              <StockOpnamePaper
                ref={stocktakePaperRef}
                stocktakeId={selectedHistoryItem?.id || ''}
                stocktakeDate={selectedHistoryItem?.date instanceof Date ? selectedHistoryItem.date : new Date()}
                stocktakeBy={selectedHistoryItem?.stocktakeBy || ''}
                approvedBy={selectedHistoryItem?.approvedBy || '-'}
                location={selectedHistoryItem?.location || ''}
                items={selectedHistoryItem?.items || []}
                notes={selectedHistoryItem?.notes || ''}
                pharmacyName={pharmacyName}
              />
            </>
          ) : selectedHistoryItem ? (
            <>
              <div className="absolute -right-3 -top-3 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-orange-400/40 to-amber-400/40 blur-xl"></div>
              <div className="absolute -left-5 -bottom-5 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-orange-400/40 to-amber-400/40 blur-xl"></div>
              
              <DialogHeader className="relative">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-amber-500">
                  <FaClipboardList className="h-6 w-6 text-white" />
                </div>
                <DialogTitle className="text-center text-xl">Detail Stock Opname</DialogTitle>
                <DialogDescription className="text-center">
                  {selectedHistoryItem.id} - {selectedHistoryItem.location}
                </DialogDescription>
              </DialogHeader>
              
              <div className="my-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="bg-orange-50 p-3 rounded-md border border-orange-100">
                    <p className="text-sm text-orange-800 font-medium">Informasi Umum</p>
                    <div className="grid grid-cols-2 gap-1 mt-2">
                      <div className="text-sm text-gray-500">Tanggal:</div>
                      <div className="text-sm font-medium">
                        {selectedHistoryItem?.date instanceof Date ? selectedHistoryItem.date.toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric'
                        }) : '-'}
                      </div>
                      
                      <div className="text-sm text-gray-500">Lokasi:</div>
                      <div className="text-sm font-medium">{selectedHistoryItem?.location || '-'}</div>
                      
                      <div className="text-sm text-gray-500">Dilakukan Oleh:</div>
                      <div className="text-sm font-medium">{selectedHistoryItem?.stocktakeBy || '-'}</div>
                      
                      <div className="text-sm text-gray-500">Disetujui Oleh:</div>
                      <div className="text-sm font-medium">{selectedHistoryItem?.approvedBy || '-'}</div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="bg-orange-50 p-3 rounded-md border border-orange-100">
                    <p className="text-sm text-orange-800 font-medium">Statistik</p>
                    <div className="grid grid-cols-2 gap-1 mt-2">
                      <div className="text-sm text-gray-500">Total Item:</div>
                      <div className="text-sm font-medium">{selectedHistoryItem?.totalItems || 0} produk</div>
                      
                      <div className="text-sm text-gray-500">Item dengan Selisih:</div>
                      <div className="text-sm font-medium text-red-600">{selectedHistoryItem?.itemsWithVariance || 0} produk</div>
                      
                      <div className="text-sm text-gray-500">Status:</div>
                      <div>
                        <Badge 
                          className={
                            selectedHistoryItem?.status === 'completed' 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : selectedHistoryItem?.status === 'investigation'
                              ? 'bg-purple-100 text-purple-800 border-purple-200'
                              : selectedHistoryItem?.status === 'pending'
                              ? 'bg-amber-100 text-amber-800 border-amber-200'
                              : 'bg-red-100 text-red-800 border-red-200'
                          }
                        >
                          {selectedHistoryItem?.status === 'completed' ? 'Selesai' : 
                           selectedHistoryItem?.status === 'investigation' ? 'Sedang Investigasi' :
                           selectedHistoryItem?.status === 'pending' ? 'Menunggu' : 'Dibatalkan'}
                        </Badge>
                      </div>
                      
                      <div className="text-sm text-gray-500">Terakhir Diupdate:</div>
                      <div className="text-sm font-medium">
                        {selectedHistoryItem?.lastUpdatedBy && selectedHistoryItem?.lastUpdatedAt instanceof Date ? 
                          `${selectedHistoryItem.lastUpdatedBy}, ${selectedHistoryItem.lastUpdatedAt.toLocaleDateString('id-ID')}` : '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {selectedHistoryItem?.notes && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-2 text-gray-700">Catatan:</h3>
                  <div className="p-3 border border-orange-200 rounded-md bg-orange-50/50 text-sm">
                    {selectedHistoryItem.notes}
                  </div>
                </div>
              )}
              
              {selectedHistoryItem.items && selectedHistoryItem.items.length > 0 ? (
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-2 text-gray-700">Item ({selectedHistoryItem.items.length}):</h3>
                  <div className="border rounded-md overflow-x-auto max-h-[200px]">
                    <Table>
                      <TableHeader className="bg-orange-50">
                        <TableRow>
                          <TableHead>Nama Produk</TableHead>
                          <TableHead>Stok Sistem</TableHead>
                          <TableHead>Stok Fisik</TableHead>
                          <TableHead>Selisih</TableHead>
                          <TableHead>Alasan</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedHistoryItem.items.map((item) => (
                          <TableRow key={item.id} className={item.hasVariance ? 'bg-red-50/50' : ''}>
                            <TableCell>{item.productName}</TableCell>
                            <TableCell>{item.systemStock}</TableCell>
                            <TableCell>{item.physicalStock}</TableCell>
                            <TableCell className={item.hasVariance ? 'text-red-600 font-medium' : ''}>{item.variance}</TableCell>
                            <TableCell>{item.reasonType ? reasonOptions.find(o => o.id === item.reasonType)?.name || item.reason || '-' : '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ) : (
                <div className="mb-6 p-4 text-center">
                  <p className="text-gray-500">Data item tidak tersedia</p>
                </div>
              )}
              
              <DialogFooter className="flex-col sm:flex-row gap-2">
                {selectedHistoryItem.status !== 'completed' && (
                  <Button
                    variant="outline"
                    className="border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 hover:text-purple-800"
                    onClick={() => setShowStatusUpdateDialog(true)}
                  >
                    <FaExchangeAlt className="mr-2 h-4 w-4" />
                    Ubah Status
                  </Button>
                )}
                <Button
                  className="bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600"
                  onClick={() => {
                    setIsPreviewMode(true);
                  }}
                >
                  <FaPrint className="mr-2 h-4 w-4" />
                  Preview & Cetak
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Dialog untuk mengubah status */}
      <Dialog open={showStatusUpdateDialog} onOpenChange={setShowStatusUpdateDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <div className="absolute -right-3 -top-3 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-orange-400/40 to-amber-400/40 blur-xl"></div>
          
          <DialogHeader>
            <DialogTitle>Ubah Status Stock Opname</DialogTitle>
            <DialogDescription>
              {selectedHistoryItem ? selectedHistoryItem.id : ''} - {selectedHistoryItem ? selectedHistoryItem.location : ''}
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="update-status">Status Baru</Label>
              <Select defaultValue={selectedHistoryItem?.status || 'pending'}>
                <SelectTrigger id="update-status" className="border-orange-200">
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="completed">Selesai</SelectItem>
                  <SelectItem value="investigation">Sedang Investigasi</SelectItem>
                  <SelectItem value="pending">Menunggu</SelectItem>
                  <SelectItem value="cancelled">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="update-note">Catatan Update</Label>
              <Textarea 
                id="update-note"
                placeholder="Masukkan alasan perubahan status"
                value={statusUpdateNote}
                onChange={(e) => setStatusUpdateNote(e.target.value)}
                className="border-orange-200 min-h-[80px]"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStatusUpdateDialog(false)}>
              Batal
            </Button>
            <Button
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
              onClick={updateStocktakeStatus}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <FaSyncAlt className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>Simpan Perubahan</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="max-w-7xl mx-auto">
        {/* Decorative header dengan gradien red-orange sesuai tema */}
        <div className="relative rounded-xl bg-gradient-to-r from-red-500 to-orange-400 p-4 mb-4 shadow-md overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 rounded-full bg-white/10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 rounded-full bg-white/10 blur-xl"></div>
          
          {/* Pharmacy ornaments */}
          <div className="absolute top-3 right-12 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          
          <div className="absolute bottom-2 right-28 w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          
          <div className="absolute top-10 right-32 w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          
          <div className="relative flex items-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 mr-4 backdrop-blur-sm">
              <FaClipboardCheck className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">Stock Opname</h1>
              <p className="text-sm text-white/80">Hitung dan verifikasi stok fisik dengan stok di sistem</p>
            </div>
          </div>
        </div>
        
        {/* Tabs for switching between new stock opname and history */}
        <Tabs 
          defaultValue="new" 
          value={activeTab} 
          onValueChange={setActiveTab} 
          className="mb-6"
        >
          <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto">
            <TabsTrigger value="new" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white">
              <FaClipboardCheck className="mr-2 h-4 w-4" />
              Stock Opname Baru
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white">
              <FaHistory className="mr-2 h-4 w-4" />
              Riwayat Stock Opname
            </TabsTrigger>
          </TabsList>

          <TabsContent value="new">
            {/* Form pemilihan lokasi dan rak */}
            <Card className="mb-6">
              <CardHeader className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-orange-400/10"></div>
                <div className="relative">
                  <CardTitle>Pilih Lokasi Produk</CardTitle>
                  <CardDescription>Pilih lokasi dan rak untuk melakukan stock opname</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="location">Lokasi</Label>
                    <Select value={selectedLocation || ''} onValueChange={setSelectedLocation}>
                      <SelectTrigger id="location" className="w-full">
                        <SelectValue placeholder="Pilih lokasi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Lokasi</SelectLabel>
                          {Object.entries(locations).map(([id, name]) => (
                            <SelectItem key={id} value={id}>
                              {name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="shelf">Rak/Posisi</Label>
                    <Select 
                      value={selectedShelf || ''} 
                      onValueChange={setSelectedShelf}
                      disabled={!selectedLocation || selectedLocation === 'all' || availableShelves.length === 0}
                    >
                      <SelectTrigger id="shelf" className="w-full">
                        <SelectValue placeholder="Pilih rak/posisi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Rak/Posisi</SelectLabel>
                          {availableShelves.map(shelf => (
                            <SelectItem key={shelf.id} value={shelf.id}>
                              {shelf.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-end">
                    <Button 
                      onClick={handleAddProductsToStocktake}
                      disabled={!selectedShelf || productsInShelf.length === 0}
                      className="w-full bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500"
                    >
                      <FaArrowRight className="mr-2 h-4 w-4" />
                      Tambahkan ke Form
                    </Button>
                  </div>
                </div>
                
                {productsInShelf.length > 0 && (
                  <div className="mt-4">
                    <Badge variant="outline" className="mb-2 bg-amber-50 text-amber-800 border-amber-200">
                      {productsInShelf.length} produk ditemukan
                    </Badge>
                    <div className="text-sm text-muted-foreground">
                      Klik "Tambahkan ke Form" untuk memindahkan produk ke lembar kerja stock opname
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Form stocktake */}
            <Card>
              <CardHeader className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-orange-400/10"></div>
                <div className="relative">
                  <CardTitle>Form Stock Opname</CardTitle>
                  <CardDescription>Masukkan data stok fisik dan verifikasi dengan stok di sistem</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-3 mb-6">
                  <div className="space-y-2">
                    <Label htmlFor="stocktake-date">Tanggal Stock Opname</Label>
                    <Input 
                      id="stocktake-date"
                      type="date"
                      value={stocktakeDate}
                      onChange={(e) => setStocktakeDate(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="stocktake-by">Petugas Stock Opname</Label>
                    <Input 
                      id="stocktake-by"
                      type="text"
                      placeholder="Nama petugas"
                      value={stocktakeBy}
                      onChange={(e) => setStocktakeBy(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex items-end justify-between">
                    <div>
                      <Badge className="mr-2 bg-amber-100 text-amber-800 hover:bg-amber-200">
                        Total: {totalItems} item
                      </Badge>
                      {itemsWithVariance > 0 && (
                        <Badge variant="destructive">
                          Selisih: {itemsWithVariance} item
                        </Badge>
                      )}
                    </div>
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowOnlyVariance(!showOnlyVariance)}
                      className={showOnlyVariance ? "bg-amber-50 border-amber-200 text-amber-800" : ""}
                    >
                      {showOnlyVariance ? "Tampilkan Semua" : "Tampilkan Hanya Selisih"}
                    </Button>
                  </div>
                </div>
                
                {stocktakeItems.length > 0 ? (
                  <div className="border rounded-md overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nama Produk</TableHead>
                          <TableHead>SKU</TableHead>
                          <TableHead>Unit</TableHead>
                          <TableHead>No. Batch</TableHead>
                          <TableHead>Pabrikan</TableHead>
                          <TableHead>Supplier</TableHead>
                          <TableHead>Kadaluarsa</TableHead>
                          <TableHead className="text-right">Stok Sistem</TableHead>
                          <TableHead>Stok Fisik</TableHead>
                          <TableHead className="text-right">Selisih</TableHead>
                          <TableHead className="w-[180px]">Alasan & Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredItems.map((item) => (
                          <TableRow key={item.id} className={item.isManualEntry ? "bg-blue-50/40" : ""}>
                            <TableCell className="font-medium">
                              {item.isManualEntry ? (
                                <Input 
                                  placeholder="Nama produk"
                                  value={item.productName}
                                  onChange={(e) => {
                                    setStocktakeItems(prev => prev.map(i => 
                                      i.id === item.id ? { ...i, productName: e.target.value } : i
                                    ));
                                  }}
                                  className="w-full"
                                />
                              ) : item.productName}
                            </TableCell>
                            <TableCell>
                              {item.isManualEntry ? (
                                <Input 
                                  placeholder="SKU"
                                  value={item.sku}
                                  onChange={(e) => {
                                    setStocktakeItems(prev => prev.map(i => 
                                      i.id === item.id ? { ...i, sku: e.target.value } : i
                                    ));
                                  }}
                                  className="w-full font-mono text-xs"
                                />
                              ) : item.sku}
                            </TableCell>
                            <TableCell>
                              {item.isManualEntry ? (
                                <Input 
                                  placeholder="Unit"
                                  value={item.unit}
                                  onChange={(e) => {
                                    setStocktakeItems(prev => prev.map(i => 
                                      i.id === item.id ? { ...i, unit: e.target.value } : i
                                    ));
                                  }}
                                  className="w-full"
                                />
                              ) : item.unit}
                            </TableCell>
                            <TableCell>
                              {item.isManualEntry ? (
                                <Input 
                                  placeholder="No. Batch"
                                  value={item.batchNumber || ''}
                                  onChange={(e) => {
                                    setStocktakeItems(prev => prev.map(i => 
                                      i.id === item.id ? { ...i, batchNumber: e.target.value } : i
                                    ));
                                  }}
                                  className="w-full"
                                />
                              ) : (
                                <div className="px-2 py-1 text-sm bg-amber-50 border border-amber-100 rounded text-amber-800 font-medium">
                                  {item.batchNumber || '-'}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              {item.isManualEntry ? (
                                <Input 
                                  placeholder="Pabrikan"
                                  value={item.manufacturer || ''}
                                  onChange={(e) => {
                                    setStocktakeItems(prev => prev.map(i => 
                                      i.id === item.id ? { ...i, manufacturer: e.target.value } : i
                                    ));
                                  }}
                                  className="w-full"
                                />
                              ) : (
                                <div className="px-2 py-1 text-sm bg-amber-50 border border-amber-100 rounded text-amber-800 font-medium">
                                  {item.manufacturer || '-'}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              {item.isManualEntry ? (
                                <Input 
                                  placeholder="Supplier"
                                  value={item.supplierName || ''}
                                  onChange={(e) => {
                                    setStocktakeItems(prev => prev.map(i => 
                                      i.id === item.id ? { ...i, supplierName: e.target.value } : i
                                    ));
                                  }}
                                  className="w-full"
                                />
                              ) : (
                                <div className="px-2 py-1 text-sm bg-blue-50 border border-blue-100 rounded text-blue-800 font-medium">
                                  {item.supplierName || '-'}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              {item.isManualEntry ? (
                                <Input 
                                  type="date"
                                  placeholder="Kadaluarsa"
                                  value={item.expiryDate instanceof Date ? item.expiryDate.toISOString().split('T')[0] : ''}
                                  onChange={(e) => {
                                    setStocktakeItems(prev => prev.map(i => 
                                      i.id === item.id ? { ...i, expiryDate: e.target.value ? new Date(e.target.value) : null } : i
                                    ));
                                  }}
                                  className="w-full"
                                />
                              ) : (
                                <div className="px-2 py-1 text-sm bg-amber-50 border border-amber-100 rounded text-amber-800 font-medium">
                                  {item.expiryDate instanceof Date ? item.expiryDate.toLocaleDateString('id-ID', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric'
                                  }) : '-'}
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.isManualEntry ? (
                                <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                                  Produk Baru
                                </Badge>
                              ) : item.systemStock}
                            </TableCell>
                            <TableCell>
                              <Input 
                                type="number" 
                                value={item.physicalStock}
                                onChange={(e) => handleUpdatePhysicalStock(item.id, parseInt(e.target.value))}
                                className="w-20 text-right"
                                min="0"
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              <span className={item.hasVariance ? 'text-red-600 font-medium' : ''}>
                                {item.variance}
                              </span>
                            </TableCell>
                            <TableCell>
                              {item.isManualEntry && (
                                <Badge className="mb-2 bg-blue-100 text-blue-800 border-blue-200">
                                  Produk Temuan Fisik
                                </Badge>
                              )}
                              {(item.hasVariance || item.isManualEntry) && (
                                <div className="flex flex-col gap-2 mb-2">
                                  <div className="w-full">
                                    <Select 
                                      value={item.reasonType ?? ''} 
                                      onValueChange={(value) => handleUpdateReasonType(item.id, value)}
                                    >
                                      <SelectTrigger className="w-full border-amber-200 bg-amber-50/50">
                                        <SelectValue placeholder="Pilih alasan selisih" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectGroup>
                                          <SelectLabel>Alasan Selisih</SelectLabel>
                                          {reasonOptions.map(option => (
                                            <SelectItem key={option.id} value={option.id}>
                                              {option.name}
                                            </SelectItem>
                                          ))}
                                        </SelectGroup>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  {item.reasonType === 'custom' && (
                                    <div className="w-full">
                                      <Input
                                        placeholder="Alasan kustom"
                                        value={item.reason || ''}
                                        onChange={(e) => handleUpdateReason(item.id, e.target.value)}
                                        className="w-full border-amber-200 bg-amber-50/30"
                                      />
                                    </div>
                                  )}
                                </div>
                              )}
                              <div className="flex justify-end">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                >
                                  <FaTrash className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    
                    {/* Tombol tambah produk manual */}
                    <div className="flex justify-center my-4">
                      <Button
                        onClick={handleAddNewProduct}
                        variant="outline"
                        className="border-dashed border-orange-200 hover:bg-gradient-to-r hover:from-red-500/10 hover:to-orange-400/10 hover:border-orange-400 transition-all"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-orange-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Tambah Produk Temuan Fisik
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center border rounded-md bg-muted/20">
                    <FaClipboardCheck className="h-12 w-12 text-muted mb-4" />
                    <h3 className="text-lg font-medium">Belum ada item</h3>
                    <p className="text-sm text-muted-foreground mt-2 max-w-md">
                      Pilih lokasi dan rak penyimpanan, kemudian tambahkan produk ke form stock opname
                    </p>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline">Batalkan</Button>
                <Button 
                  onClick={handleSaveStocktake}
                  disabled={stocktakeItems.length === 0}
                  className="bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500"
                >
                  Simpan Stock Opname
                </Button>
              </CardFooter>
              
              {/* Dialog Konfirmasi Simpan */}
              <Dialog open={showSaveConfirmation} onOpenChange={setShowSaveConfirmation}>
                <DialogContent className="sm:max-w-[500px]">
                  <div className="absolute -right-3 -top-3 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-red-400/40 to-orange-400/40 blur-xl"></div>
                  <div className="absolute -left-5 -bottom-5 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-red-400/40 to-orange-400/40 blur-xl"></div>
                  
                  <DialogHeader className="relative">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-orange-400">
                      <FaClipboardCheck className="h-6 w-6 text-white" />
                    </div>
                    <DialogTitle className="text-center text-xl">Konfirmasi Stock Opname</DialogTitle>
                    <DialogDescription className="text-center">
                      Pastikan semua data stock opname sudah benar sebelum melanjutkan proses penyimpanan.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="grid gap-4 py-4">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="text-md font-medium">Nomor Stock Opname:</div>
                      <div className="flex h-10 w-fit items-center gap-2 rounded-md bg-gradient-to-r from-red-500/20 to-orange-400/20 px-4 font-mono text-lg font-bold">
                        {savedStocktakeId}
                      </div>
                    </div>
                    
                    <div className="rounded-md border bg-muted/30 p-3">
                      <div className="mb-2 font-medium">Ringkasan:</div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>Tanggal:</div>
                        <div className="font-medium">{new Date(stocktakeDate).toLocaleDateString('id-ID')}</div>
                        <div>Petugas:</div>
                        <div className="font-medium">{stocktakeBy}</div>
                        <div>Total Item:</div>
                        <div className="font-medium">{stocktakeItems.length} item</div>
                        <div>Item dengan Selisih:</div>
                        <div className="font-medium text-red-600">{itemsWithVariance} item</div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="stocktake-notes">Catatan (opsional):</Label>
                      <Input
                        id="stocktake-notes"
                        value={stocktakeNotes}
                        onChange={(e) => setStocktakeNotes(e.target.value)}
                        placeholder="Tambahkan catatan jika diperlukan"
                      />
                    </div>
                  </div>
                  
                  <DialogFooter className="flex-col gap-2 sm:flex-row">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowSaveConfirmation(false)}
                      className="w-full sm:w-auto"
                    >
                      Kembali & Periksa
                    </Button>
                    <Button
                      type="button"
                      onClick={confirmSaveStocktake}
                      className="w-full bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500 sm:w-auto"
                    >
                      Ya, Proses Stock Opname
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              {/* Dialog Success */}
              <Dialog open={showSaveSuccess} onOpenChange={setShowSaveSuccess}>
                <DialogContent className={isPreviewMode ? "sm:max-w-[90vw] max-h-[90vh] overflow-y-auto" : "sm:max-w-[500px]"}>
                  {isPreviewMode ? (
                    <>
                      <div className="flex justify-end mb-4 space-x-2">
                        <Button variant="outline" onClick={() => setIsPreviewMode(false)} className="text-sm px-2 h-8">
                          Kembali
                        </Button>
                        <Button variant="outline" onClick={handlePrint} className="text-sm px-2 h-8 border-orange-200 text-orange-700">
                          <FaPrint className="mr-1 h-3 w-3" />
                          Print
                        </Button>
                        <Button variant="outline" onClick={handleExportPDF} className="text-sm px-2 h-8 border-orange-200 text-orange-700">
                          <FaFilePdf className="mr-1 h-3 w-3" />
                          Export PDF
                        </Button>
                      </div>
                      <StockOpnamePaper
                        ref={stocktakePaperRef}
                        stocktakeId={savedStocktakeId}
                        stocktakeDate={new Date(stocktakeDate)}
                        stocktakeBy={stocktakeBy}
                        approvedBy={approvedBy}
                        location={selectedLocation ? (locations[selectedLocation] || selectedLocation) : ""}
                        items={stocktakeItems}
                        notes={stocktakeNotes}
                        pharmacyName={pharmacyName}
                      />
                    </>
                  ) : (
                    <>
                      <div className="absolute -right-3 -top-3 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-green-400/40 to-emerald-400/40 blur-xl"></div>
                      <div className="absolute -left-5 -bottom-5 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-green-400/40 to-emerald-400/40 blur-xl"></div>
                      
                      <DialogHeader className="relative">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <DialogTitle className="text-center text-xl">Stock Opname Berhasil Disimpan</DialogTitle>
                        <DialogDescription className="text-center">
                          Stock Opname dengan nomor <span className="font-mono font-bold">{savedStocktakeId}</span> telah berhasil disimpan.
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="my-4 rounded-md border border-green-200 bg-green-50 p-4 text-center text-green-800">
                        <p className="mb-1 text-sm">Stok sistem akan diperbarui berdasarkan data stok fisik yang telah diinput.</p>
                        <p className="text-xs" suppressHydrationWarning>Waktu: {new Date().toLocaleString('id-ID')}</p>
                      </div>

                      <div className="my-3">
                        <Label htmlFor="approvedBy">Nama Apoteker Penanggung Jawab:</Label>
                        <Input 
                          id="approvedBy" 
                          value={approvedBy} 
                          onChange={(e) => setApprovedBy(e.target.value)}
                          placeholder="Masukkan nama apoteker penanggung jawab"
                          className="mt-1"
                        />
                      </div>
                      
                      <DialogFooter className="flex-col gap-2 sm:flex-row">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-800 sm:w-auto"
                          onClick={() => {
                            setIsPreviewMode(true);
                          }}
                        >
                          <FaPrint className="mr-2 h-4 w-4" />
                          Preview & Print
                        </Button>

                        <Button
                          type="button"
                          className="w-full bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500 sm:w-auto"
                          onClick={() => {
                            setShowSaveSuccess(false);
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Selesai
                        </Button>
                      </DialogFooter>
                    </>
                  )}
                </DialogContent>
              </Dialog>
            </Card>
          </TabsContent>
          
          <TabsContent value="history">
            <Card>
              <CardHeader className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-orange-400/10"></div>
                <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gradient-to-br from-red-400/30 to-orange-400/30 blur-xl"></div>
                <div className="relative">
                  <div className="flex items-center gap-2 mb-1">
                    <CardTitle>Riwayat Stock Opname</CardTitle>
                    {isHistoryLoading && (
                      <div className="flex items-center">
                        <FaSyncAlt className="animate-spin text-red-500 h-4 w-4" />
                      </div>
                    )}
                    {isHistoryFromMock && (
                      <Badge variant="outline" className="rounded-full bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200">
                        <FaInfoCircle className="mr-1 h-3 w-3" />
                        Data Simulasi
                      </Badge>
                    )}
                    {!isHistoryFromMock && !isHistoryLoading && (
                      <Badge variant="outline" className="rounded-full bg-green-100 text-green-800 hover:bg-green-200 border-green-200">
                        <FaCheckCircle className="mr-1 h-3 w-3" />
                        Data Aktual
                      </Badge>
                    )}
                  </div>
                  <CardDescription>Daftar stock opname yang telah dilakukan sebelumnya</CardDescription>
                  {historyApiMessage && (
                    <div className="mt-2 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-md text-orange-800 text-xs">
                      <FaInfoCircle className="inline mr-1 h-3 w-3" />
                      {historyApiMessage}
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {/* Filter Controls */}
                <div className="mb-4 flex flex-col sm:flex-row justify-between gap-4 mt-5">
                  <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                    <Label htmlFor="status-filter" className="whitespace-nowrap">Filter Status:</Label>
                    <Select defaultValue="all" value="all">
                      <SelectTrigger id="status-filter" className="w-full sm:w-[180px] border-orange-200">
                        <SelectValue placeholder="Semua Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Status</SelectItem>
                        <SelectItem value="completed">Selesai</SelectItem>
                        <SelectItem value="investigation">Sedang Investigasi</SelectItem>
                        <SelectItem value="pending">Menunggu</SelectItem>
                        <SelectItem value="cancelled">Dibatalkan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                    <Label htmlFor="date-filter" className="whitespace-nowrap">Periode:</Label>
                    <div className="flex gap-2">
                      <Input 
                        id="date-filter-start"
                        type="date" 
                        className="w-full sm:w-[150px] border-orange-200" 
                        placeholder="Dari Tanggal"
                      />
                      <Input 
                        id="date-filter-end"
                        type="date" 
                        className="w-full sm:w-[150px] border-orange-200" 
                        placeholder="Sampai Tanggal"
                      />
                    </div>
                  </div>
                </div>

                <div className="border rounded-md overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Tanggal</TableHead>
                        <TableHead>Lokasi</TableHead>
                        <TableHead>Petugas</TableHead>
                        <TableHead>Total Item</TableHead>
                        <TableHead>Item Selisih</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Terakhir Diupdate</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stocktakeHistoryData.map((history) => (
                        <TableRow key={history.id} className="group hover:bg-orange-50/50">
                          <TableCell className="font-medium font-mono">{history.id}</TableCell>
                          <TableCell>
                            {history.date.toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                          </TableCell>
                          <TableCell>{history.location}</TableCell>
                          <TableCell>{history.stocktakeBy}</TableCell>
                          <TableCell>{history.totalItems}</TableCell>
                          <TableCell>
                            <Badge variant={history.itemsWithVariance > 0 ? "destructive" : "outline"} className={history.itemsWithVariance > 0 ? "bg-red-100 text-red-800 hover:bg-red-200 border-red-200" : ""}>
                              {history.itemsWithVariance}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={
                                history.status === 'completed' 
                                  ? 'bg-green-100 text-green-800 hover:bg-green-200 border-green-200' 
                                  : history.status === 'investigation'
                                  ? 'bg-purple-100 text-purple-800 hover:bg-purple-200 border-purple-200'
                                  : history.status === 'pending'
                                  ? 'bg-amber-100 text-amber-800 hover:bg-amber-200 border-amber-200'
                                  : 'bg-red-100 text-red-800 hover:bg-red-200 border-red-200'
                              }
                            >
                              {history.status === 'completed' ? 'Selesai' : 
                               history.status === 'investigation' ? 'Sedang Investigasi' :
                               history.status === 'pending' ? 'Menunggu' : 'Dibatalkan'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {history.lastUpdatedBy && history.lastUpdatedAt ? (
                              <div className="text-xs">
                                <div className="font-medium">{history.lastUpdatedBy}</div>
                                <div className="text-gray-500">
                                  {history.lastUpdatedAt.toLocaleDateString('id-ID', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric'
                                  })}
                                </div>
                              </div>
                            ) : '-'}
                          </TableCell>
                          <TableCell>
                            <div className="flex justify-end gap-2">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="outline" size="sm" className="h-8 border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-800 group-hover:border-orange-300">
                                    <FaEllipsisV className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-[200px]">
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedHistoryItem(history);
                                    setShowHistoryDetailDialog(true);
                                  }}>
                                    <FaEye className="mr-2 h-4 w-4" />
                                    <span>Lihat Detail</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedHistoryItem(history);
                                    setIsPreviewMode(true);
                                    setShowHistoryDetailDialog(true);
                                  }}>
                                    <FaFilePdf className="mr-2 h-4 w-4" />
                                    <span>Cetak Dokumen</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuSub>
                                    <DropdownMenuSubTrigger>
                                      <FaExchangeAlt className="mr-2 h-4 w-4" />
                                      <span>Ubah Status</span>
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent className="w-[180px]">
                                      <DropdownMenuItem>
                                        <div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div>
                                        <span>Selesai</span>
                                      </DropdownMenuItem>
                                      <DropdownMenuItem>
                                        <div className="h-2 w-2 rounded-full bg-purple-500 mr-2"></div>
                                        <span>Sedang Investigasi</span>
                                      </DropdownMenuItem>
                                      <DropdownMenuItem>
                                        <div className="h-2 w-2 rounded-full bg-amber-500 mr-2"></div>
                                        <span>Menunggu</span>
                                      </DropdownMenuItem>
                                      <DropdownMenuItem>
                                        <div className="h-2 w-2 rounded-full bg-red-500 mr-2"></div>
                                        <span>Dibatalkan</span>
                                      </DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                  </DropdownMenuSub>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-500">
                    Menampilkan 1-{stocktakeHistoryData.length} dari {stocktakeHistoryData.length} data
                  </div>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-orange-200">
                      <FaChevronLeft className="h-3 w-3" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0 bg-orange-50 border-orange-300">
                      1
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-orange-200">
                      <FaChevronRight className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </InventoryLayout>
  );
};

export default StocktakePage;
