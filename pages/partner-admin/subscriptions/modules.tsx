import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FaArrowLeft, FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

// Dummy data untuk modul
const INITIAL_MODULES = [
  { 
    id: '1', 
    name: 'Manajemen Kasir', 
    description: 'Modul untuk transaksi kasir dan pembayaran',
    isCore: true,
    dependencies: [],
    active: true,
    category: 'operation',
    addedAt: '2025-01-01T00:00:00Z'
  },
  { 
    id: '2', 
    name: 'Manajemen Persediaan', 
    description: 'Modul untuk mengelola stok barang apotek',
    isCore: true,
    dependencies: [],
    active: true,
    category: 'operation',
    addedAt: '2025-01-01T00:00:00Z'
  },
  { 
    id: '3', 
    name: 'Laporan Keuangan Basic', 
    description: 'Laporan keuangan dasar untuk apotek',
    isCore: true,
    dependencies: ['1'],
    active: true,
    category: 'finance',
    addedAt: '2025-01-01T00:00:00Z'
  },
  { 
    id: '4', 
    name: 'Manajemen Karyawan', 
    description: 'Modul untuk mengelola karyawan dan shift',
    isCore: false,
    dependencies: [],
    active: true,
    category: 'hr',
    addedAt: '2025-01-15T00:00:00Z'
  },
  { 
    id: '5', 
    name: 'Modul Pembelian', 
    description: 'Modul untuk manajemen order dan pembelian',
    isCore: false,
    dependencies: ['2'],
    active: true,
    category: 'operation',
    addedAt: '2025-01-20T00:00:00Z'
  },
  { 
    id: '6', 
    name: 'Modul Resep', 
    description: 'Modul untuk mengelola resep dokter',
    isCore: false,
    dependencies: ['1', '2'],
    active: true,
    category: 'operation',
    addedAt: '2025-02-01T00:00:00Z'
  },
  { 
    id: '7', 
    name: 'Analisis Bisnis', 
    description: 'Analisis dan dashboard bisnis advanced',
    isCore: false,
    dependencies: ['3'],
    active: true,
    category: 'analytics',
    addedAt: '2025-03-01T00:00:00Z'
  },
  { 
    id: '8', 
    name: 'Integrasi e-Commerce', 
    description: 'Integrasi dengan platform e-commerce',
    isCore: false,
    dependencies: ['1', '2'],
    active: true,
    category: 'integration',
    addedAt: '2025-03-15T00:00:00Z'
  },
];

const CATEGORIES = [
  { id: 'operation', name: 'Operasional', color: 'bg-blue-100 text-blue-800' },
  { id: 'finance', name: 'Keuangan', color: 'bg-green-100 text-green-800' },
  { id: 'hr', name: 'SDM', color: 'bg-amber-100 text-amber-800' },
  { id: 'analytics', name: 'Analitik', color: 'bg-purple-100 text-purple-800' },
  { id: 'integration', name: 'Integrasi', color: 'bg-indigo-100 text-indigo-800' },
];

