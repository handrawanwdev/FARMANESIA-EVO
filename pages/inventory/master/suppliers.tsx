import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import InventoryLayout from '@/components/layouts/inventory-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaBuilding, 
  FaPhone, 
  FaEnvelope, 
  FaMapMarkerAlt,
  FaUpload,
  FaFileExcel,
  FaFilePdf,
  FaSearch,
  FaFilter
} from 'react-icons/fa';
import { CardDescription } from '@/components/ui/card';

// Types
interface Supplier {
  id: string;
  name: string;
  code: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  taxId?: string;
  status: 'active' | 'inactive';
  paymentTerms?: string;
  bankName?: string;
  bankAccount?: string;
  notes?: string;
  rating?: number;
  categories?: string[];
  registrationDate?: string;
  lastOrder?: string;
  totalOrders?: number;
  totalSpent?: number;
}

interface Principal {
  id: string;
  name: string;
  code: string;
  country: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  website?: string;
  status: 'active' | 'inactive';
  categories?: string[];
}

interface PricelistItem {
  id: string;
  supplierId: string;
  productId: string;
  productName: string;
  sku: string;
  price: number;
  unit: string;
  minOrder: number;
  validFrom: string;
  validTo: string;
  status: 'active' | 'inactive';
}

// Mock data
const mockSuppliers: Supplier[] = [
  {
    id: 'S001',
    name: 'PT Pharma Indonesia',
    code: 'PHARIND',
    contactPerson: 'Budi Dharma',
    email: 'budi@pharmaindonesia.com',
    phone: '021-5551234',
    address: 'Jl. Industri Farmasi No. 45',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postalCode: '13950',
    taxId: '15.555.612.3-017.000',
    status: 'active',
    paymentTerms: 'NET 30',
    bankName: 'Bank Mandiri',
    bankAccount: '1234567890',
    rating: 5,
    categories: ['Obat Bebas', 'Obat Resep'],
    registrationDate: '2024-01-10',
    lastOrder: '2025-04-10',
    totalOrders: 12,
    totalSpent: 156500000
  }
];

const mockPrincipals: Principal[] = [
  {
    id: 'P001',
    name: 'Pfizer Inc.',
    code: 'PFIZER',
    country: 'USA',
    contactPerson: 'John Smith',
    email: 'contact@pfizer.com',
    phone: '+1-212-733-2323',
    website: 'https://www.pfizer.com',
    status: 'active',
    categories: ['Antibiotik', 'Vaksin']
  }
];

// Mock products for search
const mockProducts = [
  { id: 'P001', name: 'Paracetamol 500mg', sku: 'MED-PCT-500', unit: 'Strip', brand: 'Kimia Farma', purchasePrice: 5000 },
  { id: 'P002', name: 'Amoxicillin 500mg', sku: 'MED-AMX-500', unit: 'Strip', brand: 'Dexa Medica', purchasePrice: 8000 },
  { id: 'P003', name: 'Vitamin C 1000mg', sku: 'VIT-C-1000', unit: 'Botol', brand: 'Kalbe', purchasePrice: 15000 },
  { id: 'P004', name: 'Ibuprofen 400mg', sku: 'MED-IBU-400', unit: 'Strip', brand: 'Tempo Scan', purchasePrice: 6000 },
  { id: 'P005', name: 'Omeprazole 20mg', sku: 'MED-OMP-20', unit: 'Strip', brand: 'Sanbe', purchasePrice: 12000 }
];

