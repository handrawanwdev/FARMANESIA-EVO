import { useState, useEffect, useMemo, useCallback } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useToast } from '@/components/ui/use-toast';
import axios from 'axios';

// Components
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle 
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';

// Icons
import { 
  FaPlus, FaSearch, FaEdit, FaTrash, FaWarehouse, FaSave 
} from 'react-icons/fa';
import { Loader2 as Loader } from 'lucide-react';

// Types
type BaseEntity = {
  id: string;
  name: string;
  description?: string;
  productCount: number;
  createdAt?: Date;
  updatedAt?: Date;
  isActive?: boolean;
};

interface Category extends BaseEntity {
  color?: string;
}

interface Warehouse extends BaseEntity {
  code: string;
  address: string;
  phone?: string;
  email?: string;
  capacity: number;
}

interface Rack extends BaseEntity {
  code: string;
  warehouseId: string;
  floor: number;
  capacity: number;
  warehouse?: Warehouse;
}

interface ShelfPosition {
  id: string;
  code: string;
  shelfName: string;
  rackId: string;
  level: number;
  section: string;
  capacity: number;
  currentOccupancy: number;
  description?: string;
}

// Mock data
const mockCategories: Category[] = [
  { id: '3', name: 'Antasida', description: 'Obat untuk sakit maag', color: 'green', productCount: 8, isActive: true },
  { id: '4', name: 'Vitamin', description: 'Suplemen vitamin', color: 'orange', productCount: 32, isActive: true },
  { id: '5', name: 'Antihistamin', description: 'Obat alergi', color: 'purple', productCount: 12, isActive: true },
];

const mockWarehouses: Warehouse[] = [
  { 
    id: '1', 
    code: 'WH-001', 
    name: 'Gudang Utama', 
    address: 'Jl. Contoh No. 123', 
    phone: '021-1234567',
    email: 'gudang@example.com',
    capacity: 1000,
    productCount: 45,
    isActive: true 
  },
  { 
    id: '2', 
    code: 'WH-002', 
    name: 'Gudang Cabang', 
    address: 'Jl. Contoh No. 456',
    capacity: 500,
    productCount: 23,
    isActive: true 
  },
];

const mockRacks: Rack[] = [
  { 
    id: '1', 
    code: 'R-001', 
    name: 'Rak A1', 
    warehouseId: '1',
    floor: 1,
    capacity: 100,
    productCount: 15,
    isActive: true,
    warehouse: mockWarehouses[0]
  },
  { 
    id: '2', 
    code: 'R-002', 
    name: 'Rak B1', 
    warehouseId: '1',
    floor: 1,
    capacity: 80,
    productCount: 10,
    isActive: true,
    warehouse: mockWarehouses[0]
  },
];

const mockShelfPositions: ShelfPosition[] = [
  {
    id: '1',
    code: 'A01',
    shelfName: 'Rak A Tingkat 1',
    rackId: '1',
    level: 1,
    section: 'Depan',
    capacity: 100,
    currentOccupancy: 45
  },
  {
    id: '2',
    code: 'A02',
    shelfName: 'Rak A Tingkat 2',
    rackId: '1',
    level: 2,
    section: 'Depan',
    capacity: 100,
    currentOccupancy: 30
  }
];

