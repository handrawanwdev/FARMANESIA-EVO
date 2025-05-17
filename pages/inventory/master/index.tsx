import { useState, useEffect, useMemo, useCallback, ReactNode, ReactElement } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

// Types
import { Warehouse, Rack, WarehouseFormValues, RackFormValues, Category } from '@/types/inventory';

// Services & Hooks
import { warehouseService, rackService } from '@/services/inventory.service';
import { useCategories } from '@/hooks/useCategories';

// Components
import { CategoryList } from '@/components/inventory/CategoryList';

// Components
import Layout from '@/components/Layout';
import { Breadcrumbs } from '@/components/common/breadcrumbs';

// UI Components
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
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
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Alert,
  AlertDescription,
  AlertTitle
} from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';

// Icons
import { 
  FaPlus, 
  FaSearch, 
  FaEdit, 
  FaTrash, 
  FaBox, 
  FaWarehouse, 
  FaBoxes, 
  FaTags,
  FaBuilding,
  FaTablets,
  FaMoneyBillWave,
  FaTruck,
  FaSave,
  FaTimes,
  FaCheck,
  FaPills,
  FaLayerGroup,
  FaFilter,
  FaFileExcel,
  FaFilePdf,
  FaFileCsv,
  FaDownload,
  FaUpload,
  FaBoxesStacked
} from 'react-icons/fa';

import { 
  Loader2 as Loader, 
  PlusCircle, 
  Search, 
  Filter as FilterIcon, 
  RefreshCw, 
  Edit, 
  Trash2, 
  Clipboard, 
  CheckCircle, 
  Copy, 
  Layers,
  AlertCircle
} from 'lucide-react';

// Import the DashboardLayout component
import { DashboardLayout } from '@/components/layouts/DashboardLayout';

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

// Category Management Component
const CategoryManagement = () => {
  const {
    categories,
    isLoading,
    searchQuery,
    setSearchQuery,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,
  } = useCategories();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium">Kelola Kategori</h2>
        <p className="text-sm text-muted-foreground">
          Kelola kategori produk untuk mengorganisir inventaris Anda
        </p>
      </div>
      
      <CategoryList
        categories={categories}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        onCreate={createCategory}
        onUpdate={updateCategory}
        onDelete={deleteCategory}
        onToggleStatus={toggleCategoryStatus}
      />
    </div>
  );
};

