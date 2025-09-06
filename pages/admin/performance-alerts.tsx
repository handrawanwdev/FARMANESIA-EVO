import React, { useState, useEffect, Fragment } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import Head from 'next/head';
import { Dialog, Transition } from '@headlessui/react';
import { 
  BellIcon, 
  CheckCircleIcon, 
  ClockIcon, 
  ExclamationCircleIcon, 
  ArrowPathIcon as RefreshIcon, 
  MagnifyingGlassIcon as SearchIcon,
  XMarkIcon as XIcon
} from '@heroicons/react/24/outline';
import { useRouter } from 'next/router';

// Type definitions for performance alerts
interface PerformanceViolation {
  endpoint: string;
  method: string;
  conditions: string[];
  stats: {
    totalRequests: number;
    errors: number;
    errorRate: string;
    avgResponseTime: string;
    requestsPerHour: string | number;
  };
}

interface PerformanceAlert {
  id: string;
  timestamp: string;
  notification: {
    type: string;
    title: string;
    message: string;
    important: boolean;
    data?: any;
  };
  violations: PerformanceViolation[];
  status: 'new' | 'acknowledged' | 'resolved';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedBy?: string;
  resolvedAt?: string;
}

export default function PerformanceAlertsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showAlertDetails, setShowAlertDetails] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<PerformanceAlert | null>(null);

  // Colors for the dashboard UI
  const colors = {
    gradient: 'bg-gradient-to-r from-red-600 to-orange-400',
    primary: 'text-red-600',
    secondary: 'text-orange-500',
    accent: 'text-blue-600',
  };
  
  // Fetch alerts on component mount
  useEffect(() => {
    if (status === 'authenticated') {
      fetchAlerts();
    } else if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, statusFilter]);

  // Fetch all alerts
  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const url = statusFilter 
        ? `/api/admin/performance-alerts?status=${statusFilter}`
        : '/api/admin/performance-alerts';
        
      const response = await axios.get(url);
      setAlerts(response.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching performance alerts:', error);
      setAlerts([]);
      setLoading(false);
    }
  };

  // Handle alert status update
  const updateAlertStatus = async (alertId: string, action: 'acknowledge' | 'resolve') => {
    try {
      const response = await axios.patch('/api/admin/performance-alerts', {
        alertId,
        action
      });
      
      if (response.data.success) {
        // Update the alert in the local state
        setAlerts(alerts.map(alert => 
          alert.id === alertId ? response.data.data : alert
        ));
        
        // Update selected alert if it's the one being viewed
        if (selectedAlert && selectedAlert.id === alertId) {
          setSelectedAlert(response.data.data);
        }
      }
    } catch (error) {
      console.error(`Error ${action}ing alert:`, error);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-red-100 text-red-800';
      case 'acknowledged':
        return 'bg-yellow-100 text-yellow-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status badge text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'new':
        return 'Baru';
      case 'acknowledged':
        return 'Diterima';
      case 'resolved':
        return 'Teratasi';
      default:
        return 'Tidak Diketahui';
    }
  };

  return (
    <>
      <Head>
        <title>Performance Alerts | Migration Dashboard</title>
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            <BellIcon className="h-6 w-6 mr-2 text-red-600" />
            Performance Alerts
          </h1>
          
          <div className="flex space-x-2">
            <div>
              <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700">Status</label>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
              >
                <option value="">Semua</option>
                <option value="new">Baru</option>
                <option value="acknowledged">Diterima</option>
                <option value="resolved">Teratasi</option>
              </select>
            </div>
            
            <button
              onClick={fetchAlerts}
              className="mt-6 bg-gray-100 text-gray-700 px-3 py-2 rounded-md text-sm border border-gray-300 hover:bg-gray-200 transition flex items-center"
            >
              <RefreshIcon className="h-4 w-4 mr-1" />
              Refresh
            </button>
          </div>
        </div>

        {/* Dashboard link */}
        <div className="mb-6">
          <a 
            href="/admin/migration-dashboard" 
            className="text-blue-600 hover:text-blue-800 underline flex items-center"
          >
            &larr; Kembali ke Dashboard Migrasi
          </a>
        </div>

        {/* Alerts table */}
        {loading ? (
          <div className="text-center py-10">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-red-600"></div>
            <p className="mt-2 text-gray-600">Memuat data...</p>
          </div>
        ) : alerts.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6 text-center">
            <div className="py-10">
              <BellIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Tidak ada alert</h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada performance alert yang ditemukan dengan filter yang dipilih.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Alert
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Violations
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Waktu
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {alerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 text-red-600">
                          <ExclamationCircleIcon className="h-5 w-5" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {alert.notification.title}
                          </div>
                          <div className="text-sm text-gray-500">
                            {alert.notification.message}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(alert.status)}`}>
                        {getStatusText(alert.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {alert.violations.length} endpoint{alert.violations.length !== 1 ? 's' : ''}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(alert.timestamp)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                        onClick={() => {
                          setSelectedAlert(alert);
                          setShowAlertDetails(true);
                        }}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        Detail
                      </button>
                      
                      {alert.status === 'new' && (
                        <button 
                          onClick={() => updateAlertStatus(alert.id, 'acknowledge')}
                          className="text-yellow-600 hover:text-yellow-900 mr-3"
                        >
                          Terima
                        </button>
                      )}
                      
                      {(alert.status === 'new' || alert.status === 'acknowledged') && (
                        <button 
                          onClick={() => updateAlertStatus(alert.id, 'resolve')}
                          className="text-green-600 hover:text-green-900"
                        >
                          Selesaikan
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Alert Detail Modal */}
        <Transition appear show={showAlertDetails} as={Fragment}>
          <Dialog as="div" className="relative z-10" onClose={() => setShowAlertDetails(false)}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black bg-opacity-25" />
            </Transition.Child>

            <div className="fixed inset-0 overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4 text-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <Dialog.Panel className="w-full max-w-3xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all border border-red-100">
                    <Dialog.Title
                      as="h3"
                      className="text-lg font-medium leading-6 text-gray-900 flex justify-between items-center"
                    >
                      Detail Alert
                      <button
                        type="button"
                        className="rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
                        onClick={() => setShowAlertDetails(false)}
                      >
                        <span className="sr-only">Close</span>
                        <XIcon className="h-6 w-6" aria-hidden="true" />
                      </button>
                    </Dialog.Title>
                    
                    {selectedAlert && (
                      <div className="mt-4">
                        <div className="mb-4 pb-4 border-b">
                          <h4 className="font-semibold text-lg">
                            {selectedAlert.notification.title}
                          </h4>
                          <p className="text-gray-500">
                            {selectedAlert.notification.message}
                          </p>
                          <div className="flex items-center mt-2">
                            <ClockIcon className="h-4 w-4 text-gray-400 mr-1" />
                            <span className="text-sm text-gray-500">
                              {formatDate(selectedAlert.timestamp)}
                            </span>
                            <span className={`ml-3 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(selectedAlert.status)}`}>
                              {getStatusText(selectedAlert.status)}
                            </span>
                          </div>
                        </div>
                        
                        <h5 className="font-medium text-gray-800 mb-3">Endpoint Violations</h5>
                        <div className="overflow-y-auto max-h-96">
                          {selectedAlert.violations.map((violation, index) => (
                            <div key={index} className="mb-4 p-4 border rounded bg-gray-50">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="px-2 py-1 rounded bg-gray-200 text-gray-700 text-xs font-mono">
                                    {violation.method}
                                  </span>
                                  <span className="ml-2 font-semibold text-gray-800">
                                    {violation.endpoint}
                                  </span>
                                </div>
                              </div>
                              
                              <div className="mt-3">
                                <div className="text-sm">
                                  <span className="font-medium text-gray-700">Kondisi terlampaui:</span>
                                  <ul className="mt-1 ml-5 list-disc">
                                    {violation.conditions.map((condition, condIndex) => (
                                      <li key={condIndex} className="text-red-600">{condition}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                              
                              <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="font-medium text-gray-600">Total Requests:</span>
                                  <span className="ml-2">{violation.stats.totalRequests}</span>
                                </div>
                                <div>
                                  <span className="font-medium text-gray-600">Error Rate:</span>
                                  <span className="ml-2">{violation.stats.errorRate}</span>
                                </div>
                                <div>
                                  <span className="font-medium text-gray-600">Avg Response Time:</span>
                                  <span className="ml-2">{violation.stats.avgResponseTime}</span>
                                </div>
                                <div>
                                  <span className="font-medium text-gray-600">Requests/Hour:</span>
                                  <span className="ml-2">{violation.stats.requestsPerHour}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {/* Status history */}
                        <div className="mt-4 pt-4 border-t">
                          <h5 className="font-medium text-gray-800 mb-2">Status History</h5>
                          <div className="space-y-2">
                            <div className="flex items-start">
                              <div className="flex-shrink-0">
                                <BellIcon className="h-5 w-5 text-red-500" />
                              </div>
                              <div className="ml-3">
                                <p className="text-sm font-medium text-gray-900">Alert dibuat</p>
                                <p className="text-xs text-gray-500">{formatDate(selectedAlert.timestamp)}</p>
                              </div>
                            </div>
                            
                            {selectedAlert.acknowledgedAt && (
                              <div className="flex items-start">
                                <div className="flex-shrink-0">
                                  <CheckCircleIcon className="h-5 w-5 text-yellow-500" />
                                </div>
                                <div className="ml-3">
                                  <p className="text-sm font-medium text-gray-900">
                                    Diterima oleh {selectedAlert.acknowledgedBy}
                                  </p>
                                  <p className="text-xs text-gray-500">{formatDate(selectedAlert.acknowledgedAt)}</p>
                                </div>
                              </div>
                            )}
                            
                            {selectedAlert.resolvedAt && (
                              <div className="flex items-start">
                                <div className="flex-shrink-0">
                                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                                </div>
                                <div className="ml-3">
                                  <p className="text-sm font-medium text-gray-900">
                                    Diselesaikan oleh {selectedAlert.resolvedBy}
                                  </p>
                                  <p className="text-xs text-gray-500">{formatDate(selectedAlert.resolvedAt)}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Action buttons */}
                        <div className="mt-6 flex justify-end space-x-3">
                          <button
                            type="button"
                            className="inline-flex justify-center rounded-md border border-transparent bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none"
                            onClick={() => setShowAlertDetails(false)}
                          >
                            Tutup
                          </button>
                          
                          {selectedAlert.status === 'new' && (
                            <button
                              type="button"
                              className="inline-flex justify-center rounded-md border border-transparent bg-yellow-100 px-4 py-2 text-sm font-medium text-yellow-700 hover:bg-yellow-200 focus:outline-none"
                              onClick={() => {
                                updateAlertStatus(selectedAlert.id, 'acknowledge');
                              }}
                            >
                              Terima Alert
                            </button>
                          )}
                          
                          {(selectedAlert.status === 'new' || selectedAlert.status === 'acknowledged') && (
                            <button
                              type="button"
                              className={`${colors.gradient} inline-flex justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white hover:opacity-90 focus:outline-none`}
                              onClick={() => {
                                updateAlertStatus(selectedAlert.id, 'resolve');
                              }}
                            >
                              Tandai Selesai
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>
      </div>
    </>
  );
}