const MasterInventoryPage: NextPage = () => {
  const router = useRouter();
  const { toast } = useToast();
  
  // UI State
  const [activeTab, setActiveTab] = useState('warehouses');
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Warehouse State
  const [warehouses, setWarehouses] = useState<Warehouse[]>(mockWarehouses);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const [isWarehouseDialogOpen, setIsWarehouseDialogOpen] = useState(false);
  const [isDeleteWarehouseDialogOpen, setIsDeleteWarehouseDialogOpen] = useState(false);
  const [newWarehouseData, setNewWarehouseData] = useState({
    code: '',
    name: '',
    address: '',
    phone: '',
    email: '',
    capacity: 0
  });
  
  // Rack State
  const [racks, setRacks] = useState<Rack[]>(mockRacks);
  const [selectedRack, setSelectedRack] = useState<Rack | null>(null);
  const [isRackDialogOpen, setIsRackDialogOpen] = useState(false);
  const [isDeleteRackDialogOpen, setIsDeleteRackDialogOpen] = useState(false);
  const [newRackData, setNewRackData] = useState({
    code: '',
    name: '',
    warehouseId: '',
    floor: 1,
    capacity: 100
  });
  
  // Category State
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isDeleteCategoryDialogOpen, setIsDeleteCategoryDialogOpen] = useState(false);
  const [newCategoryData, setNewCategoryData] = useState({
    name: '',
    description: '',
    color: 'gray'
  });
  
  // Shelf Position State
  const [shelfPositions, setShelfPositions] = useState<ShelfPosition[]>(mockShelfPositions);
  const [selectedShelfPosition, setSelectedShelfPosition] = useState<ShelfPosition | null>(null);
  const [isAddShelfDialogOpen, setIsAddShelfDialogOpen] = useState(false);
  const [isEditShelfDialogOpen, setIsEditShelfDialogOpen] = useState(false);
  const [newShelfPosition, setNewShelfPosition] = useState<Omit<ShelfPosition, 'id'>>({
    code: '',
    shelfName: '',
    rackId: '',
    level: 1,
    section: '',
    capacity: 100,
    currentOccupancy: 0,
    description: ''
  });
  
  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch data based on active tab
        if (activeTab === 'warehouses') {
          await loadWarehouses();
        } else if (activeTab === 'racks') {
          await loadRacks();
        } else if (activeTab === 'categories') {
          await loadCategories();
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading data:', error);
        toast({
          title: 'Error',
          description: 'Gagal memuat data. Silakan coba lagi nanti.',
          variant: 'destructive'
        });
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [activeTab, toast]);
  
  // API data fetch functions
  const loadWarehouses = async () => {
    try {
      const response = await axios.get('/api/inventory/warehouses', {
        params: {
          page: 1,
          limit: 50,
          search: searchQuery || undefined,
          isActive: true
        }
      });
      
      if (response.data.success) {
        setWarehouses(response.data.data);
        
        // If API returns mock data, log for debugging
        if (response.data.meta?.isMock) {
          console.info('Using mock warehouse data due to API fallback');
        }
      } else {
        console.error('API returned error:', response.data.message);
        // Fallback to mock data if API returns error
        setWarehouses(mockWarehouses);
      }
    } catch (error) {
      console.error('Failed to fetch warehouses:', error);
      // Fallback to mock data on error
      setWarehouses(mockWarehouses);
    }
  };
  
  const loadRacks = async () => {
    try {
      const response = await axios.get('/api/inventory/racks', {
        params: {
          page: 1,
          limit: 50,
          search: searchQuery || undefined,
          isActive: true
        }
      });
      
      if (response.data.success) {
        setRacks(response.data.data);
        
        if (response.data.meta?.isMock) {
          console.info('Using mock rack data due to API fallback');
        }
      } else {
        console.error('API returned error:', response.data.message);
        setRacks(mockRacks);
      }
    } catch (error) {
      console.error('Failed to fetch racks:', error);
      setRacks(mockRacks);
    }
  };
  
  const loadCategories = async () => {
    try {
      const response = await axios.get('/api/inventory/categories', {
        params: {
          page: 1,
          limit: 50,
          search: searchQuery || undefined,
          isActive: true
        }
      });
      
      if (response.data.success) {
        setCategories(response.data.data);
        
        if (response.data.meta?.isMock) {
          console.info('Using mock category data due to API fallback');
        }
      } else {
        console.error('API returned error:', response.data.message);
        setCategories(mockCategories);
      }
    } catch (error) {

// Filter categories by search query
const filteredCategories = useMemo(() => {
  return categories.filter(category => 
    category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchQuery.toLowerCase()))
    </DashboardLayout>
  );
};

export default MasterInventoryPage;
