import React, { useState } from 'react';
import Head from 'next/head';
import SettingsLayout from '@/components/layouts/settings-layout';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaUserShield, 
  FaUserMd, 
  FaUserCog, 
  FaUserTie, 
  FaUser, 
  FaUserNurse, 
  FaUserGraduate, 
  FaUserCheck, 
  FaUserTag, 
  FaUsers, 
  FaUsersCog, 
  FaPrescriptionBottleAlt, 
  FaMoneyBillWave,
  FaSearch,
  FaUserPlus,
  FaUserAlt,
  FaUserSecret,
  FaCashRegister,
  FaBoxes,
  FaChartBar,
  FaClipboardCheck,
  FaCog,
  FaStore,
  FaTruck,
  FaHandHoldingMedical,
  FaShieldAlt,
  FaCalendarAlt,
  FaDesktop,
  FaDatabase,
  FaEnvelope,
  FaFileInvoiceDollar,
  FaChartLine,
  FaPills,
  FaMedkit,
  FaNotesMedical,
  FaFlask
} from 'react-icons/fa';

// Role interface for type safety
interface Role {
  id: number;
  name: string;
  description: string;
  icon: string;
  iconColor: string;
  permissions: string[];
  userCount: number;
}

// Available colors for role icons
const iconColors = [
  { name: 'orange', value: '#f97316', class: 'bg-orange-500' },
  { name: 'amber', value: '#f59e0b', class: 'bg-amber-500' },
  { name: 'red', value: '#ef4444', class: 'bg-red-500' },
  { name: 'blue', value: '#3b82f6', class: 'bg-blue-500' },
  { name: 'green', value: '#22c55e', class: 'bg-green-500' },
  { name: 'purple', value: '#a855f7', class: 'bg-purple-500' },
  { name: 'indigo', value: '#6366f1', class: 'bg-indigo-500' },
  { name: 'pink', value: '#ec4899', class: 'bg-pink-500' },
  { name: 'teal', value: '#14b8a6', class: 'bg-teal-500' },
  { name: 'cyan', value: '#06b6d4', class: 'bg-cyan-500' },
];

// Available icons for roles
const availableIcons = [
  { name: 'FaUserShield', component: FaUserShield },
  { name: 'FaUserMd', component: FaUserMd },
  { name: 'FaUserCog', component: FaUserCog },
  { name: 'FaUserTie', component: FaUserTie },
  { name: 'FaUser', component: FaUser },
  { name: 'FaUserNurse', component: FaUserNurse },
  { name: 'FaUserGraduate', component: FaUserGraduate },
  { name: 'FaUserCheck', component: FaUserCheck },
  { name: 'FaUserTag', component: FaUserTag },
  { name: 'FaUsers', component: FaUsers },
  { name: 'FaUsersCog', component: FaUsersCog },
  { name: 'FaPrescriptionBottleAlt', component: FaPrescriptionBottleAlt },
  { name: 'FaMoneyBillWave', component: FaMoneyBillWave },
  { name: 'FaCashRegister', component: FaCashRegister },
  { name: 'FaBoxes', component: FaBoxes },
  { name: 'FaChartBar', component: FaChartBar },
  { name: 'FaShieldAlt', component: FaShieldAlt },
  { name: 'FaCog', component: FaCog },
  { name: 'FaStore', component: FaStore },
  { name: 'FaClipboardCheck', component: FaClipboardCheck },
  { name: 'FaTruck', component: FaTruck },
  { name: 'FaDatabase', component: FaDatabase },
  { name: 'FaPills', component: FaPills },
  { name: 'FaMedkit', component: FaMedkit },
  { name: 'FaNotesMedical', component: FaNotesMedical },
  { name: 'FaFlask', component: FaFlask },
];

