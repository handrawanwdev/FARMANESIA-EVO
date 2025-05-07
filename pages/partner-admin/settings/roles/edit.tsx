import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { 
  FaUserShield, FaArrowLeft, FaSave, FaTimes, FaExclamationTriangle
} from 'react-icons/fa';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';

interface Permission {
  id: string;
  resource: string;
  action: string;
  attributes?: any;
  conditions?: any;
  description?: string;
  enabled?: boolean;
}

interface Role {
  id: string;
  name: string;
  description: string;
  systemDefined: boolean;
  scope: 'partner_admin' | 'pharmacy' | 'system';
  permissions?: Permission[];
  createdAt: string;
  updatedAt?: string;
}

// Default permission templates grouped by resource
const defaultPermissionTemplates: { [key: string]: { resource: string, action: string, description: string }[] } = {
  partners: [
    { resource: 'partners', action: 'view', description: 'Lihat partner' },
    { resource: 'partners', action: 'create', description: 'Buat partner' },
    { resource: 'partners', action: 'edit', description: 'Edit partner' },
    { resource: 'partners', action: 'delete', description: 'Hapus partner' },
    { resource: 'partners', action: 'approve', description: 'Setujui aplikasi partner' },
  ],
  pharmacies: [
    { resource: 'pharmacies', action: 'view', description: 'Lihat apotek' },
    { resource: 'pharmacies', action: 'create', description: 'Buat apotek' },
    { resource: 'pharmacies', action: 'edit', description: 'Edit apotek' },
    { resource: 'pharmacies', action: 'delete', description: 'Hapus apotek' },
  ],
  users: [
    { resource: 'users', action: 'view', description: 'Lihat pengguna' },
    { resource: 'users', action: 'create', description: 'Buat pengguna' },
    { resource: 'users', action: 'edit', description: 'Edit pengguna' },
    { resource: 'users', action: 'delete', description: 'Hapus pengguna' },
  ],
  roles: [
    { resource: 'roles', action: 'view', description: 'Lihat peran' },
    { resource: 'roles', action: 'create', description: 'Buat peran' },
    { resource: 'roles', action: 'edit', description: 'Edit peran' },
    { resource: 'roles', action: 'delete', description: 'Hapus peran' },
  ],
  dashboard: [
    { resource: 'dashboard', action: 'view', description: 'Lihat dashboard' },
    { resource: 'dashboard', action: 'export', description: 'Ekspor data dashboard' },
  ],
  reports: [
    { resource: 'reports', action: 'view', description: 'Lihat laporan' },
    { resource: 'reports', action: 'create', description: 'Buat laporan kustom' },
    { resource: 'reports', action: 'export', description: 'Ekspor laporan' },
  ],
  settings: [
    { resource: 'settings', action: 'view', description: 'Lihat pengaturan' },
    { resource: 'settings', action: 'edit', description: 'Edit pengaturan' },
  ],
};

