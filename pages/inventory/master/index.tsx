import React, { useState, useEffect, useMemo } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import axios from 'axios';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useInventoryContext } from '@/modules/inventory/context/inventory-context';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useRouter } from 'next/router';
import { Loader, PlusCircle, Search, Filter, RefreshCcw, Edit, Trash2, Clipboard, CheckCircle, Copy, Layers } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertCircle } from 'lucide-react';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaTags, 
  FaBuilding, 
  FaBoxes, 
  FaTablets, 
  FaMoneyBillWave, 
  FaTruck, 
  FaSearch, 
  FaCircle,
  FaCapsules,
  FaLayerGroup,
  FaFilter,
  FaFileExcel,
  FaFilePdf,
  FaFileCsv,
  FaDownload,
  FaUpload
} from 'react-icons/fa';

// Import components that were on the products page
import CategoryManager from '@/modules/inventory/components/CategoryManager';
import ProductFormManager from '@/modules/inventory/components/ProductFormManager';
import PriceGroupManager from '@/modules/inventory/components/PriceGroupManager';
import SupplierManager from '@/modules/inventory/components/SupplierManager';
import ProductTypeManager from '@/modules/inventory/components/ProductTypeManager';
import { mockCategories, mockSuppliers, mockManufacturers } from '@/modules/inventory/types';

// Buat komponen DashboardLayout sebagai pengganti Layout yang lama
const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <Layout>
      {children}
    </Layout>
  );
};

// Interface untuk kategori produk
interface Category {
  id: string;
  name: string;
  description?: string;
  color?: string;
  productCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk lokasi produk
interface Location {
  id: string;
  name: string;
  description?: string;
  productCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk tata letak produk
interface ProductLayout {
  id: string;
  name: string;
  description?: string;
  productCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk rak/posisi
interface ShelfPosition {
  id: string;
  code: string;          // Kode rak/posisi (contoh: A01, B02)
  shelfName: string;     // Nama rak (contoh: Rak A)
  level: number;         // Level/tingkat rak (1, 2, 3, dst)
  section: string;       // Bagian (depan, tengah, belakang)
  capacity: number;      // Kapasitas maksimum item
  currentOccupancy: number; // Jumlah item saat ini
  productCount: number;  // Jumlah jenis produk
  description?: string;  // Deskripsi tambahan
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk bentuk sediaan obat
interface DosageForm {
  id: string;
  name: string;
  description?: string;
  productCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk grup harga
interface PriceGroup {
  id: string;
  name: string;
  marginPercentage: number;
  description?: string;
  productCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk supplier
interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  productCount: number;
}

// Interface untuk props halaman
interface MasterCategoryProps {}

// Data contoh untuk kategori produk
const mockCategories: Category[] = [
  { id: '1', name: 'Analgesik', description: 'Obat pereda nyeri', color: 'red', productCount: 15, createdAt: new Date('2025-01-10'), updatedAt: new Date('2025-03-15') },
  { id: '2', name: 'Antibiotik', description: 'Obat untuk infeksi bakteri', color: 'blue', productCount: 23, createdAt: new Date('2025-01-15'), updatedAt: new Date('2025-04-10') },
  { id: '3', name: 'Antasida', description: 'Obat untuk sakit maag', color: 'green', productCount: 8, createdAt: new Date('2025-02-05'), updatedAt: new Date('2025-04-15') },
  { id: '4', name: 'Vitamin', description: 'Suplemen vitamin', color: 'orange', productCount: 32, createdAt: new Date('2025-02-10'), updatedAt: new Date('2025-03-20') },
  { id: '5', name: 'Antihistamin', description: 'Obat alergi', color: 'purple', productCount: 12, createdAt: new Date('2025-02-12'), updatedAt: new Date('2025-04-05') },
  { id: '6', name: 'Kortikosteroid', description: 'Obat anti-inflamasi', color: 'yellow', productCount: 9, createdAt: new Date('2025-03-01'), updatedAt: new Date('2025-04-22') },
  { id: '7', name: 'Kardiovaskular', description: 'Obat jantung dan pembuluh darah', color: 'pink', productCount: 17, createdAt: new Date('2025-03-10'), updatedAt: new Date('2025-05-01') },
];

// Data sampel untuk rak/posisi
const mockShelfPositions: ShelfPosition[] = [
  { 
    id: '1', 
    code: 'A01', 
    shelfName: 'Rak A', 
    level: 1, 
    section: 'Depan', 
    capacity: 100, 
    currentOccupancy: 65, 
    productCount: 12,
    description: 'Rak untuk obat-obatan keras', 
    createdAt: new Date('2025-01-15'), 
    updatedAt: new Date('2025-03-20') 
  },
  { 
    id: '2', 
    code: 'A02', 
    shelfName: 'Rak A', 
    level: 2, 
    section: 'Depan', 
    capacity: 100, 
    currentOccupancy: 45, 
    productCount: 8,
    description: 'Rak untuk vitamin dan suplemen', 
    createdAt: new Date('2025-01-18'), 
    updatedAt: new Date('2025-03-22') 
  },
  { 
    id: '3', 
    code: 'B01', 
    shelfName: 'Rak B', 
    level: 1, 
    section: 'Tengah', 
    capacity: 80, 
    currentOccupancy: 35, 
    productCount: 5,
    description: 'Rak untuk obat resep', 
    createdAt: new Date('2025-02-10'), 
    updatedAt: new Date('2025-04-05') 
  },
  { 
    id: '4', 
    code: 'C03', 
    shelfName: 'Rak C', 
    level: 3, 
    section: 'Belakang', 
    capacity: 120, 
    currentOccupancy: 90, 
    productCount: 15,
    description: 'Rak untuk produk kecantikan', 
    createdAt: new Date('2025-02-15'), 
    updatedAt: new Date('2025-04-10') 
  },
  { 
    id: '5', 
    code: 'D02', 
    shelfName: 'Rak D', 
    level: 2, 
    section: 'Khusus', 
    capacity: 50, 
    currentOccupancy: 20, 
    productCount: 3,
    description: 'Rak untuk obat bersyarat', 
    createdAt: new Date('2025-03-01'), 
    updatedAt: new Date('2025-04-15') 
  },
];

const MasterInventoryPage: NextPage<MasterCategoryProps> = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('kategori');
  