const ModuleManagementPage = () => {
  const router = useRouter();
  const [modules, setModules] = useState(INITIAL_MODULES);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [moduleToDelete, setModuleToDelete] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [currentModule, setCurrentModule] = useState(null);

  // Form untuk tambah/edit modul
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isCore: false,
    category: 'operation',
    dependencies: [],
    active: true,
  });

  useEffect(() => {
    // Simulasi loading data
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      isCore: false,
      category: 'operation',
      dependencies: [],
      active: true,
    });
  };

  const handleCategoryChange = (value) => {
    setFormData({
      ...formData,
      category: value,
    });
  };

  const handleDependencyToggle = (id, checked) => {
    if (checked) {
      setFormData({
        ...formData,
        dependencies: [...formData.dependencies, id],
      });
    } else {
      setFormData({
        ...formData,
        dependencies: formData.dependencies.filter(depId => depId !== id),
      });
    }
  };

  const handleAddModule = () => {
    resetForm();
    setShowAddDialog(true);
  };

  const handleEditModule = (module) => {
    setCurrentModule(module);
    setFormData({
      name: module.name,
      description: module.description,
      isCore: module.isCore,
      category: module.category,
      dependencies: module.dependencies,
      active: module.active,
    });
    setShowEditDialog(true);
  };

  const confirmDeleteModule = (module) => {
    setModuleToDelete(module);
    setShowDeleteDialog(true);
  };

  const deleteModule = () => {
    const updatedModules = modules.filter(m => m.id !== moduleToDelete.id);
    setModules(updatedModules);
    toast.success(`Modul ${moduleToDelete.name} berhasil dihapus`);
    setShowDeleteDialog(false);
    setModuleToDelete(null);
  };

  const saveNewModule = () => {
    // Validasi
    if (!formData.name.trim()) {
      toast.error('Nama modul wajib diisi');
      return;
    }

    const newModule = {
      id: (modules.length + 1).toString(),
      name: formData.name,
      description: formData.description,
      isCore: formData.isCore,
      category: formData.category,
      dependencies: formData.dependencies,
      active: formData.active,
      addedAt: new Date().toISOString(),
    };

    setModules([...modules, newModule]);
    toast.success(`Modul ${formData.name} berhasil ditambahkan`);
    setShowAddDialog(false);
    resetForm();
  };

  const updateModule = () => {
    // Validasi
    if (!formData.name.trim()) {
      toast.error('Nama modul wajib diisi');
      return;
    }

    const updatedModules = modules.map(module => 
      module.id === currentModule.id
        ? {
            ...module,
            name: formData.name,
            description: formData.description,
            isCore: formData.isCore,
            category: formData.category,
            dependencies: formData.dependencies,
            active: formData.active,
          }
        : module
    );

    setModules(updatedModules);
    toast.success(`Modul ${formData.name} berhasil diperbarui`);
    setShowEditDialog(false);
    setCurrentModule(null);
    resetForm();
  };

  const toggleModuleStatus = (id, newStatus) => {
    const updatedModules = modules.map(module => 
      module.id === id
        ? { ...module, active: newStatus }
        : module
    );
    setModules(updatedModules);
    toast.success(`Status modul berhasil diperbarui`);
  };

  const filteredModules = modules.filter(module => 
    module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    module.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCategoryBadge = (categoryId) => {
    const category = CATEGORIES.find(c => c.id === categoryId);
    return {
      name: category?.name || 'Lainnya',
      color: category?.color || 'bg-gray-100 text-gray-800'
    };
  };

  const getModuleName = (id) => {
    const module = modules.find(m => m.id === id);
    return module?.name || '';
  };

  return (
    <AdminLayout>
      <div className="container mx-auto py-6">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            className="mr-4"
            onClick={() => router.push('/partner-admin/subscriptions')}
          >
            <FaArrowLeft className="mr-2" /> Kembali
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Manajemen Modul</h1>
            <p className="text-gray-500 mt-1">Kelola modul dan fitur yang tersedia dalam paket langganan</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Daftar Modul</CardTitle>
                  <CardDescription>
                    Daftar semua modul yang dapat disertakan dalam paket langganan
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <div className="relative w-64">
                    <Input
                      placeholder="Cari modul..."
                      className="pl-9"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="absolute left-3 top-3 h-4 w-4 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <Button onClick={handleAddModule}>
                    <FaPlus className="mr-2" /> Tambah Modul
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Modul</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead>Dependensi</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array(5)
                      .fill(0)
                      .map((_, index) => (
                        <TableRow key={index}>
                          {Array(6)
                            .fill(0)
                            .map((_, cellIndex) => (
                              <TableCell key={cellIndex}>
                                <Skeleton className="h-6 w-full" />
                              </TableCell>
                            ))}
                        </TableRow>
                      ))
                  ) : filteredModules.length > 0 ? (
                    filteredModules.map((module) => (
                      <TableRow key={module.id}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span>{module.name}</span>
                            <span className="text-gray-500 text-xs mt-1">
                              {module.description}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getCategoryBadge(module.category).color}>
                            {getCategoryBadge(module.category).name}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {module.isCore ? (
                            <Badge className="bg-red-100 text-red-800">Core</Badge>
                          ) : (
                            <Badge className="bg-gray-100 text-gray-800">Tambahan</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {module.dependencies.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {module.dependencies.map(depId => (
                                <Badge key={depId} variant="outline" className="text-xs">
                                  {getModuleName(depId)}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-500 text-sm">Tidak ada</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={module.active}
                              onCheckedChange={(checked) => toggleModuleStatus(module.id, checked)}
                              disabled={module.isCore}
                            />
                            <span className={module.active ? 'text-green-600' : 'text-gray-500'}>
                              {module.active ? 'Aktif' : 'Non-aktif'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditModule(module)}
                            >
                              <FaEdit className="text-blue-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => confirmDeleteModule(module)}
                              disabled={module.isCore}
                            >
                              <FaTrash className="text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4">
                        Tidak ada modul yang ditemukan
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog konfirmasi hapus */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Hapus</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus modul "{moduleToDelete?.name}"? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Batal
            </Button>
            <Button variant="destructive" onClick={deleteModule}>
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog tambah modul */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Modul Baru</DialogTitle>
            <DialogDescription>
              Tambahkan modul baru yang dapat disertakan dalam paket langganan
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="name">Nama Modul <span className="text-red-500">*</span></Label>
              <Input
                id="name"
                name="name"
                placeholder="Nama modul"
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Deskripsi singkat modul"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="category">Kategori</Label>
              <select
                id="category"
                name="category"
                className="border rounded-md px-3 py-2"
                value={formData.category}
                onChange={handleInputChange}
              >
                {CATEGORIES.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isCore"
                name="isCore"
                checked={formData.isCore}
                onChange={handleInputChange}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="isCore" className="text-sm">
                Modul core (wajib dalam semua paket)
              </Label>
            </div>
            <div className="grid gap-2">
              <Label>Dependensi Modul</Label>
              <div className="space-y-2 max-h-40 overflow-y-auto border rounded-md p-2">
                {modules.filter(m => m.id !== (currentModule?.id || '')).map(module => (
                  <div key={module.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`dep-${module.id}`}
                      checked={formData.dependencies.includes(module.id)}
                      onChange={(e) => handleDependencyToggle(module.id, e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <Label htmlFor={`dep-${module.id}`} className="text-sm">
                      {module.name}
                    </Label>
                  </div>
                ))}
                {modules.length === 0 && (
                  <div className="text-sm text-gray-500">Tidak ada modul lain</div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="active"
                name="active"
                checked={formData.active}
                onChange={handleInputChange}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="active" className="text-sm">
                Aktifkan modul
              </Label>
            </div>
          </div>
          <DialogFooter className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Batal
            </Button>
            <Button onClick={saveNewModule}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog edit modul */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Modul</DialogTitle>
            <DialogDescription>
              Edit informasi modul "{currentModule?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Sama dengan form di dialog tambah */}
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Nama Modul <span className="text-red-500">*</span></Label>
              <Input
                id="edit-name"
                name="name"
                placeholder="Nama modul"
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Deskripsi</Label>
              <Textarea
                id="edit-description"
                name="description"
                placeholder="Deskripsi singkat modul"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
              />
            </div>
            {/* Kategori, dependensi, dll (sama seperti form tambah) */}
          </div>
          <DialogFooter className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Batal
            </Button>
            <Button onClick={updateModule}>
              Perbarui
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default ModuleManagementPage;