// Initial sample data
const initialRoles: Role[] = [
  {
    id: 1,
    name: 'Super Admin',
    description: 'Akses penuh ke seluruh fitur sistem',
    icon: 'FaUserShield',
    iconColor: '#a855f7',
    permissions: ['all'],
    userCount: 2
  },
  {
    id: 2,
    name: 'Apoteker',
    description: 'Manajemen obat dan resep',
    icon: 'FaUserMd',
    iconColor: '#3b82f6',
    permissions: ['inventory.view', 'inventory.edit', 'prescription.view', 'prescription.edit', 'customers.view'],
    userCount: 3
  },
  {
    id: 3,
    name: 'Asisten Apoteker',
    description: 'Membantu apoteker dalam pengelolaan obat',
    icon: 'FaUserTie',
    iconColor: '#22c55e',
    permissions: ['inventory.view', 'prescription.view', 'customers.view'],
    userCount: 5
  },
  {
    id: 4,
    name: 'Kasir',
    description: 'Mengelola transaksi penjualan',
    icon: 'FaCashRegister',
    iconColor: '#f97316',
    permissions: ['pos.view', 'pos.edit', 'customers.view'],
    userCount: 4
  },
  {
    id: 5,
    name: 'Inventory',
    description: 'Pengelolaan stok dan persediaan',
    icon: 'FaBoxes',
    iconColor: '#f59e0b',
    permissions: ['inventory.view', 'inventory.edit', 'purchases.view'],
    userCount: 2
  },
  {
    id: 6,
    name: 'Manajer',
    description: 'Pengawasan operasional apotek',
    icon: 'FaUserCog',
    iconColor: '#ef4444',
    permissions: ['reports.view', 'employees.view', 'finance.view', 'dashboard.view'],
    userCount: 1
  }
];

// Module categories for permission system
const moduleCategories = [
  { 
    id: 'dashboard', 
    name: 'Dashboard', 
    permissions: ['dashboard.view'] 
  },
  { 
    id: 'inventory', 
    name: 'Inventaris', 
    permissions: ['inventory.view', 'inventory.edit', 'inventory.delete'] 
  },
  { 
    id: 'pos', 
    name: 'Kasir & Penjualan', 
    permissions: ['pos.view', 'pos.edit', 'pos.manage', 'pos.cancel'] 
  },
  { 
    id: 'prescription', 
    name: 'Resep & Racikan', 
    permissions: ['prescription.view', 'prescription.edit', 'prescription.approve'] 
  },
  { 
    id: 'customers', 
    name: 'Pelanggan', 
    permissions: ['customers.view', 'customers.edit', 'customers.delete'] 
  },
  { 
    id: 'purchases', 
    name: 'Pembelian', 
    permissions: ['purchases.view', 'purchases.create', 'purchases.approve', 'purchases.receive'] 
  },
  { 
    id: 'finance', 
    name: 'Keuangan', 
    permissions: ['finance.view', 'finance.edit', 'finance.approve'] 
  },
  { 
    id: 'billing', 
    name: 'Billing & Subscription', 
    permissions: ['billing.view', 'billing.manage', 'billing.approve'] 
  },
  { 
    id: 'approvals', 
    name: 'Persetujuan & Otorisasi', 
    permissions: ['approvals.view', 'approvals.create', 'approvals.approve', 'approvals.manage'] 
  },
  { 
    id: 'reports', 
    name: 'Laporan', 
    permissions: ['reports.view', 'reports.export'] 
  },
  { 
    id: 'settings', 
    name: 'Pengaturan', 
    permissions: ['settings.view', 'settings.edit', 'users.manage', 'roles.manage'] 
  }
];