  // State untuk pengelolaan kategori
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [isAddCategoryDialogOpen, setIsAddCategoryDialogOpen] = useState(false);
  const [isEditCategoryDialogOpen, setIsEditCategoryDialogOpen] = useState(false);
  const [isDeleteCategoryAlertOpen, setIsDeleteCategoryAlertOpen] = useState(false);
  const [categorySearchTerm, setCategorySearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [newCategory, setNewCategory] = useState<Omit<Category, 'id' | 'productCount' | 'createdAt' | 'updatedAt'>>({ 
    name: '', 
    description: '',
    color: 'gray'
  });
  
  // Filtered categories berdasarkan pencarian
  const filteredCategories = useMemo(() => {
    return categories.filter(category => 
      category.name.toLowerCase().includes(categorySearchTerm.toLowerCase()) ||
      (category.description?.toLowerCase() || '').includes(categorySearchTerm.toLowerCase())
    );
  }, [categories, categorySearchTerm]);
  
  // State untuk pengelolaan rak/posisi
  const [shelfPositions, setShelfPositions] = useState<ShelfPosition[]>(mockShelfPositions);
  const [isAddShelfDialogOpen, setIsAddShelfDialogOpen] = useState(false);
  const [isEditShelfDialogOpen, setIsEditShelfDialogOpen] = useState(false);
  const [isDeleteShelfAlertOpen, setIsDeleteShelfAlertOpen] = useState(false);
  const [shelfSearchTerm, setShelfSearchTerm] = useState('');
  const [selectedShelfPosition, setSelectedShelfPosition] = useState<ShelfPosition | null>(null);
  const [newShelfPosition, setNewShelfPosition] = useState<Omit<ShelfPosition, 'id' | 'productCount' | 'createdAt' | 'updatedAt'>>({ 
    code: '', 
    shelfName: '',
    level: 1,
    section: 'Depan',
    capacity: 100,
    currentOccupancy: 0,
    description: ''
  });
  
  // State untuk API status
  const [isShelfLoading, setIsShelfLoading] = useState(false);
  const [isShelfFromMock, setIsShelfFromMock] = useState(true);
  const [shelfApiMessage, setShelfApiMessage] = useState<string | null>(null);
  
  // State untuk bentuk sediaan obat
  const [dosageForms, setDosageForms] = useState<DosageForm[]>([]);
  const [isDosageFormLoading, setIsDosageFormLoading] = useState(false);
  const [newDosageForm, setNewDosageForm] = useState<DosageForm>({ id: '', name: '', description: '', productCount: 0 });
  const [isAddDosageFormDialogOpen, setIsAddDosageFormDialogOpen] = useState(false);
  const [isEditDosageFormDialogOpen, setIsEditDosageFormDialogOpen] = useState(false);
  const [isDeleteDosageFormAlertOpen, setIsDeleteDosageFormAlertOpen] = useState(false);
  const [selectedDosageForm, setSelectedDosageForm] = useState<DosageForm | null>(null);
  const [dosageFormSearchTerm, setDosageFormSearchTerm] = useState('');
  const [isDosageFormFromMock, setIsDosageFormFromMock] = useState(false);
  const [dosageFormApiMessage, setDosageFormApiMessage] = useState('');
  
  // Filtered dosage forms berdasarkan pencarian
  const filteredDosageForms = useMemo(() => {
    return dosageForms.filter(dosageForm => 
      dosageForm.name.toLowerCase().includes(dosageFormSearchTerm.toLowerCase()) ||
      (dosageForm.description?.toLowerCase() || '').includes(dosageFormSearchTerm.toLowerCase())
    );
  }, [dosageForms, dosageFormSearchTerm]);
  
  // State untuk grup harga
  const [priceGroups, setPriceGroups] = useState<PriceGroup[]>([]);
  const [isPriceGroupLoading, setIsPriceGroupLoading] = useState(false);
  const [newPriceGroup, setNewPriceGroup] = useState<PriceGroup>({ id: '', name: '', marginPercentage: 0, productCount: 0 });
  const [isAddPriceGroupDialogOpen, setIsAddPriceGroupDialogOpen] = useState(false);
  const [isEditPriceGroupDialogOpen, setIsEditPriceGroupDialogOpen] = useState(false);
  const [isDeletePriceGroupAlertOpen, setIsDeletePriceGroupAlertOpen] = useState(false);
  const [selectedPriceGroup, setSelectedPriceGroup] = useState<PriceGroup | null>(null);
  const [priceGroupSearchTerm, setPriceGroupSearchTerm] = useState('');
  const [isPriceGroupFromMock, setIsPriceGroupFromMock] = useState(false);
  const [priceGroupApiMessage, setPriceGroupApiMessage] = useState('');
  
  // Fungsi pencarian rak/posisi
  const filteredShelfPositions = shelfPositions.filter(shelf =>
    shelf.code.toLowerCase().includes(shelfSearchTerm.toLowerCase()) ||
    shelf.shelfName.toLowerCase().includes(shelfSearchTerm.toLowerCase()) ||
    (shelf.description && shelf.description.toLowerCase().includes(shelfSearchTerm.toLowerCase()))
  );
  
  // Fungsi pencarian grup harga
  const filteredPriceGroups = useMemo(() => {
    return priceGroups.filter(priceGroup => 
      priceGroup.name.toLowerCase().includes(priceGroupSearchTerm.toLowerCase()) ||
      (priceGroup.description?.toLowerCase() || '').includes(priceGroupSearchTerm.toLowerCase())
    );
  }, [priceGroups, priceGroupSearchTerm]);
  
  // useEffect untuk mengambil data rak/posisi dari API
  useEffect(() => {
    fetchShelfPositions();
    fetchDosageForms();
    fetchPriceGroups();
  }, []);

  // Fungsi untuk mengambil data rak/posisi dari API
  const fetchShelfPositions = async () => {
    console.log('Mencoba mengambil data rak/posisi...');
    setIsShelfLoading(true);
    try {
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await axios.get('/api/inventory/shelf-positions', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Response API rak/posisi:', response.data);
      
      if (response.data.success) {
        console.log('Data rak/posisi berhasil diambil:', response.data.data);
        setShelfPositions(response.data.data);
        setIsShelfFromMock(response.data.isFromMock || false);
        setShelfApiMessage(response.data.message || null);
      } else {
        console.warn('API response success=false:', response.data);
        // Tetap gunakan data mock jika API tidak sukses
        setIsShelfFromMock(true);
        setShelfApiMessage('Respons API tidak sukses, menggunakan data sementara');
      }
    } catch (error) {
      console.error('Error fetching shelf positions:', error);
      // Data mock tetap digunakan jika terjadi error
      setIsShelfFromMock(true);
      setShelfApiMessage('Gagal terhubung ke server, menggunakan data sementara');
    } finally {
      setIsShelfLoading(false);
      console.log('State shelfPositions setelah fetch:', shelfPositions);
    }
  };
  
  // Fungsi untuk mengambil data bentuk sediaan dari API
  const fetchDosageForms = async () => {
    console.log('Mencoba mengambil data bentuk sediaan...');
    setIsDosageFormLoading(true);
    try {
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await axios.get('/api/inventory/dosage-forms', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Response API bentuk sediaan:', response.data);
      
      if (response.data.success) {
        console.log('Data bentuk sediaan berhasil diambil:', response.data.data);
        setDosageForms(response.data.data);
        setIsDosageFormFromMock(response.data.isFromMock || false);
        setDosageFormApiMessage(response.data.message || null);
      } else {
        console.warn('API response success=false:', response.data);
        // Tetap gunakan data mock jika API tidak sukses
        setIsDosageFormFromMock(true);
        setDosageFormApiMessage('Respons API tidak sukses, menggunakan data sementara');
      }
    } catch (error) {
      console.error('Error fetching dosage forms:', error);
      // Data mock tetap digunakan jika terjadi error
      setIsDosageFormFromMock(true);
      setDosageFormApiMessage('Gagal terhubung ke server, menggunakan data sementara');
    } finally {
      setIsDosageFormLoading(false);
      console.log('State dosageForms setelah fetch:', dosageForms);
    }
  };
  
  // Fungsi untuk menambah rak/posisi baru
  const handleAddShelfPosition = async () => {
    if (!newShelfPosition.code.trim() || !newShelfPosition.shelfName.trim()) {
      toast({
        title: "Error",
        description: "Kode dan nama rak wajib diisi",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsShelfLoading(true);
      console.log('Mengirim data rak/posisi baru:', newShelfPosition);
      const response = await axios.post('/api/inventory/shelf-positions', newShelfPosition);
      console.log('Respons API penambahan rak/posisi:', response.data);
      
      if (response.data.success) {
        toast({
          title: "Berhasil",
          description: "Rak/posisi berhasil ditambahkan",
        });
        setIsAddShelfDialogOpen(false);
        await fetchShelfPositions(); // Tunggu hingga data direfresh
        console.log('Data rak setelah penambahan:', shelfPositions);
        
        // Reset form
        setNewShelfPosition({ 
          code: '', 
          shelfName: '',
          level: 1,
          section: 'Depan',
          capacity: 100,
          currentOccupancy: 0,
          description: ''
        });
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Gagal menambahkan rak/posisi",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error adding shelf position:", error);
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat menambahkan rak/posisi",
        variant: "destructive"
      });
      
      // Jika API error, tambahkan ke state lokal untuk UI
      if (process.env.NODE_ENV === 'development') {
        console.log('Menambahkan data rak secara lokal (fallback mode)...');
        // Calculate new ID safely with a default if the array is empty
        const newId = shelfPositions.length > 0 
          ? (Math.max(...shelfPositions.map(s => parseInt(s.id) || 0)) + 1).toString()
          : "1";
          
        const newShelf = {
          ...newShelfPosition,
          id: newId,
          productCount: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        // Update state dengan cara yang benar untuk memastikan re-render
        setShelfPositions(prevPositions => [newShelf, ...prevPositions]);
        setIsAddShelfDialogOpen(false);
        
        toast({
          title: "Info",
          description: "Data ditambahkan secara lokal (mode development)",
        });
        
        // Reset form
        setNewShelfPosition({ 
          code: '', 
          shelfName: '',
          level: 1,
          section: 'Depan',
          capacity: 100,
          currentOccupancy: 0,
          description: ''
        });
        
        console.log('Data rak setelah penambahan lokal:', newShelf);
      }
    } finally {
      setIsShelfLoading(false);
    }
  };
  
  // Fungsi untuk memulai proses edit rak/posisi
  const handleEditShelfStart = (shelf: ShelfPosition) => {
    setSelectedShelfPosition(shelf);
    setNewShelfPosition({ 
      code: shelf.code, 
      shelfName: shelf.shelfName,
      level: shelf.level,
      section: shelf.section,
      capacity: shelf.capacity,
      currentOccupancy: shelf.currentOccupancy,
      description: shelf.description || ''
    });
    setIsEditShelfDialogOpen(true);
  };
  
  // Fungsi untuk menyelesaikan edit rak/posisi
  const handleEditShelfPosition = async () => {
    if (!selectedShelfPosition) return;
    if (!newShelfPosition.code.trim() || !newShelfPosition.shelfName.trim()) {
      toast({
        title: "Error",
        description: "Kode dan nama rak wajib diisi",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsShelfLoading(true);
      console.log('Mengirim update data rak/posisi:', { id: selectedShelfPosition.id, ...newShelfPosition });
      
      // Panggil API untuk update rak/posisi
      const response = await axios.put('/api/inventory/shelf-positions', {
        id: selectedShelfPosition.id,
        ...newShelfPosition
      });
      
      console.log('Respons API update rak/posisi:', response.data);
      
      if (response.data.success) {
        // Update state dengan data dari API
        const updatedShelfPositions = shelfPositions.map(shelf => {
          if (shelf.id === selectedShelfPosition.id) {
            return response.data.data;
          }
          return shelf;
        });
        
        console.log('Data rak setelah update:', updatedShelfPositions);
        setShelfPositions(updatedShelfPositions);
        setIsShelfFromMock(response.data.isFromMock || false);
        setShelfApiMessage(response.data.message || null);
        
        // Reset form
        setSelectedShelfPosition(null);
        setNewShelfPosition({ 
          code: '', 
          shelfName: '',
          level: 1,
          section: 'Depan',
          capacity: 100,
          currentOccupancy: 0,
          description: ''
        });
        
        setIsEditShelfDialogOpen(false);
        
        toast({
          title: "Berhasil",
          description: `Rak/posisi ${response.data.data.code} berhasil diperbarui`,
        });
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Gagal memperbarui rak/posisi",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error updating shelf position:', error);
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat memperbarui rak/posisi",
        variant: "destructive"
      });
      
      // Fallback ke cara lama jika API gagal (hanya di mode development)
      if (process.env.NODE_ENV === 'development') {
        console.log('Memperbarui data rak secara lokal (fallback mode)...');
        
        const updatedShelfPositions = shelfPositions.map(shelf => {
          if (shelf.id === selectedShelfPosition.id) {
            const updatedShelf = {
              ...shelf,
              code: newShelfPosition.code,
              shelfName: newShelfPosition.shelfName,
              level: newShelfPosition.level,
              section: newShelfPosition.section,
              capacity: newShelfPosition.capacity,
              currentOccupancy: newShelfPosition.currentOccupancy,
              description: newShelfPosition.description,
              updatedAt: new Date()
            };
            console.log('Shelf yang diupdate:', updatedShelf);
            return updatedShelf;
          }
          return shelf;
        });
        
        setShelfPositions(updatedShelfPositions);
        setSelectedShelfPosition(null);
        setNewShelfPosition({ 
          code: '', 
          shelfName: '',
          level: 1,
          section: 'Depan',
          capacity: 100,
          currentOccupancy: 0,
          description: ''
        });
        setIsEditShelfDialogOpen(false);
        setIsShelfFromMock(true);
        
        toast({
          title: "Info",
          description: `Data diperbarui secara lokal (mode development)`,
        });
      }
    } finally {
      setIsShelfLoading(false);
    }
  };
  
  // Fungsi untuk memulai proses hapus rak/posisi
  const handleDeleteShelfStart = (shelf: ShelfPosition) => {
    setSelectedShelfPosition(shelf);
    setIsDeleteShelfAlertOpen(true);
  };
  
  // Fungsi untuk menyelesaikan hapus rak/posisi
  const handleDeleteShelfPosition = async () => {
    if (!selectedShelfPosition) return;
    
    try {
      setIsShelfLoading(true);
      console.log('Menghapus rak/posisi dengan ID:', selectedShelfPosition.id);
      
      // Panggil API untuk hapus rak/posisi
      const response = await axios.delete(`/api/inventory/shelf-positions?id=${selectedShelfPosition.id}`);
      console.log('Respons API hapus rak/posisi:', response.data);
      
      if (response.data.success) {
        // Update state dengan menghapus item
        const updatedShelfPositions = shelfPositions.filter(shelf => shelf.id !== selectedShelfPosition.id);
        console.log('Data rak setelah penghapusan:', updatedShelfPositions);
        
        setShelfPositions(updatedShelfPositions);
        setIsShelfFromMock(response.data.isFromMock || false);
        setShelfApiMessage(response.data.message || null);
        
        setSelectedShelfPosition(null);
        setIsDeleteShelfAlertOpen(false);
        
        toast({
          title: "Berhasil",
          description: "Rak/posisi berhasil dihapus",
        });
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Gagal menghapus rak/posisi",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error deleting shelf position:', error);
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat menghapus rak/posisi",
        variant: "destructive"
      });
      
      // Fallback ke cara lama jika API gagal (hanya di mode development)
      if (process.env.NODE_ENV === 'development') {
        console.log('Menghapus data rak secara lokal (fallback mode)...');
        const updatedShelfPositions = shelfPositions.filter(shelf => shelf.id !== selectedShelfPosition.id);
        console.log('Rak yang dihapus:', selectedShelfPosition.id);
        console.log('Data rak setelah penghapusan lokal:', updatedShelfPositions);
        
        setShelfPositions(updatedShelfPositions);
        setSelectedShelfPosition(null);
        setIsDeleteShelfAlertOpen(false);
        setIsShelfFromMock(true);
        
        toast({
          title: "Info",
          description: "Data dihapus secara lokal (mode development)",
        });
      }
    } finally {
      setIsShelfLoading(false);
    }
  };
  
  // Fetch price groups from API
  const fetchPriceGroups = async () => {
    console.log('Mencoba mengambil data group harga...');
    setIsPriceGroupLoading(true);
    try {
      // Gunakan AbortController untuk timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await axios.get('/api/inventory/price-groups', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Response API group harga:', response.data);
      
      if (response.data.success) {
        console.log('Data group harga berhasil diambil:', response.data.data);
        setPriceGroups(response.data.data);
        setIsPriceGroupFromMock(response.data.isFromMock || false);
        setPriceGroupApiMessage(response.data.message || null);
      } else {
        console.warn('API response success=false:', response.data);
        // Tetap gunakan data mock jika API tidak sukses
        setIsPriceGroupFromMock(true);
        setPriceGroupApiMessage('Respons API tidak sukses, menggunakan data sementara');
      }
    } catch (error) {
      console.error('Error fetching price groups:', error);
      // Data mock tetap digunakan jika terjadi error
      setIsPriceGroupFromMock(true);
      setPriceGroupApiMessage('Gagal terhubung ke server, menggunakan data sementara');
    } finally {
      setIsPriceGroupLoading(false);
      console.log('State priceGroups setelah fetch:', priceGroups);
    }
  };
  
  // Add a new dosage form
  const handleAddDosageForm = async () => {
    try {
      setIsDosageFormLoading(true);
      const response = await axios.post('/api/inventory/dosage-forms', newDosageForm);
      
      // Add to list and reset form
      setDosageForms([response.data.data, ...dosageForms]);
      setNewDosageForm({ id: '', name: '', description: '', productCount: 0 });
      setIsAddDosageFormDialogOpen(false);
      
      toast({
        title: 'Sukses',
        description: 'Bentuk sediaan berhasil ditambahkan',
      });
      
      // Refresh list
      fetchDosageForms();
    } catch (error) {
      console.error('Error adding dosage form:', error);
      toast({
        title: 'Error',
        description: 'Gagal menambahkan bentuk sediaan',
        variant: 'destructive',
      });
    } finally {
      setIsDosageFormLoading(false);
    }
  };
  
  // Update a dosage form
  const handleEditDosageForm = async () => {
    try {
      setIsDosageFormLoading(true);
      await axios.put('/api/inventory/dosage-forms', newDosageForm);
      
      // Update list and close dialog
      setIsEditDosageFormDialogOpen(false);
      
      toast({
        title: 'Sukses',
        description: 'Bentuk sediaan berhasil diperbarui',
      });
      
      // Refresh list
      fetchDosageForms();
    } catch (error) {
      console.error('Error updating dosage form:', error);
      toast({
        title: 'Error',
        description: 'Gagal memperbarui bentuk sediaan',
        variant: 'destructive',
      });
    } finally {
      setIsDosageFormLoading(false);
    }
  };
  
  // Delete a dosage form
  const handleDeleteDosageForm = async () => {
    if (!selectedDosageForm) return;
    
    try {
      setIsDosageFormLoading(true);
      await axios.delete(`/api/inventory/dosage-forms?id=${selectedDosageForm.id}`);
      
      // Update list and close dialog
      setIsDeleteDosageFormAlertOpen(false);
      
      toast({
        title: 'Sukses',
        description: 'Bentuk sediaan berhasil dihapus',
      });
      
      // Refresh list
      fetchDosageForms();
    } catch (error) {
      console.error('Error deleting dosage form:', error);
      toast({
        title: 'Error',
        description: 'Gagal menghapus bentuk sediaan',
        variant: 'destructive',
      });
    } finally {
      setIsDosageFormLoading(false);
    }
  };
  
  // Start edit dosage form
  const handleEditDosageFormStart = (dosageForm: DosageForm) => {
    setNewDosageForm(dosageForm);
    setIsEditDosageFormDialogOpen(true);
  };
  
  // Start delete dosage form
  const handleDeleteDosageFormStart = (dosageForm: DosageForm) => {
    setSelectedDosageForm(dosageForm);
    setIsDeleteDosageFormAlertOpen(true);
  };
  
  // Add a new price group
  const handleAddPriceGroup = async () => {
    try {
      setIsPriceGroupLoading(true);
      const response = await axios.post('/api/inventory/price-groups', newPriceGroup);
      
      // Add to list and reset form
      setPriceGroups([response.data.data, ...priceGroups]);
      setNewPriceGroup({ id: '', name: '', marginPercentage: 0, description: '', productCount: 0 });
      setIsAddPriceGroupDialogOpen(false);
      
      toast({
        title: 'Sukses',
        description: 'Group harga berhasil ditambahkan',
      });
      
      // Refresh list
      fetchPriceGroups();
    } catch (error) {
      console.error('Error adding price group:', error);
      toast({
        title: 'Error',
        description: 'Gagal menambahkan group harga',
        variant: 'destructive',
      });
    } finally {
      setIsPriceGroupLoading(false);
    }
  };
  
  // Update a price group
  const handleEditPriceGroup = async () => {
    try {
      setIsPriceGroupLoading(true);
      await axios.put('/api/inventory/price-groups', newPriceGroup);
      
      // Update list and close dialog
      setIsEditPriceGroupDialogOpen(false);
      
      toast({
        title: 'Sukses',
        description: 'Group harga berhasil diperbarui',
      });
      
      // Refresh list
      fetchPriceGroups();
    } catch (error) {
      console.error('Error updating price group:', error);
      toast({
        title: 'Error',
        description: 'Gagal memperbarui group harga',
        variant: 'destructive',
      });
    } finally {
      setIsPriceGroupLoading(false);
    }
  };
  
  // Delete a price group
  const handleDeletePriceGroup = async () => {
    if (!selectedPriceGroup) return;
    
    try {
      setIsPriceGroupLoading(true);
      await axios.delete(`/api/inventory/price-groups?id=${selectedPriceGroup.id}`);
      
      // Update list and close dialog
      setIsDeletePriceGroupAlertOpen(false);
      
      toast({
        title: 'Sukses',
        description: 'Group harga berhasil dihapus',
      });
      
      // Refresh list
      fetchPriceGroups();
    } catch (error) {
      console.error('Error deleting price group:', error);
      toast({
        title: 'Error',
        description: 'Gagal menghapus group harga',
        variant: 'destructive',
      });
    } finally {
      setIsPriceGroupLoading(false);
    }
  };
  
  // Start edit price group
  const handleEditPriceGroupStart = (priceGroup: PriceGroup) => {
    setNewPriceGroup(priceGroup);
    setIsEditPriceGroupDialogOpen(true);
  };
  
  // Start delete price group
  const handleDeletePriceGroupStart = (priceGroup: PriceGroup) => {
    setSelectedPriceGroup(priceGroup);
    setIsDeletePriceGroupAlertOpen(true);
  };
  
  // Fungsi untuk menambah kategori baru
  const handleAddCategory = () => {
    if (!newCategory.name.trim()) {
      toast({
        title: "Error",
        description: "Nama kategori tidak boleh kosong",
        variant: "destructive"
      });
      return;
    }
    
    const newId = (parseInt(categories[categories.length - 1]?.id || '0') + 1).toString();
    const categoryToAdd: Category = {
      id: newId,
      name: newCategory.name,
      description: newCategory.description,
      color: newCategory.color,
      productCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setCategories([...categories, categoryToAdd]);
    setNewCategory({ name: '', description: '', color: 'gray' });
    setIsAddCategoryDialogOpen(false);
    
    toast({
      title: "Sukses",
      description: `Kategori ${categoryToAdd.name} berhasil ditambahkan`,
    });
  };
  
  // Fungsi untuk memulai proses edit kategori
  const handleEditStart = (category: Category) => {
    setSelectedCategory(category);
    setNewCategory({ 
      name: category.name, 
      description: category.description || '',
      color: category.color || 'gray'
    });
    setIsEditCategoryDialogOpen(true);
  };
  
  // Fungsi untuk menyelesaikan edit kategori
  const handleEditCategory = () => {
    if (!selectedCategory) return;
    if (!newCategory.name.trim()) {
      toast({
        title: "Error",
        description: "Nama kategori tidak boleh kosong",
        variant: "destructive"
      });
      return;
    }
    
    const updatedCategories = categories.map(category => {
      if (category.id === selectedCategory.id) {
        return {
          ...category,
          name: newCategory.name,
          description: newCategory.description,
          color: newCategory.color,
          updatedAt: new Date()
        };
      }
      return category;
    });
    
    setCategories(updatedCategories);
    setSelectedCategory(null);
    setNewCategory({ name: '', description: '', color: 'gray' });
    setIsEditCategoryDialogOpen(false);
    
    toast({
      title: "Sukses",
      description: `Kategori ${newCategory.name} berhasil diperbarui`,
    });
  };
  
  // Fungsi untuk memulai proses hapus kategori
  const handleDeleteStart = (category: Category) => {
    setSelectedCategory(category);
    setIsDeleteCategoryAlertOpen(true);
  };
  
  // Fungsi untuk menyelesaikan hapus kategori
  const handleDeleteCategory = () => {
    if (!selectedCategory) return;
    
    const updatedCategories = categories.filter(category => category.id !== selectedCategory.id);
    setCategories(updatedCategories);
    setSelectedCategory(null);
    setIsDeleteCategoryAlertOpen(false);
    
    toast({
      title: "Sukses",
      description: `Kategori ${selectedCategory.name} berhasil dihapus`,
    });
  };

  // Data contoh untuk lokasi produk
  const mockLocations: Location[] = [
    { id: '1', name: 'Rak A1', description: 'Rak depan kiri', productCount: 25, createdAt: new Date('2025-01-10'), updatedAt: new Date('2025-03-15') },
    { id: '2', name: 'Rak A2', description: 'Rak depan kanan', productCount: 30, createdAt: new Date('2025-01-15'), updatedAt: new Date('2025-04-10') },
    { id: '3', name: 'Rak B1', description: 'Rak tengah kiri', productCount: 15, createdAt: new Date('2025-02-05'), updatedAt: new Date('2025-04-15') },
    { id: '4', name: 'Rak B2', description: 'Rak tengah kanan', productCount: 22, createdAt: new Date('2025-02-10'), updatedAt: new Date('2025-03-20') },
    { id: '5', name: 'Rak C1', description: 'Rak belakang kiri', productCount: 18, createdAt: new Date('2025-02-12'), updatedAt: new Date('2025-04-05') },
  ];
  
  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <Breadcrumbs
          items={[
            { title: 'Dashboard', href: '/dashboard' },
            { title: 'Inventori', href: '/inventory' },
            { title: 'Master Inventory', href: '/inventory/master' },
          ]}
          className="mb-2"
        />

        {/* Horizontal Navigation Bar - Sesuai preferensi pengguna */}
        <div className="mb-6 bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
          <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
            <a href="/inventory" className={`
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
            `}>
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 576 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z"></path>
                </svg>
              </span>
              <span>Beranda</span>
            </a>
            <a href="/inventory/products" className={`
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
            `}>
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M425.7 256c-16.9 0-32.8-9-41.4-23.4L320 126l-64.2 106.6c-8.7 14.5-24.6 23.5-41.5 23.5-4.5 0-9-.6-13.3-1.9L64 215v178c0 14.7 10 27.5 24.2 31l216.2 54.1c10.2 2.5 20.9 2.5 31 0L551.8 424c14.2-3.6 24.2-16.4 24.2-31V215l-137 39.1c-4.3 1.3-8.8 1.9-13.3 1.9zm212.6-112.2L586.8 41c-3.1-6.2-9.8-9.8-16.7-8.9L320 64l91.7 152.1c3.8 6.3 11.4 9.3 18.5 7.3l197.9-56.5c9.9-2.9 14.7-13.9 10.2-23.1zM53.2 41L1.7 143.8c-4.6 9.2.3 20.2 10.1 23l197.9 56.5c7.1 2 14.7-1 18.5-7.3L320 64 69.8 32.1c-6.9-.8-13.5 2.7-16.6 8.9z"></path>
                </svg>
              </span>
              <span>Produk</span>
            </a>
            <a href="/inventory/stocktake" className={`
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
            `}>
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 384 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M336 64h-80c0-35.3-28.7-64-64-64s-64 28.7-64 64H48C21.5 64 0 85.5 0 112v352c0 26.5 21.5 48 48 48h288c26.5 0 48-21.5 48-48V112c0-26.5-21.5-48-48-48zm0 160c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16V112c0-8.8 7.2-16 16-16h160c8.8 0 16 7.2 16 16v112zm0 160c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16v-16c0-8.8 7.2-16 16-16h160c8.8 0 16 7.2 16 16v16zm-160 0c0 8.8-7.2 16-16 16H16C7.16 64 0 71.16 0 80v352c0 8.8 7.16 16 16 16h160c8.8 0 16-7.2 16-16V112c0-8.8-7.2-16-16-16z"></path>
                </svg>
              </span>
              <span>Stock Opname</span>
            </a>
            <a href="/inventory/expiry" className={`
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
            `}>
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 464c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V192H0v272zm320-196c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H204c-6.6 0-12-5.4-12-12v-40c0-6.6 5.4-12 12-12h200c6.6 0 12 5.4 12 12zm0 128c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H204c-6.6 0-12-5.4-12-12v-40c0-6.6 5.4-12 12-12h200c6.6 0 12 5.4 12 12zm0 96c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H204c-6.6 0-12-5.4-12-12v-40c0-6.6 5.4-12 12-12h200c6.6 0 12 5.4 12 12zm-288 0h38.4c6.4 0 12.8-6.4 12.8-12.8V172.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v134.4c0 6.4 6.4 12.8 12.8 12.8zm0-96c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H204c-6.6 0-12-5.4-12-12v-40c0-6.6 5.4-12 12-12h200c6.6 0 12 5.4 12 12zm0-96c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H204c-6.6 0-12-5.4-12-12v-40c0-6.6 5.4-12 12-12h200c6.6 0 12 5.4 12 12zm-252 12c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36z"></path>
                </svg>
              </span>
              <span>Kadaluarsa</span>
            </a>
            <a href="/inventory/master" className={`
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium
            `}>
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M464 32H48C21.49 32 0 53.49 0 80v352c0 26.51 21.49 48 48 48h416c26.51 0 48-21.49 48-48V80c0-26.51-21.49-48-48-48zm-6 400H54a6 6 0 0 1-6-6V86a6 6 0 0 1 6-6h404a6 6 0 0 1 6 6v340a6 6 0 0 1-6 6zm-42-92v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm-252 12c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36z"></path>
                </svg>
              </span>
              <span>Master Inventory</span>
            </a>
            <a href="/inventory/goods-reception" className={`
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
            `}>
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H112C85.5 0 64 21.5 64 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"></path>
                </svg>
              </span>
              <span>Penerimaan Barang</span>
            </a>
            <a href="/inventory/adjustment" className={`
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
            `}>
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M425.7 256c-16.9 0-32.8-9-41.4-23.4L320 126l-64.2 106.6c-8.7 14.5-24.6 23.5-41.5 23.5-4.5 0-9-.6-13.3-1.9L64 215v178c0 14.7 10 27.5 24.2 31l216.2 54.1c10.2 2.5 20.9 2.5 31 0L551.8 424c14.2-3.6 24.2-16.4 24.2-31V215l-137 39.1c-4.3 1.3-8.8 1.9-13.3 1.9zm212.6-112.2L586.8 41c-3.1-6.2-9.8-9.8-16.7-8.9L320 64l91.7 152.1c3.8 6.3 11.4 9.3 18.5 7.3l197.9-56.5c9.9-2.9 14.7-13.9 10.2-23.1zM53.2 41L1.7 143.8c-4.6 9.2.3 20.2 10.1 23l197.9 56.5c7.1 2 14.7-1 18.5-7.3L320 64 69.8 32.1c-6.9-.8-13.5 2.7-16.6 8.9z"></path>
                </svg>
              </span>
              <span>Penyesuaian</span>
            </a>
            <a href="/inventory/stock-chart" className={`
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
            `}>
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M332.8 320h38.4c6.4 0 12.8-6.4 12.8-12.8V172.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v134.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V76.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v230.4c0 6.4 6.4 12.8 12.8 12.8zm-288 0h38.4c6.4 0 12.8-6.4 12.8-12.8V108.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v198.4c0 6.4 6.4 12.8 12.8 12.8zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm-252 12c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36z"></path>
                </svg>
              </span>
              <span>Grafik Stok</span>
            </a>
            <a href="/inventory/reports" className="
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
              ">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M332.8 320h38.4c6.4 0 12.8-6.4 12.8-12.8V172.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v134.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V76.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v230.4c0 6.4 6.4 12.8 12.8 12.8zm-288 0h38.4c6.4 0 12.8-6.4 12.8-12.8V108.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v198.4c0 6.4 6.4 12.8 12.8 12.8zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm-252 12c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36z"></path>
                </svg>
              </span>
              <span>Laporan</span>
            </a>
            <a href="/inventory/receive" className="
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
              ">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 640 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H48C21.5 0 0 21.5 0 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"></path>
                </svg>
              </span>
              <span>Penerimaan dan Retur</span>
            </a>
            <a href="/inventory/adjustment" className="
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                hover:bg-red-50 text-gray-700 hover:text-red-600
              ">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M425.7 256c-16.9 0-32.8-9-41.4-23.4L320 126l-64.2 106.6c-8.7 14.5-24.6 23.5-41.5 23.5-4.5 0-9-.6-13.3-1.9L64 215v178c0 14.7 10 27.5 24.2 31l216.2 54.1c10.2 2.5 20.9 2.5 31 0L551.8 424c14.2-3.6 24.2-16.4 24.2-31V215l-137 39.1c-4.3 1.3-8.8 1.9-13.3 1.9zm212.6-112.2L586.8 41c-3.1-6.2-9.8-9.8-16.7-8.9L320 64l91.7 152.1c3.8 6.3 11.4 9.3 18.5 7.3l197.9-56.5c9.9-2.9 14.7-13.9 10.2-23.1zM53.2 41L1.7 143.8c-4.6 9.2.3 20.2 10.1 23l197.9 56.5c7.1 2 14.7-1 18.5-7.3L320 64 69.8 32.1c-6.9-.8-13.5 2.7-16.6 8.9z"></path>
                </svg>
              </span>
              <span>Penyesuaian</span>
            </a>
            <a href="/inventory/master" className="
                flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm
                bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-sm
              ">
              <span className="mr-1.5">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M464 32H48C21.49 32 0 53.49 0 80v352c0 26.51 21.49 48 48 48h416c26.51 0 48-21.49 48-48V80c0-26.51-21.49-48-48-48zm-6 400H54a6 6 0 0 1-6-6V86a6 6 0 0 1 6-6h404a6 6 0 0 1 6 6v340a6 6 0 0 1-6 6zm-42-92v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm-252 12c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36z"></path>
                </svg>
              </span>
              <span>Master Inventory</span>
            </a>
          </div>
        </div>

        <Card className="shadow-sm border-red-100">
          <CardHeader className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
            <CardTitle>Master Data Inventory</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="kategori" className="w-full" onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-6 mb-6">
                <TabsTrigger value="kategori" className="flex items-center gap-2">
                  <FaTags className="w-4 h-4" />
                  <span>Kategori</span>
                </TabsTrigger>
                <TabsTrigger value="lokasi" className="flex items-center gap-2">
                  <FaBuilding className="w-4 h-4" />
                  <span>Lokasi</span>
                </TabsTrigger>
                <TabsTrigger value="tataletak" className="flex items-center gap-2">
                  <FaBoxes className="w-4 h-4" />
                  <span>Tata Letak</span>
                </TabsTrigger>
                <TabsTrigger value="bentuksediaan" className="flex items-center gap-2">
                  <FaTablets className="w-4 h-4" />
                  <span>Bentuk Sediaan</span>
                </TabsTrigger>
                <TabsTrigger value="groupharga" className="flex items-center gap-2">
                  <FaMoneyBillWave className="w-4 h-4" />
                  <span>Group Harga</span>
                </TabsTrigger>
                <TabsTrigger value="supplier" className="flex items-center gap-2">
                  <FaTruck className="w-4 h-4" />
                  <span>Supplier</span>
                </TabsTrigger>
                <TabsTrigger value="jenisproduk" className="flex items-center gap-2">
                  <FaCapsules className="w-4 h-4" />
                  <span>Jenis Produk</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="kategori" className="mt-0">
                <CategoryManager />
              </TabsContent>

              <TabsContent value="lokasi" className="mt-0">
                <div className="flex flex-col space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Daftar Lokasi Produk</h3>
                    <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                      <FaPlus className="mr-2 h-4 w-4" />
                      Tambah Lokasi Baru
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="relative flex-1">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input
                        placeholder="Cari lokasi..."
                        className="pl-10 border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
                      />
                    </div>
                  </div>
                  
                  <Card className="border-red-100 shadow-sm overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-red-50 hover:bg-red-100">
                          <TableHead className="text-gray-700">Nama Lokasi</TableHead>
                          <TableHead className="text-gray-700">Deskripsi</TableHead>
                          <TableHead className="text-gray-700 text-center">Jumlah Produk</TableHead>
                          <TableHead className="text-gray-700 text-center">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockLocations.map((location) => (
                          <TableRow key={location.id} className="hover:bg-red-50">
                            <TableCell className="font-medium">{location.name}</TableCell>
                            <TableCell>{location.description || '-'}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-200">
                                {location.productCount || 0}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex justify-center space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                                >
                                  <FaEdit className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                                >
                                  <FaTrash className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="tataletak" className="mt-0">
                <div className="flex flex-col space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-medium">Daftar Rak dan Posisi Produk</h3>
                      {/* Indikator data mock */}
                      {isShelfFromMock && (
                        <div className="text-xs text-orange-600 flex items-center mt-1">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Data simulasi (belum tersimpan di database)
                        </div>
                      )}
                      {shelfApiMessage && (
                        <div className="text-xs text-gray-500 mt-1">
                          {shelfApiMessage}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => setIsAddShelfDialogOpen(true)}
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                        disabled={isShelfLoading}
                      >
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Tambah Rak/Posisi Baru
                      </Button>
                      <Button
                        variant="outline"
                        onClick={fetchShelfPositions}
                        disabled={isShelfLoading}
                        className="border-red-200 text-red-600 hover:bg-red-50">
                        {isShelfLoading ? (
                          <Loader className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <RefreshCcw className="w-4 h-4 mr-1" />
                        )}
                        Refresh
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Cari rak/posisi..."
                        value={shelfSearchTerm}
                        onChange={(e) => setShelfSearchTerm(e.target.value)}
                        className="pl-10 border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
                        disabled={isShelfLoading}
                      />
                    </div>
                  </div>
                  
                  <Card className="border-red-100 shadow-sm overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-red-50 hover:bg-red-100">
                          <TableHead className="text-gray-700">Kode</TableHead>
                          <TableHead className="text-gray-700">Nama Rak</TableHead>
                          <TableHead className="text-gray-700 text-center">Level</TableHead>
                          <TableHead className="text-gray-700">Bagian</TableHead>
                          <TableHead className="text-gray-700 text-center">Kapasitas</TableHead>
                          <TableHead className="text-gray-700 text-center">Terisi</TableHead>
                          <TableHead className="text-gray-700 text-center">Jml Produk</TableHead>
                          <TableHead className="text-gray-700 text-center">Terakhir Diperbarui</TableHead>
                          <TableHead className="text-gray-700 text-center">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      
                      {/* Loading state */}
                      {isShelfLoading && (
                        <TableBody>
                          <TableRow>
                            <TableCell colSpan={9} className="text-center py-8">
                              <div className="flex flex-col items-center justify-center">
                                <Loader className="h-8 w-8 text-red-500 animate-spin" />
                                <p className="mt-2 text-sm text-gray-500">Memuat data rak/posisi...</p>
                              </div>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      )}
                      {!isShelfLoading && (
                        <TableBody>
                          {filteredShelfPositions.length > 0 ? (
                            filteredShelfPositions.map((shelf) => (
                              <TableRow key={shelf.id} className="hover:bg-red-50">
                                <TableCell className="font-medium">{shelf.code}</TableCell>
                                <TableCell>{shelf.shelfName}</TableCell>
                                <TableCell className="text-center">{shelf.level}</TableCell>
                                <TableCell>{shelf.section}</TableCell>
                                <TableCell className="text-center">{shelf.capacity}</TableCell>
                                <TableCell className="text-center">
                                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div 
                                      className="bg-gradient-to-r from-red-600 to-orange-500 h-2.5 rounded-full" 
                                      style={{ width: `${(shelf.currentOccupancy / shelf.capacity) * 100}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-xs text-gray-500 mt-1">
                                    {shelf.currentOccupancy} / {shelf.capacity} ({Math.round((shelf.currentOccupancy / shelf.capacity) * 100)}%)
                                  </span>
                                </TableCell>
                                <TableCell className="text-center">
                                  <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-200">
                                    {shelf.productCount || 0}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                  {shelf.updatedAt ? new Date(shelf.updatedAt).toLocaleDateString('id-ID') : '-'}
                                </TableCell>
                                <TableCell className="text-center">
                                  <div className="flex justify-center space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleEditShelfStart(shelf)}
                                      className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                                      disabled={isShelfLoading}
                                    >
                                      <Edit className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleDeleteShelfStart(shelf)}
                                      className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                                      disabled={isShelfLoading}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={9} className="text-center py-8">
                                <div className="flex flex-col items-center justify-center">
                                  <Layers className="h-12 w-12 text-gray-300" />
                                  <p className="mt-2 text-gray-500">{shelfSearchTerm ? 'Tidak ada rak/posisi yang sesuai dengan pencarian' : 'Belum ada rak/posisi yang ditambahkan'}</p>
                                  <Button 
                                    variant="outline" 
                                    onClick={() => setIsAddShelfDialogOpen(true)}
                                    className="mt-4 border-red-200 text-red-600 hover:bg-red-50"
                                    disabled={isShelfLoading}
                                  >
                                    <PlusCircle className="w-4 h-4 mr-1" /> Tambah Rak
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      )}
                    </Table>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="bentuksediaan" className="mt-0">
                <ProductFormManager />
              </TabsContent>

              <TabsContent value="groupharga" className="mt-0">
                <PriceGroupManager />
              </TabsContent>

              <TabsContent value="supplier" className="mt-0">
                <SupplierManager />
              </TabsContent>
              
              <TabsContent value="jenisproduk" className="mt-0">
                <ProductTypeManager />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      
      {/* Dialog Tambah Kategori */}
      <Dialog open={isAddCategoryDialogOpen} onOpenChange={setIsAddCategoryDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Kategori Baru</DialogTitle>
            <DialogDescription>
              Tambahkan kategori produk baru ke dalam sistem inventori.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Kategori <span className="text-red-500">*</span></Label>
              <Input 
                id="name" 
                value={newCategory.name} 
                onChange={(e) => setNewCategory({...newCategory, name: e.target.value})} 
                placeholder="Contoh: Antibiotik"
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Input 
                id="description" 
                value={newCategory.description} 
                onChange={(e) => setNewCategory({...newCategory, description: e.target.value})} 
                placeholder="Contoh: Obat untuk melawan infeksi bakteri"
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">Warna</Label>
              <div className="flex space-x-4">
                {['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'gray'].map((color) => (
                  <div 
                    key={color}
                    className={`h-8 w-8 rounded-full cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-red-300 ${newCategory.color === color ? 'ring-2 ring-offset-2 ring-red-500' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewCategory({...newCategory, color})}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsAddCategoryDialogOpen(false);
                setNewCategory({ name: '', description: '', color: 'gray' });
              }}
              className="text-gray-700 border-red-100 hover:bg-red-50"
            >
              <FaTimes className="mr-2 h-4 w-4" /> Batal
            </Button>
            <Button
              type="button"
              onClick={handleAddCategory}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaCheck className="mr-2 h-4 w-4" /> Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit Kategori */}
      <Dialog open={isEditCategoryDialogOpen} onOpenChange={setIsEditCategoryDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Kategori</DialogTitle>
            <DialogDescription>
              Ubah informasi kategori produk.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nama Kategori <span className="text-red-500">*</span></Label>
              <Input 
                id="edit-name" 
                value={newCategory.name} 
                onChange={(e) => setNewCategory({...newCategory, name: e.target.value})} 
                placeholder="Contoh: Antibiotik"
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Deskripsi</Label>
              <Input 
                id="edit-description" 
                value={newCategory.description} 
                onChange={(e) => setNewCategory({...newCategory, description: e.target.value})} 
                placeholder="Contoh: Obat untuk melawan infeksi bakteri"
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-color">Warna</Label>
              <div className="flex space-x-4">
                {['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'gray'].map((color) => (
                  <div 
                    key={color}
                    className={`h-8 w-8 rounded-full cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-red-300 ${newCategory.color === color ? 'ring-2 ring-offset-2 ring-red-500' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewCategory({...newCategory, color})}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsEditCategoryDialogOpen(false);
                setSelectedCategory(null);
                setNewCategory({ name: '', description: '', color: 'gray' });
              }}
              className="text-gray-700 border-red-100 hover:bg-red-50"
            >
              <FaTimes className="mr-2 h-4 w-4" /> Batal
            </Button>
            <Button
              type="button"
              onClick={handleEditCategory}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaCheck className="mr-2 h-4 w-4" /> Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Hapus Kategori */}
      <AlertDialog open={isDeleteCategoryAlertOpen} onOpenChange={setIsDeleteCategoryAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kategori</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus kategori &quot;{selectedCategory?.name}&quot;?
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteCategory}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog untuk menambah rak/posisi baru */}
      <Dialog open={isAddShelfDialogOpen} onOpenChange={setIsAddShelfDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Tambah Rak/Posisi Baru</DialogTitle>
            <DialogDescription>
              Isi informasi detail untuk rak dan posisi penyimpanan produk baru.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="shelfCode">Kode Rak/Posisi <span className="text-red-500">*</span></Label>
              <Input
                id="shelfCode"
                value={newShelfPosition.code}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, code: e.target.value})}
                placeholder="A01, B03, dst"
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shelfName">Nama Rak <span className="text-red-500">*</span></Label>
              <Input
                id="shelfName"
                value={newShelfPosition.shelfName}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, shelfName: e.target.value})}
                placeholder="Rak A, Rak Utama, dst"
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shelfLevel">Level/Tingkat</Label>
              <Input
                id="shelfLevel"
                type="number"
                min="1"
                value={newShelfPosition.level}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, level: parseInt(e.target.value) || 1})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shelfSection">Bagian</Label>
              <Input
                id="shelfSection"
                value={newShelfPosition.section}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, section: e.target.value})}
                placeholder="Depan, Tengah, Belakang, dll"
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shelfCapacity">Kapasitas Maksimum</Label>
              <Input
                id="shelfCapacity"
                type="number"
                min="1"
                value={newShelfPosition.capacity}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, capacity: parseInt(e.target.value) || 100})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shelfOccupancy">Terisi Saat Ini</Label>
              <Input
                id="shelfOccupancy"
                type="number"
                min="0"
                max={newShelfPosition.capacity}
                value={newShelfPosition.currentOccupancy}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, currentOccupancy: parseInt(e.target.value) || 0})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="shelfDescription">Deskripsi</Label>
              <Input
                id="shelfDescription"
                value={newShelfPosition.description}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, description: e.target.value})}
                placeholder="Keterangan tambahan tentang rak/posisi"
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddShelfDialogOpen(false)}>Batal</Button>
            <Button 
              onClick={handleAddShelfPosition}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaSave className="mr-2 h-4 w-4" />
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog untuk mengedit rak/posisi */}
      <Dialog open={isEditShelfDialogOpen} onOpenChange={setIsEditShelfDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Rak/Posisi</DialogTitle>
            <DialogDescription>
              Perbarui informasi detail untuk rak dan posisi penyimpanan produk.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="editShelfCode">Kode Rak/Posisi <span className="text-red-500">*</span></Label>
              <Input
                id="editShelfCode"
                value={newShelfPosition.code}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, code: e.target.value})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editShelfName">Nama Rak <span className="text-red-500">*</span></Label>
              <Input
                id="editShelfName"
                value={newShelfPosition.shelfName}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, shelfName: e.target.value})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editShelfLevel">Level/Tingkat</Label>
              <Input
                id="editShelfLevel"
                type="number"
                min="1"
                value={newShelfPosition.level}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, level: parseInt(e.target.value) || 1})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editShelfSection">Bagian</Label>
              <Input
                id="editShelfSection"
                value={newShelfPosition.section}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, section: e.target.value})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editShelfCapacity">Kapasitas Maksimum</Label>
              <Input
                id="editShelfCapacity"
                type="number"
                min="1"
                value={newShelfPosition.capacity}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, capacity: parseInt(e.target.value) || 100})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editShelfOccupancy">Terisi Saat Ini</Label>
              <Input
                id="editShelfOccupancy"
                type="number"
                min="0"
                max={newShelfPosition.capacity}
                value={newShelfPosition.currentOccupancy}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, currentOccupancy: parseInt(e.target.value) || 0})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="editShelfDescription">Deskripsi</Label>
              <Input
                id="editShelfDescription"
                value={newShelfPosition.description}
                onChange={(e) => setNewShelfPosition({...newShelfPosition, description: e.target.value})}
                className="border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditShelfDialogOpen(false)}>Batal</Button>
            <Button 
              onClick={handleEditShelfPosition}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaSave className="mr-2 h-4 w-4" />
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Alert Dialog untuk konfirmasi hapus rak/posisi */}
      {isDeleteShelfAlertOpen && (
        <AlertDialog open={isDeleteShelfAlertOpen} onOpenChange={setIsDeleteShelfAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Rak/Posisi</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus rak/posisi &quot;{selectedShelfPosition?.code} ({selectedShelfPosition?.shelfName})&quot;?
                Tindakan ini tidak dapat dibatalkan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDeleteShelfPosition}
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </DashboardLayout>
  );
};

export default MasterInventoryPage;
