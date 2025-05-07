import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { 
  FaUserShield, FaArrowLeft, FaCheck, FaTimes, 
  FaUsersCog, FaEdit, FaSave, FaTrash, FaInfoCircle,
  FaLock, FaUnlock, FaUserPlus, FaUsers, FaExclamationTriangle
} from 'react-icons/fa';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';

interface Permission {
  id: string;
  resource: string;
  action: string;
  attributes?: any;
  conditions?: any;
  // UI-only properties
  description?: string;
  enabled?: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  // UI-only properties
  lastActive?: string;
  status?: 'active' | 'inactive' | 'suspended';
}

interface Role {
  id: string;
  name: string;
  description: string;
  systemDefined: boolean;
  scope: 'partner_admin' | 'pharmacy' | 'system';
  createdAt: string;
  updatedAt?: string;
  permissions?: Permission[];
  users?: User[];
}

// Group permissions by resource
const groupPermissionsByResource = (permissions: Permission[]) => {
  const groupedPermissions: { [key: string]: Permission[] } = {};
  
  permissions?.forEach(permission => {
    if (!groupedPermissions[permission.resource]) {
      groupedPermissions[permission.resource] = [];
    }
    groupedPermissions[permission.resource].push(permission);
  });
  
  return groupedPermissions;
};

const RoleDetailPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = router.query;
  const [role, setRole] = useState<Role | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editedRole, setEditedRole] = useState<{ name?: string; description?: string }>({});
  const [activeTab, setActiveTab] = useState('permissions');
  const [expandedResources, setExpandedResources] = useState<string[]>([]);
  const [editedPermissions, setEditedPermissions] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // User management state
  const [users, setUsers] = useState<User[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);
  
  // Toggle resource expansion
  const toggleResource = (resource: string) => {
    if (expandedResources.includes(resource)) {
      setExpandedResources(expandedResources.filter(r => r !== resource));
    } else {
      setExpandedResources([...expandedResources, resource]);
    }
  };
  
  // Toggle permission
  const togglePermission = (permissionId: string) => {
    if (role?.systemDefined) return; // Can't edit system roles
    
    setEditedPermissions({
      ...editedPermissions,
      [permissionId]: !editedPermissions[permissionId]
    });
  };
  
  // Save permissions
  const savePermissions = async () => {
    if (!role || role.systemDefined) return;
    
    setIsSaving(true);
    
    try {
      // Create array of enabled permissions based on editedPermissions
      const updatedPermissions = Object.keys(editedPermissions)
        .filter(permId => editedPermissions[permId])
        .map((permId: string) => {
          const permission = role.permissions?.find((p: Permission) => p.id === permId);
          if (!permission) return null;
          
          return {
            id: permission.id,
            resource: permission.resource,
            action: permission.action,
            attributes: permission.attributes || null,
            conditions: permission.conditions || null
          };
        })
        .filter(Boolean); // Remove null values
      
      // Update role with new permissions
      const response = await fetch(`/api/partner-admin/roles/${role.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: role.name,
          description: role.description,
          permissions: updatedPermissions
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update permissions');
      }
      
      const updatedRole = await response.json();
      
      // Update role in state
      setRole(updatedRole);
      toast.success('Izin berhasil diperbarui');
      
      // Reset edited permissions
      const newPermissionState: { [key: string]: boolean } = {};
      updatedRole.permissions?.forEach((permission: Permission) => {
        newPermissionState[permission.id] = true;
      });
      setEditedPermissions(newPermissionState);
    } catch (err) {
      console.error('Error updating permissions:', err);
      toast.error(err instanceof Error ? err.message : 'Failed to update permissions');
    } finally {
      setIsSaving(false);
    }
  };
  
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
          
          // Add UI-specific properties for compatibility with existing code
          const enhancedRole = {
            ...roleData,
            permissions: roleData.permissions?.map((p: Permission) => ({
              ...p,
              enabled: true, // All fetched permissions are enabled
              description: `${p.action.charAt(0).toUpperCase() + p.action.slice(1)} ${p.resource}`
            })),
            users: roleData.users?.map((u: User) => ({
              ...u,
              status: 'active', // Default status for fetched users
              lastActive: new Date().toISOString().split('T')[0] // Default lastActive date
            }))
          };
          
          setRole(enhancedRole);
          
          // If there are users, update the users state
          if (enhancedRole.users) {
            setUsers(enhancedRole.users);
          }
          
          setIsLoading(false);
        } catch (err) {
          console.error('Error fetching role details:', err);
          setError(err instanceof Error ? err.message : 'Failed to fetch role details');
          setIsLoading(false);
          
          // Fallback to mock data if API fails
          console.log('Using mock data as fallback');
          // Mock data implementation would go here...
        }
      };
      
      fetchRoleDetails();
    }
  }, [id, status]);
  
  // Initialize edited permissions
  useEffect(() => {
    if (role) {
      const initialPermissions: { [key: string]: boolean } = {};
      role.permissions?.forEach((permission: Permission) => {
        initialPermissions[permission.id] = permission.enabled || false;
      });
      setEditedPermissions(initialPermissions);
    }
  }, [role]);

  // Fetch available users for adding to role
  const fetchAvailableUsers = async () => {
    if (!id) return;
    
    setIsLoadingUsers(true);
    
    try {
      const response = await fetch('/api/partner-admin/users');
      
      if (!response.ok) {
        throw new Error('Failed to fetch available users');
      }
      
      const data = await response.json();
      
      // Filter out users already in the role
      const currentUserIds = users.map(u => u.id);
      const filteredUsers = data.users.filter((user: User) => !currentUserIds.includes(user.id));
      
      setAvailableUsers(filteredUsers);
    } catch (err) {
      console.error('Error fetching available users:', err);
      toast.error('Failed to fetch available users');
      
      // Fallback mock data
      setAvailableUsers([
        { id: 'user1', name: 'John Doe', email: 'john@example.com', status: 'active' },
        { id: 'user2', name: 'Jane Smith', email: 'jane@example.com', status: 'active' },
        { id: 'user3', name: 'Bob Johnson', email: 'bob@example.com', status: 'active' },
      ]);
    } finally {
      setIsLoadingUsers(false);
    }
  };
  
  // Add user to role
  const addUserToRole = async () => {
    if (!id || !selectedUser) return;
    
    setIsAddingUser(true);
    
    try {
      const response = await fetch(`/api/partner-admin/roles/users?roleId=${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: selectedUser })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add user to role');
      }
      
      const data = await response.json();
      
      // Add the user to the users list
      setUsers([...users, {
        ...data.user,
        status: 'active',
        lastActive: new Date().toISOString().split('T')[0]
      }]);
      
      // Remove from available users
      setAvailableUsers(availableUsers.filter(user => user.id !== selectedUser));
      
      // Reset selected user
      setSelectedUser('');
      
      // Close modal
      setShowAddUserModal(false);
      
      toast.success('Pengguna berhasil ditambahkan ke role');
    } catch (err) {
      console.error('Error adding user to role:', err);
      toast.error(err instanceof Error ? err.message : 'Failed to add user to role');
    } finally {
      setIsAddingUser(false);
    }
  };
  
  // Remove user from role
  const removeUserFromRole = async (userId: string) => {
    if (!id) return;
    
    try {
      const response = await fetch(`/api/partner-admin/roles/users?roleId=${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove user from role');
      }
      
      // Remove user from users list
      const removedUser = users.find(u => u.id === userId);
      setUsers(users.filter(user => user.id !== userId));
      
      // Add back to available users if we have them loaded
      if (availableUsers.length > 0 && removedUser) {
        setAvailableUsers([...availableUsers, removedUser]);
      }
      
      toast.success('Pengguna berhasil dihapus dari role');
    } catch (err) {
      console.error('Error removing user from role:', err);
      toast.error(err instanceof Error ? err.message : 'Failed to remove user from role');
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
  
  if (!role) {
    return (
      <AdminLayout>
        <div className="bg-white shadow-sm rounded-lg p-8 text-center">
          <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center text-red-500 mb-4">
            <FaUserShield className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Peran Tidak Ditemukan</h3>
          <p className="mt-2 text-gray-500">Maaf, peran yang Anda cari tidak dapat ditemukan.</p>
          <div className="mt-6">
            <Link href="/partner-admin/settings/roles" className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700">
              <FaArrowLeft className="mr-2 -ml-1 h-4 w-4" /> Kembali ke Daftar Peran
            </Link>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // Display resourceName in Indonesian
  const getResourceName = (resource: string) => {
    const resourceMap: {[key: string]: string} = {
      'partners': 'Partner',
      'pharmacies': 'Apotek',
      'users': 'Pengguna',
      'roles': 'Peran',
      'dashboard': 'Dashboard',
      'reports': 'Laporan',
      'settings': 'Pengaturan'
    };
    
    return resourceMap[resource] || resource;
  };
  
  // Display actionName in Indonesian
  const getActionName = (action: string) => {
    const actionMap: {[key: string]: string} = {
      'view': 'Lihat',
      'create': 'Buat',
      'edit': 'Edit',
      'delete': 'Hapus',
      'approve': 'Setujui',
      'export': 'Ekspor'
    };
    
    return actionMap[action] || action;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header with back button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-200">
          <div className="flex items-center">
            <Link href="/partner-admin/settings/roles" className="mr-4 text-gray-500 hover:text-gray-700">
              <FaArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{role.name}</h1>
              <p className="text-gray-600">{role.description}</p>
            </div>
          </div>
          
          <div className="mt-4 sm:mt-0 flex flex-wrap gap-2">
            {!role.systemDefined && (
              <Link 
                href={`/partner-admin/settings/roles/edit?id=${role.id}`}
                className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md text-sm hover:from-red-700 hover:to-orange-600 flex items-center"
              >
                <FaEdit className="mr-2" /> Edit Peran
              </Link>
            )}
            
            <Link 
              href={`/partner-admin/settings/roles/${role.id}/users`}
              className="bg-green-600 text-white px-4 py-2 rounded-md text-sm hover:bg-green-700 flex items-center"
            >
              <FaUsersCog className="mr-2" /> Kelola Pengguna
            </Link>
            
            {!role.systemDefined && (
              <button 
                className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 flex items-center"
              >
                <FaTrash className="mr-2" /> Hapus Peran
              </button>
            )}
          </div>
        </div>
        
        {/* Role info */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-medium mb-4">Informasi Peran</h2>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-500">Nama:</span>
                  <div className="mt-1 text-sm font-medium">{role.name}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Deskripsi:</span>
                  <div className="mt-1 text-sm">{role.description}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Scope:</span>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      role.scope === 'partner_admin' 
                        ? 'bg-blue-100 text-blue-800' 
                        : role.scope === 'pharmacy'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {role.scope === 'partner_admin' 
                        ? 'ADMIN OPERASIONAL' 
                        : role.scope === 'pharmacy'
                        ? 'APOTEK'
                        : 'SISTEM'}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-sm text-gray-500">System Defined:</span>
                  <div className="mt-1">
                    {role.systemDefined ? (
                      <span className="inline-flex items-center text-green-500">
                        <FaCheck className="mr-1" /> Ya
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-red-500">
                        <FaTimes className="mr-1" /> Tidak
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <h2 className="text-lg font-medium mb-4">Statistik</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Total Izin</div>
                  <div className="mt-1 text-3xl font-semibold">{role.permissions?.length}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Total Pengguna</div>
                  <div className="mt-1 text-3xl font-semibold">{role.users?.length}</div>
                </div>
                <div className="col-span-2 bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">Diperbarui Terakhir</div>
                  <div className="mt-1 text-md font-medium">{new Date(role.createdAt).toLocaleDateString('id-ID', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                className={`py-4 px-6 text-sm font-medium whitespace-nowrap focus:outline-none ${
                  activeTab === 'permissions'
                    ? 'border-b-2 border-red-500 text-red-600'
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab('permissions')}
              >
                Izin ({role.permissions?.length})
              </button>
              <button
                className={`py-4 px-6 text-sm font-medium whitespace-nowrap focus:outline-none ${
                  activeTab === 'users'
                    ? 'border-b-2 border-red-500 text-red-600'
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab('users')}
              >
                Pengguna ({role.users?.length})
              </button>
            </nav>
          </div>
          
          <div className="p-6">
            {activeTab === 'permissions' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-medium">Daftar Izin</h2>
                  
                  {!role.systemDefined && Object.keys(editedPermissions).some(key => 
                    editedPermissions[key] !== role.permissions?.find(p => p.id === key)?.enabled
                  ) && (
                    <button 
                      onClick={savePermissions}
                      className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 flex items-center"
                    >
                      <FaSave className="mr-2" /> Simpan Perubahan
                    </button>
                  )}
                </div>
                
                {role.systemDefined && (
                  <div className="mb-4 bg-yellow-50 border-l-4 border-yellow-400 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <FaInfoCircle className="h-5 w-5 text-yellow-400" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-yellow-700">
                          Peran ini didefinisikan oleh sistem dan izinnya tidak dapat diubah.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="space-y-4">
                  {Object.entries(groupPermissionsByResource(role.permissions || [])).map(([resource, permissions]) => (
                    <div key={resource} className="border border-gray-200 rounded-md">
                      <button
                        className="w-full flex items-center justify-between p-4 focus:outline-none"
                        onClick={() => toggleResource(resource)}
                      >
                        <div className="flex items-center">
                          <div className="mr-3 text-red-500">
                            <FaUserShield className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-sm font-medium">{getResourceName(resource)}</h3>
                            <p className="text-xs text-gray-500">{permissions.length} izin</p>
                          </div>
                        </div>
                        <div className="text-gray-400">
                          {expandedResources.includes(resource) ? (
                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                          ) : (
                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 01-1 1h-3a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      </button>
                      
                      {expandedResources.includes(resource) && (
                        <div className="border-t border-gray-200 p-4">
                          <div className="space-y-3">
                            {permissions.map(permission => (
                              <div key={permission.id} className="flex items-center justify-between">
                                <div>
                                  <div className="text-sm font-medium">{permission.description}</div>
                                  <div className="text-xs text-gray-500">{getActionName(permission.action)}</div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => togglePermission(permission.id)}
                                  disabled={role.systemDefined}
                                  className={`${
                                    (editedPermissions[permission.id] !== undefined 
                                      ? editedPermissions[permission.id] 
                                      : permission.enabled)
                                      ? 'bg-green-100 text-green-500 hover:bg-green-200' 
                                      : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                  } ${role.systemDefined ? 'cursor-not-allowed opacity-50' : ''} p-2 rounded-md transition-colors focus:outline-none`}
                                >
                                  {(editedPermissions[permission.id] !== undefined 
                                    ? editedPermissions[permission.id] 
                                    : permission.enabled) ? (
                                    <FaLock className="h-4 w-4" />
                                  ) : (
                                    <FaUnlock className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activeTab === 'users' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-medium">Pengguna dengan Peran Ini</h2>
                  
                  <Link 
                    href={`/partner-admin/settings/roles/${role.id}/users/add`}
                    className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 flex items-center"
                  >
                    <FaUserPlus className="mr-2" /> Tambah Pengguna
                  </Link>
                </div>
                
                {role.users?.length === 0 ? (
                  <div className="text-center py-6">
                    <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-4">
                      <FaUsers className="h-6 w-6" />
                    </div>
                    <h3 className="text-sm font-medium text-gray-900">Tidak Ada Pengguna</h3>
                    <p className="mt-1 text-sm text-gray-500">Tidak ada pengguna yang ditetapkan ke peran ini.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Nama
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Terakhir Aktif
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {role.users?.map(user => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                user.status === 'active' 
                                  ? 'bg-green-100 text-green-800' 
                                  : user.status === 'inactive'
                                  ? 'bg-gray-100 text-gray-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {user.status === 'active' 
                                  ? 'AKTIF' 
                                  : user.status === 'inactive'
                                  ? 'TIDAK AKTIF'
                                  : 'DITANGGUHKAN'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {user.lastActive ? new Date(user.lastActive).toLocaleDateString('id-ID', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              }) : 'Tidak ada data'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button 
                                onClick={() => removeUserFromRole(user.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default RoleDetailPage;