// Role management implementation
export default function RolesPage() {
  // State management 
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);
  const [isDeleteRoleOpen, setIsDeleteRoleOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  
  // New role state
  const [newRole, setNewRole] = useState({
    name: '',
    description: '',
    icon: 'FaUserCog',
    iconColor: '#f97316', // Default to orange
    permissions: [] as string[]
  });

  // Filter roles based on search query
  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle permissions toggle
  const handlePermissionToggle = (permission: string) => {
    if (newRole.permissions.includes(permission)) {
      setNewRole({
        ...newRole,
        permissions: newRole.permissions.filter(p => p !== permission)
      });
    } else {
      setNewRole({
        ...newRole,
        permissions: [...newRole.permissions, permission]
      });
    }
  };

  // Toast state for notifications
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Handle adding new role
  const handleAddRole = () => {
    const roleId = roles.length > 0 ? Math.max(...roles.map(r => r.id)) + 1 : 1;
    
    const newRoleData: Role = {
      ...newRole,
      id: roleId,
      userCount: 0
    };
    
    setRoles([...roles, newRoleData]);
    setNewRole({
      name: '',
      description: '',
      icon: 'FaUserCog',
      iconColor: '#f97316',
      permissions: []
    });
    setIsAddRoleOpen(false);
    
    // Show success toast
    setToastMessage('Role baru berhasil ditambahkan');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Handle opening edit dialog
  const handleOpenEditRole = (role: Role) => {
    setSelectedRole(role);
    setIsEditRoleOpen(true);
  };

  // Handle updating role
  const handleUpdateRole = () => {
    if (!selectedRole) return;
    
    setRoles(roles.map(role => 
      role.id === selectedRole.id ? selectedRole : role
    ));
    
    setIsEditRoleOpen(false);
    
    // Show success toast
    setToastMessage('Role berhasil diperbarui');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Get icon component by name
  const getIconComponent = (iconName: string) => {
    const icon = availableIcons.find(i => i.name === iconName);
    return icon ? icon.component : FaUserCog;
  };

  return (
    <SettingsLayout>
      <Head>
        <title>Role & Privileges - FARMAX</title>
        <meta name="description" content="Manage user roles and access permissions" />
      </Head>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Role & Akses</h1>
            <p className="text-gray-500">Kelola peran pengguna dan hak akses sistem</p>
          </div>
          <Button 
            onClick={() => setIsAddRoleOpen(true)}
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          >
            <FaPlus className="mr-2" /> Tambah Role
          </Button>
        </div>

        <Card className="border-orange-100">
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle>Daftar Role</CardTitle>
              <div className="relative w-full md:w-64">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Cari role..." 
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role</TableHead>
                  <TableHead>Deskripsi</TableHead>
                  <TableHead className="text-center">Jumlah Pengguna</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRoles.map((role) => {
                  const IconComponent = getIconComponent(role.icon);
                  return (
                    <TableRow key={role.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0 h-9 w-9 rounded-full flex items-center justify-center" style={{ backgroundColor: role.iconColor }}>
                            <IconComponent className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <div className="font-medium">{role.name}</div>
                            <div className="text-xs text-gray-500">{role.permissions.length} hak akses</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{role.description}</TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">
                          {role.userCount} pengguna
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="h-8 border-orange-200 hover:bg-orange-50 text-orange-700"
                            onClick={() => handleOpenEditRole(role)}
                          >
                            <FaEdit className="mr-1" /> Edit
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="h-8 border-red-200 hover:bg-red-50 text-red-700"
                            disabled={role.userCount > 0 || role.name === 'Super Admin'}
                          >
                            <FaTrash className="mr-1" /> Hapus
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredRoles.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-6 text-gray-500">
                      Tidak ada role yang ditemukan
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Add Role Dialog - Optimized Landscape Layout */}
      <Dialog open={isAddRoleOpen} onOpenChange={setIsAddRoleOpen}>
        <DialogContent className="max-w-6xl h-[90vh] p-0 overflow-hidden bg-white rounded-lg">
          {/* Close button with better positioning and larger size */}
          <button
            className="absolute right-4 top-4 z-20 rounded-full bg-white/20 p-1.5 text-white hover:bg-white/30 focus:outline-none"
            onClick={() => setIsAddRoleOpen(false)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="flex flex-col h-full">
            {/* Header with orange gradient - lower height */}
            <div className="relative w-full bg-gradient-to-r from-red-600 to-orange-500 py-4 px-6">
              <div className="absolute top-0 left-0 w-full h-full opacity-10 overflow-hidden">
                <div className="absolute -top-8 -left-8 w-40 h-40 rounded-full bg-white opacity-20"></div>
                <div className="absolute top-2 right-16 w-20 h-20 rounded-full bg-white opacity-10"></div>
                <div className="absolute bottom-4 right-6 w-12 h-12 rounded-full bg-white opacity-20"></div>
                <div className="absolute bottom-2 left-32 w-16 h-16 rounded-full bg-white opacity-15"></div>
              </div>
              <div className="flex justify-between items-center z-10 relative">
                <div>
                  <h2 className="text-xl font-bold text-white">Tambah Role Baru</h2>
                  <p className="text-orange-50 opacity-90 text-sm">Buat peran baru dan tetapkan hak akses untuk pengguna sistem</p>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1.5 text-xs">
                    <span className="font-bold">{newRole.permissions.length}</span> hak akses dipilih
                  </div>
                </div>
              </div>
            </div>

            {/* Main content area with scrolling container - improved scroll */}
            <div className="flex-1 overflow-auto flex max-h-[calc(90vh-130px)]" style={{ scrollbarWidth: 'thin' }}>
              {/* Left sidebar - Basic info & appearance */}
              <div className="w-1/4 bg-gray-50 p-4 overflow-y-auto border-r" style={{ scrollbarWidth: 'thin', height: 'fit-content', minHeight: '100%' }}>
                <div className="space-y-1.5 mb-4">
                  <h3 className="text-sm font-medium text-gray-900">Informasi Dasar</h3>
                  <p className="text-xs text-gray-500">Tentukan nama dan deskripsi untuk role ini</p>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="space-y-1.5">
                    <Label htmlFor="name" className="text-xs font-medium">Nama Role</Label>
                    <Input 
                      id="name" 
                      placeholder="Contoh: Supervisor Apotek" 
                      value={newRole.name}
                      onChange={(e) => setNewRole({...newRole, name: e.target.value})}
                      className="h-9 text-sm border-orange-200 focus:border-orange-300 focus:ring-orange-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="description" className="text-xs font-medium">Deskripsi</Label>
                    <Input 
                      id="description" 
                      placeholder="Jelaskan peran dan tanggung jawab" 
                      value={newRole.description}
                      onChange={(e) => setNewRole({...newRole, description: e.target.value})}
                      className="h-9 text-sm border-orange-200 focus:border-orange-300 focus:ring-orange-200"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 mb-4">
                  <h3 className="text-sm font-medium text-gray-900">Tampilan</h3>
                  <p className="text-xs text-gray-500">Pilih ikon dan warna untuk identitas visual role</p>
                </div>
                
                {/* Preview at the top for better visibility */}
                <div className="mb-4">
                  <div className="flex items-center space-x-3 p-3 border rounded-md bg-white shadow-sm">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: newRole.iconColor }}>
                      {React.createElement(getIconComponent(newRole.icon), { className: "h-5 w-5 text-white" })}
                    </div>
                    <div>
                      <div className="font-medium text-sm text-gray-800">{newRole.name || 'Nama Role'}</div>
                      <div className="text-xs text-gray-500 truncate max-w-[150px]">{newRole.description || 'Deskripsi role'}</div>
                    </div>
                  </div>
                </div>

                {/* Color Selection */}
                <div className="space-y-2 mb-4">
                  <Label className="text-xs font-medium">Warna Ikon</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {iconColors.map((color) => (
                      <div 
                        key={color.name}
                        className={`h-7 w-7 rounded-full cursor-pointer ${color.class} ${
                          newRole.iconColor === color.value 
                            ? 'ring-2 ring-offset-1 ring-orange-500' 
                            : 'hover:ring-1 hover:ring-offset-1 hover:ring-gray-300'
                        }`}
                        onClick={() => setNewRole({...newRole, iconColor: color.value})}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Icon Selection - Compact grid */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Ikon Role</Label>
                  <div className="grid grid-cols-5 gap-1.5 max-h-[160px] overflow-y-auto border rounded-md border-orange-100 bg-white p-2" style={{ scrollbarWidth: 'thin' }}>
                    {availableIcons.map((icon) => {
                      const IconComponent = icon.component;
                      return (
                        <div 
                          key={icon.name}
                          className={`cursor-pointer p-1.5 rounded-md flex items-center justify-center ${
                            newRole.icon === icon.name 
                              ? 'bg-orange-100 border border-orange-400' 
                              : 'border border-gray-100 hover:bg-orange-50'
                          }`}
                          onClick={() => setNewRole({...newRole, icon: icon.name})}
                          title={icon.name.replace('Fa', '')}
                        >
                          <IconComponent 
                            className="h-5 w-5" 
                            style={{ color: newRole.iconColor }}
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              
              {/* Right content - Permissions in 3-column layout */}
              <div className="w-3/4 overflow-y-auto p-4" style={{ scrollbarWidth: 'thin', height: 'fit-content', minHeight: '100%' }}>
                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-medium text-gray-900">Hak Akses</h3>
                    <div className="text-xs text-gray-500">
                      Tandai modul-modul yang dapat diakses oleh role ini
                    </div>
                  </div>
                </div>

                {/* Permissions in a 3-column layout */}
                <div className="grid grid-cols-3 gap-3 pb-4">
                  {moduleCategories.map((category) => (
                    <div key={category.id} className="bg-white border rounded-md shadow-sm overflow-hidden h-min">
                      <div className="bg-gradient-to-r from-red-600 to-orange-500 p-2 text-white font-medium text-xs flex justify-between items-center">
                        <span>{category.name}</span>
                        <span className="text-xs bg-white/20 rounded-full px-1.5 py-0.5">
                          {category.permissions.filter(p => newRole.permissions.includes(p)).length}/{category.permissions.length}
                        </span>
                      </div>
                      <div className="p-2 space-y-0.5">
                        {category.permissions.map((permission) => (
                          <div key={permission} className="flex items-center space-x-2 py-1 px-1 hover:bg-orange-50 rounded-sm">
                            <Checkbox 
                              id={permission} 
                              checked={newRole.permissions.includes(permission)}
                              onCheckedChange={() => handlePermissionToggle(permission)}
                              className="h-3.5 w-3.5 text-red-600 border-red-200 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
                            />
                            <Label htmlFor={permission} className="text-xs font-normal cursor-pointer">
                              {permission.split('.')[1] === 'view' ? 'Lihat' : 
                               permission.split('.')[1] === 'edit' ? 'Edit' :
                               permission.split('.')[1] === 'delete' ? 'Hapus' :
                               permission.split('.')[1] === 'manage' ? 'Kelola' :
                               permission.split('.')[1] === 'approve' ? 'Menyetujui' :
                               permission.split('.')[1] === 'create' ? 'Buat Baru' :
                               permission.split('.')[1] === 'export' ? 'Export Data' :
                               permission.split('.')[1] === 'receive' ? 'Terima Barang' :
                               permission.split('.')[1] === 'cancel' ? 'Batalkan' : 
                               permission.split('.')[1]}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Tips card */}
                <div className="mt-6 mb-4 bg-orange-50 border border-orange-100 rounded-md p-3">
                  <div className="flex">
                    <div className="mr-3 mt-0.5">
                      <div className="bg-orange-100 rounded-full p-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-orange-800 text-sm">Tips Pengaturan Role</h4>
                      <ul className="text-xs text-gray-600 space-y-1 list-disc pl-4 mt-1">
                        <li>Pilih ikon dan warna yang berbeda untuk membedakan setiap role dengan jelas</li>
                        <li>Tetapkan hak akses sesuai dengan tanggung jawab peran</li>
                        <li>Role dengan akses penuh sebaiknya diberikan hanya kepada pengguna terpercaya</li>
                        <li>Perhatikan bahwa Apoteker wajib memiliki hak akses ke modul resep</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 p-3 flex justify-between items-center border-t sticky bottom-0 z-10">
              <div className="text-xs text-gray-500">
                {!newRole.name ? (
                  <span className="text-red-500">*Nama role wajib diisi</span>
                ) : newRole.permissions.length === 0 ? (
                  <span className="text-red-500">*Minimal pilih satu hak akses</span>
                ) : (
                  <span>Role siap untuk disimpan</span>
                )}
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={() => setIsAddRoleOpen(false)} className="text-xs h-8">
                  Batal
                </Button>
                <Button 
                  onClick={handleAddRole}
                  disabled={!newRole.name || newRole.permissions.length === 0}
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-xs h-8"
                  size="sm"
                >
                  Simpan Role
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog - Uses the same design as Add Role */}
      <Dialog open={isEditRoleOpen} onOpenChange={setIsEditRoleOpen}>
        <DialogContent className="max-w-6xl h-[90vh] p-0 overflow-hidden bg-white rounded-lg">
          {/* Close button with better positioning and larger size */}
          <button
            className="absolute right-4 top-4 z-20 rounded-full bg-white/20 p-1.5 text-white hover:bg-white/30 focus:outline-none"
            onClick={() => setIsEditRoleOpen(false)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          {selectedRole && (
            <div className="flex flex-col h-full">
              {/* Header with orange gradient - lower height */}
              <div className="relative w-full bg-gradient-to-r from-red-600 to-orange-500 py-4 px-6">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 overflow-hidden">
                  <div className="absolute -top-8 -left-8 w-40 h-40 rounded-full bg-white opacity-20"></div>
                  <div className="absolute top-2 right-16 w-20 h-20 rounded-full bg-white opacity-10"></div>
                  <div className="absolute bottom-4 right-6 w-12 h-12 rounded-full bg-white opacity-20"></div>
                  <div className="absolute bottom-2 left-32 w-16 h-16 rounded-full bg-white opacity-15"></div>
                </div>
                <div className="flex justify-between items-center z-10 relative">
                  <div>
                    <h2 className="text-xl font-bold text-white">Edit Role</h2>
                    <p className="text-orange-50 opacity-90 text-sm">Perbarui role dan hak akses untuk pengguna sistem</p>
                  </div>
                  <div className="flex items-center gap-2 text-white">
                    <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1.5 text-xs">
                      <span className="font-bold">{selectedRole.permissions.length}</span> hak akses dipilih
                    </div>
                  </div>
                </div>
              </div>

              {/* Main content area with scrolling container - improved scroll */}
              <div className="flex-1 overflow-auto flex max-h-[calc(90vh-130px)]" style={{ scrollbarWidth: 'thin' }}>
                {/* Left sidebar - Basic info & appearance */}
                <div className="w-1/4 bg-gray-50 p-4 overflow-y-auto border-r" style={{ scrollbarWidth: 'thin', height: 'fit-content', minHeight: '100%' }}>
                  <div className="space-y-1.5 mb-4">
                    <h3 className="text-sm font-medium text-gray-900">Informasi Dasar</h3>
                    <p className="text-xs text-gray-500">Tentukan nama dan deskripsi untuk role ini</p>
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-name" className="text-xs font-medium">Nama Role</Label>
                      <Input 
                        id="edit-name" 
                        placeholder="Contoh: Supervisor Apotek" 
                        value={selectedRole.name}
                        onChange={(e) => setSelectedRole({...selectedRole, name: e.target.value})}
                        className="h-9 text-sm border-orange-200 focus:border-orange-300 focus:ring-orange-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-description" className="text-xs font-medium">Deskripsi</Label>
                      <Input 
                        id="edit-description" 
                        placeholder="Jelaskan peran dan tanggung jawab" 
                        value={selectedRole.description}
                        onChange={(e) => setSelectedRole({...selectedRole, description: e.target.value})}
                        className="h-9 text-sm border-orange-200 focus:border-orange-300 focus:ring-orange-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 mb-4">
                    <h3 className="text-sm font-medium text-gray-900">Tampilan</h3>
                    <p className="text-xs text-gray-500">Pilih ikon dan warna untuk identitas visual role</p>
                  </div>
                  
                  {/* Preview at the top for better visibility */}
                  <div className="mb-4">
                    <div className="flex items-center space-x-3 p-3 border rounded-md bg-white shadow-sm">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: selectedRole.iconColor }}>
                        {React.createElement(getIconComponent(selectedRole.icon), { className: "h-5 w-5 text-white" })}
                      </div>
                      <div>
                        <div className="font-medium text-sm text-gray-800">{selectedRole.name || 'Nama Role'}</div>
                        <div className="text-xs text-gray-500 truncate max-w-[150px]">{selectedRole.description || 'Deskripsi role'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Color Selection */}
                  <div className="space-y-2 mb-4">
                    <Label className="text-xs font-medium">Warna Ikon</Label>
                    <div className="grid grid-cols-5 gap-2">
                      {iconColors.map((color) => (
                        <div 
                          key={color.name}
                          className={`h-7 w-7 rounded-full cursor-pointer ${color.class} ${
                            selectedRole.iconColor === color.value 
                              ? 'ring-2 ring-offset-1 ring-orange-500' 
                              : 'hover:ring-1 hover:ring-offset-1 hover:ring-gray-300'
                          }`}
                          onClick={() => setSelectedRole({...selectedRole, iconColor: color.value})}
                          title={color.name}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Icon Selection - Compact grid */}
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Ikon Role</Label>
                    <div className="grid grid-cols-5 gap-1.5 max-h-[160px] overflow-y-auto border rounded-md border-orange-100 bg-white p-2" style={{ scrollbarWidth: 'thin' }}>
                      {availableIcons.map((icon) => {
                        const IconComponent = icon.component;
                        return (
                          <div 
                            key={icon.name}
                            className={`cursor-pointer p-1.5 rounded-md flex items-center justify-center ${
                              selectedRole.icon === icon.name 
                                ? 'bg-orange-100 border border-orange-400' 
                                : 'border border-gray-100 hover:bg-orange-50'
                            }`}
                            onClick={() => setSelectedRole({...selectedRole, icon: icon.name})}
                            title={icon.name.replace('Fa', '')}
                          >
                            <IconComponent 
                              className="h-5 w-5" 
                              style={{ color: selectedRole.iconColor }}
                            />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
                
                {/* Right content - Permissions in 3-column layout */}
                <div className="w-3/4 overflow-y-auto p-4" style={{ scrollbarWidth: 'thin', height: 'fit-content', minHeight: '100%' }}>
                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-medium text-gray-900">Hak Akses</h3>
                      <div className="text-xs text-gray-500">
                        Tandai modul-modul yang dapat diakses oleh role ini
                      </div>
                    </div>
                  </div>

                  {/* Permissions in a 3-column layout */}
                  <div className="grid grid-cols-3 gap-3 pb-4">
                    {moduleCategories.map((category) => (
                      <div key={category.id} className="bg-white border rounded-md shadow-sm overflow-hidden h-min">
                        <div className="bg-gradient-to-r from-red-600 to-orange-500 p-2 text-white font-medium text-xs flex justify-between items-center">
                          <span>{category.name}</span>
                          <span className="text-xs bg-white/20 rounded-full px-1.5 py-0.5">
                            {category.permissions.filter(p => selectedRole.permissions.includes(p)).length}/{category.permissions.length}
                          </span>
                        </div>
                        <div className="p-2 space-y-0.5">
                          {category.permissions.map((permission) => (
                            <div key={permission} className="flex items-center space-x-2 py-1 px-1 hover:bg-orange-50 rounded-sm">
                              <Checkbox 
                                id={`edit-${permission}`} 
                                checked={selectedRole.permissions.includes(permission)}
                                onCheckedChange={() => {
                                  if (selectedRole.permissions.includes(permission)) {
                                    setSelectedRole({
                                      ...selectedRole,
                                      permissions: selectedRole.permissions.filter(p => p !== permission)
                                    });
                                  } else {
                                    setSelectedRole({
                                      ...selectedRole,
                                      permissions: [...selectedRole.permissions, permission]
                                    });
                                  }
                                }}
                                className="h-3.5 w-3.5 text-red-600 border-red-200 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
                              />
                              <Label htmlFor={`edit-${permission}`} className="text-xs font-normal cursor-pointer">
                                {permission.split('.')[1] === 'view' ? 'Lihat' : 
                                 permission.split('.')[1] === 'edit' ? 'Edit' :
                                 permission.split('.')[1] === 'delete' ? 'Hapus' :
                                 permission.split('.')[1] === 'manage' ? 'Kelola' :
                                 permission.split('.')[1] === 'approve' ? 'Menyetujui' :
                                 permission.split('.')[1] === 'create' ? 'Buat Baru' :
                                 permission.split('.')[1] === 'export' ? 'Export Data' :
                                 permission.split('.')[1] === 'receive' ? 'Terima Barang' :
                                 permission.split('.')[1] === 'cancel' ? 'Batalkan' : 
                                 permission.split('.')[1]}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Tips card */}
                  <div className="mt-6 mb-4 bg-orange-50 border border-orange-100 rounded-md p-3">
                    <div className="flex">
                      <div className="mr-3 mt-0.5">
                        <div className="bg-orange-100 rounded-full p-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium text-orange-800 text-sm">Tips Pengaturan Role</h4>
                        <ul className="text-xs text-gray-600 space-y-1 list-disc pl-4 mt-1">
                          <li>Perubahan pada role akan mempengaruhi semua pengguna dengan role tersebut</li>
                          <li>Role dengan {selectedRole.userCount} pengguna aktif</li>
                          <li>Pertimbangkan untuk membuat role baru jika perubahan terlalu drastis</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 p-3 flex justify-between items-center border-t sticky bottom-0 z-10">
                <div className="text-xs text-gray-500">
                  {!selectedRole.name ? (
                    <span className="text-red-500">*Nama role wajib diisi</span>
                  ) : selectedRole.permissions.length === 0 ? (
                    <span className="text-red-500">*Minimal pilih satu hak akses</span>
                  ) : (
                    <span>Role siap untuk disimpan</span>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => setIsEditRoleOpen(false)} className="text-xs h-8">
                    Batal
                  </Button>
                  <Button 
                    onClick={handleUpdateRole}
                    disabled={!selectedRole.name || selectedRole.permissions.length === 0}
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-xs h-8"
                    size="sm"
                  >
                    Simpan Perubahan
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Toast notification */}
      {showToast && (
        <div className="fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 shadow-md rounded-md z-50 animate-in fade-in slide-in-from-bottom-5">
          <div className="flex items-center">
            <svg className="h-6 w-6 text-green-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p>{toastMessage}</p>
          </div>
        </div>
      )}
    </SettingsLayout>
  );
}
