import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Search, PlusCircle, RefreshCcw, AlertCircle, Edit, Trash2, Loader, Layers } from "lucide-react";

// Interface for product type
interface ProductType {
  id: string;
  name: string;
  code: string;
  description?: string;
  productCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Mock data for product types
const mockProductTypes: ProductType[] = [
  {
    id: '1',
    name: 'Generic',
    code: 'generic',
    description: 'Obat generik adalah obat yang memiliki kandungan yang sama dengan obat merek dagang, namun tidak memiliki paten.',
    productCount: 45,
    createdAt: new Date('2025-01-15'),
    updatedAt: new Date('2025-03-20')
  },
  {
    id: '2',
    name: 'Ethical',
    code: 'ethical',
    description: 'Obat ethical adalah obat yang hanya dapat diberikan dengan resep dokter.',
    productCount: 32,
    createdAt: new Date('2025-01-16'),
    updatedAt: new Date('2025-03-25')
  },
  {
    id: '3',
    name: 'OTC (Over The Counter)',
    code: 'otc',
    description: 'Obat bebas yang dapat dibeli tanpa resep dokter.',
    productCount: 28,
    createdAt: new Date('2025-01-20'),
    updatedAt: new Date('2025-04-01')
  },
  {
    id: '4',
    name: 'Branded',
    code: 'branded',
    description: 'Obat bermerek dagang yang dipatenkan oleh perusahaan farmasi.',
    productCount: 37,
    createdAt: new Date('2025-01-25'),
    updatedAt: new Date('2025-04-10')
  },
  {
    id: '5',
    name: 'Herbal',
    code: 'herbal',
    description: 'Obat yang berasal dari bahan-bahan alami seperti tumbuhan.',
    productCount: 15,
    createdAt: new Date('2025-02-01'),
    updatedAt: new Date('2025-04-15')
  }
];

const ProductTypeManager: React.FC = () => {
  // State untuk data tipe produk
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFromMock, setIsFromMock] = useState(false);
  const [apiMessage, setApiMessage] = useState<string | null>(null);

  // State untuk pencarian
  const [searchTerm, setSearchTerm] = useState("");

  // State untuk form dialog
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [selectedProductType, setSelectedProductType] = useState<ProductType | null>(null);
  const [newProductType, setNewProductType] = useState<Partial<ProductType>>({
    name: '',
    code: '',
    description: '',
  });