// Mock data for other sections
const mockWarehouses: Warehouse[] = [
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
const MasterInventoryPage: NextPage = () => {
  const router = useRouter();
  const { toast } = useToast();
  
  // UI State
  const [activeTab, setActiveTab] = useState('warehouses');
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Warehouse State
  const [warehouses, setWarehouses] = useState<Warehouse[]>(mockWarehouses);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const [isWarehouseDialogOpen, setIsWarehouseDialogOpen] = useState(false);
  const [isDeleteWarehouseDialogOpen, setIsDeleteWarehouseDialogOpen] = useState(false);
  const [warehouseToDelete, setWarehouseToDelete] = useState<Warehouse | null>(null);
  
  // Rack State
  const [racks, setRacks] = useState<Rack[]>(mockRacks);
  const [selectedRack, setSelectedRack] = useState<Rack | null>(null);
  const [isRackDialogOpen, setIsRackDialogOpen] = useState(false);
  const [isDeleteRackDialogOpen, setIsDeleteRackDialogOpen] = useState(false);
  const [rackToDelete, setRackToDelete] = useState<Rack | null>(null);
  
  // Category State
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isDeleteCategoryDialogOpen, setIsDeleteCategoryDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  
  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        // TODO: Uncomment these when API is ready
        // const warehousesRes = await warehouseService.getAll();
        // setWarehouses(warehousesRes.data);
        
        // const racksRes = await rackService.getAll();
        // setRacks(racksRes.data);
      } catch (error) {
        console.error('Error loading data:', error);
        toast({
          title: 'Error',
          description: 'Gagal memuat data',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [toast]);
  
  // Filter data based on search query
  const filteredWarehouses = useMemo(() => {
    if (!searchQuery) return warehouses;
    const query = searchQuery.toLowerCase();
    return warehouses.filter(warehouse => 
      warehouse.name.toLowerCase().includes(query) || 
      warehouse.code.toLowerCase().includes(query)
    );
  }, [warehouses, searchQuery]);
  
  const filteredRacks = useMemo(() => {
    if (!searchQuery) return racks;
    const query = searchQuery.toLowerCase();
    return racks.filter(rack => 
      rack.name.toLowerCase().includes(query) || 
      rack.code.toLowerCase().includes(query)
    );
  }, [racks, searchQuery]);
  
  const filteredCategories = useMemo(() => {
    if (!searchQuery) return categories;
    const query = searchQuery.toLowerCase();
    return categories.filter(category => 
      category.name.toLowerCase().includes(query) ||
      (category.description?.toLowerCase() || '').includes(query)
    );
  }, [categories, searchQuery]);
  
  // Warehouse Handlers
  const handleAddWarehouse = () => {
    setSelectedWarehouse(null);
    setIsWarehouseDialogOpen(true);
  };
  
  const handleEditWarehouse = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setIsWarehouseDialogOpen(true);
  };
  
  const handleDeleteWarehouse = (warehouse: Warehouse) => {
    setWarehouseToDelete(warehouse);
    setIsDeleteWarehouseDialogOpen(true);
  };
  
  const confirmDeleteWarehouse = async () => {
    if (!warehouseToDelete) return;
    
    try {
      setIsSubmitting(true);
      // await warehouseService.delete(warehouseToDelete.id);
      setWarehouses(prev => prev.filter(w => w.id !== warehouseToDelete?.id));
      toast({
        title: 'Sukses',
        description: 'Gudang berhasil dihapus',
        variant: 'default',
      });
    } catch (error) {
      console.error('Gagal menghapus gudang:', error);
      toast({
        title: 'Error',
        description: 'Gagal menghapus gudang',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
      setIsDeleteWarehouseDialogOpen(false);
      setWarehouseToDelete(null);
    }
  };
  
  // Rack Handlers
  const handleAddRack = () => {
    setSelectedRack(null);
    setIsRackDialogOpen(true);
  };
  
  const handleEditRack = (rack: Rack) => {
    setSelectedRack(rack);
    setIsRackDialogOpen(true);
  };
  
  const handleDeleteRack = (rack: Rack) => {
    setRackToDelete(rack);
    setIsDeleteRackDialogOpen(true);
  };
  
  const confirmDeleteRack = async () => {
    if (!rackToDelete) return;
    
    try {
      setIsSubmitting(true);
      // TODO: Uncomment when API is ready
      // await rackService.delete(rackToDelete.id);
      setRacks(prev => prev.filter(r => r.id !== rackToDelete.id));
      toast({
        title: 'Sukses',
        description: 'Rak berhasil dihapus',
        variant: 'default',
      });
    } catch (error) {
      console.error('Gagal menghapus rak:', error);
      toast({
        title: 'Error',
        description: 'Gagal menghapus rak',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
      setIsDeleteRackDialogOpen(false);
      setRackToDelete(null);
    }
  };

  // Form handlers
  const handleSaveWarehouse = async (data: Warehouse) => {
    try {
      setIsSubmitting(true);
      if (selectedWarehouse) {
        // Update existing warehouse
        // const updated = await warehouseService.update(selectedWarehouse.id, data);
        setWarehouses(prev => 
          prev.map(w => w.id === selectedWarehouse.id ? { ...w, ...data } : w)
        );
        toast({
          title: 'Sukses',
          description: 'Gudang berhasil diperbarui',
          variant: 'default',
        });
      } else {
        // Create new warehouse
        // const newWarehouse = await warehouseService.create(data);
        const newWarehouse = { ...data, id: Date.now().toString(), productCount: 0 };
        setWarehouses(prev => [...prev, newWarehouse]);
        toast({
          title: 'Sukses',
          description: 'Gudang berhasil ditambahkan',
          variant: 'default',
        });
      }
      setIsWarehouseDialogOpen(false);
    } catch (error) {
      console.error('Gagal menyimpan gudang:', error);
      toast({
        title: 'Error',
        description: 'Gagal menyimpan gudang',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveRack = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const data = {
      code: formData.get('code') as string,
      name: formData.get('name') as string,
      warehouseId: formData.get('warehouseId') as string,
      floor: Number(formData.get('floor')),
      capacity: Number(formData.get('capacity')),
      description: formData.get('description') as string,
      isActive: formData.get('isActive') === 'on'
    };

    try {
      setIsSubmitting(true);
      if (selectedRack) {
        // Update existing rack
        const updatedRack = { 
          ...selectedRack, 
          ...data,
          warehouse: warehouses.find(w => w.id === data.warehouseId)
        };
        setRacks(prev => 
          prev.map(r => r.id === selectedRack.id ? updatedRack : r)
        );
        toast({
          title: 'Sukses',
          description: 'Rak berhasil diperbarui',
          variant: 'default',
        });
      } else {
        // Create new rack
        const newRack = { 
          ...data, 
          id: Date.now().toString(), 
          productCount: 0,
          warehouse: warehouses.find(w => w.id === data.warehouseId)
        } as Rack;
        setRacks(prev => [...prev, newRack]);
        toast({
          title: 'Sukses',
          description: 'Rak berhasil ditambahkan',
          variant: 'default',
        });
      }
      setIsRackDialogOpen(false);
      setSelectedRack(null);
    } catch (error) {
      console.error('Gagal menyimpan rak:', error);
      toast({
        title: 'Error',
        description: 'Gagal menyimpan rak',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render UI
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  // Clean up the component structure
  const renderBreadcrumbs = () => (
    <Breadcrumbs
      items={[
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Inventori', href: '/inventory' },
        { title: 'Master Data', href: '/inventory/master' },
      ]}
    />
  );

  const renderNavigationTabs = () => (
    <div className="mb-6 bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
      <div className="flex space-x-1 overflow-x-auto py-2 px-2 scrollbar-hide">
        <Link href="/inventory" className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600">
          <FaBox className="w-4 h-4 mr-1.5" />
          <span>Stok</span>
        </Link>
        <Link href="/inventory/master" className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm bg-red-50 text-red-600 font-medium">
          <FaTags className="w-4 h-4 mr-1.5" />
          <span>Master Data</span>
        </Link>
        <Link href="/inventory/transactions" className="flex items-center px-3 py-2 rounded-md transition-all whitespace-nowrap text-sm hover:bg-red-50 text-gray-700 hover:text-red-600">
          <FaExchangeAlt className="w-4 h-4 mr-1.5" />
          <span>Transaksi</span>
        </Link>
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <Head>
        <title>Master Data - Inventory</title>
      </Head>

      <div className="container mx-auto py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Master Data</h1>
          <div className="flex space-x-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Cari..."
                className="pl-8 w-[200px] lg:w-[300px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="warehouses" className="flex items-center gap-2">
              <FaWarehouse className="h-4 w-4" />
              <span>Gudang</span>
            </TabsTrigger>
            <TabsTrigger value="racks" className="flex items-center gap-2">
              <FaBoxes className="h-4 w-4" />
              <span>Rak</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center gap-2">
              <FaTags className="h-4 w-4" />
              <span>Kategori</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="warehouses">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium">Daftar Gudang</CardTitle>
                <Button onClick={handleAddWarehouse} size="sm">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Tambah Gudang
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kode</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Alamat</TableHead>
                      <TableHead>Kapasitas</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWarehouses.map((warehouse) => (
                      <TableRow key={warehouse.id}>
                        <TableCell className="font-medium">{warehouse.code}</TableCell>
                        <TableCell>{warehouse.name}</TableCell>
                        <TableCell>{warehouse.address}</TableCell>
                        <TableCell>{warehouse.capacity}</TableCell>
                        <TableCell>
                          <Badge variant={warehouse.isActive ? 'default' : 'secondary'}>
                            {warehouse.isActive ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditWarehouse(warehouse)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteWarehouse(warehouse)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="racks">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium">Daftar Rak</CardTitle>
                <Button onClick={handleAddRack} size="sm">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Tambah Rak
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kode</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Gudang</TableHead>
                      <TableHead>Lantai</TableHead>
                      <TableHead>Kapasitas</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRacks.map((rack) => (
                      <TableRow key={rack.id}>
                        <TableCell className="font-medium">{rack.code}</TableCell>
                        <TableCell>{rack.name}</TableCell>
                        <TableCell>{rack.warehouse?.name || 'N/A'}</TableCell>
                        <TableCell>{rack.floor}</TableCell>
                        <TableCell>{rack.capacity}</TableCell>
                        <TableCell>
                          <Badge variant={rack.isActive ? 'default' : 'secondary'}>
                            {rack.isActive ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditRack(rack)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteRack(rack)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Warehouse Dialog */}
      <Dialog open={isWarehouseDialogOpen} onOpenChange={setIsWarehouseDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{selectedWarehouse ? 'Edit Gudang' : 'Tambah Gudang Baru'}</DialogTitle>
            <DialogDescription>
              {selectedWarehouse 
                ? 'Perbarui detail gudang' 
                : 'Tambahkan gudang baru ke dalam sistem'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="code" className="text-right">
                Kode <span className="text-red-500">*</span>
              </Label>
              <Input
                id="code"
                defaultValue={selectedWarehouse?.code}
                className="col-span-3"
                placeholder="WH-001"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Nama <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                defaultValue={selectedWarehouse?.name}
                className="col-span-3"
                placeholder="Nama Gudang"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="address" className="text-right">
                Alamat
              </Label>
              <Input
                id="address"
                defaultValue={selectedWarehouse?.address}
                className="col-span-3"
                placeholder="Alamat lengkap"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="capacity" className="text-right">
                Kapasitas
              </Label>
              <Input
                id="capacity"
                type="number"
                defaultValue={selectedWarehouse?.capacity}
                className="col-span-3"
                placeholder="1000"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsWarehouseDialogOpen(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button 
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteWarehouseDialogOpen} onOpenChange={setIsDeleteWarehouseDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan menghapus gudang <span className="font-semibold">{warehouseToDelete?.name}</span>.
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteWarehouse}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );

  // Load data saat komponen dimuat
  useEffect(() => {
    fetchWarehouses();
    fetchRacks();
  }, [fetchWarehouses, fetchRacks]);

  // Form untuk Gudang
  const warehouseForm = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseFormSchema),
    defaultValues: {
      code: '',
      name: '',
      description: '',
      address: '',
      phone: '',
      email: '',
      capacity: 0,
      isActive: true
    }
  });

  // Form untuk Rak
  const rackForm = useForm<RackFormValues>({
    resolver: zodResolver(rackFormSchema),
    defaultValues: {
      code: '',
      name: '',
      warehouseId: '',
      floor: 1,
      capacity: 0,
      description: '',
      isActive: true
    }
  });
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

  const handleEditShelfPosition = async () => {
    try {
      setIsShelfLoading(true);
      await axios.put('/api/inventory/shelf-positions', {
        id: selectedShelfPosition?.id,
        ...newShelfPosition,
      });
      const updatedShelfPositions = shelfPositions.map(shelf => {
        if (shelf.id === selectedShelfPosition?.id) {
          return { ...shelf, ...newShelfPosition };
        }
        return shelf;
      });
      setShelfPositions(updatedShelfPositions);
      setIsEditShelfDialogOpen(false);
    } catch (error) {
      console.error('Error editing shelf position:', error);
    } finally {
      setIsShelfLoading(false);
    }
  };

  const handleDeleteShelfPosition = async () => {
    try {
      setIsShelfLoading(true);
      await axios.delete(`/api/inventory/shelf-positions?id=${selectedShelfPosition?.id}`);
      const updatedShelfPositions = shelfPositions.filter(shelf => shelf.id !== selectedShelfPosition?.id);
      setShelfPositions(updatedShelfPositions);
      setIsDeleteShelfAlertOpen(false);
    } catch (error) {
      console.error('Error deleting shelf position:', error);
    } finally {
      setIsShelfLoading(false);
    }
  };

  const handleAddDosageForm = async () => {
    try {
      setIsDosageFormLoading(true);
      const response = await axios.post('/api/inventory/dosage-forms', newDosageForm);
      setDosageForms([response.data, ...dosageForms]);
      setNewDosageForm({
        id: '',
        name: '',
        description: '',
        productCount: 0,
      });
      setIsAddDosageFormDialogOpen(false);
    } catch (error) {
      console.error('Error adding dosage form:', error);
    } finally {
      setIsDosageFormLoading(false);
    }
  };

  const handleEditDosageForm = async () => {
    try {
      setIsDosageFormLoading(true);
      await axios.put('/api/inventory/dosage-forms', newDosageForm);
      setIsEditDosageFormDialogOpen(false);
    } catch (error) {
      console.error('Error editing dosage form:', error);
    } finally {
      setIsDosageFormLoading(false);
    }
  };

  const handleDeleteDosageForm = async () => {
    try {
      setIsDosageFormLoading(true);
      await axios.delete(`/api/inventory/dosage-forms?id=${selectedDosageForm?.id}`);
      const updatedDosageForms = dosageForms.filter(dosageForm => dosageForm.id !== selectedDosageForm?.id);
      setDosageForms(updatedDosageForms);
      setIsDeleteDosageFormAlertOpen(false);
    } catch (error) {
      console.error('Error deleting dosage form:', error);
    } finally {
      setIsDosageFormLoading(false);
    }
  };

  const handleAddPriceGroup = async () => {
    try {
      setIsPriceGroupLoading(true);
      const response = await axios.post('/api/inventory/price-groups', newPriceGroup);
      setPriceGroups([response.data, ...priceGroups]);
      setNewPriceGroup({
        id: '',
        name: '',
        marginPercentage: 0,
        description: '',
        productCount: 0,
      });
      setIsAddPriceGroupDialogOpen(false);
    } catch (error) {
      console.error('Error adding price group:', error);
    } finally {
      setIsPriceGroupLoading(false);
    }
  };

  const handleEditPriceGroup = async () => {
    try {
      setIsPriceGroupLoading(true);
      await axios.put('/api/inventory/price-groups', newPriceGroup);
      setIsEditPriceGroupDialogOpen(false);
    } catch (error) {
      console.error('Error editing price group:', error);
    } finally {
      setIsPriceGroupLoading(false);
    }
  };

  const handleDeletePriceGroup = async () => {
    try {
      setIsPriceGroupLoading(true);
      await axios.delete(`/api/inventory/price-groups?id=${selectedPriceGroup?.id}`);
      const updatedPriceGroups = priceGroups.filter(priceGroup => priceGroup.id !== selectedPriceGroup?.id);
      setPriceGroups(updatedPriceGroups);
      setIsDeletePriceGroupAlertOpen(false);
    } catch (error) {
      console.error('Error deleting price group:', error);
    } finally {
      setIsPriceGroupLoading(false);
    }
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
  return (
    <div className="space-y-6">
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
                  <path d="M336 64h-16c0-35.3-28.7-64-64-64s-64 28.7-64 64H48C21.5 64 0 85.5 0 112v352c0 26.51 21.49 48 48 48h416c26.51 0 48-21.49 48-48V112c0-26.51-21.49-48-48-48zm-6 400H54a6 6 0 0 1-6-6V86a6 6 0 0 1 6-6h404a6 6 0 0 1 6 6v340a6 6 0 0 1-6 6zm-42-92v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm-252 12c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36z"></path>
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
                  <path d="M332.8 320h38.4c6.4 0 12.8-6.4 12.8-12.8V172.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v134.4c0 6.4 6.4 12.8 12.8 12.8zm96 0h38.4c6.4 0 12.8-6.4 12.8-12.8V76.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v230.4c0 6.4 6.4 12.8 12.8 12.8zm-288 0h38.4c6.4 0 12.8-6.4 12.8-12.8V108.8c0-6.4-6.4-12.8-12.8-12.8h-38.4c-6.4 0-12.8 6.4-12.8 12.8v198.4c0 6.4 6.4 12.8 12.8 12.8zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm0-96v24c0 6.627-5.373 12-12 12H204c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h200c6.627 0 12 5.373 12 12zm-252 12c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36zm0 96c0 19.882-16.118 36-36 36s-36-16.118-36-36 16.118-36 36-36 36 16.118 36 36z"></path>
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
                  <path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H112C85.5 0 64 21.5 64 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"></path>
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
              <TabsList className="grid grid-cols-7 mb-6">
                <TabsTrigger value="kategori" className="flex items-center gap-2">
                  <FaTags className="w-4 h-4" />
                  <span>Kategori</span>
                </TabsTrigger>
                <TabsTrigger value="gudang" className="flex items-center gap-2">
                  <FaWarehouse className="w-4 h-4" />
                  <span>Gudang</span>
                </TabsTrigger>
                <TabsTrigger value="rak" className="flex items-center gap-2">
                  <FaBoxesStacked className="w-4 h-4" />
                  <span>Rak</span>
                </TabsTrigger>
                <TabsTrigger value="tataletak" className="flex items-center gap-2">
                  <FaBoxes className="w-4 h-4" />
                  <span>Tata Letak</span>
                </TabsTrigger>
                <TabsTrigger value="bentuksediaan" className="flex items-center gap-2">
                  <FaPills className="w-4 h-4" />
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

              <TabsContent value="gudang" className="mt-0">
                <div className="flex flex-col space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Daftar Gudang</h3>
                    <Button 
                      className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                      onClick={handleAddWarehouse}
                    >
                      <FaPlus className="mr-2 h-4 w-4" />
                      Tambah Gudang Baru
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="relative flex-1">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input
                        placeholder="Cari gudang..."
                        className="pl-10 border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
                        value={warehouseSearchTerm}
                        onChange={(e) => setWarehouseSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Daftar Gudang */}
                  <Card className="border-red-100 shadow-sm overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-red-50 hover:bg-red-100">
                          <TableHead className="text-gray-700">Kode</TableHead>
                          <TableHead className="text-gray-700">Nama Gudang</TableHead>
                          <TableHead className="text-gray-700">Alamat</TableHead>
                          <TableHead className="text-gray-700 text-center">Kapasitas</TableHead>
                          <TableHead className="text-gray-700 text-center">Status</TableHead>
                          <TableHead className="text-gray-700 text-center">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {warehouseLoading ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8">
                              <div className="flex justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : warehouses.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                              Tidak ada data gudang
                            </TableCell>
                          </TableRow>
                        ) : (
                          warehouses
                            .filter(warehouse => 
                              warehouse.name.toLowerCase().includes(warehouseSearchTerm.toLowerCase()) ||
                              warehouse.code.toLowerCase().includes(warehouseSearchTerm.toLowerCase())
                            )
                            .map((warehouse) => (
                              <TableRow key={warehouse.id} className="hover:bg-red-50">
                                <TableCell className="font-medium">{warehouse.code}</TableCell>
                                <TableCell>{warehouse.name}</TableCell>
                                <TableCell className="max-w-xs truncate">{warehouse.address || '-'}</TableCell>
                                <TableCell className="text-center">
                                  {warehouse.usedCapacity || 0} / {warehouse.capacity}
                                </TableCell>
                                <TableCell className="text-center">
                                  <Badge variant={warehouse.isActive ? 'default' : 'secondary'} className={cn(
                                    warehouse.isActive 
                                      ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                                  )}>
                                    {warehouse.isActive ? 'Aktif' : 'Nonaktif'}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                  <div className="flex justify-center space-x-2">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                                      onClick={() => handleEditWarehouse(warehouse)}
                                    >
                                      <FaEdit className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                                      onClick={() => {
                                        setSelectedWarehouse(warehouse);
                                        setIsDeleteWarehouseDialogOpen(true);
                                      }}
                                    >
                                      <FaTrash className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                        )}
                      </TableBody>
                    </Table>
                  </Card>
                  
                  <Card className="border-red-100 shadow-sm overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-red-50 hover:bg-red-100">
                          <TableHead className="text-gray-700">Nama Gudang</TableHead>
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

              <TabsContent value="rak" className="mt-0">
                <div className="flex flex-col space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Daftar Rak</h3>
                    <Button 
                      className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                      onClick={() => {
                        setSelectedRack(null);
                        rackForm.reset({
                          code: '',
                          name: '',
                          warehouseId: '',
                          floor: 1,
                          capacity: 0,
                          description: '',
                          isActive: true
                        });
                        setIsRackDialogOpen(true);
                      }}
                    >
                      <FaPlus className="mr-2 h-4 w-4" />
                      Tambah Rak Baru
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="relative flex-1">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input
                        placeholder="Cari rak..."
                        className="pl-10 border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
                        value={rackSearchTerm}
                        onChange={(e) => setRackSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Daftar Rak */}
                  <Card className="border-red-100 shadow-sm overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-red-50 hover:bg-red-100">
                          <TableHead className="text-gray-700">Kode</TableHead>
                          <TableHead className="text-gray-700">Nama Rak</TableHead>
                          <TableHead className="text-gray-700">Gudang</TableHead>
                          <TableHead className="text-gray-700 text-center">Lantai</TableHead>
                          <TableHead className="text-gray-700 text-center">Kapasitas</TableHead>
                          <TableHead className="text-gray-700 text-center">Status</TableHead>
                          <TableHead className="text-gray-700 text-center">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rackLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-8">
                              <div className="flex justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : racks.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                              Tidak ada data rak
                            </TableCell>
                          </TableRow>
                        ) : (
                          racks
                            .filter(rack => 
                              rack.name.toLowerCase().includes(rackSearchTerm.toLowerCase()) ||
                              rack.code.toLowerCase().includes(rackSearchTerm.toLowerCase()) ||
                              rack.warehouseName?.toLowerCase().includes(rackSearchTerm.toLowerCase())
                            )
                            .map((rack) => (
                              <TableRow key={rack.id} className="hover:bg-red-50">
                                <TableCell className="font-medium">{rack.code}</TableCell>
                                <TableCell>{rack.name}</TableCell>
                                <TableCell>{rack.warehouseName || '-'}</TableCell>
                                <TableCell className="text-center">{rack.floor}</TableCell>
                                <TableCell className="text-center">
                                  {rack.usedCapacity || 0} / {rack.capacity}
                                </TableCell>
                                <TableCell className="text-center">
                                  <Badge variant={rack.isActive ? 'default' : 'secondary'} className={cn(
                                    rack.isActive 
                                      ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                                  )}>
                                    {rack.isActive ? 'Aktif' : 'Nonaktif'}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                  <div className="flex justify-center space-x-2">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                                      onClick={() => {
                                        setSelectedRack(rack);
                                        rackForm.reset({
                                          code: rack.code,
                                          name: rack.name,
                                          warehouseId: rack.warehouseId,
                                          floor: rack.floor,
                                          capacity: rack.capacity,
                                          description: rack.description || '',
                                          isActive: rack.isActive
                                        });
                                        setIsRackDialogOpen(true);
                                      }}
                                    >
                                      <FaEdit className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                                      onClick={() => {
                                        setSelectedRack(rack);
                                        setIsDeleteRackDialogOpen(true);
                                      }}
                                    >
                                      <FaTrash className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                        )}
                      </TableBody>
                    </Table>
                  </Card>
                  
                  <Card className="border-red-100 shadow-sm overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-red-50 hover:bg-red-100">
                          <TableHead className="text-gray-700">Kode Rak</TableHead>
                          <TableHead className="text-gray-700">Nama Rak</TableHead>
                          <TableHead className="text-gray-700">Lantai</TableHead>
                          <TableHead className="text-gray-700 text-center">Kapasitas</TableHead>
                          <TableHead className="text-gray-700 text-center">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="hover:bg-red-50">
                          <TableCell className="font-medium">R001</TableCell>
                          <TableCell>Rak Obat Ringan</TableCell>
                          <TableCell>1</TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-200">
                              50/100
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex justify-center space-x-2">
                              <Button variant="outline" size="sm" className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600">
                                <FaEdit className="h-3.5 w-3.5" />
                              </Button>
                              <Button variant="outline" size="sm" className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600">
                                <FaTrash className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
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
            </Tabs>
          </CardContent>
        </Card>
      </div>
      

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
        
        {/* Dialog Form Gudang */}
      <Dialog open={isWarehouseDialogOpen} onOpenChange={setIsWarehouseDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{selectedWarehouse ? 'Edit Gudang' : 'Tambah Gudang Baru'}</DialogTitle>
            <DialogDescription>
              {selectedWarehouse 
                ? 'Perbarui informasi gudang' 
                : 'Tambahkan gudang baru ke dalam sistem'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={warehouseForm.handleSubmit(handleSaveWarehouse)} className="space-y-4">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="code" className="text-right">
                  Kode <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="code"
                  className="col-span-3"
                  {...warehouseForm.register('code')}
                />
                {warehouseForm.formState.errors.code && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {warehouseForm.formState.errors.code.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Nama <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  className="col-span-3"
                  {...warehouseForm.register('name')}
                />
                {warehouseForm.formState.errors.name && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {warehouseForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="capacity" className="text-right">
                  Kapasitas <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="capacity"
                  type="number"
                  className="col-span-3"
                  {...warehouseForm.register('capacity', { valueAsNumber: true })}
                />
                {warehouseForm.formState.errors.capacity && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {warehouseForm.formState.errors.capacity.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="address" className="text-right">
                  Alamat
                </Label>
                <Textarea
                  id="address"
                  className="col-span-3"
                  {...warehouseForm.register('address')}
                />
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right">
                  Telepon
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  className="col-span-3"
                  {...warehouseForm.register('phone')}
                />
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  className="col-span-3"
                  {...warehouseForm.register('email')}
                />
                {warehouseForm.formState.errors.email && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {warehouseForm.formState.errors.email.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="isActive" className="text-right">
                  Status
                </Label>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                    {...warehouseForm.register('isActive')}
                  />
                  <Label htmlFor="isActive" className="text-sm font-medium">
                    Aktif
                  </Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsWarehouseDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={warehouseLoading}>
                {warehouseLoading ? (
                  <>
                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Form Rak */}
      <Dialog open={isRackDialogOpen} onOpenChange={setIsRackDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{selectedRack ? 'Edit Rak' : 'Tambah Rak Baru'}</DialogTitle>
            <DialogDescription>
              {selectedRack 
                ? 'Perbarui informasi rak' 
                : 'Tambahkan rak baru ke dalam sistem'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveRack} className="space-y-4">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rackCode" className="text-right">
                  Kode <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="rackCode"
                  className="col-span-3"
                  {...rackForm.register('code')}
                />
                {rackForm.formState.errors.code && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {rackForm.formState.errors.code.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rackName" className="text-right">
                  Nama <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="rackName"
                  className="col-span-3"
                  {...rackForm.register('name')}
                />
                {rackForm.formState.errors.name && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {rackForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="warehouseId" className="text-right">
                  Gudang <span className="text-red-500">*</span>
                </Label>
                <Select
                  onValueChange={(value) => rackForm.setValue('warehouseId', value)}
                  defaultValue={rackForm.getValues('warehouseId')}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Pilih Gudang" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses.map((warehouse) => (
                      <SelectItem key={warehouse.id} value={warehouse.id}>
                        {warehouse.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {rackForm.formState.errors.warehouseId && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {rackForm.formState.errors.warehouseId.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="floor" className="text-right">
                  Lantai <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="floor"
                  type="number"
                  min={1}
                  className="col-span-3"
                  {...rackForm.register('floor', { valueAsNumber: true })}
                />
                {rackForm.formState.errors.floor && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {rackForm.formState.errors.floor.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rackCapacity" className="text-right">
                  Kapasitas <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="rackCapacity"
                  type="number"
                  min={1}
                  className="col-span-3"
                  {...rackForm.register('capacity', { valueAsNumber: true })}
                />
                {rackForm.formState.errors.capacity && (
                  <p className="col-span-4 text-right text-sm text-red-500">
                    {rackForm.formState.errors.capacity.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rackDescription" className="text-right">
                  Deskripsi
                </Label>
                <Textarea
                  id="rackDescription"
                  className="col-span-3"
                  {...rackForm.register('description')}
                />
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rackIsActive" className="text-right">
                  Status
                </Label>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="rackIsActive"
                    className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                    {...rackForm.register('isActive')}
                  />
                  <Label htmlFor="rackIsActive" className="text-sm font-medium">
                    Aktif
                  </Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsRackDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={rackLoading}>
                {rackLoading ? (
                  <>
                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Hapus Gudang */}
      <AlertDialog open={isDeleteWarehouseDialogOpen} onOpenChange={setIsDeleteWarehouseDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan menghapus gudang <span className="font-semibold">{selectedWarehouse?.name}</span>. 
              Data yang sudah dihapus tidak dapat dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteWarehouse}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog Konfirmasi Hapus Rak */}
      <AlertDialog open={isDeleteRackDialogOpen} onOpenChange={setIsDeleteRackDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan menghapus rak <span className="font-semibold">{selectedRack?.name}</span>. 
              Data yang sudah dihapus tidak dapat dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteRack}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// Add getLayout function
const PageWithLayout = MasterInventoryPage as NextPage & {
  getLayout: (page: ReactElement) => ReactNode;
};

PageWithLayout.getLayout = function getLayout(page: ReactElement) {
  return <DashboardLayout>{page}</DashboardLayout>;
};

export default PageWithLayout;
