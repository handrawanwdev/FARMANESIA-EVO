import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  FaExclamationTriangle, FaPlus, FaInfoCircle, FaSearch
} from 'react-icons/fa';
import { Product } from '@/modules/inventory/types';
import axios from 'axios';

// Interface for defect items
export interface DefectItem extends Product {
  reason: string;
  requestDate: Date;
  priority: 'low' | 'medium' | 'high';
  requestedBy: string;
  status: 'pending' | 'approved' | 'rejected';
}

// Mock data for defect items
export const mockDefectItems: DefectItem[] = [
  {
    id: '1',
    name: 'Paracetamol 500mg',
    sku: 'MED001',
    categoryId: '1',
    unit: 'Tablet',
    minStock: 150,
    description: 'Obat pereda nyeri dan demam',
    purchasePrice: 1200,
    sellingPrice: 1500,
    dateAdded: new Date('2024-03-10'),
    reason: 'Stok rendah, penggunaan meningkat di bulan ini',
    requestDate: new Date('2025-03-28'),
    priority: 'high',
    requestedBy: 'Adi Santoso',
    status: 'pending'
  },
  {
    id: '2',
    name: 'Amoxicillin 500mg',
    sku: 'MED002',
    categoryId: '1',
    unit: 'Kaplet',
    minStock: 100,
    description: 'Antibiotik untuk infeksi bakteri',
    purchasePrice: 2500,
    sellingPrice: 3000,
    dateAdded: new Date('2024-02-15'),
    reason: 'Cacat pada kemasan, sebagian produk tidak dapat dijual',
    requestDate: new Date('2025-03-27'),
    priority: 'medium',
    requestedBy: 'Budi Hartono',
    status: 'pending'
  },
  {
    id: '3',
    name: 'Vitamin C 1000mg',
    sku: 'VIT001',
    categoryId: '4',
    unit: 'Tablet',
    minStock: 80,
    description: 'Suplemen vitamin',
    purchasePrice: 1800,
    sellingPrice: 2200,
    dateAdded: new Date('2024-01-20'),
    reason: 'Stok rendah, permintaan tinggi',
    requestDate: new Date('2025-03-26'),
    priority: 'high',
    requestedBy: 'Citra Dewi',
    status: 'pending'
  },
  {
    id: '4',
    name: 'Loratadine 10mg',
    sku: 'MED003',
    categoryId: '1',
    unit: 'Tablet',
    minStock: 70,
    description: 'Antihistamin untuk alergi',
    purchasePrice: 1500,
    sellingPrice: 1900,
    dateAdded: new Date('2024-03-05'),
    reason: 'Produk rusak dalam penyimpanan',
    requestDate: new Date('2025-03-30'),
    priority: 'medium',
    requestedBy: 'Dian Permata',
    status: 'pending'
  },
  {
    id: '5',
    name: 'Metformin 500mg',
    sku: 'MED004',
    categoryId: '1',
    unit: 'Tablet',
    minStock: 120,
    description: 'Obat diabetes',
    purchasePrice: 2000,
    sellingPrice: 2400,
    dateAdded: new Date('2024-02-10'),
    reason: 'Stok rendah, kebutuhan rutin pasien',
    requestDate: new Date('2025-03-25'),
    priority: 'high',
    requestedBy: 'Eko Prasetyo',
    status: 'pending'
  }
];

