import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { ArrowLeftIcon, PrinterIcon, PencilIcon, TrashIcon, DocumentPlusIcon } from '@heroicons/react/24/outline';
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

export default function MedicalRecordDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { data: session, status } = useSession();
  
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  // Fetch data rekam medis
  useEffect(() => {
    async function fetchMedicalRecord() {
      if (!id || !session) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/clinic/medical-records/${id}`);
        
        if (!response.ok) {
          throw new Error(`Error fetching medical record: ${response.status}`);
        }
        
        const data = await response.json();
        setRecord(data);
      } catch (err) {
        console.error('Failed to fetch medical record:', err);
        setError('Gagal memuat data rekam medis. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchMedicalRecord();
  }, [id, session]);
  
  // Handler untuk hapus rekam medis
  const handleDelete = async () => {
    if (!id || !session) return;
    
    try {
      setDeleteLoading(true);
      
      const response = await fetch(`/api/clinic/medical-records/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Error deleting medical record: ${response.status}`);
      }
      
      // Redirect ke halaman pasien
      router.push(`/clinic/patients?tab=records&patientId=${record.patientId}`);
    } catch (err) {
      console.error('Failed to delete medical record:', err);
      setError('Gagal menghapus rekam medis. Silakan coba lagi.');
      setDeleteModalOpen(false);
    } finally {
      setDeleteLoading(false);
    }
  };
  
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
        <title>Detail Rekam Medis | FARMANESIA-EVO</title>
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
                  Detail Rekam Medis
                </h2>
              </div>
              {record && (
                <p className="mt-1 text-sm text-gray-500">
                  Tanggal Pemeriksaan: {formatDate(record.recordDate)} - Pasien: {record.patientName}
                </p>
              )}
            </div>
            
            {record && (
              <div className="mt-4 flex md:mt-0 md:ml-4 space-x-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                >
                  <PrinterIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" />
                  Cetak
                </button>
                
                <Link
                  href={`/clinic/prescriptions/new?medicalRecordId=${id}&patientId=${record.patientId}`}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                >
                  <DocumentPlusIcon className="-ml-1 mr-2 h-5 w-5" />
                  Buat Resep
                </Link>
                
                <Link
                  href={`/clinic/medical-records/edit/${id}`}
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
              </div>
            )}
          </div>
          
          {/* Content */}
          {error && (
            <ErrorDisplay message={error} />
          )}
          
          {!loading && record && (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg print:shadow-none">
              {/* Informasi Pasien */}
              <div className="px-4 py-5 sm:px-6 bg-orange-50 border-b border-orange-100">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Informasi Pasien
                </h3>
              </div>
              <div className="border-t border-gray-200">
                <dl>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Nama Lengkap</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{record.patientName}</dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">NIK</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{record.patientNik}</dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Tanggal Lahir</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {record.patientBirthdate ? formatDate(record.patientBirthdate) : '-'}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Jenis Kelamin</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {record.patientGender === 'MALE' ? 'Laki-laki' : 
                       record.patientGender === 'FEMALE' ? 'Perempuan' : '-'}
                    </dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Alamat</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{record.patientAddress || '-'}</dd>
                  </div>
                </dl>
              </div>
              
              {/* Tanda Vital */}
              <div className="px-4 py-5 sm:px-6 bg-orange-50 border-t border-b border-orange-100">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Tanda Vital
                </h3>
              </div>
              <div className="border-t border-gray-200">
                <dl className="grid grid-cols-1 md:grid-cols-2">
                  <div className="bg-white px-4 py-5 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Tekanan Darah</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {record.vitalSigns?.bloodPressure ? 
                       `${record.vitalSigns.bloodPressure.systolic}/${record.vitalSigns.bloodPressure.diastolic} mmHg` : 
                       '-'}
                    </dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Denyut Jantung</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {record.vitalSigns?.heartRate ? `${record.vitalSigns.heartRate} bpm` : '-'}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Laju Pernapasan</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {record.vitalSigns?.respiratoryRate ? `${record.vitalSigns.respiratoryRate} /min` : '-'}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Suhu Badan</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {record.vitalSigns?.temperature ? `${record.vitalSigns.temperature} °C` : '-'}
                    </dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Saturasi Oksigen</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {record.vitalSigns?.oxygenSaturation ? `${record.vitalSigns.oxygenSaturation}%` : '-'}
                    </dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Berat Badan</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {record.vitalSigns?.weight ? `${record.vitalSigns.weight} kg` : '-'}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Tinggi Badan</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {record.vitalSigns?.height ? `${record.vitalSigns.height} cm` : '-'}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">BMI</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {record.vitalSigns?.bmi ? 
                       `${record.vitalSigns.bmi} (${
                         parseFloat(record.vitalSigns.bmi) < 18.5 ? 'Berat badan kurang' :
                         parseFloat(record.vitalSigns.bmi) < 25 ? 'Berat badan normal' :
                         parseFloat(record.vitalSigns.bmi) < 30 ? 'Berat badan berlebih' :
                         'Obesitas'
                       })` : 
                       '-'}
                    </dd>
                  </div>
                </dl>
              </div>
              
              {/* Informasi Pemeriksaan */}
              <div className="px-4 py-5 sm:px-6 bg-orange-50 border-t border-b border-orange-100">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Informasi Pemeriksaan
                </h3>
              </div>
              <div className="border-t border-gray-200">
                <dl>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Dokter Pemeriksa</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{record.doctorName}</dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Tanggal Pemeriksaan</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{formatDate(record.recordDate)}</dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Keluhan/Gejala</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 whitespace-pre-line">{record.symptoms}</dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Diagnosis</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{record.diagnosis}</dd>
                  </div>
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Kode ICD-10</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {record.icd10Code ? (
                        <span>
                          <span className="font-medium">{record.icd10Code}</span>
                          {record.icd10Description && <span> - {record.icd10Description}</span>}
                        </span>
                      ) : '-'}
                    </dd>
                  </div>
                  
                  {/* Prosedur/Tindakan */}
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Prosedur/Tindakan</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                      {record.procedures && record.procedures.length > 0 ? (
                        <ul className="border border-gray-200 rounded-md divide-y divide-gray-200">
                          {record.procedures.map((procedure: any, index: number) => (
                            <li key={index} className="pl-3 pr-4 py-3 flex items-start justify-between text-sm">
                              <div className="w-0 flex-1 flex flex-col">
                                <span className="font-medium truncate">{procedure.code}</span>
                                <span className="text-gray-500">{procedure.description}</span>
                                {procedure.notes && (
                                  <span className="text-gray-500 italic mt-1">{procedure.notes}</span>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : '-'}
                    </dd>
                  </div>
                  
                  <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Catatan</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 whitespace-pre-line">{record.notes || '-'}</dd>
                  </div>
                </dl>
              </div>
              
              {/* Metadata */}
              <div className="border-t border-gray-200 px-4 py-3 bg-gray-50 text-xs text-gray-500">
                <div className="flex justify-between">
                  <div>
                    Dibuat oleh: {record.createdBy} pada {formatDateTime(record.createdAt)}
                  </div>
                  {record.updatedAt && (
                    <div>
                      Diperbarui oleh: {record.updatedBy} pada {formatDateTime(record.updatedAt)}
                    </div>
                  )}
                </div>
                {record.isLive === false && (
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
                    Hapus Rekam Medis
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Apakah Anda yakin ingin menghapus rekam medis ini? Data yang dihapus tidak dapat dikembalikan.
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
    </>
  );
}
