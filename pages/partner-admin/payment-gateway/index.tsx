import React, { useState, useEffect } from 'react';
import { 
  FaExchangeAlt, FaPlug, FaCreditCard, FaMoneyBillWave, 
  FaFileInvoiceDollar, FaChartPie, FaGlobe, FaCheck, 
  FaCog, FaHistory, FaStore, FaUserCog, FaPlusCircle,
  FaExclamationTriangle, FaSpinner, FaFilter, FaSearch,
  FaTimes, FaEdit, FaSave, FaEye, FaInfoCircle,
  FaPrint, FaDownload, FaClipboardList, FaPercentage
} from 'react-icons/fa';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import PaymentProviderCard from '@/components/partner-admin/payment-gateway/PaymentProviderCard';
import TransactionOverview from '@/components/partner-admin/payment-gateway/TransactionOverview';
import RecentTransactions from '@/components/partner-admin/payment-gateway/RecentTransactions';
import PartnerPaymentStatus from '@/components/partner-admin/payment-gateway/PartnerPaymentStatus';
import PaymentMethodDistribution from '@/components/partner-admin/payment-gateway/PaymentMethodDistribution';
import PartnerPaymentConfiguration from '@/components/partner-admin/payment-gateway/PartnerPaymentConfiguration';
import { formatCurrency } from '@/services/xendit-service';

const PaymentGatewayDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const ErrorFallback = ({ message }: { message: string }) => (
    <div className="bg-red-50 border border-red-100 rounded-lg p-6 flex flex-col items-center justify-center">
      <FaExclamationTriangle className="text-red-500 text-3xl mb-3" />
      <h3 className="text-lg font-medium text-red-800 mb-2">Terjadi kesalahan</h3>
      <p className="text-red-600 mb-4 text-center">{message}</p>
      <button 
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md"
      >
        Muat Ulang Halaman
      </button>
    </div>
  );

  const LoadingState = () => (
    <div className="flex flex-col items-center justify-center py-12">
      <FaSpinner className="text-red-600 text-4xl animate-spin mb-4" />
      <p className="text-gray-600">Memuat dashboard Payment Gateway...</p>
    </div>
  );

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaChartPie className="w-4 h-4" /> },
    { id: 'integration', label: 'Integrasi', icon: <FaPlug className="w-4 h-4" /> },
    { id: 'methods', label: 'Metode Pembayaran', icon: <FaCreditCard className="w-4 h-4" /> },
    { id: 'transactions', label: 'Transaksi', icon: <FaExchangeAlt className="w-4 h-4" /> },
    { id: 'partners', label: 'Partner Setup', icon: <FaStore className="w-4 h-4" /> },
    { id: 'settings', label: 'Konfigurasi', icon: <FaCog className="w-4 h-4" /> }
  ];

  const SafeComponent = ({ children }: { children: React.ReactNode }) => {
    try {
      return <>{children}</>;
    } catch (err) {
      console.error('Component error:', err);
      return <ErrorFallback message="Komponen tidak dapat dimuat. Silakan coba lagi." />;
    }
  };

  const renderTabContent = () => {
    if (isLoading) return <LoadingState />;
    if (error) return <ErrorFallback message={error} />;
    
    try {
      switch (activeTab) {
        case 'dashboard':
          return renderDashboardTab();
        case 'integration':
          return renderIntegrationTab();
        case 'methods':
          return renderMethodsTab();
        case 'transactions':
          return renderTransactionsTab();
        case 'partners':
          return renderPartnersTab();
        case 'settings':
          return renderSettingsTab();
        default:
          return renderDashboardTab();
      }
    } catch (err) {
      console.error('Error rendering tab content:', err);
      return <ErrorFallback message="Konten tab tidak dapat dimuat. Silakan coba lagi." />;
    }
  };

  const renderDashboardTab = () => {
    return (
      <div className="space-y-6">
        {/* Header with time range selector */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard Payment Gateway</h1>
          <div className="flex items-center space-x-2 bg-white rounded-lg border border-red-100 shadow-sm p-1">
            <button 
              onClick={() => setTimeRange('7d')}
              className={`px-3 py-1 text-sm rounded-md ${timeRange === '7d' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'text-gray-700 hover:bg-red-50'}`}
            >
              7 Hari
            </button>
            <button 
              onClick={() => setTimeRange('30d')}
              className={`px-3 py-1 text-sm rounded-md ${timeRange === '30d' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'text-gray-700 hover:bg-red-50'}`}
            >
              30 Hari
            </button>
            <button 
              onClick={() => setTimeRange('90d')}
              className={`px-3 py-1 text-sm rounded-md ${timeRange === '90d' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'text-gray-700 hover:bg-red-50'}`}
            >
              90 Hari
            </button>
          </div>
        </div>
        
        {/* Overview stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
            <div className="text-sm text-gray-500 mb-1">Total Diproses</div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(43275000)}</div>
            <div className="text-xs text-green-600 mt-1 flex items-center">
              <span className="inline-block bg-green-100 text-green-800 text-xs px-1.5 py-0.5 rounded">+12.5%</span>
              <span className="ml-1">vs periode sebelumnya</span>
            </div>
            <div className="mt-3 h-1 w-full bg-gray-100 rounded overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-orange-500 h-1 rounded" style={{width: '75%'}}></div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
            <div className="text-sm text-gray-500 mb-1">Pending Settlement</div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(8750000)}</div>
            <div className="text-xs text-gray-600 mt-1 flex items-center">
              <FaInfoCircle className="mr-1 text-gray-400" />
              <span>Diperkirakan 2-3 hari kerja</span>
            </div>
            <div className="mt-3 h-1 w-full bg-gray-100 rounded overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-orange-500 h-1 rounded" style={{width: '25%'}}></div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
            <div className="flex justify-between">
              <div className="text-sm text-gray-500 mb-1">Total Biaya</div>
              <div className="text-xs text-gray-500">1.93% rata-rata</div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(836500)}</div>
            <div className="text-xs text-gray-600 mt-1 flex items-center">
              <FaPercentage className="mr-1 text-red-500" />
              <span>Metode termurah: Virtual Account (1.2%)</span>
            </div>
            <div className="mt-3 h-1 w-full bg-gray-100 rounded overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-orange-500 h-1 rounded" style={{width: '40%'}}></div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
            <div className="text-sm text-gray-500 mb-1">Tingkat Keberhasilan</div>
            <div className="text-2xl font-bold text-gray-900">97.8%</div>
            <div className="text-xs text-red-600 mt-1 flex items-center">
              <span className="inline-block bg-red-100 text-red-800 text-xs px-1.5 py-0.5 rounded">-0.3%</span>
              <span className="ml-1">vs periode sebelumnya</span>
            </div>
            <div className="mt-3 h-1 w-full bg-gray-100 rounded overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-orange-500 h-1 rounded" style={{width: '97.8%'}}></div>
            </div>
          </div>
        </div>
        
        {/* Quick action buttons */}
        <div className="flex flex-wrap gap-2 mb-2">
          <button className="inline-flex items-center px-3 py-1.5 bg-white border border-red-100 rounded-md text-sm text-gray-700 hover:bg-red-50">
            <FaDownload className="mr-2 text-red-500" /> Export Laporan
          </button>
          <button className="inline-flex items-center px-3 py-1.5 bg-white border border-red-100 rounded-md text-sm text-gray-700 hover:bg-red-50">
            <FaPrint className="mr-2 text-red-500" /> Cetak Ringkasan
          </button>
          <button className="inline-flex items-center px-3 py-1.5 bg-white border border-red-100 rounded-md text-sm text-gray-700 hover:bg-red-50">
            <FaClipboardList className="mr-2 text-red-500" /> Rekonsiliasi Transaksi
          </button>
        </div>
        
        {/* Xendit Integration */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center">
            <img src="/xendit-logo.png" alt="Xendit" className="h-6 mr-2" onError={(e) => {e.currentTarget.style.display = 'none'}} />
            Xendit Payment Gateway
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-4">
            <SafeComponent>
              <PaymentProviderCard provider="xendit" />
            </SafeComponent>
          </div>
        </div>
        
        {/* Transactions and Payment Methods */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SafeComponent>
              <TransactionOverview />
            </SafeComponent>
          </div>
          <div>
            <SafeComponent>
              <PaymentMethodDistribution />
            </SafeComponent>
          </div>
        </div>
        
        {/* Recent Transactions */}
        <SafeComponent>
          <RecentTransactions limit={5} />
        </SafeComponent>
        
        {/* Partner Payment Status */}
        <SafeComponent>
          <PartnerPaymentStatus />
        </SafeComponent>
      </div>
    );
  };

  const renderIntegrationTab = () => {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Xenplatform Integration</h2>
          <button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white px-4 py-2 rounded-md text-sm flex items-center">
            <FaPlusCircle className="mr-2" />
            Tambah Akun Baru
          </button>
        </div>
        
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="text-md font-semibold mb-4">Flow Integrasi Xenplatform</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="border border-red-100 rounded-lg p-4 relative bg-white">
              <div className="absolute -top-3 left-3 bg-white px-2 text-sm font-medium text-red-600">Langkah 1</div>
              <h4 className="font-medium mb-2 mt-1">Pendaftaran Partner Apotik</h4>
              <p className="text-sm text-gray-600">Apotik yang bergabung sebagai client Farmanesia akan otomatis dibuatkan akun di Xenplatform.</p>
            </div>
            
            <div className="border border-red-100 rounded-lg p-4 relative bg-white">
              <div className="absolute -top-3 left-3 bg-white px-2 text-sm font-medium text-red-600">Langkah 2</div>
              <h4 className="font-medium mb-2 mt-1">Integrasi POS & Finance</h4>
              <p className="text-sm text-gray-600">Xenplatform terintegrasi dengan modul POS untuk menerima pembayaran dan modul Finance untuk transfer dana.</p>
            </div>
            
            <div className="border border-red-100 rounded-lg p-4 relative bg-white">
              <div className="absolute -top-3 left-3 bg-white px-2 text-sm font-medium text-red-600">Langkah 3</div>
              <h4 className="font-medium mb-2 mt-1">Monitoring & Settlement</h4>
              <p className="text-sm text-gray-600">Pantau transaksi dan settlement dana melalui dashboard partner admin.</p>
            </div>
          </div>
        
          <div className="mt-8">
            <h3 className="text-md font-semibold mb-4">Status Integrasi API</h3>
            <div className="overflow-hidden border border-red-100 rounded-lg">
              <table className="min-w-full divide-y divide-red-100">
                <thead className="bg-red-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-red-800 uppercase tracking-wider">API Endpoint</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-red-800 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-red-800 uppercase tracking-wider">Response Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-red-800 uppercase tracking-wider">Last Checked</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-red-100">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Payment API</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        <FaCheck className="mr-1 mt-0.5" /> Aktif
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">245ms</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Baru saja</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Disbursement API</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        <FaCheck className="mr-1 mt-0.5" /> Aktif
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">189ms</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">5 menit yang lalu</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Webhook Receiver</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        <FaCheck className="mr-1 mt-0.5" /> Aktif
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">56ms</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">10 menit yang lalu</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderMethodsTab = () => {
    // Content for Methods tab
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Metode Pembayaran</h2>
          <button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white px-4 py-2 rounded-md text-sm flex items-center">
            <FaPlusCircle className="mr-2" />
            Tambah Metode Baru
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
            <h3 className="text-md font-semibold mb-4 flex items-center">
              <PaymentMethodDistribution />
            </h3>
          </div>

          <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
            <h3 className="text-md font-semibold mb-4">Konfigurasi Metode Pembayaran</h3>
            <PartnerPaymentConfiguration />
          </div>
        </div>
      </div>
    );
  };

  const renderTransactionsTab = () => {
    // Content for Transactions tab
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Transaksi</h2>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari transaksi..."
                className="border border-gray-300 rounded-md pl-9 pr-4 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500 text-sm"
              />
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
            <button className="bg-white border border-gray-300 p-2 rounded-md hover:bg-gray-50">
              <FaFilter className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="text-md font-semibold mb-4">Semua Transaksi</h3>
          <RecentTransactions limit={10} />
        </div>
      </div>
    );
  };

  const renderPartnersTab = () => {
    // Content for Partners tab
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Partner Setup</h2>
          <button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white px-4 py-2 rounded-md text-sm flex items-center">
            <FaPlusCircle className="mr-2" />
            Tambah Partner
          </button>
        </div>

        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="text-md font-semibold mb-4">Status Partner</h3>
          <PartnerPaymentStatus />
        </div>
      </div>
    );
  };

  const renderSettingsTab = () => {
    // Content for Settings tab
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Konfigurasi</h2>
          <button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white px-4 py-2 rounded-md text-sm flex items-center">
            <FaSave className="mr-2" />
            Simpan Konfigurasi
          </button>
        </div>

        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="text-md font-semibold mb-4">Pengaturan Global</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Key Produksi
              </label>
              <div className="flex">
                <input
                  type="password"
                  value="****************************************"
                  className="flex-1 border border-gray-300 rounded-l-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500 text-sm"
                  readOnly
                />
                <button className="bg-white border border-gray-300 border-l-0 rounded-r-md px-3 py-2 hover:bg-gray-50">
                  <FaEye className="text-gray-500" />
                </button>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Webhook Secret
              </label>
              <div className="flex">
                <input
                  type="password"
                  value="****************************************"
                  className="flex-1 border border-gray-300 rounded-l-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500 text-sm"
                  readOnly
                />
                <button className="bg-white border border-gray-300 border-l-0 rounded-r-md px-3 py-2 hover:bg-gray-50">
                  <FaEye className="text-gray-500" />
                </button>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Callback URL
              </label>
              <input
                type="text"
                value="https://farmanesia.com/api/webhook/xendit"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500 text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-6">
        {/* Tab navigation */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm mb-6 p-1">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                    : 'text-gray-700 hover:bg-red-50'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* Tab content */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          {renderTabContent()}
        </div>
      </div>
    </AdminLayout>
  );
};

export default PaymentGatewayDashboard;