  // Filtered product types berdasarkan pencarian
  const filteredProductTypes = productTypes.filter((type) =>
    type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    type.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (type.description && type.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Fetch data tipe produk dari API
  const fetchProductTypes = async () => {
    setIsLoading(true);
    try {
      // In a real app, this would be an API call
      // const response = await axios.get('/api/inventory/product-types');
      // setProductTypes(response.data);
      // setIsFromMock(false);
      
      // For now, using mock data
      setTimeout(() => {
        setProductTypes(mockProductTypes);
        setIsFromMock(true);
        setApiMessage("Menggunakan data simulasi karena API belum tersedia");
      }, 500);
    } catch (error) {
      console.error("Error fetching product types:", error);
      setApiMessage("Gagal memuat data. Menggunakan data simulasi.");
      setProductTypes(mockProductTypes);
      setIsFromMock(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Load data saat komponen dimuat
  useEffect(() => {
    fetchProductTypes();
  }, []);

  // Handle add new product type
  const handleAddProductType = () => {
    // In a real app, this would be an API call
    // For now, just adding to the state
    const newId = (productTypes.length + 1).toString();
    const newType: ProductType = {
      id: newId,
      name: newProductType.name || '',
      code: newProductType.code || '',
      description: newProductType.description,
      productCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setProductTypes([...productTypes, newType]);
    setIsAddDialogOpen(false);
    setNewProductType({ name: '', code: '', description: '' });
  };

  // Mulai edit product type
  const handleEditStart = (productType: ProductType) => {
    setSelectedProductType(productType);
    setNewProductType({
      name: productType.name,
      code: productType.code,
      description: productType.description
    });
    setIsEditDialogOpen(true);
  };

  // Handle edit product type
  const handleEditProductType = () => {
    if (!selectedProductType) return;
    
    const updatedTypes = productTypes.map(type => 
      type.id === selectedProductType.id
        ? { 
            ...type, 
            name: newProductType.name || type.name, 
            code: newProductType.code || type.code, 
            description: newProductType.description,
            updatedAt: new Date()
          }
        : type
    );
    
    setProductTypes(updatedTypes);
    setIsEditDialogOpen(false);
    setSelectedProductType(null);
    setNewProductType({ name: '', code: '', description: '' });
  };

  // Mulai delete product type
  const handleDeleteStart = (productType: ProductType) => {
    setSelectedProductType(productType);
    setIsDeleteAlertOpen(true);
  };

  // Handle delete product type
  const handleDeleteProductType = () => {
    if (!selectedProductType) return;
    
    const updatedTypes = productTypes.filter(type => type.id !== selectedProductType.id);
    setProductTypes(updatedTypes);
    setIsDeleteAlertOpen(false);
    setSelectedProductType(null);
  };

  return (
    <div className="flex flex-col space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Jenis Produk</h3>
          {isFromMock && (
            <div className="text-xs text-red-600 flex items-center mt-1">
              <AlertCircle className="w-3 h-3 mr-1" />
              Data simulasi (belum tersimpan di database)
            </div>
          )}
          {apiMessage && (
            <div className="text-xs text-gray-500 mt-1">
              {apiMessage}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => setIsAddDialogOpen(true)}
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            disabled={isLoading}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Tambah Jenis Produk
          </Button>
          <Button
            variant="outline"
            onClick={fetchProductTypes}
            disabled={isLoading}
            className="border-red-200 text-red-600 hover:bg-red-50">
            {isLoading ? (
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
            placeholder="Cari jenis produk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 border-red-100 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
            disabled={isLoading}
          />
        </div>
      </div>
      
      <Card className="border-red-100 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-red-50 hover:bg-red-100">
              <TableHead className="text-gray-700">Nama</TableHead>
              <TableHead className="text-gray-700">Kode</TableHead>
              <TableHead className="text-gray-700">Deskripsi</TableHead>
              <TableHead className="text-gray-700 text-center">Jumlah Produk</TableHead>
              <TableHead className="text-gray-700 text-center">Terakhir Diperbarui</TableHead>
              <TableHead className="text-gray-700 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          
          {/* Loading state */}
          {isLoading && (
            <TableBody>
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex flex-col items-center justify-center">
                    <Loader className="h-8 w-8 text-red-500 animate-spin" />
                    <p className="mt-2 text-sm text-gray-500">Memuat data jenis produk...</p>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          )}
          
          {!isLoading && (
            <TableBody>
              {filteredProductTypes.length > 0 ? (
                filteredProductTypes.map((type) => (
                  <TableRow key={type.id} className="hover:bg-red-50">
                    <TableCell className="font-medium">{type.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100">
                        {type.code}
                      </Badge>
                    </TableCell>
                    <TableCell>{type.description || '-'}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-200">
                        {type.productCount || 0}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {type.updatedAt ? new Date(type.updatedAt).toLocaleDateString('id-ID') : '-'}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditStart(type)}
                          className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                          disabled={isLoading}
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteStart(type)}
                          className="h-8 border-red-200 hover:bg-red-50 hover:text-red-600 text-gray-600"
                          disabled={isLoading}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex flex-col items-center justify-center">
                      <Layers className="h-12 w-12 text-red-200" />
                      <p className="mt-2 text-gray-500">{searchTerm ? 'Tidak ada jenis produk yang sesuai dengan pencarian' : 'Belum ada jenis produk yang ditambahkan'}</p>
                      <Button 
                        variant="outline" 
                        onClick={() => setIsAddDialogOpen(true)}
                        className="mt-4 border-red-200 text-red-600 hover:bg-red-50"
                        disabled={isLoading}
                      >
                        <PlusCircle className="w-4 h-4 mr-1" /> Tambah Jenis Produk
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          )}
        </Table>
      </Card>
      
      {/* Dialog untuk menambah jenis produk baru */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Tambah Jenis Produk Baru</DialogTitle>
            <DialogDescription>
              Masukkan informasi jenis produk baru di bawah ini.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Nama</Label>
              <Input
                id="name"
                className="col-span-3"
                value={newProductType.name}
                onChange={(e) => setNewProductType({ ...newProductType, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="code" className="text-right">Kode</Label>
              <Input
                id="code"
                className="col-span-3"
                value={newProductType.code}
                onChange={(e) => setNewProductType({ ...newProductType, code: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">Deskripsi</Label>
              <Textarea
                id="description"
                className="col-span-3"
                value={newProductType.description || ''}
                onChange={(e) => setNewProductType({ ...newProductType, description: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Batal</Button>
            <Button 
              onClick={handleAddProductType} 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              disabled={isLoading}
            >
              {isLoading && <Loader className="w-4 h-4 mr-2 animate-spin" />}
              Tambah
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Dialog untuk mengedit jenis produk */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Jenis Produk</DialogTitle>
            <DialogDescription>
              Ubah informasi jenis produk di bawah ini.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-name" className="text-right">Nama</Label>
              <Input
                id="edit-name"
                className="col-span-3"
                value={newProductType.name}
                onChange={(e) => setNewProductType({ ...newProductType, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-code" className="text-right">Kode</Label>
              <Input
                id="edit-code"
                className="col-span-3"
                value={newProductType.code}
                onChange={(e) => setNewProductType({ ...newProductType, code: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-description" className="text-right">Deskripsi</Label>
              <Textarea
                id="edit-description"
                className="col-span-3"
                value={newProductType.description || ''}
                onChange={(e) => setNewProductType({ ...newProductType, description: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Batal</Button>
            <Button 
              onClick={handleEditProductType}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              disabled={isLoading}
            >
              {isLoading && <Loader className="w-4 h-4 mr-2 animate-spin" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Alert dialog untuk konfirmasi hapus */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan menghapus jenis produk{' '}
              {selectedProductType?.name ? `"${selectedProductType.name}"` : ''} secara permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteProductType}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              {isLoading && <Loader className="w-4 h-4 mr-2 animate-spin" />}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProductTypeManager;
