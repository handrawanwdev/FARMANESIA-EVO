import React, { useState } from 'react';
import Head from 'next/head';
import { 
  FaUserShield, 
  FaCheck, 
  FaTimes, 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaEye, 
  FaSave, 
  FaLock, 
  FaUsers, 
  FaBoxOpen, 
  FaMoneyBillWave, 
  FaUserCog, 
  FaCalendarAlt, 
  FaStore,
  FaSearch,
  FaInfoCircle,
  FaFileInvoiceDollar,
  FaSignInAlt,
  FaKey,
  FaBook,
  FaQuestion,
  FaShieldAlt,
  FaHourglassHalf,
  FaExclamationTriangle,
  FaEnvelope,
  FaWrench,
  FaTicketAlt,
  FaGraduationCap
} from 'react-icons/fa';
import SettingsLayout from '@/components/layouts/settings-layout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'react-hot-toast';

// Define module access structure
interface ModuleAccess {
  id: string;
  name: string;
  icon: React.ReactNode;
  permissions: {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
  };
}

interface Role {
  id: string;
  name: string;
  description: string;
  isSystemRole: boolean;
  moduleAccess: ModuleAccess[];
}

const GeneralSettingsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('role-management');
  
  // Login security settings
  const [loginSettings, setLoginSettings] = useState({
    maxLoginAttempts: 5,
    lockoutDuration: 30, // minutes
    sessionTimeout: 60, // minutes
    requireStrongPassword: true,
    passwordMinLength: 8,
    passwordRequireUppercase: true,
    passwordRequireNumbers: true,
    passwordRequireSpecialChars: true,
    passwordExpiryDays: 90,
    twoFactorEnabled: false,
    loginNotificationEmail: '',
    rememberMeDuration: 7 // days
  });
  
  // Knowledge base settings
  const [knowledgeBaseSettings, setKnowledgeBaseSettings] = useState({
    enabled: true,
    allowAnonymousAccess: false,
    allowPublicArticles: false,
    allowUserFeedback: true,
    enableArticleRating: true,
    enableSearchSuggestions: true,
    minSearchLength: 3,
    maxSearchResults: 15,
    categoriesEnabled: true,
    tagsEnabled: true,
    notifyOnNewArticle: false,
    notificationEmail: ''
  });
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isEditingRole, setIsEditingRole] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddRoleDialog, setShowAddRoleDialog] = useState(false);
  
  // Interface for Module definition
  interface Module {
    id: string;
    name: string;
    icon: React.ReactNode;
    path: string;
    description: string;
    isActive: boolean;
    isCore: boolean; // Core modules cannot be disabled
    visibleToRoles: string[];
  }

  // Default modules
  const defaultModules: ModuleAccess[] = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: <FaUserCog className="text-orange-500" />,
      permissions: { view: true, create: false, edit: false, delete: false }
    },
    {
      id: 'inventory',
      name: 'Inventori',
      icon: <FaBoxOpen className="text-orange-500" />,
      permissions: { view: true, create: true, edit: true, delete: true }
    },
    {
      id: 'pos',
      name: 'Kasir/POS',
      icon: <FaStore className="text-orange-500" />,
      permissions: { view: true, create: true, edit: false, delete: false }
    },
    {
      id: 'finance',
      name: 'Keuangan',
      icon: <FaMoneyBillWave className="text-orange-500" />,
      permissions: { view: true, create: true, edit: true, delete: true }
    },
    {
      id: 'schedule',
      name: 'Jadwal',
      icon: <FaCalendarAlt className="text-orange-500" />,
      permissions: { view: true, create: true, edit: true, delete: true }
    },
    {
      id: 'settings',
      name: 'Pengaturan',
      icon: <FaUserShield className="text-orange-500" />,
      permissions: { view: false, create: false, edit: false, delete: false }
    }
  ];
  
  // System modules for module management
  const [systemModules, setSystemModules] = useState<Module[]>([
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: <FaUserCog className="text-orange-500" />,
      path: '/dashboard',
      description: 'Tampilan utama dengan ringkasan informasi penting',
      isActive: true,
      isCore: true,
      visibleToRoles: ['1', '2', '3', '4'] // All roles
    },
    {
      id: 'inventory',
      name: 'Inventori',
      icon: <FaBoxOpen className="text-orange-500" />,
      path: '/inventory',
      description: 'Manajemen produk dan stok apotek',
      isActive: true,
      isCore: true,
      visibleToRoles: ['1', '2']
    },
    {
      id: 'pos',
      name: 'Kasir/POS',
      icon: <FaStore className="text-orange-500" />,
      path: '/pos',
      description: 'Modul transaksi penjualan',
      isActive: true,
      isCore: true,
      visibleToRoles: ['1', '3']
    },
    {
      id: 'finance',
      name: 'Keuangan',
      icon: <FaMoneyBillWave className="text-orange-500" />,
      path: '/finance',
      description: 'Manajemen keuangan dan laporan',
      isActive: true,
      isCore: true,
      visibleToRoles: ['1', '4']
    },
    {
      id: 'schedule',
      name: 'Jadwal',
      icon: <FaCalendarAlt className="text-orange-500" />,
      path: '/schedule',
      description: 'Pengaturan jadwal dan shift karyawan',
      isActive: true,
      isCore: false,
      visibleToRoles: ['1', '2']
    },
    {
      id: 'settings',
      name: 'Pengaturan',
      icon: <FaUserShield className="text-orange-500" />,
      path: '/settings',
      description: 'Pengaturan sistem dan konfigurasi',
      isActive: true,
      isCore: true,
      visibleToRoles: ['1']
    },
    {
      id: 'customer',
      name: 'Pelanggan',
      icon: <FaUsers className="text-orange-500" />,
      path: '/customer',
      description: 'Manajemen data pelanggan',
      isActive: true,
      isCore: false,
      visibleToRoles: ['1', '2', '3']
    },
    {
      id: 'reports',
      name: 'Laporan',
      icon: <FaFileInvoiceDollar className="text-orange-500" />,
      path: '/reports',
      description: 'Laporan penjualan dan analisis',
      isActive: true,
      isCore: false,
      visibleToRoles: ['1', '4']
    }
  ]);

  // Sample roles
  const [roles, setRoles] = useState<Role[]>([
    {
      id: '1',
      name: 'Admin',
      description: 'Akses penuh ke semua modul dan fitur aplikasi',
      isSystemRole: true,
      moduleAccess: defaultModules.map(module => ({ 
        ...module, 
        permissions: { view: true, create: true, edit: true, delete: true } 
      }))
    },
    {
      id: '2',
      name: 'Apoteker',
      description: 'Mengelola produk, resep, dan inventori',
      isSystemRole: true,
      moduleAccess: defaultModules.map(module => ({ 
        ...module, 
        permissions: module.id === 'settings' 
          ? { view: false, create: false, edit: false, delete: false }
          : { view: true, create: true, edit: true, delete: module.id !== 'finance' } 
      }))
    },
    {
      id: '3',
      name: 'Kasir',
      description: 'Melayani transaksi penjualan di kasir',
      isSystemRole: true,
      moduleAccess: defaultModules.map(module => ({ 
        ...module, 
        permissions: 
          module.id === 'pos' ? { view: true, create: true, edit: false, delete: false } :
          module.id === 'inventory' ? { view: true, create: false, edit: false, delete: false } :
          module.id === 'dashboard' ? { view: true, create: false, edit: false, delete: false } :
          { view: false, create: false, edit: false, delete: false }
      }))
    },
    {
      id: '4',
      name: 'Finance',
      description: 'Mengelola keuangan dan laporan',
      isSystemRole: true,
      moduleAccess: defaultModules.map(module => ({ 
        ...module, 
        permissions: 
          module.id === 'finance' ? { view: true, create: true, edit: true, delete: true } :
          module.id === 'dashboard' ? { view: true, create: false, edit: false, delete: false } :
          { view: false, create: false, edit: false, delete: false }
      }))
    }
  ]);

  // New role template
  const [newRole, setNewRole] = useState<Role>({
    id: '',
    name: '',
    description: '',
    isSystemRole: false,
    moduleAccess: defaultModules.map(module => ({ ...module }))
  });

  // Filtered roles based on search term
  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    role.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle selecting a role to edit
  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    setIsEditingRole(false);
  };

  // Handle toggling permission for a module
  const handleTogglePermission = (moduleId: string, permissionType: 'view' | 'create' | 'edit' | 'delete') => {
    if (!selectedRole || !isEditingRole) return;
    
    setSelectedRole(prevRole => {
      if (!prevRole) return null;
      
      const updatedModuleAccess = prevRole.moduleAccess.map(module => {
        if (module.id === moduleId) {
          // If toggling view to false, set all other permissions to false as well
          if (permissionType === 'view' && module.permissions.view) {
            return {
              ...module,
              permissions: { view: false, create: false, edit: false, delete: false }
            };
          }
          
          // If toggling any other permission to true, make sure view is also true
          let updatedPermissions = { ...module.permissions };
          
          if (permissionType !== 'view' && !module.permissions.view && !module.permissions[permissionType]) {
            updatedPermissions.view = true;
          }
          
          updatedPermissions[permissionType] = !module.permissions[permissionType];
          
          return {
            ...module,
            permissions: updatedPermissions
          };
        }
        return module;
      });
      
      return {
        ...prevRole,
        moduleAccess: updatedModuleAccess
      };
    });
  };

  // Create a new role
  const handleCreateRole = () => {
    if (!newRole.name) {
      toast.error('Nama role tidak boleh kosong');
      return;
    }
    
    // Generate a new ID
    const newId = (Math.max(...roles.map(r => parseInt(r.id)), 0) + 1).toString();
    
    const roleToAdd = {
      ...newRole,
      id: newId
    };
    
    setRoles([...roles, roleToAdd]);
    setShowAddRoleDialog(false);
    toast.success(`Role ${newRole.name} berhasil ditambahkan`);
    
    // Reset the new role
    setNewRole({
      id: '',
      name: '',
      description: '',
      isSystemRole: false,
      moduleAccess: defaultModules.map(module => ({ ...module }))
    });
  };

  // Save changes to a role
  const handleSaveRole = () => {
    if (!selectedRole) return;
    
    setRoles(prevRoles => 
      prevRoles.map(role => 
        role.id === selectedRole.id ? selectedRole : role
      )
    );
    
    setIsEditingRole(false);
    toast.success(`Perubahan pada role ${selectedRole.name} berhasil disimpan`);
  };

  // Delete a role
  const handleDeleteRole = () => {
    if (!selectedRole) return;
    
    if (selectedRole.isSystemRole) {
      toast.error('Role sistem tidak dapat dihapus');
      setShowDeleteDialog(false);
      return;
    }
    
    setRoles(prevRoles => prevRoles.filter(role => role.id !== selectedRole.id));
    setSelectedRole(null);
    setShowDeleteDialog(false);
    toast.success(`Role ${selectedRole.name} berhasil dihapus`);
  };

  // Toggle permission for new role
  const handleToggleNewRolePermission = (moduleId: string, permissionType: 'view' | 'create' | 'edit' | 'delete') => {
    setNewRole(prevRole => {
      const updatedModuleAccess = prevRole.moduleAccess.map(module => {
        if (module.id === moduleId) {
          // If toggling view to false, set all other permissions to false as well
          if (permissionType === 'view' && module.permissions.view) {
            return {
              ...module,
              permissions: { view: false, create: false, edit: false, delete: false }
            };
          }
          
          // If toggling any other permission to true, make sure view is also true
          let updatedPermissions = { ...module.permissions };
          
          if (permissionType !== 'view' && !module.permissions.view && !module.permissions[permissionType]) {
            updatedPermissions.view = true;
          }
          
          updatedPermissions[permissionType] = !module.permissions[permissionType];
          
          return {
            ...module,
            permissions: updatedPermissions
          };
        }
        return module;
      });
      
      return {
        ...prevRole,
        moduleAccess: updatedModuleAccess
      };
    });
  };

  // Render the permission cell with a toggle switch
  const renderPermissionCell = (
    moduleId: string, 
    permissionType: 'view' | 'create' | 'edit' | 'delete', 
    isEnabled: boolean, 
    canEdit: boolean,
    isForNewRole = false
  ) => {
    const handleToggle = () => {
      if (isForNewRole) {
        handleToggleNewRolePermission(moduleId, permissionType);
      } else {
        handleTogglePermission(moduleId, permissionType);
      }
    };
    
    return (
      <TableCell className="text-center">
        {canEdit ? (
          <Switch
            checked={isEnabled}
            onCheckedChange={handleToggle}
            disabled={!canEdit}
            className={isEnabled ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
          />
        ) : (
          isEnabled ? (
            <FaCheck className="mx-auto text-green-500" />
          ) : (
            <FaTimes className="mx-auto text-red-500" />
          )
        )}
      </TableCell>
    );
  };

  return (
    <SettingsLayout>
      <Head>
        <title>Pengaturan Umum - FARMAX</title>
        <meta name="description" content="Pengaturan umum aplikasi FARMAX" />
      </Head>
      
      <div className="space-y-6">
        {/* Header with decorative elements */}
        <div className="flex items-center justify-between mb-6 relative overflow-hidden">
          <div>
            <h1 className="text-2xl font-bold mb-1">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-amber-600">
                Pengaturan Umum
              </span>
            </h1>
            <p className="text-gray-500">Kelola pengaturan umum aplikasi FARMAX</p>
          </div>
          
          <div className="absolute right-0 -top-10 w-40 h-40 bg-gradient-to-r from-orange-200/20 to-amber-200/20 rounded-full blur-2xl -z-10"></div>
          <div className="absolute right-20 -bottom-10 w-32 h-32 bg-gradient-to-r from-amber-200/10 to-orange-200/10 rounded-full blur-xl -z-10"></div>
        </div>
        
        {/* Top decorative banner */}
        <div className="w-full h-2 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full opacity-80"></div>
        
        {/* Tabs Navigation */}
        <Tabs defaultValue="role-management" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full bg-orange-50 border border-orange-100">
            <TabsTrigger 
              value="role-management" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
            >
              <FaUserShield className="mr-2" /> Manajemen Role
            </TabsTrigger>
            <TabsTrigger 
              value="module-management" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
            >
              <FaBoxOpen className="mr-2" /> Manajemen Modul
            </TabsTrigger>
            <TabsTrigger 
              value="login-rules" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
            >
              <FaKey className="mr-2" /> Aturan Login
            </TabsTrigger>
            <TabsTrigger 
              value="knowledge-base" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
            >
              <FaBook className="mr-2" /> Knowledge Base
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="role-management" className="pt-4">
            <div className="grid grid-cols-12 gap-6">
              {/* Roles List */}
              <Card className="col-span-12 md:col-span-5 lg:col-span-4 border-orange-100">
                <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 pb-3">
                  <CardTitle className="text-lg text-orange-700">Daftar Role</CardTitle>
                  <CardDescription>Role-role yang tersedia dalam sistem</CardDescription>
                </CardHeader>
                <CardContent className="p-3">
                  <div className="mb-3 relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input 
                      placeholder="Cari role..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 border-orange-200"
                    />
                  </div>
                  
                  <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                    {filteredRoles.map(role => (
                      <div 
                        key={role.id}
                        className={`p-3 rounded-md cursor-pointer border transition-colors ${
                          selectedRole?.id === role.id 
                            ? 'bg-orange-50 border-orange-200' 
                            : 'hover:bg-orange-50/50 border-transparent hover:border-orange-100'
                        }`}
                        onClick={() => handleSelectRole(role)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-medium">{role.name}</div>
                          {role.isSystemRole && (
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              <FaLock className="w-3 h-3 mr-1" /> Sistem
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">{role.description}</div>
                      </div>
                    ))}
                    
                    {filteredRoles.length === 0 && (
                      <div className="py-6 text-center text-gray-500">
                        <FaSearch className="w-6 h-6 text-gray-300 mx-auto mb-2" />
                        <p>Tidak ditemukan role yang sesuai dengan pencarian</p>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="border-t border-orange-100 px-3 py-2 bg-orange-50/50">
                  <Button 
                    onClick={() => setShowAddRoleDialog(true)}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 w-full"
                  >
                    <FaPlus className="mr-2" /> Tambah Role Baru
                  </Button>
                </CardFooter>
              </Card>
              
              {/* Role Detail */}
              <Card className="col-span-12 md:col-span-7 lg:col-span-8 border-orange-100">
                <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 pb-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-lg text-orange-700">
                        {selectedRole ? isEditingRole ? 'Edit Role' : 'Detail Role' : 'Detail Role'}
                      </CardTitle>
                      <CardDescription>
                        {selectedRole 
                          ? `${isEditingRole ? 'Edit' : 'Lihat'} permission dan akses untuk role ${selectedRole.name}` 
                          : 'Pilih role dari daftar untuk melihat detailnya'}
                      </CardDescription>
                    </div>
                    
                    {selectedRole && (
                      <div className="flex space-x-2">
                        {isEditingRole ? (
                          <Button 
                            onClick={handleSaveRole}
                            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                          >
                            <FaSave className="mr-2" /> Simpan
                          </Button>
                        ) : (
                          <>
                            <Button 
                              onClick={() => setIsEditingRole(true)}
                              disabled={selectedRole.isSystemRole}
                              variant="outline"
                              className="border-amber-200 hover:bg-amber-50 text-amber-700"
                            >
                              <FaEdit className="mr-2" /> Edit
                            </Button>
                            <Button 
                              onClick={() => setShowDeleteDialog(true)}
                              disabled={selectedRole.isSystemRole}
                              variant="outline"
                              className="border-red-200 hover:bg-red-50 text-red-700"
                            >
                              <FaTrash className="mr-2" /> Hapus
                            </Button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="p-3">
                  {selectedRole ? (
                    <div className="space-y-4">
                      {selectedRole.isSystemRole && !isEditingRole && (
                        <div className="bg-blue-50 text-blue-700 border border-blue-200 rounded-md p-3 mb-4 flex items-start">
                          <FaLock className="mr-2 mt-0.5" />
                          <div>
                            <p className="font-medium mb-1">Role Sistem</p>
                            <p className="text-sm">
                              Ini adalah role sistem yang tidak dapat diedit atau dihapus. Role ini dibutuhkan untuk operasional aplikasi.
                            </p>
                          </div>
                        </div>
                      )}
                      
                      {/* Permissions Table */}
                      <Table>
                        <TableHeader className="bg-orange-50">
                          <TableRow>
                            <TableHead className="w-[200px]">Modul</TableHead>
                            <TableHead className="text-center">Lihat</TableHead>
                            <TableHead className="text-center">Tambah</TableHead>
                            <TableHead className="text-center">Edit</TableHead>
                            <TableHead className="text-center">Hapus</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedRole.moduleAccess.map(module => (
                            <TableRow key={module.id} className="hover:bg-orange-50/50">
                              <TableCell className="font-medium">
                                <div className="flex items-center">
                                  {module.icon}
                                  <span className="ml-2">{module.name}</span>
                                </div>
                              </TableCell>
                              {renderPermissionCell(
                                module.id, 
                                'view', 
                                module.permissions.view, 
                                isEditingRole && !selectedRole.isSystemRole
                              )}
                              {renderPermissionCell(
                                module.id, 
                                'create', 
                                module.permissions.create, 
                                isEditingRole && !selectedRole.isSystemRole
                              )}
                              {renderPermissionCell(
                                module.id, 
                                'edit', 
                                module.permissions.edit, 
                                isEditingRole && !selectedRole.isSystemRole
                              )}
                              {renderPermissionCell(
                                module.id, 
                                'delete', 
                                module.permissions.delete, 
                                isEditingRole && !selectedRole.isSystemRole
                              )}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="py-12 text-center text-gray-500">
                      <FaUserShield className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-lg mb-2">Tidak ada role yang dipilih</p>
                      <p>Pilih role dari daftar di sebelah kiri untuk melihat detailnya</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          {/* Module Management Tab */}
          <TabsContent value="module-management" className="pt-4">
            <Card className="border-orange-100">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 pb-3">
                <CardTitle className="text-lg text-orange-700 flex items-center">
                  <FaBoxOpen className="mr-2 text-orange-500" /> Manajemen Modul
                </CardTitle>
                <CardDescription>
                  Kelola modul yang tersedia dan visibilitas untuk tiap role
                </CardDescription>
              </CardHeader>
              
              <CardContent className="p-4">
                <div className="mb-4 bg-blue-50 text-blue-700 border border-blue-200 rounded-md p-3 flex items-start">
                  <FaInfoCircle className="mr-2 mt-0.5" />
                  <div>
                    <p className="font-medium mb-1">Tentang Manajemen Modul</p>
                    <p className="text-sm">
                      Modul dengan tanda <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 ml-1">Core</Badge> tidak dapat dinonaktifkan
                      karena merupakan modul inti aplikasi. Anda tetap dapat mengatur visibilitas modul untuk setiap role.
                    </p>
                  </div>
                </div>
                
                <Table>
                  <TableHeader className="bg-orange-50">
                    <TableRow>
                      <TableHead className="w-[200px]">Modul</TableHead>
                      <TableHead>Deskripsi</TableHead>
                      <TableHead className="w-[100px] text-center">Status</TableHead>
                      <TableHead className="w-[250px]">Terlihat oleh Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {systemModules.map(module => {
                      // Get full role names based on IDs in module.visibleToRoles
                      const visibleRoles = roles.filter(role => 
                        module.visibleToRoles.includes(role.id)
                      );
                      
                      return (
                        <TableRow key={module.id} className="hover:bg-orange-50/50">
                          <TableCell className="font-medium">
                            <div className="flex items-center">
                              {module.icon}
                              <span className="ml-2">{module.name}</span>
                              {module.isCore && (
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 ml-2 text-xs">
                                  Core
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-gray-600">{module.description}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <Switch
                              checked={module.isActive}
                              onCheckedChange={(checked) => {
                                if (module.isCore && !checked) {
                                  toast.error(`Modul ${module.name} tidak dapat dinonaktifkan karena merupakan modul inti`);
                                  return;
                                }
                                
                                setSystemModules(prevModules =>
                                  prevModules.map(m =>
                                    m.id === module.id ? { ...m, isActive: checked } : m
                                  )
                                );
                                
                                if (checked) {
                                  toast.success(`Modul ${module.name} telah diaktifkan`);
                                } else {
                                  toast.success(`Modul ${module.name} telah dinonaktifkan`);
                                }
                              }}
                              disabled={module.isCore && module.isActive}
                              className={module.isActive ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value="custom"
                              onValueChange={(value) => {
                                let newVisibleRoles: string[] = [];
                                
                                if (value === 'all') {
                                  newVisibleRoles = roles.map(r => r.id);
                                } else if (value === 'none') {
                                  // If core module, make visible to admin at minimum
                                  newVisibleRoles = module.isCore ? ['1'] : [];
                                } else {
                                  // Keep current selection for 'custom'
                                  newVisibleRoles = [...module.visibleToRoles];
                                }
                                
                                setSystemModules(prevModules =>
                                  prevModules.map(m =>
                                    m.id === module.id ? { ...m, visibleToRoles: newVisibleRoles } : m
                                  )
                                );
                              }}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Pilih role yang dapat melihat">
                                  <div className="flex flex-wrap gap-1">
                                    {visibleRoles.length === roles.length ? (
                                      <span>Semua Role</span>
                                    ) : visibleRoles.length === 0 ? (
                                      <span>Tidak Ada</span>
                                    ) : visibleRoles.length === 1 ? (
                                      <span>{visibleRoles[0].name}</span>
                                    ) : (
                                      <span>{visibleRoles.length} Role dipilih</span>
                                    )}
                                  </div>
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">Semua Role</SelectItem>
                                <SelectItem value="none">Tidak Ada</SelectItem>
                                <SelectItem value="custom">Pilihan Kustom</SelectItem>
                                
                                <div className="border-t border-orange-100 my-2"></div>
                                
                                {roles.map(role => (
                                  <div 
                                    key={role.id} 
                                    className="flex items-center px-2 py-1.5 cursor-pointer hover:bg-orange-50"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      
                                      let newVisibleRoles: string[];
                                      
                                      if (module.visibleToRoles.includes(role.id)) {
                                        // If core module, ensure admin role remains if this is admin
                                        if (module.isCore && role.id === '1') {
                                          toast.error(`Role Admin harus tetap dapat melihat modul inti`);
                                          return;
                                        }
                                        newVisibleRoles = module.visibleToRoles.filter(id => id !== role.id);
                                      } else {
                                        newVisibleRoles = [...module.visibleToRoles, role.id];
                                      }
                                      
                                      setSystemModules(prevModules =>
                                        prevModules.map(m =>
                                          m.id === module.id ? { ...m, visibleToRoles: newVisibleRoles } : m
                                        )
                                      );
                                    }}
                                  >
                                    <div className="flex-1">{role.name}</div>
                                    <div className="flex items-center">
                                      {module.visibleToRoles.includes(role.id) ? (
                                        <FaCheck className="text-green-500" />
                                      ) : (
                                        <FaTimes className="text-gray-300" />
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
              
              <CardFooter className="border-t border-orange-100 px-4 py-3 bg-orange-50/50 flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  Perubahan pada manajemen modul akan segera diterapkan
                </div>
                <Button 
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                  onClick={() => toast.success('Konfigurasi modul berhasil disimpan')}
                >
                  <FaSave className="mr-2" /> Simpan Konfigurasi
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          {/* Login Rules Tab */}
          <TabsContent value="login-rules" className="pt-4">
            <Card className="border-orange-100">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 pb-3">
                <CardTitle className="text-lg text-orange-700 flex items-center">
                  <FaKey className="mr-2 text-orange-500" /> Aturan & Batasan Login
                </CardTitle>
                <CardDescription>
                  Kelola aturan keamanan login dan batasan akses pengguna
                </CardDescription>
              </CardHeader>
              
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Security Policies */}
                  <div>
                    <h3 className="text-lg font-medium mb-4 text-orange-700 flex items-center">
                      <FaShieldAlt className="mr-2" /> Kebijakan Keamanan
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between">
                          <span>Jumlah Maksimal Percobaan Login:</span>
                          <span className="text-orange-500 font-bold">{loginSettings.maxLoginAttempts}</span>
                        </label>
                        <div className="relative">
                          <Input 
                            type="range" 
                            min={3} 
                            max={10} 
                            value={loginSettings.maxLoginAttempts}
                            onChange={(e) => setLoginSettings({...loginSettings, maxLoginAttempts: parseInt(e.target.value)})}
                            className="accent-orange-500"
                          />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>3</span>
                            <span>10</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between">
                          <span>Durasi Kunci Akun Setelah Gagal Login:</span>
                          <span className="text-orange-500 font-bold">{loginSettings.lockoutDuration} menit</span>
                        </label>
                        <div className="relative">
                          <Input 
                            type="range" 
                            min={5} 
                            max={60} 
                            step={5}
                            value={loginSettings.lockoutDuration}
                            onChange={(e) => setLoginSettings({...loginSettings, lockoutDuration: parseInt(e.target.value)})}
                            className="accent-orange-500"
                          />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>5m</span>
                            <span>60m</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between">
                          <span>Timeout Sesi (Idle):</span>
                          <span className="text-orange-500 font-bold">{loginSettings.sessionTimeout} menit</span>
                        </label>
                        <div className="relative">
                          <Input 
                            type="range" 
                            min={15} 
                            max={120} 
                            step={15}
                            value={loginSettings.sessionTimeout}
                            onChange={(e) => setLoginSettings({...loginSettings, sessionTimeout: parseInt(e.target.value)})}
                            className="accent-orange-500"
                          />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>15m</span>
                            <span>120m</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Aktifkan Autentikasi Dua Faktor:</label>
                        <Switch
                          checked={loginSettings.twoFactorEnabled}
                          onCheckedChange={(checked) => setLoginSettings({...loginSettings, twoFactorEnabled: checked})}
                          className={loginSettings.twoFactorEnabled ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Email Notifikasi Login Mencurigakan:
                        </label>
                        <Input 
                          type="email" 
                          placeholder="email@example.com" 
                          value={loginSettings.loginNotificationEmail}
                          onChange={(e) => setLoginSettings({...loginSettings, loginNotificationEmail: e.target.value})}
                          className="border-orange-200"
                        />
                        <p className="text-xs text-gray-500">Email akan dikirim ketika terdeteksi aktivitas login mencurigakan</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Password Policies */}
                  <div>
                    <h3 className="text-lg font-medium mb-4 text-orange-700 flex items-center">
                      <FaLock className="mr-2" /> Kebijakan Password
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Wajib Password Kuat:</label>
                        <Switch
                          checked={loginSettings.requireStrongPassword}
                          onCheckedChange={(checked) => setLoginSettings({...loginSettings, requireStrongPassword: checked})}
                          className={loginSettings.requireStrongPassword ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between">
                          <span>Panjang Minimal Password:</span>
                          <span className="text-orange-500 font-bold">{loginSettings.passwordMinLength} karakter</span>
                        </label>
                        <div className="relative">
                          <Input 
                            type="range" 
                            min={6} 
                            max={16} 
                            value={loginSettings.passwordMinLength}
                            onChange={(e) => setLoginSettings({...loginSettings, passwordMinLength: parseInt(e.target.value)})}
                            className="accent-orange-500"
                          />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>6</span>
                            <span>16</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Wajib Huruf Kapital:</label>
                        <Switch
                          checked={loginSettings.passwordRequireUppercase}
                          onCheckedChange={(checked) => setLoginSettings({...loginSettings, passwordRequireUppercase: checked})}
                          className={loginSettings.passwordRequireUppercase ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Wajib Angka:</label>
                        <Switch
                          checked={loginSettings.passwordRequireNumbers}
                          onCheckedChange={(checked) => setLoginSettings({...loginSettings, passwordRequireNumbers: checked})}
                          className={loginSettings.passwordRequireNumbers ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Wajib Karakter Khusus:</label>
                        <Switch
                          checked={loginSettings.passwordRequireSpecialChars}
                          onCheckedChange={(checked) => setLoginSettings({...loginSettings, passwordRequireSpecialChars: checked})}
                          className={loginSettings.passwordRequireSpecialChars ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between">
                          <span>Masa Berlaku Password:</span>
                          <span className="text-orange-500 font-bold">{loginSettings.passwordExpiryDays} hari</span>
                        </label>
                        <div className="relative">
                          <Input 
                            type="range" 
                            min={30} 
                            max={180} 
                            step={30}
                            value={loginSettings.passwordExpiryDays}
                            onChange={(e) => setLoginSettings({...loginSettings, passwordExpiryDays: parseInt(e.target.value)})}
                            className="accent-orange-500"
                          />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>30d</span>
                            <span>180d</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between">
                          <span>Durasi "Ingat Saya":</span>
                          <span className="text-orange-500 font-bold">{loginSettings.rememberMeDuration} hari</span>
                        </label>
                        <div className="relative">
                          <Input 
                            type="range" 
                            min={1} 
                            max={30} 
                            value={loginSettings.rememberMeDuration}
                            onChange={(e) => setLoginSettings({...loginSettings, rememberMeDuration: parseInt(e.target.value)})}
                            className="accent-orange-500"
                          />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>1d</span>
                            <span>30d</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-orange-50 rounded-md border border-orange-100">
                  <div className="flex items-start">
                    <FaExclamationTriangle className="text-amber-500 mr-3 mt-1" />
                    <div>
                      <h4 className="font-medium text-amber-700 mb-1">Praktik Terbaik Keamanan</h4>
                      <p className="text-sm text-gray-600">
                        Kami merekomendasikan untuk mengaktifkan autentikasi dua faktor untuk keamanan maksimal.
                        Batasi percobaan login dan gunakan password kompleks untuk mencegah akses tidak sah.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="border-t border-orange-100 px-4 py-3 bg-orange-50/50 flex justify-end">
                <Button 
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                  onClick={() => toast.success('Pengaturan login berhasil disimpan')}
                >
                  <FaSave className="mr-2" /> Simpan Pengaturan
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          {/* Knowledge Base Tab */}
          <TabsContent value="knowledge-base" className="pt-4">
            <Card className="border-orange-100">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 pb-3">
                <CardTitle className="text-lg text-orange-700 flex items-center">
                  <FaBook className="mr-2 text-orange-500" /> Pengaturan Knowledge Base
                </CardTitle>
                <CardDescription>
                  Kelola pusat informasi dan bantuan untuk pengguna aplikasi
                </CardDescription>
              </CardHeader>
              
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* General KB Settings */}
                  <div>
                    <h3 className="text-lg font-medium mb-4 text-orange-700 flex items-center">
                      <FaGraduationCap className="mr-2" /> Pengaturan Umum
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Aktifkan Knowledge Base:</label>
                        <Switch
                          checked={knowledgeBaseSettings.enabled}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, enabled: checked})}
                          className={knowledgeBaseSettings.enabled ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Izinkan Akses Anonim:</label>
                        <Switch
                          checked={knowledgeBaseSettings.allowAnonymousAccess}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, allowAnonymousAccess: checked})}
                          className={knowledgeBaseSettings.allowAnonymousAccess ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Izinkan Artikel Publik:</label>
                        <Switch
                          checked={knowledgeBaseSettings.allowPublicArticles}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, allowPublicArticles: checked})}
                          className={knowledgeBaseSettings.allowPublicArticles ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Aktifkan Kategori:</label>
                        <Switch
                          checked={knowledgeBaseSettings.categoriesEnabled}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, categoriesEnabled: checked})}
                          className={knowledgeBaseSettings.categoriesEnabled ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Aktifkan Tag:</label>
                        <Switch
                          checked={knowledgeBaseSettings.tagsEnabled}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, tagsEnabled: checked})}
                          className={knowledgeBaseSettings.tagsEnabled ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-medium mb-4 mt-6 text-orange-700 flex items-center">
                      <FaEnvelope className="mr-2" /> Notifikasi
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Notifikasi Artikel Baru:</label>
                        <Switch
                          checked={knowledgeBaseSettings.notifyOnNewArticle}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, notifyOnNewArticle: checked})}
                          className={knowledgeBaseSettings.notifyOnNewArticle ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Email Notifikasi:
                        </label>
                        <Input 
                          type="email" 
                          placeholder="email@example.com" 
                          value={knowledgeBaseSettings.notificationEmail}
                          onChange={(e) => setKnowledgeBaseSettings({...knowledgeBaseSettings, notificationEmail: e.target.value})}
                          className="border-orange-200"
                          disabled={!knowledgeBaseSettings.notifyOnNewArticle}
                        />
                        <p className="text-xs text-gray-500">Email yang akan menerima notifikasi artikel baru</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* User Interaction Settings */}
                  <div>
                    <h3 className="text-lg font-medium mb-4 text-orange-700 flex items-center">
                      <FaUsers className="mr-2" /> Interaksi Pengguna
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Izinkan Feedback Pengguna:</label>
                        <Switch
                          checked={knowledgeBaseSettings.allowUserFeedback}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, allowUserFeedback: checked})}
                          className={knowledgeBaseSettings.allowUserFeedback ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Aktifkan Rating Artikel:</label>
                        <Switch
                          checked={knowledgeBaseSettings.enableArticleRating}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, enableArticleRating: checked})}
                          className={knowledgeBaseSettings.enableArticleRating ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-medium mb-4 mt-6 text-orange-700 flex items-center">
                      <FaSearch className="mr-2" /> Pengaturan Pencarian
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Aktifkan Saran Pencarian:</label>
                        <Switch
                          checked={knowledgeBaseSettings.enableSearchSuggestions}
                          onCheckedChange={(checked) => setKnowledgeBaseSettings({...knowledgeBaseSettings, enableSearchSuggestions: checked})}
                          className={knowledgeBaseSettings.enableSearchSuggestions ? "bg-orange-500 data-[state=checked]:bg-orange-500" : ""}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between">
                          <span>Panjang Minimal Pencarian:</span>
                          <span className="text-orange-500 font-bold">{knowledgeBaseSettings.minSearchLength} karakter</span>
                        </label>
                        <div className="relative">
                          <Input 
                            type="range" 
                            min={2} 
                            max={5} 
                            value={knowledgeBaseSettings.minSearchLength}
                            onChange={(e) => setKnowledgeBaseSettings({...knowledgeBaseSettings, minSearchLength: parseInt(e.target.value)})}
                            className="accent-orange-500"
                          />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>2</span>
                            <span>5</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between">
                          <span>Jumlah Maksimal Hasil Pencarian:</span>
                          <span className="text-orange-500 font-bold">{knowledgeBaseSettings.maxSearchResults}</span>
                        </label>
                        <div className="relative">
                          <Input 
                            type="range" 
                            min={5} 
                            max={30} 
                            step={5}
                            value={knowledgeBaseSettings.maxSearchResults}
                            onChange={(e) => setKnowledgeBaseSettings({...knowledgeBaseSettings, maxSearchResults: parseInt(e.target.value)})}
                            className="accent-orange-500"
                          />
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>5</span>
                            <span>30</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 p-4 bg-orange-50 rounded-md border border-orange-100">
                      <div className="flex items-start">
                        <FaTicketAlt className="text-amber-500 mr-3 mt-1" />
                        <div>
                          <h4 className="font-medium text-amber-700 mb-1">Integrasi dengan Support Ticket</h4>
                          <p className="text-sm text-gray-600">
                            Knowledge Base terintegrasi dengan sistem support ticket. Artikel dapat ditautkan ke tiket, dan pertanyaan sering diajukan dapat menjadi artikel baru.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="border-t border-orange-100 px-4 py-3 bg-orange-50/50 flex justify-end">
                <Button 
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                  onClick={() => toast.success('Pengaturan knowledge base berhasil disimpan')}
                >
                  <FaSave className="mr-2" /> Simpan Pengaturan
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Delete Role Dialog */}
        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-red-600 flex items-center">
                <FaTrash className="mr-2" /> Hapus Role
              </DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus role ini? Tindakan ini tidak dapat dibatalkan.
              </DialogDescription>
            </DialogHeader>
            
            {selectedRole && selectedRole.isSystemRole && (
              <div className="bg-red-50 text-red-700 border border-red-200 rounded-md p-3 mt-2">
                <p className="font-bold mb-1">Peringatan!</p>
                <p className="text-sm">Role sistem tidak dapat dihapus karena dibutuhkan untuk operasional aplikasi.</p>
              </div>
            )}
            
            <DialogFooter className="flex space-x-2 justify-end">
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteDialog(false)}
              >
                Batal
              </Button>
              <Button 
                onClick={handleDeleteRole}
                className="bg-red-500 hover:bg-red-600 text-white"
                disabled={selectedRole?.isSystemRole}
              >
                Hapus
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Add Role Dialog */}
        <Dialog open={showAddRoleDialog} onOpenChange={setShowAddRoleDialog}>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                <FaPlus className="mr-2 text-orange-500" /> Tambah Role Baru
              </DialogTitle>
              <DialogDescription>
                Buat role baru dan atur akses modul yang diperlukan
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 my-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nama Role <span className="text-red-500">*</span></label>
                  <Input 
                    value={newRole.name}
                    onChange={(e) => setNewRole({...newRole, name: e.target.value})}
                    placeholder="contoh: Manajer Apotek"
                    className="border-orange-200"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Deskripsi</label>
                  <Input 
                    value={newRole.description}
                    onChange={(e) => setNewRole({...newRole, description: e.target.value})}
                    placeholder="contoh: Mengelola operasional apotek"
                    className="border-orange-200"
                  />
                </div>
              </div>
              
              <div className="mt-6 border-t border-orange-100 pt-4">
                <h3 className="text-sm font-medium mb-3">Atur Akses Modul</h3>
                
                <Table>
                  <TableHeader className="bg-orange-50">
                    <TableRow>
                      <TableHead className="w-[200px]">Modul</TableHead>
                      <TableHead className="text-center">Lihat</TableHead>
                      <TableHead className="text-center">Tambah</TableHead>
                      <TableHead className="text-center">Edit</TableHead>
                      <TableHead className="text-center">Hapus</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {newRole.moduleAccess.map(module => (
                      <TableRow key={module.id} className="hover:bg-orange-50/50">
                        <TableCell className="font-medium">
                          <div className="flex items-center">
                            {module.icon}
                            <span className="ml-2">{module.name}</span>
                          </div>
                        </TableCell>
                        {renderPermissionCell(
                          module.id, 
                          'view', 
                          module.permissions.view, 
                          true,
                          true
                        )}
                        {renderPermissionCell(
                          module.id, 
                          'create', 
                          module.permissions.create, 
                          true,
                          true
                        )}
                        {renderPermissionCell(
                          module.id, 
                          'edit', 
                          module.permissions.edit, 
                          true,
                          true
                        )}
                        {renderPermissionCell(
                          module.id, 
                          'delete', 
                          module.permissions.delete, 
                          true,
                          true
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
            
            <DialogFooter className="flex space-x-2 justify-end">
              <Button 
                variant="outline" 
                onClick={() => setShowAddRoleDialog(false)}
              >
                Batal
              </Button>
              <Button 
                onClick={handleCreateRole}
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                disabled={!newRole.name}
              >
                Tambah Role
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SettingsLayout>
  );
};

export default GeneralSettingsPage;
