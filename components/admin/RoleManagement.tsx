import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { UserIcon, ShieldCheckIcon, ExclamationCircleIcon, PencilAltIcon } from '@heroicons/react/outline';
import PermissionEditor from './PermissionEditor';

interface Role {
  id: string;
  name: string;
  description: string;
  scope: string;
  systemDefined: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  roleId: string | null;
  role?: Role;
}

const RoleManagement: React.FC = () => {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedScope, setSelectedScope] = useState<string>('pharmacy');
  const [activeTab, setActiveTab] = useState<string>('roles');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  // Fetch users and roles on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch users
        const usersRes = await fetch('/api/users');
        const usersData = await usersRes.json();
        
        // Fetch roles
        const rolesRes = await fetch(`/api/roles?scope=${selectedScope}`);
        const rolesData = await rolesRes.json();
        
        if (usersData.success && rolesData.success) {
          setUsers(usersData.data);
          setRoles(rolesData.data);
          setError(null);
        } else {
          setError(usersData.message || rolesData.message || 'Terjadi kesalahan saat mengambil data');
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Terjadi kesalahan pada server');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [selectedScope]);

  // Handle role change for a user
  const handleRoleChange = async (userId: string, roleId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ roleId }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update local state
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === userId ? { ...user, roleId } : user
          )
        );
      } else {
        setError(data.message || 'Gagal mengubah role');
      }
    } catch (err) {
      console.error('Error updating role:', err);
      setError('Terjadi kesalahan saat mengubah role');
    }
  };

  // Filter roles by scope
  const handleScopeChange = (scope: string) => {
    setSelectedScope(scope);
    setSelectedRole(null);
  };

  // Handle role selection for editing permissions
  const handleEditPermissions = (role: Role) => {
    setSelectedRole(role);
    setActiveTab('permissions');
  };

  // Handle permission editor close
  const handlePermissionEditorClose = () => {
    setSelectedRole(null);
    setActiveTab('roles');
  };

  // Refresh roles after permission update
  const handlePermissionSaved = () => {
    // Fetch roles to refresh the data
    fetch(`/api/roles?scope=${selectedScope}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setRoles(data.data);
        }
      })
      .catch(err => {
        console.error('Error refreshing roles:', err);
      });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Navigation tabs - consistent with other pages */}
      <div className="mb-6 bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden">
        <div className="flex overflow-x-auto whitespace-nowrap">
          <button 
            onClick={() => setActiveTab('roles')}
            className={`px-6 py-3 text-sm font-medium ${
              activeTab === 'roles' 
                ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                : 'hover:bg-red-50 hover:text-red-600'
            }`}
          >
            Manajemen Role
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 text-sm font-medium ${
              activeTab === 'users' 
                ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                : 'hover:bg-red-50 hover:text-red-600'
            }`}
          >
            Daftar Pengguna
          </button>
          {selectedRole && (
            <button 
              onClick={() => setActiveTab('permissions')}
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'permissions' 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'hover:bg-red-50 hover:text-red-600'
              }`}
            >
              Edit Izin: {selectedRole.name}
            </button>
          )}
        </div>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 flex items-center">
          <ExclamationCircleIcon className="h-5 w-5 mr-2" />
          <span>{error}</span>
        </div>
      )}
      
      {activeTab === 'permissions' && selectedRole ? (
        <div>
          <button
            onClick={handlePermissionEditorClose}
            className="mb-4 px-4 py-2 text-sm flex items-center font-medium text-red-600 hover:text-red-800"
          >
            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali
          </button>
          
          <PermissionEditor 
            roleId={selectedRole.id} 
            roleName={selectedRole.name} 
            onSave={handlePermissionSaved} 
          />
        </div>
      ) : activeTab === 'users' ? (
        <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-semibold text-gray-800 mb-4">Daftar Pengguna</h1>
          
          {/* Users table */}
          <div className="overflow-x-auto border border-red-100 rounded-lg">
            <table className="min-w-full divide-y divide-red-100">
              <thead className="bg-red-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Pengguna
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Email
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Role
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-red-100">
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-red-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-red-100 rounded-full flex items-center justify-center">
                            <UserIcon className="h-6 w-6 text-red-600" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={user.roleId || ''}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          className="px-3 py-2 border border-red-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                        >
                          <option value="">Tanpa Role</option>
                          {roles.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                      Tidak ada pengguna yang ditemukan
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6 mb-6">
            <h1 className="text-2xl font-semibold text-gray-800 mb-4">Manajemen Role</h1>
            
            {/* Role scope selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Jenis Role:</label>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleScopeChange('pharmacy')}
                  className={`px-4 py-2 rounded text-sm font-medium ${
                    selectedScope === 'pharmacy'
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  Apotek
                </button>
                <button
                  onClick={() => handleScopeChange('partner_admin')}
                  className={`px-4 py-2 rounded text-sm font-medium ${
                    selectedScope === 'partner_admin'
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  Admin Partner
                </button>
                <button
                  onClick={() => handleScopeChange('system')}
                  className={`px-4 py-2 rounded text-sm font-medium ${
                    selectedScope === 'system'
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  Sistem
                </button>
              </div>
            </div>
          </div>
          
          {/* Roles info */}
          <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <ShieldCheckIcon className="h-6 w-6 mr-2 text-red-600" />
              Daftar Role {selectedScope === 'pharmacy' ? 'Apotek' : 
                          selectedScope === 'partner_admin' ? 'Admin Partner' : 'Sistem'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {roles.map((role) => (
                <div key={role.id} className="border border-red-100 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between">
                    <h3 className="font-medium text-red-700">{role.name}</h3>
                    <button
                      onClick={() => handleEditPermissions(role)}
                      className="text-red-600 hover:text-red-800"
                      title="Edit permissions"
                    >
                      <PencilAltIcon className="h-5 w-5" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                  {role.systemDefined && (
                    <div className="mt-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Bawaan Sistem
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RoleManagement;
