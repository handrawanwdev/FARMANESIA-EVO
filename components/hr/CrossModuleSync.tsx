import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../lib/i18n';
import { 
  ArrowPathIcon, 
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  ArchiveBoxIcon
} from '@heroicons/react/24/outline';

interface ModuleUsage {
  pos: {
    transactions: number;
    receipts: number;
    lastActivity: string | null;
  };
  finance: {
    transactions: number;
    expenses: number;
    lastActivity: string | null;
  };
  inventory: {
    movements: number;
    stockOpnames: number;
    productsManaged: number;
    lastActivity: string | null;
  };
}

interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
}

interface EmployeeUsage {
  employee: Employee;
  modules: ModuleUsage;
}

const CrossModuleSync: React.FC = () => {
  const { t } = useTranslation();
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [employeeUsage, setEmployeeUsage] = useState<EmployeeUsage | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState<string | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await fetch('/api/admin/staff');
      const result = await response.json();
      
      if (result.success) {
        setEmployees(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const fetchEmployeeUsage = async (employeeId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/hr/employees/cross-module-sync?employeeId=${employeeId}`);
      const result = await response.json();
      
      if (result.success) {
        setEmployeeUsage(result.data);
      }
    } catch (error) {
      console.error('Error fetching employee usage:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async (action: string, module?: string) => {
    if (!selectedEmployee) return;

    setSyncing(action);
    
    try {
      const response = await fetch('/api/hr/employees/cross-module-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          employeeId: selectedEmployee, 
          action,
          module 
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        // Refresh employee usage data
        await fetchEmployeeUsage(selectedEmployee);
        alert(`${t('hr.sync.success')}: ${result.message}`);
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

  const handleEmployeeChange = (employeeId: string) => {
    setSelectedEmployee(employeeId);
    if (employeeId) {
      fetchEmployeeUsage(employeeId);
    } else {
      setEmployeeUsage(null);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return t('common.never');
    return new Date(dateString).toLocaleDateString('id-ID');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          {t('hr.crossModuleSync.title')}
        </h2>
        <p className="text-gray-600">
          {t('hr.crossModuleSync.description')}
        </p>
      </div>

      {/* Employee Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('hr.selectEmployee')}
        </label>
        <select
          value={selectedEmployee}
          onChange={(e) => handleEmployeeChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">{t('hr.selectEmployeePlaceholder')}</option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name} - {employee.role} ({employee.department})
            </option>
          ))}
        </select>
      </div>

      {/* Employee Usage Statistics */}
      {selectedEmployee && employeeUsage && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {t('hr.crossModuleSync.moduleUsage')} - {employeeUsage.employee.name}
            </h3>
            <p className="text-gray-600">
              {employeeUsage.employee.role} • {employeeUsage.employee.department}
            </p>
          </div>
          
          <div className="p-6">
            <div className="grid md:grid-cols-3 gap-6">
              {/* POS Module */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <ShoppingCartIcon className="h-5 w-5 text-blue-500 mr-2" />
                  <h4 className="font-medium text-gray-900">POS</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.transactions')}:</span>
                    <span className="font-medium">{employeeUsage.modules.pos.transactions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.receipts')}:</span>
                    <span className="font-medium">{employeeUsage.modules.pos.receipts}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.lastActivity')}:</span>
                    <span className="font-medium">{formatDate(employeeUsage.modules.pos.lastActivity)}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleSync('sync_pos')}
                  disabled={syncing === 'sync_pos'}
                  className="mt-3 w-full px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {syncing === 'sync_pos' ? (
                    <ArrowPathIcon className="h-4 w-4 animate-spin mx-auto" />
                  ) : (
                    t('hr.crossModuleSync.syncPOS')
                  )}
                </button>
              </div>

              {/* Finance Module */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <CurrencyDollarIcon className="h-5 w-5 text-green-500 mr-2" />
                  <h4 className="font-medium text-gray-900">Finance</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.transactions')}:</span>
                    <span className="font-medium">{employeeUsage.modules.finance.transactions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.expenses')}:</span>
                    <span className="font-medium">{employeeUsage.modules.finance.expenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.lastActivity')}:</span>
                    <span className="font-medium">{formatDate(employeeUsage.modules.finance.lastActivity)}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleSync('sync_finance')}
                  disabled={syncing === 'sync_finance'}
                  className="mt-3 w-full px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {syncing === 'sync_finance' ? (
                    <ArrowPathIcon className="h-4 w-4 animate-spin mx-auto" />
                  ) : (
                    t('hr.crossModuleSync.syncFinance')
                  )}
                </button>
              </div>

              {/* Inventory Module */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <ArchiveBoxIcon className="h-5 w-5 text-purple-500 mr-2" />
                  <h4 className="font-medium text-gray-900">Inventory</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.movements')}:</span>
                    <span className="font-medium">{employeeUsage.modules.inventory.movements}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.stockOpnames')}:</span>
                    <span className="font-medium">{employeeUsage.modules.inventory.stockOpnames}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('hr.crossModuleSync.productsManaged')}:</span>
                    <span className="font-medium">{employeeUsage.modules.inventory.productsManaged}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleSync('sync_inventory')}
                  disabled={syncing === 'sync_inventory'}
                  className="mt-3 w-full px-3 py-2 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
                >
                  {syncing === 'sync_inventory' ? (
                    <ArrowPathIcon className="h-4 w-4 animate-spin mx-auto" />
                  ) : (
                    t('hr.crossModuleSync.syncInventory')
                  )}
                </button>
              </div>
            </div>

            {/* Sync All Button */}
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => handleSync('sync_all')}
                disabled={syncing === 'sync_all'}
                className="px-6 py-3 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50 flex items-center"
              >
                {syncing === 'sync_all' ? (
                  <ArrowPathIcon className="h-5 w-5 animate-spin mr-2" />
                ) : (
                  <CheckCircleIcon className="h-5 w-5 mr-2" />
                )}
                {t('hr.crossModuleSync.syncAll')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center p-8">
          <ArrowPathIcon className="h-8 w-8 animate-spin text-blue-500" />
          <span className="ml-2">{t('common.loading')}</span>
        </div>
      )}
    </div>
  );
};

export default CrossModuleSync;
