import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../lib/i18n';
import { 
  UserPlusIcon, 
  ArrowPathIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: string;
}

interface RoleMismatch {
  id: string;
  name: string;
  employeeRole: string;
  userRole: string;
  expectedUserRole: string;
}

interface SyncData {
  employeesWithoutUsers: Employee[];
  roleMismatches: RoleMismatch[];
}

const EmployeeUserSync: React.FC = () => {
  const { t } = useTranslation();
  const [syncData, setSyncData] = useState<SyncData | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<string | null>(null);

  useEffect(() => {
    fetchSyncData();
  }, []);

  const fetchSyncData = async () => {
    try {
      const response = await fetch('/api/hr/employees/sync');
      const result = await response.json();
      
      if (result.success) {
        setSyncData(result.data);
      }
    } catch (error) {
      console.error('Error fetching sync data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async (employeeId: string, action: string) => {
    setSyncing(employeeId);
    
    try {
      const response = await fetch('/api/hr/employees/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ employeeId, action }),
      });

      const result = await response.json();
      
      if (result.success) {
        // Refresh sync data
        await fetchSyncData();
        
        if (action === 'create_user' && result.tempPassword) {
          alert(`${t('hr.sync.userCreated')}\n${t('hr.sync.tempPassword')}: ${result.tempPassword}`);
        }
      } else {
        alert(`${t('hr.sync.error')}: ${result.error}`);
      }
    } catch (error) {
      console.error('Sync error:', error);
      alert(t('hr.sync.error'));
    } finally {
      setSyncing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <ArrowPathIcon className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2">{t('common.loading')}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          {t('hr.sync.title')}
        </h2>
        <p className="text-gray-600">
          {t('hr.sync.description')}
        </p>
      </div>

      {/* Employees without User Accounts */}
      {syncData?.employeesWithoutUsers && syncData.employeesWithoutUsers.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center">
              <ExclamationTriangleIcon className="h-5 w-5 text-amber-500 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">
                {t('hr.sync.employeesWithoutUsers')}
              </h3>
              <span className="ml-2 bg-amber-100 text-amber-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {syncData.employeesWithoutUsers.length}
              </span>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {syncData.employeesWithoutUsers.map((employee) => (
              <div key={employee.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {employee.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {employee.email} • {employee.employeeId}
                      </p>
                    </div>
                    <div className="ml-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {employee.role}
                      </span>
                      <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {employee.department}
                      </span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => handleSync(employee.id, 'create_user')}
                  disabled={syncing === employee.id}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {syncing === employee.id ? (
                    <ArrowPathIcon className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <UserPlusIcon className="h-4 w-4 mr-2" />
                  )}
                  {t('hr.sync.createUser')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Role Mismatches */}
      {syncData?.roleMismatches && syncData.roleMismatches.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center">
              <XCircleIcon className="h-5 w-5 text-red-500 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">
                {t('hr.sync.roleMismatches')}
              </h3>
              <span className="ml-2 bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {syncData.roleMismatches.length}
              </span>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {syncData.roleMismatches.map((mismatch) => (
              <div key={mismatch.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {mismatch.name}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-500">
                          {t('hr.sync.employeeRole')}:
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          {mismatch.employeeRole}
                        </span>
                        <span className="text-xs text-gray-500">→</span>
                        <span className="text-xs text-gray-500">
                          {t('hr.sync.userRole')}:
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                          {mismatch.userRole}
                        </span>
                        <span className="text-xs text-gray-500">
                          ({t('hr.sync.expected')}: {mismatch.expectedUserRole})
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => handleSync(mismatch.id, 'sync_roles')}
                  disabled={syncing === mismatch.id}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  {syncing === mismatch.id ? (
                    <ArrowPathIcon className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <ArrowPathIcon className="h-4 w-4 mr-2" />
                  )}
                  {t('hr.sync.syncRoles')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Synced Message */}
      {syncData && 
       syncData.employeesWithoutUsers.length === 0 && 
       syncData.roleMismatches.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-center">
            <CheckCircleIcon className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                {t('hr.sync.allSynced')}
              </h3>
              <p className="text-gray-600">
                {t('hr.sync.allSyncedDescription')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <div className="flex justify-center">
        <button
          onClick={fetchSyncData}
          disabled={loading}
          className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <ArrowPathIcon className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          {t('hr.sync.refresh')}
        </button>
      </div>
    </div>
  );
};

export default EmployeeUserSync;