// Function to format date
const formatDate = (date: Date): string => {
  return new Date(date).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

// Component definition
interface DefectaListProps {
  onDragStart?: (e: React.DragEvent<HTMLTableRowElement>, item: DefectItem) => void;
  onAddItemToPO?: (item: DefectItem) => void;
}

export default function DefectaList({ onDragStart, onAddItemToPO }: DefectaListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [defectaItems, setDefectaItems] = useState<DefectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    // Fetch defecta items from API
    const fetchDefectaItems = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Make API call to get defecta items
        const response = await axios.get('/api/purchasing/defecta');
        
        // Transform API data to match component's expected format
        const apiData = response.data.items || response.data; // Handle both formats
        const formattedData = apiData.map((item: any) => ({
          id: item.id,
          name: item.productName,
          sku: item.sku || item.productId, // Use SKU if available, fallback to productId
          categoryId: item.category || '1', // Use category if available
          unit: item.unit || 'Unit',
          minStock: item.minimumStock || item.reorderPoint,
          description: item.reason || '',
          purchasePrice: item.lastPurchasePrice || 0,
          sellingPrice: item.price || 0,
          dateAdded: new Date(),
          reason: item.reason || `Stock below minimum (${item.currentStock}/${item.minimumStock || item.reorderPoint})`,
          requestDate: new Date(item.createdAt),
          priority: item.priority || 'medium',
          requestedBy: 'System',
          status: item.status || 'pending',
          // Additional fields for better integration
          currentStock: item.currentStock,
          supplier: item.supplier,
          location: item.location,
          expiry: item.expiry
        }));
        
        setDefectaItems(formattedData);
      } catch (error) {
        console.error('Error fetching defecta items:', error);
        setError('Failed to load defecta items. Please try again later.');
        // Fallback to mock data if API fails
        setDefectaItems(mockDefectItems);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDefectaItems();
  }, []);
  
  // Filtered items based on search term
  const filteredItems = useMemo(() => {
    if (!searchTerm) return defectaItems;
    
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    return defectaItems.filter(item => 
      item.name.toLowerCase().includes(lowerCaseSearchTerm) || 
      (item.sku?.toLowerCase() || '').includes(lowerCaseSearchTerm) ||
      item.reason.toLowerCase().includes(lowerCaseSearchTerm)
    );
  }, [searchTerm, defectaItems]);
  
  const priorityColors = {
    high: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200' },
    medium: { bg: 'bg-orange-100', text: 'text-orange-600', border: 'border-orange-200' },
    low: { bg: 'bg-amber-100', text: 'text-amber-600', border: 'border-amber-200' }
  };

  return (
    <Card className="shadow-md border-red-100 overflow-hidden relative">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-red-50 rounded-bl-full opacity-70"></div>
      <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-red-100 to-transparent rounded-tr-full opacity-70"></div>
      
      {/* Card header with gradient */}
      <CardHeader className="relative z-10 py-4 border-b border-red-100 bg-white">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-sm">
              <FaExclamationTriangle className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-800">Daftar Defecta</CardTitle>
              <p className="text-xs text-gray-500 mt-0.5">Item yang perlu dipesan kembali</p>
            </div>
          </div>
          <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-3 py-1">
            {defectaItems.length} Item
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0 relative z-10">
        {/* Search bar - redesigned with red-orange scheme */}
        <div className="p-4 border-b border-red-100">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="h-4 w-4 text-red-400" />
            </div>
            <input
              type="text"
              placeholder="Cari item defecta berdasarkan nama atau SKU..."
              className="block w-full pl-10 pr-3 py-2.5 border border-red-100 rounded-lg text-sm placeholder-gray-400 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all duration-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 rounded-full text-gray-400 hover:text-red-500"
                  onClick={() => setSearchTerm('')}
                >
                  <span className="sr-only">Clear search</span>
                  &#10005;
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {/* Table of defect items - enhanced styling */}
        <div className="overflow-auto max-h-[360px] scrollbar-thin scrollbar-thumb-red-200 scrollbar-track-red-50">
          <Table>
            <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50 sticky top-0 z-10">
              <TableRow className="border-b-0">
                <TableHead className="w-[180px] text-red-700 font-semibold">Nama Produk</TableHead>
                <TableHead className="text-red-700 font-semibold">SKU</TableHead>
                <TableHead className="text-red-700 font-semibold">Prioritas</TableHead>
                <TableHead className="text-red-700 font-semibold">Tanggal</TableHead>
                <TableHead className="text-red-700 font-semibold">Status</TableHead>
                <TableHead className="text-red-700 font-semibold text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-r from-red-500/10 to-orange-500/10 flex items-center justify-center mb-3 animate-pulse">
                        <div className="h-5 w-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <p className="text-sm text-gray-600">Memuat data defecta...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mb-3 shadow-sm">
                        <FaExclamationTriangle className="h-5 w-5 text-red-500" />
                      </div>
                      <p className="text-sm font-medium text-red-700 mb-1">{error}</p>
                      <p className="text-xs text-gray-500">Silakan coba muat ulang halaman</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-r from-red-100 to-orange-100 flex items-center justify-center mb-3 shadow-sm">
                        <FaInfoCircle className="h-5 w-5 text-red-500" />
                      </div>
                      <p className="text-sm font-medium text-gray-700 mb-1">{searchTerm ? 'Tidak ada item defecta yang sesuai dengan pencarian' : 'Tidak ada item defecta saat ini'}</p>
                      {searchTerm && <p className="text-xs text-gray-500">Coba gunakan kata kunci yang berbeda</p>}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => (
                  <TableRow 
                    key={item.id}
                    draggable={!!onDragStart}
                    onDragStart={onDragStart ? (e) => onDragStart(e, item) : undefined}
                    className={`hover:bg-red-50 cursor-pointer transition-colors duration-150 ${onDragStart ? 'hover:shadow-md group' : ''}`}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center">
                        <span className="text-red-800">{item.name}</span>
                        {item.priority === 'high' && <span className="ml-2 w-1.5 h-1.5 rounded-full bg-red-500"></span>}
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600 text-sm">{item.sku}</TableCell>
                    <TableCell>
                      <Badge 
                        className={`${priorityColors[item.priority].bg} ${priorityColors[item.priority].text} border ${priorityColors[item.priority].border} px-2.5 py-0.5 text-xs font-medium rounded-full`}
                      >
                        {item.priority === 'high' ? 'Tinggi' : item.priority === 'medium' ? 'Sedang' : 'Rendah'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">{formatDate(item.requestDate)}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${item.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                                 item.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' : 
                                 'bg-red-50 text-red-700 border-red-200'}`}
                      >
                        {item.status === 'pending' ? 'Menunggu' : 
                         item.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {onAddItemToPO && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="text-xs h-8 bg-gradient-to-r from-red-50 to-orange-50 text-red-700 border-red-200 hover:from-red-100 hover:to-orange-100 hover:border-red-300 group-hover:shadow-sm transition-all duration-200"
                          onClick={() => onAddItemToPO(item)}
                        >
                          <FaPlus className="h-3 w-3 mr-1" /> Tambahkan ke PO
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Dragging instruction */}
        <div className="p-3 bg-gradient-to-r from-red-50 to-orange-50 border-t border-red-100/50 flex items-center justify-center text-sm">
          <div className="rounded-full bg-gradient-to-r from-red-500/10 to-orange-500/10 p-1 mr-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-red-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
            </svg>
          </div>
          <span className="text-gray-600">Tarik item ke formulir pesanan untuk menambahkannya</span>
        </div>
      </CardContent>
    </Card>
  );
};
