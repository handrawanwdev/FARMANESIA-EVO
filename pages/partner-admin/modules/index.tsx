import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import AdminLayout from '../../../components/layouts/AdminLayout';
import Link from 'next/link';
import {
  FaStore,
  FaCog,
  FaEdit,
  FaSave,
  FaTrash,
  FaPlus,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaCubes,
  FaTimesCircle,
  FaPuzzlePiece,
  FaUsers,
  FaPalette
} from 'react-icons/fa';
import {
  MdInventory,
  MdLocalPharmacy,
  MdAttachMoney,
  MdShoppingCart,
  MdSettings,
  MdAnalytics,
  MdPerson
} from 'react-icons/md';

// Define type for partner data
interface Partner {
  id: string;
  name: string;
  type: string;
  status: string;
  location: string;
  subscription: {
    plan: string;
    status: string;
  } | null;
  enabledModules: string[];
}

// Define type for module data
interface Module {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  activePartners: number;
  availableInPlans: string[];
}

// Module management page
export default function ModuleManagement() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [editMode, setEditMode] = useState(false);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [savingChanges, setSavingChanges] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Check user session
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch partners (in a real implementation, this would be an API call)
        // For demo, using mock data
        const mockPartners: Partner[] = [
          {
            id: '1',
            name: 'Apotek Sehat Selalu',
            type: 'Pharmacy',
            status: 'active',
            location: 'Jakarta Selatan',
            subscription: {
              plan: 'premium',
              status: 'active'
            },
            enabledModules: ['inventory', 'pos', 'finance', 'purchasing', 'analytics']
          },
          {
            id: '2',
            name: 'Farmasi Utama',
            type: 'Clinic Pharmacy',
            status: 'active',
            location: 'Bandung',
            subscription: {
              plan: 'basic',
              status: 'active'
            },
            enabledModules: ['inventory', 'pos', 'finance-basic']
          },
          {
            id: '3',
            name: 'Kimia Farma Cabang X',
            type: 'Pharmacy Chain',
            status: 'active',
            location: 'Surabaya',
            subscription: {
              plan: 'enterprise',
              status: 'active'
            },
            enabledModules: ['inventory', 'pos', 'finance', 'purchasing', 'analytics', 'crm', 'multi-branches', 'telemedicine', 'api']
          }
        ];

        // Fetch modules (in a real implementation, this would be from API)
        // For demo, using predefined list
        const modulesList: Module[] = [
          {
            id: 'inventory',
            name: 'Manajemen Inventaris',
            description: 'Manajemen stok obat dan produk dengan fitur peringatan stok minimum dan expired date',
            icon: <MdInventory />,
            activePartners: 85,
            availableInPlans: ['basic', 'pro', 'premium', 'enterprise']
          },
          {
            id: 'pos',
            name: 'Kasir / Point of Sale',
            description: 'Transaksi penjualan dengan dukungan e-resep, antrian, dan pembayaran digital',
            icon: <MdShoppingCart />,
            activePartners: 85,
            availableInPlans: ['basic', 'pro', 'premium', 'enterprise']
          },
          {
            id: 'finance',
            name: 'Keuangan',
            description: 'Manajemen keuangan lengkap dengan laporan laba rugi dan arus kas',
            icon: <MdAttachMoney />,
            activePartners: 52,
            availableInPlans: ['pro', 'premium', 'enterprise']
          },
          {
            id: 'finance-basic',
            name: 'Keuangan Dasar',
            description: 'Fitur keuangan dasar dengan pencatatan pendapatan dan pengeluaran',
            icon: <MdAttachMoney />,
            activePartners: 33,
            availableInPlans: ['basic']
          },
          {
            id: 'purchasing',
            name: 'Pembelian & Procurement',
            description: 'Manajemen pembelian, PO, dan procurement terintegrasi dengan inventaris',
            icon: <FaStore />,
            activePartners: 52,
            availableInPlans: ['pro', 'premium', 'enterprise']
          },
          {
            id: 'analytics',
            name: 'Analytics & Reporting',
            description: 'Dashboard analitik bisnis, laporan penjualan, dan prediksi',
            icon: <MdAnalytics />,
            activePartners: 45,
            availableInPlans: ['premium', 'enterprise']
          },
          {
            id: 'crm',
            name: 'Customer Relationship',
            description: 'Manajemen pelanggan, program loyalitas, dan riwayat pembelian',
            icon: <MdPerson />,
            activePartners: 32,
            availableInPlans: ['premium', 'enterprise']
          },
          {
            id: 'multi-branches',
            name: 'Multi Cabang',
            description: 'Dukungan untuk mengelola beberapa cabang apotek secara terpusat',
            icon: <FaStore />,
            activePartners: 15,
            availableInPlans: ['enterprise']
          },
          {
            id: 'telemedicine',
            name: 'Telemedicine',
            description: 'Konsultasi online, e-prescribing, dan integrasi dengan platform kesehatan',
            icon: <MdLocalPharmacy />,
            activePartners: 10,
            availableInPlans: ['enterprise']
          },
          {
            id: 'api',
            name: 'API Integration',
            description: 'API dan webhook untuk integrasi dengan sistem eksternal',
            icon: <FaCog />,
            activePartners: 8,
            availableInPlans: ['enterprise']
          }
        ];

        setPartners(mockPartners);
        setModules(modulesList);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setErrorMessage('Gagal memuat data. Silakan coba lagi.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter partners based on search term and filters
  const filteredPartners = partners.filter(partner => {
    const matchesSearch = partner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         partner.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || partner.status === statusFilter;
    
    const matchesPlan = planFilter === 'all' || 
                       (partner.subscription && partner.subscription.plan === planFilter);
    
    return matchesSearch && matchesStatus && matchesPlan;
  });

  // Handle partner selection
  const handlePartnerSelect = (partner: Partner) => {
    setSelectedPartner(partner);
    setSelectedModules(partner.enabledModules);
    setEditMode(false);
    setErrorMessage('');
    setSuccessMessage('');
  };

  // Handle module toggle in edit mode
  const handleModuleToggle = (moduleId: string) => {
    if (!editMode) return;
    
    setSelectedModules(prev => {
      if (prev.includes(moduleId)) {
        return prev.filter(id => id !== moduleId);
      } else {
        return [...prev, moduleId];
      }
    });
  };

  // Save changes to partner modules
  const handleSaveChanges = async () => {
    if (!selectedPartner) return;
    
    setSavingChanges(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    try {
      // In a real implementation, this would be an API call to our endpoint
      const response = await fetch('/api/partner-admin/activate-modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partnerId: selectedPartner.id,
          modules: selectedModules,
          subscriptionPackage: selectedPartner.subscription?.plan || 'basic'
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save changes');
      }
      
      // Update the local state
      setPartners(prev => 
        prev.map(p => 
          p.id === selectedPartner.id 
            ? { ...p, enabledModules: selectedModules } 
            : p
        )
      );
      
      setSelectedPartner(prev => 
        prev ? { ...prev, enabledModules: selectedModules } : null
      );
      
      setSuccessMessage('Perubahan berhasil disimpan');
      setEditMode(false);
      setSavingChanges(false);
    } catch (error) {
      console.error('Error saving changes:', error);
      setErrorMessage('Gagal menyimpan perubahan. Silakan coba lagi.');
      setSavingChanges(false);
    }
  };

  // Helper to get required plan for a module
  const getRequiredPlan = (moduleId: string) => {
    const module = modules.find(m => m.id === moduleId);
    if (!module) return 'N/A';
    
    const availablePlans = module.availableInPlans;
    if (availablePlans.includes('basic')) return 'Basic';
    if (availablePlans.includes('pro')) return 'Pro';
    if (availablePlans.includes('premium')) return 'Premium';
    if (availablePlans.includes('enterprise')) return 'Enterprise';
    return 'N/A';
  };

  // Helper to check if a module is included in the partner's plan
  const isModuleIncludedInPlan = (moduleId: string) => {
    if (!selectedPartner || !selectedPartner.subscription) return false;
    
    const module = modules.find(m => m.id === moduleId);
    if (!module) return false;
    
    return module.availableInPlans.includes(selectedPartner.subscription.plan);
  };

  // Status badge component
  const StatusBadge = ({ status }: { status: string }) => {
    switch (status.toLowerCase()) {
      case 'active':
        return (
          <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
            Aktif
          </span>
        );
      case 'pending':
        return (
          <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
            Menunggu
          </span>
        );
      case 'inactive':
        return (
          <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
            Non-aktif
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  // Render module status for a partner
  const ModuleStatus = ({ moduleId }: { moduleId: string }) => {
    if (!selectedPartner) return null;
    
    const isEnabled = selectedPartner.enabledModules.includes(moduleId);
    const canBeEnabled = isModuleIncludedInPlan(moduleId);
    
    if (editMode) {
      if (canBeEnabled) {
        return (
          <div 
            className={`flex items-center cursor-pointer p-2 rounded ${
              selectedModules.includes(moduleId) 
                ? 'bg-red-100 text-red-600' 
                : 'bg-gray-100 text-gray-600 hover:bg-red-50'
            }`}
            onClick={() => handleModuleToggle(moduleId)}
          >
            {selectedModules.includes(moduleId) ? (
              <>
                <FaCheckCircle className="mr-2" /> Aktif
              </>
            ) : (
              <>
                <FaTimesCircle className="mr-2" /> Non-aktif
              </>
            )}
          </div>
        );
      } else {
        return (
          <div className="flex items-center p-2 rounded bg-gray-100 text-gray-400 opacity-60">
            <FaExclamationTriangle className="mr-2" /> Butuh Upgrade
          </div>
        );
      }
    } else {
      if (isEnabled) {
        return (
          <div className="flex items-center p-2 rounded bg-green-100 text-green-600">
            <FaCheckCircle className="mr-2" /> Aktif
          </div>
        );
      } else if (canBeEnabled) {
        return (
          <div className="flex items-center p-2 rounded bg-yellow-100 text-yellow-600">
            <FaTimesCircle className="mr-2" /> Non-aktif
          </div>
        );
      } else {
        return (
          <div className="flex items-center p-2 rounded bg-gray-100 text-gray-400">
            <FaExclamationTriangle className="mr-2" /> Butuh Upgrade
          </div>
        );
      }
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Manajemen Modul</h1>
          <Link
            href="/partner-admin/dashboard"
            className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm hover:bg-gray-50"
          >
            Kembali ke Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Partners List */}
          <div className="md:col-span-1 bg-white rounded-lg shadow-sm border border-red-100 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold flex items-center">
                <FaStore className="text-red-500 mr-2" />
                Partner Apotek
              </h2>
              <div className="text-sm text-gray-500">
                {partners.length} Partner
              </div>
            </div>

            {/* Search and Filters */}
            <div className="mb-4 space-y-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari partner..."
                  className="w-full border border-gray-300 rounded-md px-3 py-2 pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
              </div>
              <div className="flex space-x-2">
                <select
                  className="border border-gray-300 rounded-md px-2 py-1 text-sm flex-1"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="pending">Menunggu</option>
                  <option value="inactive">Non-aktif</option>
                </select>
                <select
                  className="border border-gray-300 rounded-md px-2 py-1 text-sm flex-1"
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value)}
                >
                  <option value="all">Semua Paket</option>
                  <option value="basic">Basic</option>
                  <option value="pro">Pro</option>
                  <option value="premium">Premium</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
            </div>

            {/* Partners list */}
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {loading ? (
                <div className="flex justify-center items-center h-40">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-red-600"></div>
                </div>
              ) : filteredPartners.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Tidak ada partner yang sesuai dengan filter
                </div>
              ) : (
                filteredPartners.map(partner => (
                  <div
                    key={partner.id}
                    className={`p-3 border rounded-md cursor-pointer hover:bg-red-50 transition-all ${
                      selectedPartner?.id === partner.id ? 'border-red-300 bg-red-50' : 'border-gray-200'
                    }`}
                    onClick={() => handlePartnerSelect(partner)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{partner.name}</h3>
                        <p className="text-sm text-gray-500">{partner.location}</p>
                      </div>
                      <StatusBadge status={partner.status} />
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">
                        {partner.type}
                      </span>
                      {partner.subscription && (
                        <span className="text-xs px-2 py-1 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-full">
                          {partner.subscription.plan.charAt(0).toUpperCase() + partner.subscription.plan.slice(1)}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Modules Management */}
          <div className="md:col-span-2 bg-white rounded-lg shadow-sm border border-red-100 p-6">
            {selectedPartner ? (
              <>
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-lg font-semibold flex items-center">
                      <FaPuzzlePiece className="text-red-500 mr-2" />
                      Modul untuk {selectedPartner.name}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Paket: {selectedPartner.subscription && selectedPartner.subscription.plan ? 
                        `${selectedPartner.subscription.plan.charAt(0).toUpperCase()}${selectedPartner.subscription.plan.slice(1)}` 
                        : 'Tidak ada'}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    {editMode ? (
                      <>
                        <button
                          className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-sm hover:from-red-700 hover:to-orange-600 flex items-center"
                          onClick={handleSaveChanges}
                          disabled={savingChanges}
                        >
                          {savingChanges ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                              Menyimpan...
                            </>
                          ) : (
                            <>
                              <FaSave className="mr-2" /> Simpan Perubahan
                            </>
                          )}
                        </button>
                        <button
                          className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
                          onClick={() => {
                            setEditMode(false);
                            setSelectedModules(selectedPartner.enabledModules);
                          }}
                          disabled={savingChanges}
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          href={`/partner-admin/modules/customize?id=${selectedPartner.id}`}
                          className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 flex items-center text-red-600"
                        >
                          <FaPalette className="mr-2" /> Kustomisasi
                        </Link>
                        <button
                          className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 flex items-center"
                          onClick={() => setEditMode(true)}
                        >
                          <FaEdit className="mr-2" /> Edit Modul
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Success/Error Messages */}
                {errorMessage && (
                  <div className="mb-4 p-3 bg-red-100 text-red-800 rounded-md flex items-center">
                    <FaExclamationTriangle className="mr-2" /> {errorMessage}
                  </div>
                )}
                {successMessage && (
                  <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-md flex items-center">
                    <FaCheckCircle className="mr-2" /> {successMessage}
                  </div>
                )}

                {/* Modules List */}
                <div className="space-y-4">
                  {modules.map(module => (
                    <div
                      key={module.id}
                      className={`p-4 border rounded-md transition-all ${
                        selectedPartner.enabledModules.includes(module.id)
                          ? 'border-red-200 bg-red-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-start">
                        <div className={`rounded-full p-3 mr-3 ${
                          selectedPartner.enabledModules.includes(module.id)
                            ? 'bg-red-100 text-red-500'
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {module.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                            <h3 className="font-medium">{module.name}</h3>
                            <ModuleStatus moduleId={module.id} />
                          </div>
                          <p className="text-sm text-gray-500 mt-1 mb-2">{module.description}</p>
                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                              {module.activePartners} Partner Aktif
                            </span>
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full">
                              Min. Paket: {getRequiredPlan(module.id)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <FaCubes className="text-5xl mb-4 text-gray-300" />
                <p>Pilih partner untuk mengelola modul</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
