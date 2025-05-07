import React, { useState, useEffect } from 'react';
import { ShieldCheckIcon, ExclamationCircleIcon } from '@heroicons/react/outline';

interface Permission {
  id?: string;
  roleId: string;
  resource: string;
  action: string;
  attributes?: Record<string, any> | null;
  conditions?: Record<string, any> | null;
}

interface PermissionEditorProps {
  roleId: string;
  roleName: string;
  onSave: () => void;
}

// Available resources and their actions
const availableResources = [
  { 
    name: 'products', 
    label: 'Produk',
    actions: ['create', 'read', 'update', 'delete'] 
  },
  { 
    name: 'inventory', 
    label: 'Inventaris',
    actions: ['view', 'manage'] 
  },
  { 
    name: 'stockopname', 
    label: 'Stok Opname',
    actions: ['view', 'manage'] 
  },
  { 
    name: 'pos', 
    label: 'Kasir (POS)',
    actions: ['view', 'manage'] 
  },
  { 
    name: 'finance', 
    label: 'Keuangan',
    actions: ['view', 'manage'] 
  },
  { 
    name: 'reports', 
    label: 'Laporan',
    actions: ['view', 'view_limited', 'download'] 
  },
  { 
    name: 'users', 
    label: 'Pengguna',
    actions: ['view', 'manage', 'manage_roles'] 
  },
  { 
    name: 'partners', 
    label: 'Partner',
    actions: ['view', 'manage'] 
  },
  { 
    name: 'subscription', 
    label: 'Langganan',
    actions: ['view', 'manage'] 
  },
  { 
    name: 'support', 
    label: 'Dukungan',
    actions: ['view', 'manage'] 
  }
];

// Translate actions to Indonesian
const actionTranslations = {
  'create': 'Membuat',
  'read': 'Membaca',
  'update': 'Mengubah',
  'delete': 'Menghapus',
  'view': 'Melihat',
  'view_limited': 'Melihat (Terbatas)',
  'manage': 'Mengelola',
  'manage_roles': 'Mengelola Role',
  'download': 'Mengunduh'
};

const PermissionEditor: React.FC<PermissionEditorProps> = ({ roleId, roleName, onSave }) => {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{message: string, isError: boolean} | null>(null);

  // Fetch existing permissions for this role
  useEffect(() => {
    const fetchPermissions = async () => {
      if (!roleId) return;
      
      try {
        setLoading(true);
        const res = await fetch(`/api/roles/${roleId}/permissions`);
        const data = await res.json();
        
        if (data.success) {
          setPermissions(data.data || []);
          setError(null);
        } else {
          setError(data.message || 'Terjadi kesalahan saat mengambil izin');
          setPermissions([]);
        }
      } catch (err) {
        console.error('Error fetching permissions:', err);
        setError('Terjadi kesalahan pada server');
        setPermissions([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPermissions();
  }, [roleId]);

  // Handle toggle permission
  const togglePermission = (resource: string, action: string) => {
    setPermissions(prevPermissions => {
      // Check if permission already exists
      const existingPermission = prevPermissions.find(
        p => p.resource === resource && p.action === action
      );
      
      if (existingPermission) {
        // Remove permission
        return prevPermissions.filter(
          p => !(p.resource === resource && p.action === action)
        );
      } else {
        // Add permission
        return [
          ...prevPermissions,
          {
            roleId,
            resource,
            action
          }
        ];
      }
    });
  };

  // Check if permission exists
  const hasPermission = (resource: string, action: string): boolean => {
    return permissions.some(p => p.resource === resource && p.action === action);
  };

  // Save permissions
  const savePermissions = async () => {
    try {
      setSaving(true);
      setStatusMessage(null);
      
      const res = await fetch(`/api/roles/${roleId}/permissions`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ permissions }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setStatusMessage({
          message: 'Izin berhasil disimpan',
          isError: false
        });
        if (onSave) onSave();
      } else {
        setStatusMessage({
          message: data.message || 'Gagal menyimpan izin',
          isError: true
        });
      }
    } catch (err) {
      console.error('Error saving permissions:', err);
      setStatusMessage({
        message: 'Terjadi kesalahan pada server',
        isError: true
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800 flex items-center">
          <ShieldCheckIcon className="h-6 w-6 mr-2 text-red-600" />
          Kelola Izin: {roleName}
        </h2>
        <button
          onClick={savePermissions}
          disabled={saving}
          className={`px-4 py-2 rounded text-sm font-medium ${
            saving
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600'
          }`}
        >
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 flex items-center">
          <ExclamationCircleIcon className="h-5 w-5 mr-2" />
          <span>{error}</span>
        </div>
      )}
      
      {statusMessage && (
        <div className={`${
          statusMessage.isError ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'
        } border px-4 py-3 rounded mb-4 flex items-center`}>
          {statusMessage.isError ? (
            <ExclamationCircleIcon className="h-5 w-5 mr-2" />
          ) : (
            <svg className="h-5 w-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
          <span>{statusMessage.message}</span>
        </div>
      )}
      
      <div className="space-y-6">
        {availableResources.map(resource => (
          <div key={resource.name} className="border border-red-100 rounded-lg p-4">
            <h3 className="font-medium text-red-700 mb-3">{resource.label}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {resource.actions.map(action => (
                <div
                  key={`${resource.name}-${action}`}
                  className={`
                    flex items-center p-3 rounded-md cursor-pointer transition-colors
                    ${hasPermission(resource.name, action) 
                      ? 'bg-red-50 border border-red-200 text-red-700' 
                      : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-red-50 hover:border-red-200 hover:text-red-600'}
                  `}
                  onClick={() => togglePermission(resource.name, action)}
                >
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-red-600 rounded border-gray-300 focus:ring-red-500"
                    checked={hasPermission(resource.name, action)}
                    onChange={() => {}} // Handled by parent div click
                    id={`${resource.name}-${action}`}
                  />
                  <label
                    htmlFor={`${resource.name}-${action}`}
                    className="ml-2 block text-sm font-medium cursor-pointer"
                  >
                    {actionTranslations[action] || action}
                  </label>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PermissionEditor;
