import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';
import PharmacyAnalytics from '@/components/partner-admin/PharmacyAnalytics';
import PharmacyCreditRating from '@/components/partner-admin/PharmacyCreditRating';
import { 
  FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendarAlt, 
  FaStore, FaArrowLeft, FaEdit, FaDesktop, FaTabletAlt, FaMobileAlt,
  FaCheckCircle, FaTimesCircle, FaExclamationTriangle, FaFileAlt,
  FaChartLine, FaMoneyBillWave, FaCreditCard
} from 'react-icons/fa';

const PartnerTypeBadge = ({ type }) => {
  const getTypeStyle = () => {
    switch(type) {
      case 'pusat': 
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'cabang': 
        return 'bg-green-100 text-green-800 border-green-200';
      case 'franchise': 
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'mitra': 
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default: 
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  return (
    <span className={`text-xs px-2 py-1 rounded-full border ${getTypeStyle()}`}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  );
};

const StatusIndicator = ({ status }) => {
  const getStatusStyle = () => {
    switch(status) {
      case 'active': 
        return 'text-green-500';
      case 'pending': 
        return 'text-yellow-500';
      case 'suspended': 
        return 'text-red-500';
      case 'inactive': 
        return 'text-gray-500';
      default: 
        return 'text-gray-500';
    }
  };
  
  const getStatusIcon = () => {
    switch(status) {
      case 'active': 
        return <FaCheckCircle className="mr-1" />;
      case 'pending': 
        return <FaExclamationTriangle className="mr-1" />;
      case 'suspended': 
        return <FaTimesCircle className="mr-1" />;
      case 'inactive': 
        return <FaTimesCircle className="mr-1" />;
      default: 
        return <FaCheckCircle className="mr-1" />;
    }
  };
  
  return (
    <div className={`flex items-center ${getStatusStyle()}`}>
      {getStatusIcon()}
      <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
    </div>
  );
};

const PartnerDetailPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [partner, setPartner] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  
  useEffect(() => {
    if (id) {
      const fetchPartnerDetails = async () => {
        setIsLoading(true);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock partner data
        const mockPartnerData = {
          id: id,
          name: 'Apotek Sehat Selalu',
          type: 'pusat',
          status: 'active',
          location: 'Jakarta Pusat',
          address: 'Jl. Kebon Sirih No. 123, Jakarta Pusat',
          ownerName: 'Budi Santoso',
          contactPerson: 'Dewi Maulida',
          phone: '081234567890',
          email: 'info@apoteksehatselalu.co.id',
          joinDate: '12 Jan 2025',
          lastActive: '01 May 2025',
          subscriptionPlan: 'Premium',
          subscriptionStatus: 'active',
          subscriptionExpiry: '12 Jan 2026',
          branches: [
            { id: 2, name: 'Apotek Sehat Selalu - Cabang Kemayoran', location: 'Jakarta Pusat', status: 'active' },
            { id: 7, name: 'Apotek Sehat Selalu - Cabang Menteng', location: 'Jakarta Pusat', status: 'active' },
            { id: 12, name: 'Apotek Sehat Selalu - Cabang Cikini', location: 'Jakarta Pusat', status: 'pending' }
          ],
          modules: [
            { name: 'Inventory Management', status: 'active', lastUsed: '01 May 2025' },
            { name: 'POS System', status: 'active', lastUsed: '01 May 2025' },
            { name: 'Purchase Management', status: 'active', lastUsed: '29 Apr 2025' },
            { name: 'Financial Reporting', status: 'active', lastUsed: '28 Apr 2025' },
            { name: 'Customer Management', status: 'active', lastUsed: '27 Apr 2025' }
          ],
          deviceUsage: {
            desktop: 68,
            tablet: 12,
            mobile: 20
          },
          documents: [
            { name: 'Surat Izin Apotek', status: 'verified', expiryDate: '15 Jan 2027' },
            { name: 'SIPA Apoteker', status: 'verified', expiryDate: '10 Feb 2027' },
            { name: 'NPWP', status: 'verified', expiryDate: null },
            { name: 'Surat Domisili', status: 'pending', expiryDate: null }
          ],
          customizations: {
            theme: 'Farma Red (Default)',
            logo: 'Custom',
            modules: 'Standard',
            reports: 'Custom'
          }
        };
        
        setPartner(mockPartnerData);
        setIsLoading(false);
      };
      
      fetchPartnerDetails();
    }
  }, [id]);
  
  const renderTab = () => {
    switch(activeTab) {
      case 'overview':
        return (
          <div className="mt-6">
            <PharmacyAnalytics pharmacyId={id} />
          </div>
        );
      case 'financial':
        return (
          <div className="mt-6">
            <PharmacyCreditRating pharmacyId={id} />
          </div>
        );
      case 'branches':
        return (
          <div className="mt-6 bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Cabang ({partner?.branches?.length || 0})</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Daftar cabang untuk partner ini</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Cabang</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lokasi</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {partner?.branches?.map((branch) => (
                    <tr key={branch.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{branch.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{branch.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusIndicator status={branch.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <Link href={`/partner-admin/branches/${branch.id}`} className="text-blue-600 hover:text-blue-800">
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'modules':
        return (
          <div className="mt-6 bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Modul ({partner?.modules?.length || 0})</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Modul yang aktif untuk partner ini</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Modul</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Terakhir Dipakai</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {partner?.modules?.map((module, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{module.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusIndicator status={module.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{module.lastUsed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'documents':
        return (
          <div className="mt-6 bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Dokumen ({partner?.documents?.length || 0})</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Dokumen legal dan perizinan</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Dokumen</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Berakhir</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {partner?.documents?.map((doc, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FaFileAlt className="text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900">{doc.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusIndicator status={doc.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {doc.expiryDate || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button className="text-blue-600 hover:text-blue-800">
                          Lihat
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'customization':
        return (
          <div className="mt-6 bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Kustomisasi</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Pengaturan kustom untuk aplikasi partner</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-md p-4">
                  <div className="text-sm font-medium text-gray-500">Tema</div>
                  <div className="mt-1 text-base font-medium">{partner?.customizations?.theme}</div>
                </div>
                <div className="border border-gray-200 rounded-md p-4">
                  <div className="text-sm font-medium text-gray-500">Logo</div>
                  <div className="mt-1 text-base font-medium">{partner?.customizations?.logo}</div>
                </div>
                <div className="border border-gray-200 rounded-md p-4">
                  <div className="text-sm font-medium text-gray-500">Modules</div>
                  <div className="mt-1 text-base font-medium">{partner?.customizations?.modules}</div>
                </div>
                <div className="border border-gray-200 rounded-md p-4">
                  <div className="text-sm font-medium text-gray-500">Reports</div>
                  <div className="mt-1 text-base font-medium">{partner?.customizations?.reports}</div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 flex items-center">
                  <FaEdit className="mr-2" /> Edit Kustomisasi
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return <div>Tab tidak tersedia</div>;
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
  
  if (!partner) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-800">Partner tidak ditemukan</h2>
          <p className="mt-2 text-gray-600">Data partner dengan ID {id} tidak dapat ditemukan.</p>
          <Link href="/partner-admin/partners" className="mt-4 inline-block text-red-600 hover:text-red-800">
            &larr; Kembali ke daftar partner
          </Link>
        </div>
      </AdminLayout>
    );
  }
  
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Back Button */}
        <Link href="/partner-admin/partners" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
          <FaArrowLeft className="mr-2" /> Kembali ke daftar partner
        </Link>
        
        {/* Partner Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="flex items-center">
              <div className="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center text-red-500 mr-4">
                <FaStore className="h-8 w-8" />
              </div>
              <div>
                <div className="flex items-center space-x-3">
                  <h1 className="text-2xl font-bold">{partner.name}</h1>
                  <PartnerTypeBadge type={partner.type} />
                </div>
                <div className="flex items-center mt-1 text-gray-500">
                  <FaMapMarkerAlt className="mr-1" />
                  <span>{partner.location}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 md:mt-0 md:ml-4 flex items-center space-x-3">
              <StatusIndicator status={partner.status} />
              <div className="ml-4">
                <Link 
                  href={`/partner-admin/partners/edit/${partner.id}`}
                  className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 flex items-center"
                >
                  <FaEdit className="mr-2" /> Edit Partner
                </Link>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <div className="border-l-4 border-indigo-500 bg-indigo-50 p-4 rounded-r-md">
              <div className="text-sm text-gray-500 flex items-center">
                <FaUser className="mr-2 text-indigo-500" /> Pemilik
              </div>
              <div className="mt-1 font-medium">{partner.ownerName}</div>
            </div>
            <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded-r-md">
              <div className="text-sm text-gray-500 flex items-center">
                <FaPhone className="mr-2 text-green-500" /> Telepon
              </div>
              <div className="mt-1 font-medium">{partner.phone}</div>
            </div>
            <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r-md">
              <div className="text-sm text-gray-500 flex items-center">
                <FaEnvelope className="mr-2 text-blue-500" /> Email
              </div>
              <div className="mt-1 font-medium">{partner.email}</div>
            </div>
            <div className="border-l-4 border-amber-500 bg-amber-50 p-4 rounded-r-md">
              <div className="text-sm text-gray-500 flex items-center">
                <FaCalendarAlt className="mr-2 text-amber-500" /> Bergabung
              </div>
              <div className="mt-1 font-medium">{partner.joinDate}</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="text-sm text-gray-500 mb-1">Subscription Plan</div>
              <div className="text-lg font-semibold">{partner.subscriptionPlan}</div>
              <div className={`text-sm mt-1 ${partner.subscriptionStatus === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                {partner.subscriptionStatus === 'active' ? 'Active' : 'Inactive'} - Exp: {partner.subscriptionExpiry}
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="text-sm text-gray-500 mb-1">Jumlah Cabang</div>
              <div className="text-lg font-semibold">{partner.branches.length}</div>
              <div className="text-sm mt-1 text-gray-500">
                {partner.branches.filter(b => b.status === 'active').length} aktif
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="text-sm text-gray-500 mb-1">Penggunaan Device</div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center text-blue-600">
                  <FaDesktop className="mr-1" /> 
                  <span className="text-sm">{partner.deviceUsage.desktop}%</span>
                </div>
                <div className="flex items-center text-green-600">
                  <FaTabletAlt className="mr-1" /> 
                  <span className="text-sm">{partner.deviceUsage.tablet}%</span>
                </div>
                <div className="flex items-center text-orange-600">
                  <FaMobileAlt className="mr-1" /> 
                  <span className="text-sm">{partner.deviceUsage.mobile}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('financial')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'financial'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Keuangan
            </button>
            <button
              onClick={() => setActiveTab('branches')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'branches'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Cabang ({partner.branches.length})
            </button>
            <button
              onClick={() => setActiveTab('modules')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'modules'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Modul ({partner.modules.length})
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'documents'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Dokumen ({partner.documents.length})
            </button>
            <button
              onClick={() => setActiveTab('customization')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'customization'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Kustomisasi
            </button>
          </nav>
        </div>
        
        {/* Tab Content */}
        {renderTab()}
      </div>
    </AdminLayout>
  );
};

export default PartnerDetailPage;
