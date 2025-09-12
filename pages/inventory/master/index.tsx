import { 
  useState, 
  useEffect, 
  // useMemo, 
  // useCallback 
} from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import {
  Tabs, 
  // TabsContent, 
  TabsList, 
  TabsTrigger
} from '@/components/ui/tabs';
import {
  Card, 
  CardContent, 
  CardDescription, 
  // CardFooter, 
  CardHeader, 
  CardTitle
} from '@/components/ui/card';
import {
  Table, 
  TableBody, 
  // TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow
} from '@/components/ui/table';
import {
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  // DialogTrigger
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
// import { Badge } from '@/components/ui/badge';
// import InventoryLayout from '@/components/layouts/inventory-layout';
import { 
  FaPlus, 
  // FaPencilAlt, 
  FaTrash, 
  // FaTag, FaBox, FaRuler, FaWarehouse, 
  FaSave, 
  // FaBuilding, FaTruck, 
  FaMoneyBillWave, 
  // FaPills, 
  FaUsers, FaIndustry, FaSearch, FaEdit 
} from 'react-icons/fa';
// import {
//   mockCategories, mockPackagings, mockUnitSizes, mockLocations,
//   Category, Packaging, UnitSize, Location
// } from '@/modules/inventory/types';
// import useSupplier from '@/hooks/use-supplier';
// import { Supplier } from '@/types/supplier';
// import { toastAlert } from '@/components/common/alerts';
// import { DrugClassification, getDrugClassInfo, getAllDrugClassifications } from '@/modules/inventory/utils/drug-classifications';
import { Loader2 as Loader } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import DashboardLayout from '@/components/layouts/dashboard-layout';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import axios from 'axios';
import baseAxiosInventory from '@/utils/api-base';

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

interface Warehouse {
  id: string,
  warehouse_code: string,
  warehouse_name: string,
  address: string;
  phone?: string;
  email?: string;
  capacity: number;
  created_at: string,
  updated_at: string,
  tenant_id: string,
  capacity_unit: string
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
    id: "8f9874cb-74ee-4786-9e19-3df3910fe2b1",
    warehouse_code: "WH-001",
    warehouse_name: "Gudang Utama",
    address: "Jl. Contoh No. 123, Jakartax",
    phone: "021-1234567",
    email: "gudang@example.com",
    capacity: 20000,
    created_at: "2025-09-07T07:21:57.993Z",
    updated_at: "2025-09-07T23:47:27.811Z",
    tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
    capacity_unit: "kg",
  },
  {
    id: "c2ce5432-ee9c-4965-bbd2-ab17a1dd3a2f",
    warehouse_code: "WH-002",
    warehouse_name: "Gudang Utama",
    address: "Jl. Contoh No. 123, Jakartax",
    phone: "021-1234567",
    email: "gudang@example.com",
    capacity: 20000,
    created_at: "2025-09-07T07:21:57.993Z",
    updated_at: "2025-09-07T23:47:27.811Z",
    tenant_id: "01991e68-bbf7-735f-8b32-c4d37d879e46",
    capacity_unit: "kg"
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
  const [isShelfDialogOpen, setIsShelfDialogOpen] = useState(false);
  const [isEditShelfDialogOpen, setIsEditShelfDialogOpen] = useState(false);
  const [isDeleteShelfDialogOpen, setIsDeleteShelfDialogOpen] = useState(false);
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

  // Shelf Position handlers
  const resetNewShelfPosition = () => {
    setNewShelfPosition({
      code: '',
      shelfName: '',
      rackId: '',
      level: 1,
      section: '',
      capacity: 100,
      currentOccupancy: 0,
      description: ''
    });
  };

  const handleAddShelf = () => {
    resetNewShelfPosition();
    setIsShelfDialogOpen(true);
  };

  const handleEditShelfPosition = (position: ShelfPosition) => {
    setSelectedShelfPosition(position);
    setNewShelfPosition({
      code: position.code,
      shelfName: position.shelfName,
      rackId: position.rackId,
      level: position.level,
      section: position.section || '',
      capacity: position.capacity,
      currentOccupancy: position.currentOccupancy,
      description: position.description || ''
    });
    setIsEditShelfDialogOpen(true);
  };

  const handleDeleteShelfPosition = (position: ShelfPosition) => {
    setSelectedShelfPosition(position);
    setIsDeleteShelfDialogOpen(true);
  };

  // Warehouse handlers
  const handleAddWarehouse = () => {
    setNewWarehouseData({
      code: '',
      name: '',
      address: '',
      phone: '',
      email: '',
      capacity: 0
    });
    setIsWarehouseDialogOpen(true);
  };

  const handleEditWarehouse = (warehouse: any) => {
    setSelectedWarehouse(warehouse);
    setNewWarehouseData({
      code: warehouse.code,
      name: warehouse.name,
      address: warehouse.address || '',
      phone: warehouse.phone || '',
      email: warehouse.email || '',
      capacity: warehouse.capacity || 0
    });
    setIsWarehouseDialogOpen(true);
  };

  const handleDeleteWarehouse = (warehouse: any) => {
    setSelectedWarehouse(warehouse);
    setIsDeleteWarehouseDialogOpen(true);
  };

  // Rack handlers
  const handleAddRack = () => {
    setNewRackData({
      code: '',
      name: '',
      warehouseId: '',
      floor: 1,
      capacity: 0
    });
    setIsRackDialogOpen(true);
  };

  const handleEditRack = (rack: any) => {
    setSelectedRack(rack);
    setNewRackData({
      code: rack.code,
      name: rack.name,
      warehouseId: rack.warehouseId || '',
      floor: rack.floor || 1,
      capacity: rack.capacity || 0
    });
    setIsRackDialogOpen(true);
  };

  const handleDeleteRack = (rack: any) => {
    setSelectedRack(rack);
    setIsDeleteRackDialogOpen(true);
  };

  // Category handlers
  const handleAddCategory = () => {
    setNewCategoryData({
      name: '',
      description: '',
      color: 'gray'
    });
    setIsCategoryDialogOpen(true);
  };

  const handleEditCategory = (category: any) => {
    setSelectedCategory(category);
    setNewCategoryData({
      name: category.name,
      description: category.description || '',
      color: category.color || 'gray'
    });
    setIsCategoryDialogOpen(true);
  };

  const handleDeleteCategory = (category: any) => {
    setSelectedCategory(category);
    setIsDeleteCategoryDialogOpen(true);
  };

  const submitAddShelfPosition = async () => {
    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/inventory/shelf-positions', newShelfPosition);
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Posisi rak berhasil ditambahkan'
        });
        setShelfPositions([...shelfPositions, response.data]);
        setIsShelfDialogOpen(false);
        setNewShelfPosition({
          code: '',
          shelfName: '',
          rackId: '',
          level: 1,
          section: '',
          capacity: 100,
          currentOccupancy: 0,
          description: ''
        });
      }
    } catch (error: any) {
      console.error('Error adding shelf position:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal menambahkan posisi rak',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitEditShelfPosition = async () => {
    if (!selectedShelfPosition) return;

    setIsSubmitting(true);
    try {
      const response = await axios.put(
        `/api/inventory/shelf-positions/${selectedShelfPosition.id}`,
        newShelfPosition
      );
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Posisi rak berhasil diperbarui'
        });
        setShelfPositions(
          shelfPositions.map((item) =>
            item.id === selectedShelfPosition.id ? response.data : item
          )
        );
        setIsEditShelfDialogOpen(false);
        setSelectedShelfPosition(null);
        setNewShelfPosition({
          code: '',
          shelfName: '',
          rackId: '',
          level: 1,
          section: '',
          capacity: 100,
          currentOccupancy: 0,
          description: ''
        });
      }
    } catch (error: any) {
      console.error('Error editing shelf position:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal memperbarui posisi rak',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitDeleteShelfPosition = async () => {
    if (!selectedShelfPosition) return;

    setIsSubmitting(true);
    try {
      const response = await axios.delete(
        `/api/inventory/shelf-positions/${selectedShelfPosition.id}`
      );
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Posisi rak berhasil dihapus'
        });
        setShelfPositions(
          shelfPositions.filter((item) => item.id !== selectedShelfPosition.id)
        );
        setIsDeleteShelfDialogOpen(false);
        setSelectedShelfPosition(null);
      }
    } catch (error: any) {
      console.error('Error deleting shelf position:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal menghapus posisi rak',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitAddWarehouse = async () => {
    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/inventory/warehouses', newWarehouseData);
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Gudang berhasil ditambahkan'
        });
        setWarehouses([...warehouses, response.data]);
        setIsWarehouseDialogOpen(false);
        setNewWarehouseData({
          code: '',
          name: '',
          address: '',
          phone: '',
          email: '',
          capacity: 0
        });
      }
    } catch (error: any) {
      console.error('Error adding warehouse:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal menambahkan gudang',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitEditWarehouse = async () => {
    if (!selectedWarehouse) return;

    setIsSubmitting(true);
    try {
      const response = await axios.put(
        `/api/inventory/warehouses/${selectedWarehouse.id}`,
        newWarehouseData
      );
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Gudang berhasil diperbarui'
        });
        setWarehouses(
          warehouses.map((item) =>
            item.id === selectedWarehouse.id ? response.data : item
          )
        );
        setIsWarehouseDialogOpen(false);
        setSelectedWarehouse(null);
        setNewWarehouseData({
          code: '',
          name: '',
          address: '',
          phone: '',
          email: '',
          capacity: 0
        });
      }
    } catch (error: any) {
      console.error('Error editing warehouse:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal memperbarui gudang',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitDeleteWarehouse = async () => {
    if (!selectedWarehouse) return;

    setIsSubmitting(true);
    try {
      const response = await axios.delete(
        `/api/inventory/warehouses/${selectedWarehouse.id}`
      );
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Gudang berhasil dihapus'
        });
        setWarehouses(
          warehouses.filter((item) => item.id !== selectedWarehouse.id)
        );
        setIsDeleteWarehouseDialogOpen(false);
        setSelectedWarehouse(null);
      }
    } catch (error: any) {
      console.error('Error deleting warehouse:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal menghapus gudang. Pastikan tidak ada rak terkait.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitAddRack = async () => {
    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/inventory/racks', newRackData);
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Rak berhasil ditambahkan'
        });
        setRacks([...racks, response.data]);
        setIsRackDialogOpen(false);
        setNewRackData({
          code: '',
          name: '',
          warehouseId: '',
          floor: 1,
          capacity: 0
        });
      }
    } catch (error: any) {
      console.error('Error adding rack:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal menambahkan rak',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitEditRack = async () => {
    if (!selectedRack) return;

    setIsSubmitting(true);
    try {
      const response = await axios.put(
        `/api/inventory/racks/${selectedRack.id}`,
        newRackData
      );
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Rak berhasil diperbarui'
        });
        setRacks(
          racks.map((item) =>
            item.id === selectedRack.id ? response.data : item
          )
        );
        setIsRackDialogOpen(false);
        setSelectedRack(null);
        setNewRackData({
          code: '',
          name: '',
          warehouseId: '',
          floor: 1,
          capacity: 0
        });
      }
    } catch (error: any) {
      console.error('Error editing rack:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal memperbarui rak',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitDeleteRack = async () => {
    if (!selectedRack) return;

    setIsSubmitting(true);
    try {
      const response = await axios.delete(
        `/api/inventory/racks/${selectedRack.id}`
      );
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Rak berhasil dihapus'
        });
        setRacks(
          racks.filter((item) => item.id !== selectedRack.id)
        );
        setIsDeleteRackDialogOpen(false);
        setSelectedRack(null);
      }
    } catch (error: any) {
      console.error('Error deleting rack:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal menghapus rak. Pastikan tidak ada posisi rak terkait.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitAddCategory = async () => {
    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/inventory/categories', newCategoryData);
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Kategori berhasil ditambahkan'
        });
        setCategories([...categories, response.data]);
        setIsCategoryDialogOpen(false);
        setNewCategoryData({
          name: '',
          description: '',
          color: 'gray'
        });
      }
    } catch (error: any) {
      console.error('Error adding category:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal menambahkan kategori',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitEditCategory = async () => {
    if (!selectedCategory) return;

    setIsSubmitting(true);
    try {
      const response = await axios.put(
        `/api/inventory/categories/${selectedCategory.id}`,
        newCategoryData
      );
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Kategori berhasil diperbarui'
        });
        setCategories(
          categories.map((item) =>
            item.id === selectedCategory.id ? response.data : item
          )
        );
        setIsCategoryDialogOpen(false);
        setSelectedCategory(null);
        setNewCategoryData({
          name: '',
          description: '',
          color: 'gray'
        });
      }
    } catch (error: any) {
      console.error('Error editing category:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal memperbarui kategori',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitDeleteCategory = async () => {
    if (!selectedCategory) return;

    setIsSubmitting(true);
    try {
      const response = await axios.delete(
        `/api/inventory/categories/${selectedCategory.id}`
      );
      if (response.data) {
        toast({
          title: 'Berhasil',
          description: 'Kategori berhasil dihapus'
        });
        setCategories(
          categories.filter((item) => item.id !== selectedCategory.id)
        );
        setIsDeleteCategoryDialogOpen(false);
        setSelectedCategory(null);
      }
    } catch (error: any) {
      console.error('Error deleting category:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Gagal menghapus kategori. Pastikan tidak ada produk terkait.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
        } else if (activeTab === 'shelf_positions') {
          await loadShelfPositions();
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
      const response = await baseAxiosInventory.get('/api//warehouses', {
        params: {
          page: 1,
          limit: 10,
        }
      });

      console.log(response);

      if (response.data.status === 200) {
        setWarehouses(response.data.result);
      } else {
        console.error('API returned error:', response.data.message);
        // setWarehouses(mockWarehouses);
      }
    } catch (error) {
      console.error('Failed to fetch warehouses:', error);
      // setWarehouses(mockWarehouses);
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
      console.error('Error fetching categories:', error);
      setCategories(mockCategories);
    }
  }

  const loadShelfPositions = async () => {
    try {
      const response = await axios.get('/api/inventory/shelf-positions', {
        params: {
          page: 1,
          limit: 50,
          search: searchQuery || undefined,
          isActive: true
        }
      });

      if (response.data.success) {
        setShelfPositions(response.data.data);

        if (response.data.meta?.isMock) {
          console.info('Using mock shelf position data due to API fallback');
        }
      } else {
        console.error('API returned error:', response.data.message);
        toast({
          title: 'Error',
          description: response.data.message,
          variant: 'destructive'
        });
        setShelfPositions(mockShelfPositions);
      }
    } catch (error) {
      console.error('Failed to fetch shelf positions:', error);
      setShelfPositions(mockShelfPositions);
    }
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto py-8 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Master Data Inventori</h1>
            <p className="text-gray-500">Kelola gudang, rak, dan kategori produk</p>
          </div>
        </div>

        {/* Add Tab Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-red-50 border-b border-red-100">
            <TabsTrigger
              value="warehouses"
              className={`${activeTab === 'warehouses' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'hover:bg-red-50 hover:text-red-600'}`}
            >
              Gudang
            </TabsTrigger>
            <TabsTrigger
              value="racks"
              className={`${activeTab === 'racks' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'hover:bg-red-50 hover:text-red-600'}`}
            >
              Rak
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className={`${activeTab === 'categories' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'hover:bg-red-50 hover:text-red-600'}`}
            >
              Kategori
            </TabsTrigger>
            <TabsTrigger
              value="shelf_positions"
              className={`${activeTab === 'shelf_positions' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'hover:bg-red-50 hover:text-red-600'}`}
            >
              Posisi Rak
            </TabsTrigger>
          </TabsList>

          {/* Tab Content */}
          <div className="mt-6">
            {/* Warehouses Content */}
            {activeTab === 'warehouses' && (
              <div>
                <Card className="border-red-100 shadow-sm">
                  <CardHeader className="bg-red-50">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-red-700">Gudang</CardTitle>
                      <Button
                        onClick={() => {
                          setNewWarehouseData({
                            code: '',
                            name: '',
                            address: '',
                            phone: '',
                            email: '',
                            capacity: 0
                          });
                          setIsWarehouseDialogOpen(true);
                        }}
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                      >
                        <FaPlus className="mr-2" /> Tambah Gudang
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex justify-between mb-4">
                      <div className="relative w-72">
                        <Input
                          className="pl-10 border-red-100 focus:border-red-300"
                          placeholder="Cari gudang..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
                      </div>
                    </div>

                    {isLoading ? (
                      <div className="flex justify-center py-8">
                        <Loader className="h-8 w-8 animate-spin text-red-500" />
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Kode</TableHead>
                            <TableHead>Nama Gudang</TableHead>
                            <TableHead>Alamat</TableHead>
                            <TableHead>Kapasitas</TableHead>
                            {/* <TableHead>Jumlah Produk</TableHead> */}
                            <TableHead>Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {warehouses.length > 0 ? (
                            warehouses.map((warehouse) => (
                              <TableRow key={warehouse.id}>
                                <TableCell className="font-medium">{warehouse.warehouse_code}</TableCell>
                                <TableCell>{warehouse.warehouse_name}</TableCell>
                                <TableCell>{warehouse.address}</TableCell>
                                <TableCell>{warehouse.capacity}</TableCell>
                                {/* <TableCell>{warehouse.productCount}</TableCell> */}
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-red-100 hover:bg-red-50 hover:text-red-600"
                                      onClick={() => {
                                        setSelectedWarehouse(warehouse);
                                        setNewWarehouseData({
                                          code: warehouse.warehouse_code,
                                          name: warehouse.warehouse_name,
                                          address: warehouse.address,
                                          phone: warehouse.phone || '',
                                          email: warehouse.email || '',
                                          capacity: warehouse.capacity
                                        });
                                        setIsWarehouseDialogOpen(true);
                                      }}
                                    >
                                      <FaEdit className="text-red-600" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-red-100 hover:bg-red-50 hover:text-red-600"
                                      onClick={() => {
                                        setSelectedWarehouse(warehouse);
                                        setIsDeleteWarehouseDialogOpen(true);
                                      }}
                                    >
                                      <FaTrash className="text-red-600" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                                Tidak ada data gudang
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Racks Content */}
            {activeTab === 'racks' && (
              <div>
                <Card className="border-red-100 shadow-sm">
                  <CardHeader className="bg-red-50">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-red-700">Rak</CardTitle>
                      <Button
                        onClick={() => {
                          setSelectedRack(null);
                          setNewRackData({
                            code: '',
                            name: '',
                            warehouseId: '',
                            floor: 1,
                            capacity: 100
                          });
                          setIsRackDialogOpen(true);
                        }}
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                      >
                        <FaPlus className="mr-2" /> Tambah Rak
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex justify-between mb-4">
                      <div className="relative w-72">
                        <Input
                          className="pl-10 border-red-100 focus:border-red-300"
                          placeholder="Cari rak..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
                      </div>
                    </div>

                    {isLoading ? (
                      <div className="flex justify-center py-8">
                        <Loader className="h-8 w-8 animate-spin text-red-500" />
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Kode</TableHead>
                            <TableHead>Nama</TableHead>
                            <TableHead>Gudang</TableHead>
                            <TableHead>Lantai</TableHead>
                            <TableHead>Kapasitas</TableHead>
                            <TableHead>Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {racks.length > 0 ? (
                            racks.map((rack) => (
                              <TableRow key={rack.id}>
                                <TableCell className="font-medium">{rack.code}</TableCell>
                                <TableCell>{rack.name}</TableCell>
                                <TableCell>{warehouses.find(w => w.id === rack.warehouseId)?.warehouse_name || '-'}</TableCell>
                                <TableCell>{rack.floor}</TableCell>
                                <TableCell>{rack.capacity}</TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-red-100 hover:bg-red-50 hover:text-red-600"
                                      onClick={() => {
                                        setSelectedRack(rack);
                                        setNewRackData({
                                          code: rack.code,
                                          name: rack.name,
                                          warehouseId: rack.warehouseId,
                                          floor: rack.floor,
                                          capacity: rack.capacity
                                        });
                                        setIsRackDialogOpen(true);
                                      }}
                                    >
                                      <FaEdit className="text-red-600" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-red-100 hover:bg-red-50 hover:text-red-600"
                                      onClick={() => {
                                        setSelectedRack(rack);
                                        setIsDeleteRackDialogOpen(true);
                                      }}
                                    >
                                      <FaTrash className="text-red-600" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                                Tidak ada data rak
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Categories Content */}
            {activeTab === 'categories' && (
              <div>
                <Card className="border-red-100 shadow-sm">
                  <CardHeader className="bg-red-50">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-red-700">Kategori</CardTitle>
                      <Button
                        onClick={() => {
                          setNewCategoryData({
                            name: '',
                            description: '',
                            color: 'gray'
                          });
                          setIsCategoryDialogOpen(true);
                        }}
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                      >
                        <FaPlus className="mr-2" /> Tambah Kategori
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex justify-between mb-4">
                      <div className="relative w-72">
                        <Input
                          className="pl-10 border-red-100 focus:border-red-300"
                          placeholder="Cari kategori..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
                      </div>
                    </div>

                    {isLoading ? (
                      <div className="flex justify-center py-8">
                        <Loader className="h-8 w-8 animate-spin text-red-500" />
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Nama</TableHead>
                            <TableHead>Deskripsi</TableHead>
                            <TableHead>Warna</TableHead>
                            <TableHead>Jumlah Produk</TableHead>
                            <TableHead>Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {categories.length > 0 ? (
                            categories.map((category) => (
                              <TableRow key={category.id}>
                                <TableCell className="font-medium">{category.name}</TableCell>
                                <TableCell>{category.description || '-'}</TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <div
                                      className="w-4 h-4 rounded-full mr-2"
                                      style={{ backgroundColor: category.color || 'gray' }}
                                    />
                                    {category.color}
                                  </div>
                                </TableCell>
                                <TableCell>{category.productCount}</TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-red-100 hover:bg-red-50 hover:text-red-600"
                                      onClick={() => {
                                        setSelectedCategory(category);
                                        setNewCategoryData({
                                          name: category.name,
                                          description: category.description || '',
                                          color: category.color || 'gray'
                                        });
                                        setIsCategoryDialogOpen(true);
                                      }}
                                    >
                                      <FaEdit className="text-red-600" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-red-100 hover:bg-red-50 hover:text-red-600"
                                      onClick={() => {
                                        setSelectedCategory(category);
                                        setIsDeleteCategoryDialogOpen(true);
                                      }}
                                    >
                                      <FaTrash className="text-red-600" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                                Tidak ada data kategori
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Shelf Positions Content */}
            {activeTab === 'shelf_positions' && (
              <div>
                <Card className="border-red-100 shadow-sm">
                  <CardHeader className="bg-red-50">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-red-700">Posisi Rak</CardTitle>
                      <Button
                        onClick={handleAddShelf}
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                      >
                        <FaPlus className="mr-2" /> Tambah Posisi
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex justify-between mb-4">
                      <div className="relative w-72">
                        <Input
                          className="pl-10 border-red-100 focus:border-red-300"
                          placeholder="Cari posisi rak..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
                      </div>
                    </div>

                    {isLoading ? (
                      <div className="flex justify-center py-8">
                        <Loader className="h-8 w-8 animate-spin text-red-500" />
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Kode</TableHead>
                            <TableHead>Nama Rak</TableHead>
                            <TableHead>Level</TableHead>
                            <TableHead>Bagian</TableHead>
                            <TableHead>Kapasitas</TableHead>
                            <TableHead>Terpakai</TableHead>
                            <TableHead>Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {shelfPositions.length > 0 ? (
                            shelfPositions.map((position) => (
                              <TableRow key={position.id}>
                                <TableCell className="font-medium">{position.code}</TableCell>
                                <TableCell>{position.shelfName}</TableCell>
                                <TableCell>{position.level}</TableCell>
                                <TableCell>{position.section}</TableCell>
                                <TableCell>{position.capacity}</TableCell>
                                <TableCell>{position.currentOccupancy} ({Math.round((position.currentOccupancy / position.capacity) * 100)}%)</TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-red-100 hover:bg-red-50 hover:text-red-600"
                                      onClick={() => handleEditShelfPosition(position)}
                                    >
                                      <FaEdit className="text-red-600" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-red-100 hover:bg-red-50 hover:text-red-600"
                                      onClick={() => handleDeleteShelfPosition(position)}
                                    >
                                      <FaTrash className="text-red-600" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                                Tidak ada data posisi rak
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </Tabs>
      </div>

      {/* Dialogs */}
      <Dialog open={isShelfDialogOpen} onOpenChange={setIsShelfDialogOpen}>
        <DialogContent className="max-w-md border-red-100">
          <DialogHeader>
            <DialogTitle className="text-red-700">Tambah Posisi Rak</DialogTitle>
            <DialogDescription>
              Tambahkan posisi rak baru untuk pengelolaan inventori
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="code" className="text-right">
                Kode
              </Label>
              <Input
                id="code"
                value={newShelfPosition.code}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, code: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="A01"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="shelfName" className="text-right">
                Nama Rak
              </Label>
              <Input
                id="shelfName"
                value={newShelfPosition.shelfName}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, shelfName: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Rak A"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rackId" className="text-right">
                Rak
              </Label>
              <select
                id="rackId"
                value={newShelfPosition.rackId}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, rackId: e.target.value })}
                className="col-span-3 h-10 rounded-md border border-red-100 px-3 py-2"
              >
                <option value="">-- Pilih Rak --</option>
                {racks.map((rack) => (
                  <option key={rack.id} value={rack.id}>
                    {rack.code} - {rack.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="level" className="text-right">
                Level
              </Label>
              <Input
                id="level"
                type="number"
                value={newShelfPosition.level}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, level: parseInt(e.target.value) || 1 })}
                className="col-span-3 border-red-100"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="section" className="text-right">
                Bagian
              </Label>
              <Input
                id="section"
                value={newShelfPosition.section}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, section: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Depan/Tengah/Belakang"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="capacity" className="text-right">
                Kapasitas
              </Label>
              <Input
                id="capacity"
                type="number"
                value={newShelfPosition.capacity}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, capacity: parseInt(e.target.value) || 0 })}
                className="col-span-3 border-red-100"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Deskripsi
              </Label>
              <Input
                id="description"
                value={newShelfPosition.description}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, description: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Deskripsi opsional"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShelfDialogOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={submitAddShelfPosition}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" />
                  Simpan
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditShelfDialogOpen} onOpenChange={setIsEditShelfDialogOpen}>
        <DialogContent className="max-w-md border-red-100">
          <DialogHeader>
            <DialogTitle className="text-red-700">Edit Posisi Rak</DialogTitle>
            <DialogDescription>
              Perbarui data posisi rak
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-code" className="text-right">
                Kode
              </Label>
              <Input
                id="edit-code"
                value={newShelfPosition.code}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, code: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="A01"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-shelfName" className="text-right">
                Nama Rak
              </Label>
              <Input
                id="edit-shelfName"
                value={newShelfPosition.shelfName}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, shelfName: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Rak A"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-level" className="text-right">
                Level
              </Label>
              <Input
                id="edit-level"
                type="number"
                value={newShelfPosition.level}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, level: parseInt(e.target.value) || 1 })}
                className="col-span-3 border-red-100"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-section" className="text-right">
                Bagian
              </Label>
              <Input
                id="edit-section"
                value={newShelfPosition.section}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, section: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Depan/Tengah/Belakang"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-capacity" className="text-right">
                Kapasitas
              </Label>
              <Input
                id="edit-capacity"
                type="number"
                value={newShelfPosition.capacity}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, capacity: parseInt(e.target.value) || 0 })}
                className="col-span-3 border-red-100"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-description" className="text-right">
                Deskripsi
              </Label>
              <Input
                id="edit-description"
                value={newShelfPosition.description}
                onChange={(e) => setNewShelfPosition({ ...newShelfPosition, description: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Deskripsi opsional"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditShelfDialogOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={submitEditShelfPosition}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" />
                  Perbarui
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteShelfDialogOpen} onOpenChange={setIsDeleteShelfDialogOpen}>
        <AlertDialogContent className="border-red-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-700">Konfirmasi Hapus</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus posisi rak {selectedShelfPosition?.code}?
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteShelfDialogOpen(false)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={submitDeleteShelfPosition}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Hapus'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Warehouse Dialog Components */}
      <Dialog open={isWarehouseDialogOpen} onOpenChange={setIsWarehouseDialogOpen}>
        <DialogContent className="max-w-md border-red-100">
          <DialogHeader>
            <DialogTitle className="text-red-700">
              {selectedWarehouse ? 'Edit Gudang' : 'Tambah Gudang'}
            </DialogTitle>
            <DialogDescription>
              {selectedWarehouse ? 'Perbarui data gudang' : 'Tambahkan gudang baru untuk pengelolaan inventori'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-code" className="text-right">
                Kode
              </Label>
              <div className='col-span-3'>
                <Input
                  id="warehouse-code"
                  value={newWarehouseData.code}
                  onChange={(e) => setNewWarehouseData({ ...newWarehouseData, code: e.target.value })}
                  className="border-red-100"
                  placeholder="WH-001"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-name" className="text-right">
                Nama
              </Label>
              <div className='col-span-3'>
                <Input
                  id="warehouse-name"
                  value={newWarehouseData.name}
                  onChange={(e) => setNewWarehouseData({ ...newWarehouseData, name: e.target.value })}
                  className="border-red-100"
                  placeholder="Gudang Utama"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-address" className="text-right">
                Alamat
              </Label>

              <div className='col-span-3'>
                <Input
                  id="warehouse-address"
                  value={newWarehouseData.address}
                  onChange={(e) => setNewWarehouseData({ ...newWarehouseData, address: e.target.value })}
                  className="border-red-100"
                  placeholder="Jl. Contoh No. 123"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-phone" className="text-right">
                Telepon
              </Label>
              <div className='col-span-3'>
                <Input
                  id="warehouse-phone"
                  value={newWarehouseData.phone}
                  onChange={(e) => setNewWarehouseData({ ...newWarehouseData, phone: e.target.value })}
                  className="border-red-100"
                  placeholder="021-1234567"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-email" className="text-right">
                Email
              </Label>
              <div className='col-span-3'>
                <Input
                  id="warehouse-email"
                  value={newWarehouseData.email}
                  onChange={(e) => setNewWarehouseData({ ...newWarehouseData, email: e.target.value })}
                  className="border-red-100"
                  placeholder="gudang@example.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-capacity" className="text-right">
                Kapasitas
              </Label>
              <div className='col-span-3'>
                <Input
                  id="warehouse-capacity"
                  type="number"
                  value={newWarehouseData.capacity}
                  onChange={(e) => setNewWarehouseData({ ...newWarehouseData, capacity: parseInt(e.target.value) || 0 })}
                  className="border-red-100"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsWarehouseDialogOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={selectedWarehouse ? submitEditWarehouse : submitAddWarehouse}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" />
                  {selectedWarehouse ? 'Perbarui' : 'Simpan'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteWarehouseDialogOpen} onOpenChange={setIsDeleteWarehouseDialogOpen}>
        <AlertDialogContent className="border-red-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-700">Konfirmasi Hapus</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus gudang {selectedWarehouse?.warehouse_code} - {selectedWarehouse?.warehouse_name}?
              Tindakan ini tidak dapat dibatalkan dan dapat mempengaruhi rak dan posisi yang terkait.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteWarehouseDialogOpen(false)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={submitDeleteWarehouse}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Hapus'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rack Dialog Components */}
      <Dialog open={isRackDialogOpen} onOpenChange={setIsRackDialogOpen}>
        <DialogContent className="max-w-md border-red-100">
          <DialogHeader>
            <DialogTitle className="text-red-700">
              {selectedRack ? 'Edit Rak' : 'Tambah Rak'}
            </DialogTitle>
            <DialogDescription>
              {selectedRack ? 'Perbarui data rak' : 'Tambahkan rak baru untuk pengelolaan inventori'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rack-code" className="text-right">
                Kode
              </Label>
              <Input
                id="rack-code"
                value={newRackData.code}
                onChange={(e) => setNewRackData({ ...newRackData, code: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="R-001"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rack-name" className="text-right">
                Nama
              </Label>
              <Input
                id="rack-name"
                value={newRackData.name}
                onChange={(e) => setNewRackData({ ...newRackData, name: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Rak A1"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rack-warehouse" className="text-right">
                Gudang
              </Label>
              <select
                id="rack-warehouse"
                value={newRackData.warehouseId}
                onChange={(e) => setNewRackData({ ...newRackData, warehouseId: e.target.value })}
                className="col-span-3 h-10 rounded-md border border-red-100 px-3 py-2"
              >
                <option value="">-- Pilih Gudang --</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.warehouse_code} - {warehouse.warehouse_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rack-floor" className="text-right">
                Lantai
              </Label>
              <Input
                id="rack-floor"
                type="number"
                value={newRackData.floor}
                onChange={(e) => setNewRackData({ ...newRackData, floor: parseInt(e.target.value) || 1 })}
                className="col-span-3 border-red-100"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rack-capacity" className="text-right">
                Kapasitas
              </Label>
              <Input
                id="rack-capacity"
                type="number"
                value={newRackData.capacity}
                onChange={(e) => setNewRackData({ ...newRackData, capacity: parseInt(e.target.value) || 0 })}
                className="col-span-3 border-red-100"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRackDialogOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={selectedRack ? submitEditRack : submitAddRack}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" />
                  {selectedRack ? 'Perbarui' : 'Simpan'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteRackDialogOpen} onOpenChange={setIsDeleteRackDialogOpen}>
        <AlertDialogContent className="border-red-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-700">Konfirmasi Hapus</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus rak {selectedRack?.code} - {selectedRack?.name}?
              Tindakan ini tidak dapat dibatalkan dan dapat mempengaruhi posisi rak yang terkait.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteRackDialogOpen(false)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={submitDeleteRack}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Hapus'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Category Dialog Components */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent className="max-w-md border-red-100">
          <DialogHeader>
            <DialogTitle className="text-red-700">
              {selectedCategory ? 'Edit Kategori' : 'Tambah Kategori'}
            </DialogTitle>
            <DialogDescription>
              {selectedCategory ? 'Perbarui data kategori' : 'Tambahkan kategori baru untuk pengelompokan produk'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category-name" className="text-right">
                Nama
              </Label>
              <Input
                id="category-name"
                value={newCategoryData.name}
                onChange={(e) => setNewCategoryData({ ...newCategoryData, name: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Vitamin"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category-description" className="text-right">
                Deskripsi
              </Label>
              <Input
                id="category-description"
                value={newCategoryData.description}
                onChange={(e) => setNewCategoryData({ ...newCategoryData, description: e.target.value })}
                className="col-span-3 border-red-100"
                placeholder="Deskripsi kategori"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category-color" className="text-right">
                Warna
              </Label>
              <div className="col-span-3 flex items-center space-x-3">
                <select
                  id="category-color"
                  value={newCategoryData.color}
                  onChange={(e) => setNewCategoryData({ ...newCategoryData, color: e.target.value })}
                  className="h-10 rounded-md border border-red-100 px-3 py-2 w-40"
                >
                  <option value="gray">Abu-abu</option>
                  <option value="red">Merah</option>
                  <option value="green">Hijau</option>
                  <option value="blue">Biru</option>
                  <option value="yellow">Kuning</option>
                  <option value="purple">Ungu</option>
                  <option value="pink">Pink</option>
                  <option value="orange">Oranye</option>
                </select>
                <div
                  className="w-6 h-6 rounded-full"
                  style={{ backgroundColor: newCategoryData.color }}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={selectedCategory ? submitEditCategory : submitAddCategory}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" />
                  {selectedCategory ? 'Perbarui' : 'Simpan'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteCategoryDialogOpen} onOpenChange={setIsDeleteCategoryDialogOpen}>
        <AlertDialogContent className="border-red-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-700">Konfirmasi Hapus</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus kategori {selectedCategory?.name}?
              Tindakan ini tidak dapat dibatalkan dan dapat mempengaruhi produk yang terkait dengan kategori ini.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteCategoryDialogOpen(false)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={submitDeleteCategory}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Hapus'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        <Card className="border-orange-200 hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <FaUsers className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <CardTitle className="text-lg text-gray-900">Supplier/PBF</CardTitle>
                  <CardDescription>Kelola data supplier dan PBF</CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Manajemen lengkap supplier dan pricelist
              </div>
              <Link href="/inventory/master/suppliers">
                <Button size="sm" className="bg-gradient-to-r from-orange-500 to-amber-500">
                  Kelola
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <FaIndustry className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <CardTitle className="text-lg text-gray-900">Principal/Produsen</CardTitle>
                  <CardDescription>Kelola data principal dan manufaktur</CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Manajemen principal dan manufacturer
              </div>
              <Link href="/inventory/master/suppliers?tab=principals">
                <Button size="sm" className="bg-gradient-to-r from-orange-500 to-amber-500">
                  Kelola
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <FaMoneyBillWave className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <CardTitle className="text-lg text-gray-900">Pricelist</CardTitle>
                  <CardDescription>Upload dan kelola pricelist</CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Upload Excel/CSV dan manajemen harga
              </div>
              <Link href="/inventory/master/suppliers?tab=pricelists">
                <Button size="sm" className="bg-gradient-to-r from-orange-500 to-amber-500">
                  Kelola
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default MasterInventoryPage;
