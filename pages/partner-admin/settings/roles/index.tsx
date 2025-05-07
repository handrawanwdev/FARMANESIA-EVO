import React, { useState, useEffect } from 'react';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import { 
  FaUserShield, FaPlus, FaEdit, FaTrash, FaSearch, 
  FaCheck, FaTimes, FaEye, FaUsersCog, FaExclamationTriangle
} from 'react-icons/fa';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';

interface Permission {
  id: string;
  resource: string;
  action: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  systemDefined: boolean;
  scope: 'partner_admin' | 'pharmacy' | 'system';
  permissions?: Permission[];
  users?: { id: string; name: string; email: string }[];
  createdAt: string;
}

interface RolesApiResponse {
  roles: Role[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const RolesPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [roles, setRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterScope, setFilterScope] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  // Fetch roles from API
  useEffect(() => {
    const fetchRoles = async () => {
      if (status !== 'authenticated') return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const queryParams = new URLSearchParams();
        
        if (searchTerm) {
          queryParams.append('search', searchTerm);
        }
        
        if (filterScope !== 'all') {
          queryParams.append('scope', filterScope);
        }
        
        queryParams.append('page', currentPage.toString());
        queryParams.append('limit', '10');
        
        const response = await fetch(`/api/partner-admin/roles?${queryParams}`);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch roles');
        }
        
        const data: RolesApiResponse = await response.json();
        
        setRoles(data.roles.map(role => ({
          ...role,
          permissionCount: role.permissions?.length || 0,
          userCount: role.users?.length || 0
        })));
        
        setFilteredRoles(data.roles);
        setTotalPages(data.pagination.totalPages);
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching roles:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch roles');
        
        // Fallback to mock data for development/testing
        const mockRoles: Role[] = [
          {
            id: '1',
            name: 'PARTNER_SUPER_ADMIN',
            description: 'Super administrator sistem manajemen partner dengan akses penuh',
            systemDefined: true,
            scope: 'partner_admin',
            permissionCount: 34,
            userCount: 2,
            createdAt: '2025-01-01'
          },
          {
            id: '2',
            name: 'ADMIN_OPERASIONAL',
            description: 'Admin Operasional dengan akses ke sebagian besar fungsi pengelolaan partner',
            systemDefined: true,
            scope: 'partner_admin',
            permissionCount: 28,
            userCount: 5,
            createdAt: '2025-01-01'
          },
          {
            id: '3',
            name: 'PARTNER_MANAGER',
            description: 'Peran manajer untuk manajemen partner dengan akses ke fungsi operasional',
            systemDefined: true,
            scope: 'partner_admin',
            permissionCount: 20,
            userCount: 8,
            createdAt: '2025-01-01'
          },
          {
            id: '4',
            name: 'PARTNER_SUPPORT',
            description: 'Peran dukungan dengan akses baca ke data partner dan izin tulis terbatas',
            systemDefined: true,
            scope: 'partner_admin',
            permissionCount: 15,
            userCount: 12,
            createdAt: '2025-01-01'
          },
          {
            id: '5',
            name: 'PARTNER_READ_ONLY',
            description: 'Akses hanya-baca ke data partner',
            systemDefined: true,
            scope: 'partner_admin',
            permissionCount: 10,
            userCount: 3,
            createdAt: '2025-01-01'
          },
          {
            id: '6',
            name: 'PHARMACY_ADMIN',
            description: 'Administrator apotek dengan akses penuh ke fungsi apotek',
            systemDefined: true,
            scope: 'pharmacy',
            permissionCount: 30,
            userCount: 150,
            createdAt: '2025-01-01'
          },
          {
            id: '7',
            name: 'PHARMACY_MANAGER',
            description: 'Peran manajer untuk operasional apotek',
            systemDefined: true,
            scope: 'pharmacy',
            permissionCount: 25,
            userCount: 180,
            createdAt: '2025-01-01'
          },
          {
            id: '8',
            name: 'PHARMACY_PHARMACIST',
            description: 'Peran apoteker dengan akses ke manajemen persediaan dan resep',
            systemDefined: true,
            scope: 'pharmacy',
            permissionCount: 20,
            userCount: 350,
            createdAt: '2025-01-01'
          },
          {
            id: '9',
            name: 'PHARMACY_CASHIER',
            description: 'Peran kasir dengan akses ke fungsi POS',
            systemDefined: true,
            scope: 'pharmacy',
            permissionCount: 12,
            userCount: 420,
            createdAt: '2025-01-01'
          },
          {
            id: '10',
            name: 'CUSTOM_PARTNER_ANALYST',
            description: 'Peran kustom untuk analis kemitraan dengan akses pelaporan khusus',
            systemDefined: false,
            scope: 'partner_admin',
            permissionCount: 18,
            userCount: 4,
            createdAt: '2025-03-15'
          }
        ];
        
        setRoles(mockRoles);
        setFilteredRoles(mockRoles);
        setIsLoading(false);
      }
    };
    
    fetchRoles();
  }, [searchTerm, filterScope, currentPage, status]);
  
  const handleDeleteRole = async (roleId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus role ini? Tindakan ini tidak dapat dibatalkan.')) {
      try {
        const response = await fetch(`/api/partner-admin/roles/${roleId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to delete role');
        }
        
        toast.success('Role berhasil dihapus');
        
        // Refresh the roles list
        setRoles(prevRoles => prevRoles.filter(role => role.id !== roleId));
        setFilteredRoles(prevFilteredRoles => prevFilteredRoles.filter(role => role.id !== roleId));
      } catch (err) {
        console.error('Error deleting role:', err);
        toast.error(err instanceof Error ? err.message : 'Failed to delete role');
      }
    }
  };
  
  const getScopeBadgeClass = (scope: string) => {
    switch(scope) {
      case 'partner_admin': 
        return 'bg-blue-100 text-blue-800';
      case 'pharmacy': 
        return 'bg-green-100 text-green-800';
      case 'system': 
        return 'bg-purple-100 text-purple-800';
      default: 
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getScopeLabel = (scope: string) => {
    switch(scope) {
      case 'partner_admin': 
        return 'Admin Operasional';
      case 'pharmacy': 
        return 'Apotek';
      case 'system': 
        return 'Sistem';
      default: 
        return scope;
    }
  };
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manajemen Roles</h1>
            <p className="text-gray-600 mt-1">Kelola roles dan izin untuk partner dashboard dan apotek</p>
          </div>
          <Link href="/partner-admin/settings/roles/create" className="mt-4 md:mt-0 bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 flex items-center justify-center md:justify-start">
            <FaPlus className="mr-2" /> Tambah Role Baru
          </Link>
        </div>
        
        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 space-y-1">
            <label className="text-sm text-gray-600">Cari Role</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari berdasarkan nama atau deskripsi..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
            </div>
          </div>
          
          <div className="md:w-48 space-y-1">
            <label className="text-sm text-gray-600">Scope</label>
            <select
              value={filterScope}
              onChange={(e) => setFilterScope(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Scope</option>
              <option value="partner_admin">Admin Operasional</option>
              <option value="pharmacy">Apotek</option>
              <option value="system">Sistem</option>
            </select>
          </div>
        </div>
        
        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <FaExclamationTriangle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Terjadi kesalahan saat memuat data
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Roles Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            </div>
          ) : filteredRoles.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center text-red-500 mb-4">
                <FaUserShield className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium">Tidak ada role ditemukan</h3>
              <p className="text-gray-500 mt-2">Coba ubah filter pencarian Anda atau tambahkan role baru.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nama Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Deskripsi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Scope
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      System Defined
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Permissions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Users
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRoles.map((role) => (
                    <tr key={role.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{role.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500 line-clamp-2">{role.description}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getScopeBadgeClass(role.scope)}`}>
                          {getScopeLabel(role.scope)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {role.systemDefined ? (
                          <FaCheck className="text-green-500" />
                        ) : (
                          <FaTimes className="text-red-500" />
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{role.permissions?.length || 0}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{role.users?.length || 0}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <Link 
                          href={`/partner-admin/settings/roles/${role.id}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <FaEye className="inline mr-1" /> View
                        </Link>
                        {!role.systemDefined && (
                          <>
                            <Link 
                              href={`/partner-admin/settings/roles/${role.id}/edit`}
                              className="text-yellow-600 hover:text-yellow-900 ml-3"
                            >
                              <FaEdit className="inline mr-1" /> Edit
                            </Link>
                            <button
                              onClick={() => handleDeleteRole(role.id)}
                              className="text-red-600 hover:text-red-900 ml-3"
                              disabled={role.systemDefined}
                            >
                              <FaTrash className="inline mr-1" /> Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        {/* Pagination */}
        {!isLoading && filteredRoles.length > 0 && (
          <div className="flex justify-between items-center bg-white px-4 py-3 border-t border-gray-200 sm:px-6 rounded-lg shadow-sm">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                  currentPage === 1 ? 'text-gray-400 bg-gray-100' : 'text-gray-700 bg-white hover:bg-gray-50'
                }`}
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                  currentPage === totalPages ? 'text-gray-400 bg-gray-100' : 'text-gray-700 bg-white hover:bg-gray-50'
                }`}
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{((currentPage - 1) * 10) + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(currentPage * 10, filteredRoles.length)}</span> of{' '}
                  <span className="font-medium">{filteredRoles.length}</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                      currentPage === 1 ? 'text-gray-400' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <span className="sr-only">Previous</span>
                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                  {[...Array(totalPages).keys()].map(i => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${
                        currentPage === i + 1
                          ? 'z-10 bg-red-50 border-red-500 text-red-600'
                          : 'bg-white text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                      currentPage === totalPages ? 'text-gray-400' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <span className="sr-only">Next</span>
                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default RolesPage;