const EditRolePage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = router.query;
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  
  // Role form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [scope, setScope] = useState<'partner_admin' | 'pharmacy' | 'system'>('pharmacy');
  
  // Permissions state
  const [selectedPermissions, setSelectedPermissions] = useState<{ [key: string]: boolean }>({});
  const [expandedResources, setExpandedResources] = useState<string[]>([]);
  
  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);
  
  // Initialize all resources as expanded
  useEffect(() => {
    setExpandedResources(Object.keys(defaultPermissionTemplates));
  }, []);
  
  // Fetch role data
  useEffect(() => {
    if (id && status === 'authenticated') {
      const fetchRoleDetails = async () => {
        setIsLoading(true);
        setError(null);
        
        try {
          const response = await fetch(`/api/partner-admin/roles/${id}`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch role details');
          }
          
          const roleData = await response.json();
          
          // Don't allow editing system-defined roles
          if (roleData.systemDefined) {
            toast.error('Role yang ditentukan sistem tidak dapat diubah');
            router.push(`/partner-admin/settings/roles/${id}`);
            return;
          }
          
          // Set role data
          setRole(roleData);
          setName(roleData.name);
          setDescription(roleData.description || '');
          setScope(roleData.scope);
          
          // Initialize selected permissions
          const permissionsMap: { [key: string]: boolean } = {};
          
          // First initialize all permissions as false
          Object.values(defaultPermissionTemplates).flat().forEach(perm => {
            permissionsMap[`${perm.resource}_${perm.action}`] = false;
          });
          
          // Then set the ones that exist in the role to true
          roleData.permissions?.forEach((perm: Permission) => {
            permissionsMap[`${perm.resource}_${perm.action}`] = true;
          });
          
          setSelectedPermissions(permissionsMap);
          setIsLoading(false);
        } catch (err) {
          console.error('Error fetching role details:', err);
          setError(err instanceof Error ? err.message : 'Failed to fetch role details');
          setIsLoading(false);
          
          // Fallback to mock data
          if (id) {
            // Mock role data with Indonesian content that matches the red-orange theme
            const mockRole: Role = {
              id: id as string,
              name: 'CUSTOM_PARTNER_ROLE',
              description: 'Peran kustom untuk analis kemitraan dengan akses pelaporan khusus',
              systemDefined: false,
              scope: 'partner_admin',
              createdAt: '2025-01-01',
              permissions: [
                { id: 'p1', resource: 'partners', action: 'view' },
                { id: 'ph1', resource: 'pharmacies', action: 'view' },
                { id: 'rep1', resource: 'reports', action: 'view' },
                { id: 'd1', resource: 'dashboard', action: 'view' }
              ]
            };
            
            setRole(mockRole);
            setName(mockRole.name);
            setDescription(mockRole.description || '');
            setScope(mockRole.scope);
            
            // Initialize permissions based on mock data
            const permissionsMap: { [key: string]: boolean } = {};
            Object.values(defaultPermissionTemplates).flat().forEach(perm => {
              permissionsMap[`${perm.resource}_${perm.action}`] = false;
            });
            
            mockRole.permissions?.forEach((perm: Permission) => {
              permissionsMap[`${perm.resource}_${perm.action}`] = true;
            });
            
            setSelectedPermissions(permissionsMap);
            setIsLoading(false);
          }
        }
      };
      
      fetchRoleDetails();
    }
  }, [id, status, router]);
  
  // Toggle resource expansion
  const toggleResource = (resource: string) => {
    if (expandedResources.includes(resource)) {
      setExpandedResources(expandedResources.filter(r => r !== resource));
    } else {
      setExpandedResources([...expandedResources, resource]);
    }
  };
  
  // Toggle permission selection
  const togglePermission = (resource: string, action: string) => {
    const key = `${resource}_${action}`;
    setSelectedPermissions({
      ...selectedPermissions,
      [key]: !selectedPermissions[key]
    });
  };
  
  // Toggle all permissions for a resource
  const toggleAllResourcePermissions = (resource: string, enabled: boolean) => {
    const newPermissions = { ...selectedPermissions };
    
    defaultPermissionTemplates[resource].forEach(permission => {
      const key = `${permission.resource}_${permission.action}`;
      newPermissions[key] = enabled;
    });
    
    setSelectedPermissions(newPermissions);
  };
  
  // Check if all permissions for a resource are selected
  const areAllResourcePermissionsSelected = (resource: string) => {
    return defaultPermissionTemplates[resource].every(permission => {
      const key = `${permission.resource}_${permission.action}`;
      return selectedPermissions[key];
    });
  };
  
  // Check if any permissions for a resource are selected
  const areSomeResourcePermissionsSelected = (resource: string) => {
    return defaultPermissionTemplates[resource].some(permission => {
      const key = `${permission.resource}_${permission.action}`;
      return selectedPermissions[key];
    });
  };
  
  // Count selected permissions
  const countSelectedPermissions = () => {
    return Object.values(selectedPermissions).filter(Boolean).length;
  };
  
  // Update role
  const handleUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!role) return;
    
    if (!name.trim()) {
      toast.error('Nama role wajib diisi');
      return;
    }
    
    setIsSaving(true);
    setError(null);
    
    try {
      // Prepare permissions array
      const permissions = Object.entries(selectedPermissions)
        .filter(([, selected]) => selected)
        .map(([key]) => {
          const [resource, action] = key.split('_');
          return { resource, action };
        });
      
      if (permissions.length === 0) {
        throw new Error('Minimal satu izin harus dipilih');
      }
      
      // Update role
      const response = await fetch(`/api/partner-admin/roles/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          description,
          scope,
          permissions
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update role');
      }
      
      toast.success('Role berhasil diperbarui');
      router.push(`/partner-admin/settings/roles/${id}`);
    } catch (err) {
      console.error('Error updating role:', err);
      setError(err instanceof Error ? err.message : 'Failed to update role');
      toast.error(err instanceof Error ? err.message : 'Failed to update role');
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
        </div>
      </AdminLayout>
    );
  }
  
  if (!id) {
    return (
      <AdminLayout>
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <FaExclamationTriangle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">ID Role tidak ditemukan</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>ID Role diperlukan untuk mengedit role.</p>
              </div>
              <div className="mt-4">
                <Link
                  href="/partner-admin/settings/roles"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Kembali ke Daftar Role
                </Link>
              </div>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex items-center">
            <Link href={`/partner-admin/settings/roles/${id}`} className="mr-4 p-2 rounded-full hover:bg-gray-100">
              <FaArrowLeft className="text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Edit Role</h1>
              <p className="text-gray-600 mt-1">Ubah detail dan izin role</p>
            </div>
          </div>
        </div>
        
        {/* Error display */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <FaExclamationTriangle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Terjadi kesalahan</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <form onSubmit={handleUpdateRole} className="space-y-6">
          {/* Role Details */}
          <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-red-100">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium">Detail Role</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Nama Role <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: PHARMACY_ASSISTANT"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  Gunakan huruf kapital dan underscore, hindari spasi dan karakter khusus.
                </p>
              </div>
              
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Deskripsi
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Deskripsikan fungsi dan batasan role ini"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                />
              </div>
              
              <div>
                <label htmlFor="scope" className="block text-sm font-medium text-gray-700">
                  Scope
                </label>
                <select
                  id="scope"
                  value={scope}
                  onChange={(e) => setScope(e.target.value as any)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                >
                  <option value="partner_admin">Admin Operasional</option>
                  <option value="pharmacy">Apotek</option>
                  <option value="system">Sistem</option>
                </select>
              </div>
            </div>
          </div>
          
          {/* Permissions */}
          <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-red-100">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-medium">Izin</h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                {countSelectedPermissions()} izin dipilih
              </span>
            </div>
            <div className="p-6 space-y-4">
              {Object.entries(defaultPermissionTemplates).map(([resource, permissions]) => (
                <div key={resource} className="border border-gray-200 rounded-md">
                  <button
                    type="button"
                    className="w-full flex items-center justify-between p-4 focus:outline-none"
                    onClick={() => toggleResource(resource)}
                  >
                    <div className="flex items-center">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={areAllResourcePermissionsSelected(resource)}
                          onChange={(e) => toggleAllResourcePermissions(resource, e.target.checked)}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <span className="ml-2 font-medium capitalize">{resource}</span>
                      </div>
                      
                      {areSomeResourcePermissionsSelected(resource) && !areAllResourcePermissionsSelected(resource) && (
                        <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">
                          Sebagian
                        </span>
                      )}
                    </div>
                    
                    <svg 
                      className={`h-5 w-5 text-gray-400 transform transition-transform ${expandedResources.includes(resource) ? 'rotate-180' : ''}`} 
                      xmlns="http://www.w3.org/2000/svg" 
                      viewBox="0 0 20 20" 
                      fill="currentColor"
                    >
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                  
                  {expandedResources.includes(resource) && (
                    <div className="p-4 pt-0 border-t border-gray-200">
                      <div className="divide-y divide-gray-200">
                        {permissions.map((permission) => (
                          <div key={`${permission.resource}_${permission.action}`} className="py-3 flex items-center">
                            <input
                              type="checkbox"
                              id={`${permission.resource}_${permission.action}`}
                              checked={selectedPermissions[`${permission.resource}_${permission.action}`] || false}
                              onChange={() => togglePermission(permission.resource, permission.action)}
                              className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                            />
                            <label htmlFor={`${permission.resource}_${permission.action}`} className="ml-3 block text-sm font-medium text-gray-700">
                              {permission.description}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <Link
              href={`/partner-admin/settings/roles/${id}`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <FaTimes className="mr-2 -ml-1 h-4 w-4" />
              Batal
            </Link>
            
            <button
              type="submit"
              disabled={isSaving}
              className={`inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 ${
                isSaving ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Menyimpan...
                </>
              ) : (
                <>
                  <FaSave className="mr-2 -ml-1 h-4 w-4" />
                  Simpan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default EditRolePage;