const SuppliersPage: NextPage = () => {
  const { toast } = useToast();
  
  // State
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [principals, setPrincipals] = useState<Principal[]>([]);
  const [pricelists, setPricelists] = useState<PricelistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPricelistDialog, setShowPricelistDialog] = useState(false);
  const [pricelistForm, setPricelistForm] = useState<any>({});
  const [editingPricelist, setEditingPricelist] = useState<PricelistItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showSupplierDialog, setShowSupplierDialog] = useState(false);
  const [showPrincipalDialog, setShowPrincipalDialog] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [editingPrincipal, setEditingPrincipal] = useState<Principal | null>(null);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    sku: '',
    barcode: '',
    categoryId: '',
    unit: 'Strip',
    brand: '',
    purchasePrice: 0,
    sellingPrice: 0,
    minStock: 0,
    description: ''
  });
  const [showPricelistItemDialog, setShowPricelistItemDialog] = useState(false);
  const [editingPricelistItem, setEditingPricelistItem] = useState<any>(null);
  const [pricelistItemForm, setPricelistItemForm] = useState({
    supplierId: '',
    productId: '',
    productName: '',
    sku: '',
    price: 0,
    unit: 'Strip',
    minOrder: 1,
    validFrom: '2024-01-01',
    validTo: '2025-12-31',
    status: 'active'
  });

  // Form states
  const [supplierForm, setSupplierForm] = useState<Partial<Supplier>>({
    name: '',
    code: '',
    phone: '',
    status: 'active'
  });

  const [principalForm, setPrincipalForm] = useState<Partial<Principal>>({
    name: '',
    code: '',
    country: '',
    status: 'active'
  });

  // Load suppliers and principals on component mount
  useEffect(() => {
    const initializeData = async () => {
      try {
        // Set mock data immediately to prevent loading issues
        setSuppliers(mockSuppliers);
        setPrincipals(mockPrincipals);
        setPricelists([]);
        
        // Try to load real data in background
        await Promise.all([
          loadSuppliers(),
          loadPrincipals(),
          loadPricelists()
        ]);
      } catch (error) {
        console.error('Error initializing data:', error);
        // Ensure mock data is set
        setSuppliers(mockSuppliers);
        setPrincipals(mockPrincipals);
        setPricelists([]);
      } finally {
        setLoading(false);
      }
    };
    
    initializeData();
  }, []);

  const loadSuppliers = async () => {
    try {
      const response = await fetch('/api/inventory/suppliers');
      const result = await response.json();
      if (result.success) {
        setSuppliers(result.data);
      } else {
        setSuppliers(mockSuppliers);
      }
    } catch (error) {
      console.error('Error loading suppliers:', error);
      setSuppliers(mockSuppliers);
    }
  };

  const loadPrincipals = async () => {
    try {
      const response = await fetch('/api/inventory/suppliers?type=principals');
      const result = await response.json();
      if (result.success) {
        setPrincipals(result.data);
      } else {
        setPrincipals(mockPrincipals);
      }
    } catch (error) {
      console.error('Error loading principals:', error);
      setPrincipals(mockPrincipals);
    }
  };

  const loadPricelists = async () => {
    try {
      const response = await fetch('/api/inventory/pricelists');
      const result = await response.json();
      if (result.success) {
        setPricelists(result.data);
      }
    } catch (error) {
      console.error('Error loading pricelists:', error);
    }
  };

  // Handlers
  const handleSaveSupplier = async () => {
    try {
      if (editingSupplier) {
        // Update existing supplier
        setSuppliers(prev => prev.map(s => 
          s.id === editingSupplier.id ? { ...s, ...supplierForm } : s
        ));
        toast({
          title: "Supplier diperbarui",
          description: "Data supplier berhasil diperbarui"
        });
      } else {
        // Create new supplier
        const newSupplier: Supplier = {
          ...supplierForm as Supplier,
          id: `S${String(suppliers.length + 1).padStart(3, '0')}`,
          registrationDate: '2024-01-01',
          totalOrders: 0,
          totalSpent: 0
        };
        setSuppliers(prev => [...prev, newSupplier]);
        toast({
          title: "Supplier ditambahkan",
          description: "Supplier baru berhasil ditambahkan"
        });
      }
      
      setShowSupplierDialog(false);
      setEditingSupplier(null);
      setSupplierForm({ name: '', code: '', phone: '', status: 'active' });
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menyimpan data supplier",
        variant: "destructive"
      });
    }
  };

  const handleSavePrincipal = async () => {
    try {
      if (editingPrincipal) {
        setPrincipals(prev => prev.map(p => 
          p.id === editingPrincipal.id ? { ...p, ...principalForm } : p
        ));
        toast({
          title: "Principal diperbarui",
          description: "Data principal berhasil diperbarui"
        });
      } else {
        const newPrincipal: Principal = {
          ...principalForm as Principal,
          id: `P${String(principals.length + 1).padStart(3, '0')}`
        };
        setPrincipals(prev => [...prev, newPrincipal]);
        toast({
          title: "Principal ditambahkan",
          description: "Principal baru berhasil ditambahkan"
        });
      }
      
      setShowPrincipalDialog(false);
      setEditingPrincipal(null);
      setPrincipalForm({ name: '', code: '', country: '', status: 'active' });
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menyimpan data principal",
        variant: "destructive"
      });
    }
  };

  const handleEditSupplier = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setSupplierForm(supplier);
    setShowSupplierDialog(true);
  };

  const handleEditPrincipal = (principal: Principal) => {
    setEditingPrincipal(principal);
    setPrincipalForm(principal);
    setShowPrincipalDialog(true);
  };

  const handleDeleteSupplier = (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
    toast({
      title: "Supplier dihapus",
      description: "Supplier berhasil dihapus"
    });
  };

  const handleDeletePrincipal = (id: string) => {
    setPrincipals(prev => prev.filter(p => p.id !== id));
    toast({
      title: "Principal dihapus", 
      description: "Principal berhasil dihapus"
    });
  };

  const handleEditPricelist = (pricelist: PricelistItem) => {
    setEditingPricelist(pricelist);
    setPricelistForm(pricelist);
    setShowPricelistDialog(true);
  };

  const handleDeletePricelist = (id: string) => {
    setPricelists(prev => prev.filter(p => p.id !== id));
    toast({
      title: "Pricelist dihapus",
      description: "Item pricelist berhasil dihapus"
    });
  };

  const handleSavePricelists = async () => {
    try {
      const items = pricelistForm.items || [];
      
      // Validate all items
      for (const item of items) {
        if (!item.supplierId || !item.productId || !item.productName || !item.price) {
          toast({
            title: "Validasi gagal",
            description: "Semua field wajib harus diisi",
            variant: "destructive"
          });
          return;
        }
      }

      // Save each item
      for (const item of items) {
        const response = await fetch('/api/inventory/pricelists', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(item),
        });

        if (!response.ok) {
          throw new Error(`Failed to save item: ${item.productName}`);
        }
      }

      toast({
        title: "Pricelist disimpan",
        description: `${items.length} item pricelist berhasil disimpan`
      });

      // Refresh data and close dialog
      loadPricelists();
      setShowPricelistDialog(false);
      setPricelistForm({ items: [] });

    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menyimpan pricelist: " + (error as Error).message,
        variant: "destructive"
      });
    }
  };

  const handlePricelistUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('supplierId', 'S001'); // Default supplier for demo

      const response = await fetch('/api/inventory/pricelists', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: "Upload berhasil",
          description: `${result.data.processed} item pricelist berhasil diproses dari ${file.name}`
        });
        // Refresh pricelist data
        loadPricelists();
      } else {
        throw new Error(result.error || 'Upload failed');
      }
    } catch (error) {
      toast({
        title: "Upload gagal",
        description: "Terjadi kesalahan saat mengupload file: " + (error as Error).message,
        variant: "destructive"
      });
    }
  };

  // Filter suppliers
  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         supplier.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || supplier.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filter principals
  const filteredPrincipals = principals.filter(principal => {
    const matchesSearch = principal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         principal.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || principal.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <InventoryLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Master Data Supplier & Principal</h1>
            <p className="text-gray-600">Kelola data supplier/PBF dan principal/produsen</p>
          </div>
        </div>

        {/* Search and Filter */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Cari supplier atau principal..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="inactive">Tidak Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="suppliers" className="space-y-4">
          <TabsList>
            <TabsTrigger value="suppliers">Supplier/PBF</TabsTrigger>
            <TabsTrigger value="principals">Principal/Produsen</TabsTrigger>
          </TabsList>

          {/* Suppliers Tab */}
          <TabsContent value="suppliers">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Daftar Supplier/PBF</CardTitle>
                  <Button 
                    onClick={() => {
                      setEditingSupplier(null);
                      setSupplierForm({ name: '', code: '', phone: '', status: 'active' });
                      setShowSupplierDialog(true);
                    }}
                    className="bg-gradient-to-r from-red-600 to-orange-500"
                  >
                    <FaPlus className="mr-2" /> Tambah Supplier
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kode</TableHead>
                      <TableHead>Nama Supplier</TableHead>
                      <TableHead>Kontak</TableHead>
                      <TableHead>Kota</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSuppliers.map((supplier) => (
                      <TableRow key={supplier.id}>
                        <TableCell className="font-medium">{supplier.code}</TableCell>
                        <TableCell>{supplier.name}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{supplier.phone}</div>
                            <div className="text-gray-500">{supplier.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>{supplier.city}</TableCell>
                        <TableCell>
                          <Badge variant={supplier.status === 'active' ? 'default' : 'secondary'}>
                            {supplier.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex">
                            {Array.from({ length: 5 }, (_, i) => (
                              <span key={i} className={i < (supplier.rating || 0) ? 'text-yellow-400' : 'text-gray-300'}>
                                ★
                              </span>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditSupplier(supplier)}
                            >
                              <FaEdit />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteSupplier(supplier.id)}
                            >
                              <FaTrash />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Principals Tab */}
          <TabsContent value="principals">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Daftar Principal/Produsen</CardTitle>
                  <Button 
                    onClick={() => {
                      setEditingPrincipal(null);
                      setPrincipalForm({ name: '', code: '', country: '', status: 'active' });
                      setShowPrincipalDialog(true);
                    }}
                    className="bg-gradient-to-r from-red-600 to-orange-500"
                  >
                    <FaPlus className="mr-2" /> Tambah Principal
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kode</TableHead>
                      <TableHead>Nama Principal</TableHead>
                      <TableHead>Negara</TableHead>
                      <TableHead>Kontak</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPrincipals.map((principal) => (
                      <TableRow key={principal.id}>
                        <TableCell className="font-medium">{principal.code}</TableCell>
                        <TableCell>{principal.name}</TableCell>
                        <TableCell>{principal.country}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{principal.phone}</div>
                            <div className="text-gray-500">{principal.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={principal.status === 'active' ? 'default' : 'secondary'}>
                            {principal.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditPrincipal(principal)}
                            >
                              <FaEdit />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeletePrincipal(principal.id)}
                            >
                              <FaTrash />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>

        {/* Pricelist Dialog */}
        <Dialog open={showPricelistDialog} onOpenChange={setShowPricelistDialog}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPricelist ? 'Edit Pricelist Item' : 'Tambah Pricelist Items'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* Bulk Actions */}
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => window.open('/templates/pricelist-template.xlsx', '_blank')}
                  >
                    <FaFileExcel className="mr-2" />
                    Download Template
                  </Button>
                  <Button variant="outline">
                    <FaUpload className="mr-2" />
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handlePricelistUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    Bulk Upload
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => setShowProductDialog(true)}
                    variant="outline"
                    className="bg-gradient-to-r from-blue-600 to-blue-500 text-white"
                  >
                    <FaPlus className="mr-2" /> Pilih/Tambah Produk
                  </Button>
                  <Button 
                    onClick={() => {
                      setEditingPricelistItem(null);
                      setPricelistItemForm({
                        supplierId: '',
                        productId: '',
                        productName: '',
                        sku: '',
                        price: 0,
                        unit: 'Strip',
                        minOrder: 1,
                        validFrom: '2024-01-01',
                        validTo: '2025-12-31',
                        status: 'active'
                      });
                      setShowPricelistItemDialog(true);
                    }}
                    className="bg-gradient-to-r from-red-600 to-orange-500"
                  >
                    <FaPlus className="mr-2" /> Tambah Item
                  </Button>
                </div>
              </div>

              {/* Dynamic Form Table */}
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                      <TableHead className="text-white">Supplier</TableHead>
                      <TableHead className="text-white">Product ID</TableHead>
                      <TableHead className="text-white">Product Name</TableHead>
                      <TableHead className="text-white">SKU</TableHead>
                      <TableHead className="text-white">Harga</TableHead>
                      <TableHead className="text-white">Unit</TableHead>
                      <TableHead className="text-white">Min Order</TableHead>
                      <TableHead className="text-white">Valid From</TableHead>
                      <TableHead className="text-white">Valid To</TableHead>
                      <TableHead className="text-white">Status</TableHead>
                      <TableHead className="text-white">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(pricelistForm.items || [{ id: '1', supplierId: '', productId: '', productName: '', sku: '', price: 0, unit: 'Strip', minOrder: 1, validFrom: '2024-01-01', validTo: '2025-12-31', status: 'active' }]).map((item: any, index: number) => (
                      <TableRow key={item.id || index}>
                        <TableCell>
                          <Select
                            value={item.supplierId}
                            onValueChange={(value) => {
                              const supplier = suppliers.find(s => s.id === value);
                              setPricelistForm((prev: any) => ({
                                ...prev,
                                items: prev.items?.map((it: any, i: number) => 
                                  i === index ? { ...it, supplierId: value, supplierName: supplier?.name || '' } : it
                                ) || []
                              }));
                            }}
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue placeholder="Pilih Supplier" />
                            </SelectTrigger>
                            <SelectContent>
                              {suppliers.map(supplier => (
                                <SelectItem key={supplier.id} value={supplier.id}>
                                  {supplier.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <div className="relative">
                            <Input
                              placeholder="Cari produk..."
                              value={item.productName || ''}
                              onChange={(e) => {
                                const searchTerm = e.target.value;
                                setPricelistForm((prev: any) => ({
                                  ...prev,
                                  items: prev.items?.map((it: any, i: number) => 
                                    i === index ? { ...it, productName: searchTerm, showProductDropdown: searchTerm.length > 0 } : it
                                  ) || []
                                }));
                              }}
                              className="w-40"
                            />
                            {item.showProductDropdown && (
                              <div className="absolute top-full left-0 right-0 bg-white border rounded-md shadow-lg z-50 max-h-40 overflow-y-auto">
                                {mockProducts.filter(p => 
                                  p.name.toLowerCase().includes((item.productName || '').toLowerCase())
                                ).map(product => (
                                  <div
                                    key={product.id}
                                    className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                                    onClick={() => {
                                      setPricelistForm((prev: any) => ({
                                        ...prev,
                                        items: prev.items?.map((it: any, i: number) => 
                                          i === index ? { 
                                            ...it, 
                                            productId: product.id,
                                            productName: product.name,
                                            sku: product.sku,
                                            unit: product.unit,
                                            showProductDropdown: false
                                          } : it
                                        ) || []
                                      }));
                                    }}
                                  >
                                    <div className="font-medium">{product.name}</div>
                                    <div className="text-gray-500">{product.sku} - {product.unit}</div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="Nama Produk"
                            value={item.productName}
                            onChange={(e) => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.map((it: any, i: number) => 
                                i === index ? { ...it, productId: e.target.value } : it
                              ) || []
                            }))}
                            className="w-40"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="SKU"
                            value={item.sku}
                            onChange={(e) => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.map((it: any, i: number) => 
                                i === index ? { ...it, sku: e.target.value } : it
                              ) || []
                            }))}
                            className="w-32"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            placeholder="2500"
                            value={item.price}
                            onChange={(e) => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.map((it: any, i: number) => 
                                i === index ? { ...it, price: parseFloat(e.target.value) || 0 } : it
                              ) || []
                            }))}
                            className="w-24"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={item.unit}
                            onValueChange={(value) => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.map((it: any, i: number) => 
                                i === index ? { ...it, unit: value } : it
                              ) || []
                            }))}
                          >
                            <SelectTrigger className="w-24">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Strip">Strip</SelectItem>
                              <SelectItem value="Box">Box</SelectItem>
                              <SelectItem value="Botol">Botol</SelectItem>
                              <SelectItem value="Tube">Tube</SelectItem>
                              <SelectItem value="Vial">Vial</SelectItem>
                              <SelectItem value="Ampul">Ampul</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            placeholder="10"
                            value={item.minOrder}
                            onChange={(e) => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.map((it: any, i: number) => 
                                i === index ? { ...it, minOrder: parseInt(e.target.value) || 1 } : it
                              ) || []
                            }))}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="date"
                            value={item.validFrom}
                            onChange={(e) => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.map((it: any, i: number) => 
                                i === index ? { ...it, validFrom: e.target.value } : it
                              ) || []
                            }))}
                            className="w-32"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="date"
                            value={item.validTo}
                            onChange={(e) => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.map((it: any, i: number) => 
                                i === index ? { ...it, validTo: e.target.value } : it
                              ) || []
                            }))}
                            className="w-32"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={item.status}
                            onValueChange={(value) => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.map((it: any, i: number) => 
                                i === index ? { ...it, status: value } : it
                              ) || []
                            }))}
                          >
                            <SelectTrigger className="w-24">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Aktif</SelectItem>
                              <SelectItem value="inactive">Tidak Aktif</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPricelistForm((prev: any) => ({
                              ...prev,
                              items: prev.items?.filter((_: any, i: number) => i !== index) || []
                            }))}
                          >
                            <FaTrash />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Form Actions */}
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Total items: {pricelistForm.items?.length || 1}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowPricelistDialog(false)}>
                    Batal
                  </Button>
                  <Button 
                    onClick={handleSavePricelists}
                    className="bg-gradient-to-r from-red-600 to-orange-500"
                  >
                    Simpan Semua Items
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Supplier Dialog */}
        <Dialog open={showSupplierDialog} onOpenChange={setShowSupplierDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingSupplier ? 'Edit Supplier' : 'Tambah Supplier Baru'}
              </DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Nama Supplier *</Label>
                <Input
                  id="name"
                  value={supplierForm.name || ''}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="code">Kode Supplier *</Label>
                <Input
                  id="code"
                  value={supplierForm.code || ''}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, code: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="contactPerson">Nama Kontak</Label>
                <Input
                  id="contactPerson"
                  value={supplierForm.contactPerson || ''}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, contactPerson: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="phone">Telepon *</Label>
                <Input
                  id="phone"
                  value={supplierForm.phone || ''}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={supplierForm.email || ''}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={supplierForm.status} 
                  onValueChange={(value) => setSupplierForm(prev => ({ ...prev, status: value as 'active' | 'inactive' }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Tidak Aktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label htmlFor="address">Alamat</Label>
                <Textarea
                  id="address"
                  value={supplierForm.address || ''}
                  onChange={(e) => setSupplierForm(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setShowSupplierDialog(false)}>
                Batal
              </Button>
              <Button onClick={handleSaveSupplier}>
                Simpan
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Principal Dialog */}
        <Dialog open={showPrincipalDialog} onOpenChange={setShowPrincipalDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPrincipal ? 'Edit Principal' : 'Tambah Principal Baru'}
              </DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="principalName">Nama Principal *</Label>
                <Input
                  id="principalName"
                  value={principalForm.name || ''}
                  onChange={(e) => setPrincipalForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="principalCode">Kode Principal *</Label>
                <Input
                  id="principalCode"
                  value={principalForm.code || ''}
                  onChange={(e) => setPrincipalForm(prev => ({ ...prev, code: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="country">Negara *</Label>
                <Input
                  id="country"
                  value={principalForm.country || ''}
                  onChange={(e) => setPrincipalForm(prev => ({ ...prev, country: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="principalStatus">Status</Label>
                <Select 
                  value={principalForm.status} 
                  onValueChange={(value) => setPrincipalForm(prev => ({ ...prev, status: value as 'active' | 'inactive' }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Tidak Aktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setShowPrincipalDialog(false)}>
                Batal
              </Button>
              <Button onClick={handleSavePrincipal}>
                Simpan
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Product Selection/Creation Dialog */}
        <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Pilih atau Tambah Produk untuk Pricelist</DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="existing" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="existing">Pilih Produk Existing</TabsTrigger>
                <TabsTrigger value="new">Tambah Produk Baru</TabsTrigger>
              </TabsList>
              
              {/* Tab Pilih Produk Existing */}
              <TabsContent value="existing" className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input
                        placeholder="Cari produk berdasarkan nama atau SKU..."
                        className="pl-10"
                        value={productSearchQuery}
                        onChange={(e) => setProductSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-lg max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Pilih</TableHead>
                        <TableHead>Nama Produk</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Brand</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Harga Beli</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockProducts
                        .filter(product => 
                          product.name.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                          product.sku.toLowerCase().includes(productSearchQuery.toLowerCase())
                        )
                        .map((product) => (
                          <TableRow key={product.id}>
                            <TableCell>
                              <input
                                type="checkbox"
                                checked={selectedProducts.some(p => p.id === product.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedProducts(prev => [...prev, product]);
                                  } else {
                                    setSelectedProducts(prev => prev.filter(p => p.id !== product.id));
                                  }
                                }}
                                className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                              />
                            </TableCell>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>{product.sku}</TableCell>
                            <TableCell>{product.brand}</TableCell>
                            <TableCell>{product.unit}</TableCell>
                            <TableCell>Rp {product.purchasePrice?.toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
                
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-600">
                    {selectedProducts.length} produk dipilih
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setShowProductDialog(false)}>
                      Batal
                    </Button>
                    <Button 
                      onClick={() => {
                        // Add selected products to pricelist
                        const newItems = selectedProducts.map((product, idx) => ({
                          id: 'item_' + idx + '_' + Math.floor(Math.random() * 1000),
                          supplierId: '',
                          productId: product.id,
                          productName: product.name,
                          sku: product.sku,
                          price: product.purchasePrice || 0,
                          unit: product.unit,
                          minOrder: 1,
                          validFrom: '2024-01-01',
                          validTo: '2025-12-31',
                          status: 'active'
                        }));
                        
                        setPricelistForm((prev: any) => ({
                          ...prev,
                          items: [...(prev.items || []), ...newItems]
                        }));
                        
                        setSelectedProducts([]);
                        setShowProductDialog(false);
                        toast({
                          title: "Produk ditambahkan",
                          description: `${selectedProducts.length} produk berhasil ditambahkan ke pricelist`
                        });
                      }}
                      className="bg-gradient-to-r from-red-600 to-orange-500"
                      disabled={selectedProducts.length === 0}
                    >
                      Tambah ke Pricelist ({selectedProducts.length})
                    </Button>
                  </div>
                </div>
              </TabsContent>
              
              {/* Tab Tambah Produk Baru */}
              <TabsContent value="new" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Form Produk Baru</CardTitle>
                    <CardDescription>Isi data produk baru yang akan ditambahkan</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="productName">Nama Produk *</Label>
                        <Input
                          id="productName"
                          value={newProductForm.name}
                          onChange={(e) => setNewProductForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Contoh: Paracetamol 500mg"
                        />
                      </div>
                      <div>
                        <Label htmlFor="productSku">SKU *</Label>
                        <Input
                          id="productSku"
                          value={newProductForm.sku}
                          onChange={(e) => setNewProductForm(prev => ({ ...prev, sku: e.target.value }))}
                          placeholder="Contoh: MED-PCT-500"
                        />
                      </div>
                      <div>
                        <Label htmlFor="productBarcode">Barcode</Label>
                        <Input
                          id="productBarcode"
                          value={newProductForm.barcode}
                          onChange={(e) => setNewProductForm(prev => ({ ...prev, barcode: e.target.value }))}
                          placeholder="Scan atau input manual"
                        />
                      </div>
                      <div>
                        <Label htmlFor="productBrand">Brand/Merk</Label>
                        <Input
                          id="productBrand"
                          value={newProductForm.brand}
                          onChange={(e) => setNewProductForm(prev => ({ ...prev, brand: e.target.value }))}
                          placeholder="Contoh: Kimia Farma"
                        />
                      </div>
                      <div>
                        <Label htmlFor="productCategory">Kategori</Label>
                        <Select value={newProductForm.categoryId} onValueChange={(value) => setNewProductForm(prev => ({ ...prev, categoryId: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kategori" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="antibiotik">Antibiotik</SelectItem>
                            <SelectItem value="analgesik">Analgesik</SelectItem>
                            <SelectItem value="vitamin">Vitamin & Suplemen</SelectItem>
                            <SelectItem value="antiseptik">Antiseptik</SelectItem>
                            <SelectItem value="obat-keras">Obat Keras</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="productUnit">Unit</Label>
                        <Select value={newProductForm.unit} onValueChange={(value) => setNewProductForm(prev => ({ ...prev, unit: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih unit" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Strip">Strip</SelectItem>
                            <SelectItem value="Box">Box</SelectItem>
                            <SelectItem value="Botol">Botol</SelectItem>
                            <SelectItem value="Tube">Tube</SelectItem>
                            <SelectItem value="Sachet">Sachet</SelectItem>
                            <SelectItem value="Ampul">Ampul</SelectItem>
                            <SelectItem value="Vial">Vial</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="purchasePrice">Harga Beli (Rp)</Label>
                        <Input
                          id="purchasePrice"
                          type="number"
                          value={newProductForm.purchasePrice}
                          onChange={(e) => setNewProductForm(prev => ({ ...prev, purchasePrice: Number(e.target.value) }))}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <Label htmlFor="sellingPrice">Harga Jual (Rp)</Label>
                        <Input
                          id="sellingPrice"
                          type="number"
                          value={newProductForm.sellingPrice}
                          onChange={(e) => setNewProductForm(prev => ({ ...prev, sellingPrice: Number(e.target.value) }))}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <Label htmlFor="minStock">Stok Minimum</Label>
                        <Input
                          id="minStock"
                          type="number"
                          value={newProductForm.minStock}
                          onChange={(e) => setNewProductForm(prev => ({ ...prev, minStock: Number(e.target.value) }))}
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="productDescription">Deskripsi</Label>
                      <Textarea
                        id="productDescription"
                        value={newProductForm.description}
                        onChange={(e) => setNewProductForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Deskripsi produk, komposisi, indikasi, dll."
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
                
                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setShowProductDialog(false)}>
                    Batal
                  </Button>
                  <Button 
                    onClick={() => {
                      // Create new product and add to pricelist
                      const newProduct = {
                        id: 'P' + Math.floor(Math.random() * 100000),
                        ...newProductForm,
                        dateAdded: '2024-01-01',
                        dateUpdated: '2024-01-01'
                      };
                      
                      const newPricelistItem = {
                        id: 'pricelist_' + Math.floor(Math.random() * 100000),
                        supplierId: '',
                        productId: newProduct.id,
                        productName: newProduct.name,
                        sku: newProduct.sku,
                        price: newProduct.purchasePrice,
                        unit: newProduct.unit,
                        minOrder: 1,
                        validFrom: '2024-01-01',
                        validTo: '2025-12-31',
                        status: 'active'
                      };
                      
                      setPricelistForm((prev: any) => ({
                        ...prev,
                        items: [...(prev.items || []), newPricelistItem]
                      }));
                      
                      // Reset form
                      setNewProductForm({
                        name: '',
                        sku: '',
                        barcode: '',
                        categoryId: '',
                        unit: 'Strip',
                        brand: '',
                        purchasePrice: 0,
                        sellingPrice: 0,
                        minStock: 0,
                        description: ''
                      });
                      
                      setShowProductDialog(false);
                      toast({
                        title: "Produk baru ditambahkan",
                        description: `${newProduct.name} berhasil ditambahkan ke pricelist`
                      });
                    }}
                    className="bg-gradient-to-r from-red-600 to-orange-500"
                    disabled={!newProductForm.name || !newProductForm.sku}
                  >
                    <FaPlus className="mr-2" />
                    Simpan & Tambah ke Pricelist
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>

        {/* Pricelist Item Add/Edit Dialog */}
        <Dialog open={showPricelistItemDialog} onOpenChange={setShowPricelistItemDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPricelistItem ? 'Edit Item Pricelist' : 'Tambah Item Pricelist'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="itemSupplier">Supplier *</Label>
                  <Select 
                    value={pricelistItemForm.supplierId} 
                    onValueChange={(value) => setPricelistItemForm(prev => ({ ...prev, supplierId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="itemProduct">Produk *</Label>
                  <Select 
                    value={pricelistItemForm.productId} 
                    onValueChange={(value) => {
                      const product = mockProducts.find(p => p.id === value);
                      setPricelistItemForm(prev => ({ 
                        ...prev, 
                        productId: value,
                        productName: product?.name || '',
                        sku: product?.sku || '',
                        unit: product?.unit || 'Strip',
                        price: product?.purchasePrice || 0
                      }));
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih produk" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockProducts.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} - {product.sku}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="itemProductName">Nama Produk</Label>
                  <Input
                    id="itemProductName"
                    value={pricelistItemForm.productName}
                    onChange={(e) => setPricelistItemForm(prev => ({ ...prev, productName: e.target.value }))}
                    placeholder="Nama produk"
                  />
                </div>
                <div>
                  <Label htmlFor="itemSku">SKU</Label>
                  <Input
                    id="itemSku"
                    value={pricelistItemForm.sku}
                    onChange={(e) => setPricelistItemForm(prev => ({ ...prev, sku: e.target.value }))}
                    placeholder="SKU produk"
                  />
                </div>
                <div>
                  <Label htmlFor="itemPrice">Harga (Rp) *</Label>
                  <Input
                    id="itemPrice"
                    type="number"
                    value={pricelistItemForm.price}
                    onChange={(e) => setPricelistItemForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="itemUnit">Unit</Label>
                  <Select 
                    value={pricelistItemForm.unit} 
                    onValueChange={(value) => setPricelistItemForm(prev => ({ ...prev, unit: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Strip">Strip</SelectItem>
                      <SelectItem value="Box">Box</SelectItem>
                      <SelectItem value="Botol">Botol</SelectItem>
                      <SelectItem value="Tube">Tube</SelectItem>
                      <SelectItem value="Sachet">Sachet</SelectItem>
                      <SelectItem value="Ampul">Ampul</SelectItem>
                      <SelectItem value="Vial">Vial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="itemMinOrder">Min Order</Label>
                  <Input
                    id="itemMinOrder"
                    type="number"
                    value={pricelistItemForm.minOrder}
                    onChange={(e) => setPricelistItemForm(prev => ({ ...prev, minOrder: Number(e.target.value) }))}
                    placeholder="1"
                  />
                </div>
                <div>
                  <Label htmlFor="itemValidFrom">Valid From</Label>
                  <Input
                    id="itemValidFrom"
                    type="date"
                    value={pricelistItemForm.validFrom}
                    onChange={(e) => setPricelistItemForm(prev => ({ ...prev, validFrom: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="itemValidTo">Valid To</Label>
                  <Input
                    id="itemValidTo"
                    type="date"
                    value={pricelistItemForm.validTo}
                    onChange={(e) => setPricelistItemForm(prev => ({ ...prev, validTo: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="itemStatus">Status</Label>
                  <Select 
                    value={pricelistItemForm.status} 
                    onValueChange={(value) => setPricelistItemForm(prev => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Aktif</SelectItem>
                      <SelectItem value="inactive">Tidak Aktif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowPricelistItemDialog(false)}>
                Batal
              </Button>
              <Button 
                onClick={() => {
                  if (editingPricelistItem) {
                    // Update existing item
                    setPricelistForm((prev: any) => ({
                      ...prev,
                      items: (prev.items || []).map((item: any) => 
                        item.id === editingPricelistItem.id 
                          ? { ...pricelistItemForm, id: editingPricelistItem.id }
                          : item
                      )
                    }));
                    toast({
                      title: "Item diperbarui",
                      description: "Item pricelist berhasil diperbarui"
                    });
                  } else {
                    // Add new item
                    const newItem = {
                      ...pricelistItemForm,
                      id: 'item_' + Math.floor(Math.random() * 100000)
                    };
                    setPricelistForm((prev: any) => ({
                      ...prev,
                      items: [...(prev.items || []), newItem]
                    }));
                    toast({
                      title: "Item ditambahkan",
                      description: "Item pricelist berhasil ditambahkan"
                    });
                  }
                  setShowPricelistItemDialog(false);
                  setEditingPricelistItem(null);
                }}
                className="bg-gradient-to-r from-red-600 to-orange-500"
                disabled={!pricelistItemForm.supplierId || !pricelistItemForm.productId || !pricelistItemForm.price}
              >
                {editingPricelistItem ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </InventoryLayout>
  );
};

export default SuppliersPage;
