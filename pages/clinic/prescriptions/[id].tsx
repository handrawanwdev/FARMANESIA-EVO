import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { 
  ArrowLeftIcon, 
  PrinterIcon, 
  PencilIcon, 
  TrashIcon, 
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  BeakerIcon,
  BellIcon,
  ReceiptPercentIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';

// Format tanggal
function formatDate(dateString: string): string {
  const options: Intl.DateTimeFormatOptions = { 
    day: '2-digit', 
    month: 'long', 
    year: 'numeric' 
  };
  return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Format waktu
function formatDateTime(dateTimeString: string): string {
  const options: Intl.DateTimeFormatOptions = { 
    day: '2-digit', 
    month: 'long', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(dateTimeString).toLocaleString('id-ID', options);
}

export default function PrescriptionDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { data: session, status } = useSession();
  
  const [prescription, setPrescription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [stockProcessing, setStockProcessing] = useState(false);
  const [notificationProcessing, setNotificationProcessing] = useState(false);
  const [invoiceProcessing, setInvoiceProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  
  // Handler untuk hapus resep
  const handleDelete = async () => {
    if (!id || !session) return;
    
    try {
      setDeleteLoading(true);
      
      const response = await fetch(`/api/clinic/prescriptions/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Error deleting prescription: ${response.status}`);
      }
      
      // Redirect ke halaman daftar resep
      router.push(`/clinic/prescriptions`);
    } catch (err) {
      console.error('Failed to delete prescription:', err);
      setError('Gagal menghapus resep. Silakan coba lagi.');
      setDeleteModalOpen(false);
    } finally {
      setDeleteLoading(false);
    }
  };
  
  // Handler untuk update status dispensing
  const handleUpdateDispensingStatus = async (newStatus: string) => {
    if (!id || !session) return;
    
    try {
      setUpdateLoading(true);
      setError(null);
      
      const response = await fetch(`/api/clinic/prescriptions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dispensingStatus: newStatus
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error updating prescription status: ${response.status}`);
      }
      
      const data = await response.json();
      setPrescription(data);
    } catch (err) {
      console.error('Failed to update prescription status:', err);
      setError('Gagal memperbarui status peracikan. Silakan coba lagi.');
    } finally {
      setUpdateLoading(false);
    }
  };
  
  // Handler untuk update status resep
  const handleUpdateStatus = async (newStatus: string) => {
    if (!id || !session) return;
    
    try {
      setUpdateLoading(true);
      setError(null);
      
      const response = await fetch(`/api/clinic/prescriptions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error updating prescription status: ${response.status}`);
      }
      
      const data = await response.json();
      setPrescription(data);
    } catch (err) {
      console.error('Failed to update prescription status:', err);
      setError('Gagal memperbarui status resep. Silakan coba lagi.');
    } finally {
      setUpdateLoading(false);
    }
  };
  
  // Handler untuk memproses stok obat (reserve atau commit)
  const handleProcessStock = async (action: 'reserve' | 'commit') => {
    if (!id || !session) return;
    
    try {
      setStockProcessing(true);
      setError(null);
      
      const response = await fetch('/api/inventory/transactions/prescription-processing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prescriptionId: id,
          action
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        if (data.outOfStockItems && data.outOfStockItems.length > 0) {
          setError(`Stok tidak cukup untuk: ${data.outOfStockItems.map((item: any) => item.drugName).join(', ')}`);
        } else {
          throw new Error(data.message || `Error processing stock: ${response.status}`);
        }
        return;
      }
      
      // Perbarui data resep
      if (data.updatedPrescription) {
        setPrescription(prev => ({
          ...prev,
          dispensingStatus: data.updatedPrescription.dispensingStatus
        }));
      } else {
        // Reload data resep
        fetchPrescription();
      }
      
      setSuccessMessage(action === 'reserve' 
        ? 'Peracikan dimulai. Stok obat telah direservasi.' 
        : 'Peracikan selesai. Stok obat telah diperbarui.');
      
      // Clear success message setelah 5 detik
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
      
    } catch (err) {
      console.error(`Failed to process stock (${action}):`, err);
      setError(`Gagal memproses stok untuk ${action === 'reserve' ? 'memulai' : 'menyelesaikan'} peracikan. Silakan coba lagi.`);
    } finally {
      setStockProcessing(false);
    }
  };
  
  // Handler untuk membuat invoice
  const handleCreateInvoice = async () => {
    if (!id || !session) return;
    
    try {
      setInvoiceProcessing(true);
      setError(null);
      
      const response = await fetch('/api/pos/transactions/prescription-invoice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prescriptionId: id
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `Error creating invoice: ${response.status}`);
      }
      
      setSuccessMessage('Invoice berhasil dibuat untuk resep ini.');
      
      // Redirect ke halaman invoice jika ada
      if (data.redirectToCashier) {
        setTimeout(() => {
          router.push(data.redirectToCashier);
        }, 1500);
      } else {
        // Reload data resep
        fetchPrescription();
      }
      
    } catch (err) {
      console.error('Failed to create invoice:', err);
      setError('Gagal membuat invoice. Silakan coba lagi.');
    } finally {
      setInvoiceProcessing(false);
    }
  };
  
  // Handler untuk mengirim notifikasi WhatsApp
  const handleSendNotification = async () => {
    if (!id || !session) return;
    
    try {
      setNotificationProcessing(true);
      setError(null);
      
      const response = await fetch('/api/notifications/whatsapp/prescription-ready', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prescriptionId: id,
          customMessage: customMessage.trim() || undefined
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `Error sending notification: ${response.status}`);
      }
      
      setSuccessMessage('Notifikasi WhatsApp berhasil dikirim ke pasien.');
      setNotificationModalOpen(false);
      setCustomMessage('');
      
      // Clear success message setelah 5 detik
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
      
    } catch (err) {
      console.error('Failed to send notification:', err);
      setError('Gagal mengirim notifikasi WhatsApp. Silakan coba lagi.');
      setNotificationModalOpen(false);
    } finally {
      setNotificationProcessing(false);
    }
  };
  
  // Fungsi untuk mengambil data resep dari API
  const fetchPrescription = async () => {
    if (!id || !session) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/clinic/prescriptions/${id}`);
      
      if (!response.ok) {
        throw new Error(`Error fetching prescription: ${response.status}`);
      }
      
      const data = await response.json();
      setPrescription(data);
    } catch (err) {
      console.error('Failed to fetch prescription:', err);
      setError('Gagal memuat data resep. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };
  
  // Fetch data resep
  useEffect(() => {
    async function fetchPrescription() {
      if (!id || !session) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/clinic/prescriptions/${id}`);
        
        if (!response.ok) {
          throw new Error(`Error fetching prescription: ${response.status}`);
        }
        
        const data = await response.json();
        setPrescription(data);
      } catch (err) {
        console.error('Failed to fetch prescription:', err);
        setError('Gagal memuat data resep. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchPrescription();
  }, [id, session]);
  
  // Cek apakah loading
  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  // Cek jika tidak terautentikasi
  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }
  
  return (
    <>
      <Head>
        <title>Detail Resep | FARMANESIA-EVO</title>
      </Head>
      
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          {/* Header */}
          <div className="md:flex md:items-center md:justify-between mb-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center">
                <button
                  onClick={() => router.back()}
                  className="mr-4 p-2 rounded-full bg-white shadow-sm hover:bg-gray-50"
                >
                  <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
                </button>
                <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                  Detail Resep Obat
                </h2>
              </div>
              {prescription && (
                <p className="mt-1 text-sm text-gray-500">
                  Tanggal Resep: {formatDate(prescription.prescriptionDate)} - Pasien: {prescription.patientName}
                </p>
              )}
            </div>
            
            {prescription && (
              <div className="mt-4 flex md:mt-0 md:ml-4 space-x-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                >
                  <PrinterIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" />
                  Cetak
                </button>
                
                {session?.user.role === 'PHARMACIST' && prescription.dispensingStatus === 'PENDING' && (
                  <button
                    type="button"
                    disabled={updateLoading || stockProcessing}
                    onClick={() => handleProcessStock('reserve')}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {stockProcessing ? (
                      <>
                        <LoadingSpinner size="small" />
                        <span className="ml-2">Memproses...</span>
                      </>
                    ) : (
                      <>
                        <BeakerIcon className="-ml-1 mr-2 h-5 w-5" />
                        Mulai Peracikan
                      </>
                    )}
                  </button>
                )}
                
                {session?.user.role === 'PHARMACIST' && prescription.dispensingStatus === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    disabled={updateLoading || stockProcessing}
                    onClick={() => handleProcessStock('commit')}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {stockProcessing ? (
                      <>
                        <LoadingSpinner size="small" />
                        <span className="ml-2">Memproses...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircleIcon className="-ml-1 mr-2 h-5 w-5" />
                        Selesai Peracikan
                      </>
                    )}
                  </button>
                )}
                
                {(session?.user.role === 'PHARMACIST' || session?.user.role === 'ADMIN' || session?.user.role === 'CASHIER') && 
                 prescription.dispensingStatus === 'COMPLETED' && 
                 !prescription.billingStatus && (
                  <button
                    type="button"
                    disabled={invoiceProcessing}
                    onClick={handleCreateInvoice}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {invoiceProcessing ? (
                      <>
                        <LoadingSpinner size="small" />
                        <span className="ml-2">Memproses...</span>
                      </>
                    ) : (
                      <>
                        <ReceiptPercentIcon className="-ml-1 mr-2 h-5 w-5" />
                        Buat Invoice
                      </>
                    )}
                  </button>
                )}
                
                {(session?.user.role === 'PHARMACIST' || session?.user.role === 'ADMIN' || session?.user.role === 'NURSE') && 
                 prescription.dispensingStatus === 'COMPLETED' && (
                  <button
                    type="button"
                    disabled={notificationProcessing}
                    onClick={() => setNotificationModalOpen(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {notificationProcessing ? (
                      <>
                        <LoadingSpinner size="small" /> 
                        <span className="ml-2">Mengirim...</span>
                      </>
                    ) : (
                      <>
                        <BellIcon className="-ml-1 mr-2 h-5 w-5" />
                        Kirim Notifikasi
                      </>
                    )}
                  </button>
                )}
                
                {(session?.user.role === 'DOCTOR' || session?.user.role === 'ADMIN') && prescription.status === 'ACTIVE' && (
                  <button
                    type="button"
                    disabled={updateLoading}
                    onClick={() => handleUpdateStatus('INACTIVE')}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    <XCircleIcon className="-ml-1 mr-2 h-5 w-5" />
                    Nonaktifkan Resep
                  </button>
                )}
                
                {(session?.user.role === 'DOCTOR' || session?.user.role === 'ADMIN') && prescription.status === 'INACTIVE' && (
                  <button
                    type="button"
                    disabled={updateLoading}
                    onClick={() => handleUpdateStatus('ACTIVE')}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    <CheckCircleIcon className="-ml-1 mr-2 h-5 w-5" />
                    Aktifkan Resep
                  </button>
                )}
                
                {(session?.user.role === 'DOCTOR' || session?.user.role === 'ADMIN') && prescription.dispensingStatus === 'PENDING' && (
                  <>
                    <Link
                      href={`/clinic/prescriptions/edit/${id}`}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                    >
                      <PencilIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" />
                      Edit
                    </Link>
                    
                    <button
                      type="button"
                      onClick={() => setDeleteModalOpen(true)}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                    >
                      <TrashIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" />
                      Hapus
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          
          {/* Content */}
          {error && (
            <ErrorDisplay message={error} />
          )}
          
          {successMessage && (
            <div className="rounded-md bg-green-50 p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <CheckCircleIcon className="h-5 w-5 text-green-400" aria-hidden="true" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    {successMessage}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {!loading && prescription && (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg print:shadow-none">
              {/* Status Badge */}
              <div className="px-4 py-5 sm:px-6 bg-orange-50 border-b border-orange-100 flex justify-between items-center">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Informasi Resep
                </h3>
                <div className="flex space-x-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                    ${prescription.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                  >
                    {prescription.status === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                    ${prescription.dispensingStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 
                      prescription.dispensingStatus === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' : 
                      'bg-green-100 text-green-800'}`}
                  >
                    {prescription.dispensingStatus === 'PENDING' ? (
                      <>
                        <ClockIcon className="mr-1 h-3 w-3" /> Menunggu Peracikan
                      </>
                    ) : prescription.dispensingStatus === 'IN_PROGRESS' ? (
                      <>
                        <BeakerIcon className="mr-1 h-3 w-3" /> Sedang Diracik
                      </>
                    ) : (
                      <>
                        <CheckCircleIcon className="mr-1 h-3 w-3" /> Sudah Diracik
                      </>
                    )}
                  </span>
                  {prescription.billingStatus && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      <ReceiptPercentIcon className="mr-1 h-3 w-3" /> 
                      {prescription.billingStatus === 'INVOICED' ? 'Sudah Dibuatkan Invoice' : 'Menunggu Pembayaran'}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Informasi Pasien */}
              <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
                <h3 className="text-base leading-6 font-medium text-gray-900">
                  Informasi Pasien
                </h3>
              </div>
              <div className="border-t border-gray-200">
                <dl>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Nama Lengkap</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{prescription.patientName}</dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">NIK</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{prescription.patientNik}</dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Tanggal Lahir</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {prescription.patientBirthdate ? formatDate(prescription.patientBirthdate) : '-'}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Jenis Kelamin</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {prescription.patientGender === 'MALE' ? 'Laki-laki' : 
                       prescription.patientGender === 'FEMALE' ? 'Perempuan' : '-'}
                    </dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Alamat</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{prescription.patientAddress || '-'}</dd>
                  </div>
                </dl>
              </div>
              
              {/* Informasi Dokter & Rekam Medis */}
              <div className="px-4 py-5 sm:px-6 bg-gray-50 border-t border-b border-gray-200">
                <h3 className="text-base leading-6 font-medium text-gray-900">
                  Informasi Dokter & Rekam Medis
                </h3>
              </div>
              <div className="border-t border-gray-200">
                <dl>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Dokter</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{prescription.doctorName}</dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Tanggal Resep</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{formatDate(prescription.prescriptionDate)}</dd>
                  </div>
                  {prescription.medicalRecordId && prescription.medicalRecordInfo && (
                    <>
                      <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Rekam Medis Terkait</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          <Link href={`/clinic/medical-records/${prescription.medicalRecordId}`} className="text-orange-600 hover:text-orange-900">
                            {prescription.medicalRecordId} ({formatDate(prescription.medicalRecordInfo.recordDate)})
                          </Link>
                        </dd>
                      </div>
                      <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Diagnosis</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          {prescription.medicalRecordInfo.diagnosis}
                          {prescription.medicalRecordInfo.icd10Code && (
                            <span className="ml-2 text-gray-500">({prescription.medicalRecordInfo.icd10Code})</span>
                          )}
                        </dd>
                      </div>
                    </>
                  )}
                </dl>
              </div>
              
              {/* Daftar Obat */}
              <div className="px-4 py-5 sm:px-6 bg-gray-50 border-t border-b border-gray-200">
                <h3 className="text-base leading-6 font-medium text-gray-900">
                  Daftar Obat
                </h3>
              </div>
              <div className="border-t border-gray-200">
                <div className="overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Nama Obat
                        </th>
                        <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Bentuk
                        </th>
                        <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Dosis
                        </th>
                        <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Jumlah
                        </th>
                        <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Instruksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {prescription.items.map((item: any, index: number) => (
                        <tr key={index}>
                          <td className="px-3 py-4 text-sm text-gray-900">
                            {item.drugName}
                          </td>
                          <td className="px-3 py-4 text-sm text-gray-500">
                            {item.form}
                          </td>
                          <td className="px-3 py-4 text-sm text-gray-900">
                            {item.dosage}
                          </td>
                          <td className="px-3 py-4 text-sm text-gray-900">
                            {item.quantity}
                          </td>
                          <td className="px-3 py-4 text-sm text-gray-900">
                            <div>{item.instructions}</div>
                            {item.notes && (
                              <div className="text-xs text-gray-500 mt-1 italic">{item.notes}</div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {/* Catatan */}
              <div className="px-4 py-5 sm:px-6 bg-gray-50 border-t border-b border-gray-200">
                <h3 className="text-base leading-6 font-medium text-gray-900">
                  Catatan Tambahan
                </h3>
              </div>
              <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                <p className="text-sm text-gray-900 whitespace-pre-line">
                  {prescription.notes || 'Tidak ada catatan tambahan.'}
                </p>
              </div>
              
              {/* Metadata */}
              <div className="border-t border-gray-200 px-4 py-3 bg-gray-50 text-xs text-gray-500">
                <div className="flex justify-between">
                  <div>
                    Dibuat oleh: {prescription.createdBy} pada {formatDateTime(prescription.createdAt)}
                  </div>
                  {prescription.updatedAt && (
                    <div>
                      Diperbarui oleh: {prescription.updatedBy} pada {formatDateTime(prescription.updatedAt)}
                    </div>
                  )}
                </div>
                {prescription.isLive === false && (
                  <div className="mt-1 italic">
                    Data ini berasal dari mock data dan tidak tersimpan di database.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Konfirmasi Modal */}
      {deleteModalOpen && (
        <div className="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="sm:flex sm:items-start">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                  <TrashIcon className="h-6 w-6 text-red-600" aria-hidden="true" />
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                    Hapus Resep
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Apakah Anda yakin ingin menghapus resep ini? Data yang dihapus tidak dapat dikembalikan.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleDelete}
                  disabled={deleteLoading}
                >
                  {deleteLoading ? (
                    <>
                      <LoadingSpinner size="small" /> 
                      <span className="ml-2">Menghapus...</span>
                    </>
                  ) : 'Hapus'}
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:mt-0 sm:w-auto sm:text-sm"
                  onClick={() => setDeleteModalOpen(false)}
                  disabled={deleteLoading}
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Modal Kirim Notifikasi WhatsApp */}
      {notificationModalOpen && (
        <div className="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="sm:flex sm:items-start">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 sm:mx-0 sm:h-10 sm:w-10">
                  <BellIcon className="h-6 w-6 text-yellow-600" aria-hidden="true" />
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                    Kirim Notifikasi WhatsApp
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Kirim notifikasi WhatsApp ke pasien bahwa resep sudah siap diambil.
                    </p>
                    
                    <div className="mt-4">
                      <label htmlFor="customMessage" className="block text-sm font-medium text-gray-700">
                        Pesan Tambahan (opsional)
                      </label>
                      <div className="mt-1">
                        <textarea
                          id="customMessage"
                          name="customMessage"
                          rows={4}
                          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder="Contoh: Mohon bawa kartu identitas saat pengambilan obat."
                          value={customMessage}
                          onChange={(e) => setCustomMessage(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-yellow-600 text-base font-medium text-white hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleSendNotification}
                  disabled={notificationProcessing}
                >
                  {notificationProcessing ? (
                    <>
                      <LoadingSpinner size="small" /> 
                      <span className="ml-2">Mengirim...</span>
                    </>
                  ) : 'Kirim Notifikasi'}
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:mt-0 sm:w-auto sm:text-sm"
                  onClick={() => setNotificationModalOpen(false)}
                  disabled={notificationProcessing}
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
