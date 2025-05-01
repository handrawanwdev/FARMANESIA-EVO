import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { PlusIcon, XCircleIcon, ArrowLeftIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';
import DrugSearch from '@/components/pharmacy/DrugSearch';

export default function NewPrescription() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { patientId, medicalRecordId } = router.query;
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const [patientData, setPatientData] = useState<any>(null);
  const [medicalRecordData, setMedicalRecordData] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    notes: '',
    items: [] as any[]
  });
  
  // Fetch data pasien dan rekam medis jika ada
  useEffect(() => {
    async function fetchData() {
      if (!session) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // Fetch data pasien
        if (patientId) {
          const patientResponse = await fetch(`/api/clinic/patients/${patientId}`);
          if (!patientResponse.ok) {
            throw new Error(`Error fetching patient data: ${patientResponse.status}`);
          }
          const patientResult = await patientResponse.json();
          setPatientData(patientResult);
        }
        
        // Fetch data rekam medis jika ada
        if (medicalRecordId) {
          const recordResponse = await fetch(`/api/clinic/medical-records/${medicalRecordId}`);
          if (!recordResponse.ok) {
            console.warn(`Couldn't fetch medical record: ${recordResponse.status}`);
            // Continue without medical record data
          } else {
            const recordResult = await recordResponse.json();
            setMedicalRecordData(recordResult);
            
            // Pre-fill notes dari rekam medis jika ada
            if (recordResult.diagnosis) {
              setFormData(prev => ({
                ...prev,
                notes: `Diagnosa: ${recordResult.diagnosis}${recordResult.icd10Code ? ` (${recordResult.icd10Code})` : ''}\n${prev.notes}`
              }));
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch data:', err);
        setError('Gagal memuat data pasien atau rekam medis. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, [patientId, medicalRecordId, session]);
  
  // Handle perubahan pada form
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle tambah item obat
  const handleAddDrug = (drug: any) => {
    // Cek jika obat sudah ada di daftar
    const existingItemIndex = formData.items.findIndex(item => item.drugId === drug.id);
    
    if (existingItemIndex >= 0) {
      // Update quantity jika obat sudah ada
      const updatedItems = [...formData.items];
      updatedItems[existingItemIndex].quantity += 1;
      
      setFormData(prev => ({
        ...prev,
        items: updatedItems
      }));
    } else {
      // Tambahkan obat baru ke daftar
      const newItem = {
        drugId: drug.id,
        drugName: drug.name,
        form: drug.form,
        dosage: '',
        quantity: 1,
        instructions: '',
        notes: ''
      };
      
      setFormData(prev => ({
        ...prev,
        items: [...prev.items, newItem]
      }));
    }
  };
  
  // Handle perubahan pada item obat
  const handleItemChange = (index: number, field: string, value: string | number) => {
    const updatedItems = [...formData.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value
    };
    
    setFormData(prev => ({
      ...prev,
      items: updatedItems
    }));
  };
  
  // Handle hapus item obat
  const handleRemoveItem = (index: number) => {
    const updatedItems = formData.items.filter((_, i) => i !== index);
    
    setFormData(prev => ({
      ...prev,
      items: updatedItems
    }));
  };
  
  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session || !patientId) {
      setError('Data pasien tidak lengkap. Silakan coba lagi.');
      return;
    }
    
    if (formData.items.length === 0) {
      setError('Resep harus berisi minimal 1 obat.');
      return;
    }
    
    // Validasi setiap item obat
    let isItemValid = true;
    formData.items.forEach((item, index) => {
      if (!item.dosage || !item.quantity || !item.instructions) {
        setError(`Item obat #${index + 1} (${item.drugName}) tidak lengkap. Silakan isi dosis, jumlah, dan instruksi.`);
        isItemValid = false;
      }
    });
    
    if (!isItemValid) return;
    
    try {
      setSubmitting(true);
      setError(null);
      
      const response = await fetch('/api/clinic/prescriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patientId,
          medicalRecordId: medicalRecordId || undefined,
          notes: formData.notes,
          items: formData.items
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error creating prescription: ${response.status}`);
      }
      
      const result = await response.json();
      
      setSuccessMessage('Resep berhasil disimpan.');
      
      // Redirect ke halaman detail resep
      setTimeout(() => {
        router.push(`/clinic/prescriptions/${result.id}`);
      }, 1500);
    } catch (err) {
      console.error('Failed to submit prescription:', err);
      setError('Gagal menyimpan resep. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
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
  
  // Cek jika tidak ada ID pasien
  if (!patientId) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorDisplay message="ID pasien tidak tersedia. Silakan pilih pasien terlebih dahulu." />
          <div className="mt-4">
            <Link href="/clinic/patients" className="text-orange-600 hover:text-orange-800">
              Kembali ke daftar pasien
            </Link>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <Head>
        <title>Buat Resep Baru | FARMANESIA-EVO</title>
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
                  Buat Resep Obat
                </h2>
              </div>
              {patientData && (
                <p className="mt-1 text-sm text-gray-500">
                  Pasien: {patientData.name} {patientData.nik ? `- NIK: ${patientData.nik}` : ''}
                </p>
              )}
              {medicalRecordData && (
                <p className="mt-1 text-sm text-gray-500">
                  Terkait Rekam Medis: {medicalRecordData.recordDate} - Diagnosa: {medicalRecordData.diagnosis || 'N/A'}
                </p>
              )}
            </div>
          </div>
          
          {/* Content */}
          {error && (
            <ErrorDisplay message={error} />
          )}
          
          {successMessage && (
            <div className="rounded-md bg-green-50 p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    {successMessage}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 bg-orange-50 border-b border-orange-100">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Informasi Resep
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Isi informasi resep obat untuk pasien.
                </p>
              </div>
              
              <div className="px-4 py-5 sm:p-6">
                {/* Tambah Obat */}
                <div className="mb-6">
                  <label htmlFor="drugSearch" className="block text-sm font-medium text-gray-700 mb-1">
                    Cari dan Tambahkan Obat
                  </label>
                  <DrugSearch onSelect={handleAddDrug} prescriptionOnly={false} />
                </div>
                
                {/* Daftar Obat */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Daftar Obat dalam Resep</h4>
                  
                  {formData.items.length === 0 ? (
                    <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md">
                      Belum ada obat yang ditambahkan. Gunakan pencarian di atas untuk menambahkan obat.
                    </div>
                  ) : (
                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                      <table className="min-w-full divide-y divide-gray-300">
                        <thead className="bg-gray-50">
                          <tr>
                            <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Nama Obat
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
                            <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Catatan
                            </th>
                            <th scope="col" className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {formData.items.map((item, index) => (
                            <tr key={index}>
                              <td className="px-3 py-4 whitespace-nowrap text-sm">
                                <div className="font-medium text-gray-900">{item.drugName}</div>
                                <div className="text-gray-500">{item.form}</div>
                              </td>
                              <td className="px-3 py-4 whitespace-nowrap text-sm">
                                <input
                                  type="text"
                                  className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-24 sm:text-sm border-gray-300 rounded-md"
                                  placeholder="3x1"
                                  value={item.dosage}
                                  onChange={(e) => handleItemChange(index, 'dosage', e.target.value)}
                                  required
                                />
                              </td>
                              <td className="px-3 py-4 whitespace-nowrap text-sm">
                                <input
                                  type="number"
                                  className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-20 sm:text-sm border-gray-300 rounded-md"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                                  required
                                />
                              </td>
                              <td className="px-3 py-4 whitespace-nowrap text-sm">
                                <input
                                  type="text"
                                  className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                  placeholder="Diminum setelah makan"
                                  value={item.instructions}
                                  onChange={(e) => handleItemChange(index, 'instructions', e.target.value)}
                                  required
                                />
                              </td>
                              <td className="px-3 py-4 whitespace-nowrap text-sm">
                                <input
                                  type="text"
                                  className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                  placeholder="Catatan tambahan"
                                  value={item.notes}
                                  onChange={(e) => handleItemChange(index, 'notes', e.target.value)}
                                />
                              </td>
                              <td className="px-3 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(index)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  <XCircleIcon className="h-5 w-5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                
                {/* Catatan Tambahan */}
                <div className="mb-6">
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                    Catatan Tambahan
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={4}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Catatan tambahan untuk resep obat ini..."
                    value={formData.notes}
                    onChange={handleInputChange}
                  ></textarea>
                </div>
                
                {/* Bantuan Dosage Format */}
                <div className="rounded-md bg-blue-50 p-4 mb-6">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <QuestionMarkCircleIcon className="h-5 w-5 text-blue-400" aria-hidden="true" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-blue-800">Format Dosis</h3>
                      <div className="mt-2 text-sm text-blue-700">
                        <p>
                          Format dosis yang umum digunakan:
                        </p>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>3x1 - tiga kali sehari, satu tablet/kapsul setiap kali minum</li>
                          <li>2x1 - dua kali sehari, satu tablet/kapsul setiap kali minum</li>
                          <li>1x1 - satu kali sehari, satu tablet/kapsul</li>
                          <li>1x2 - satu kali sehari, dua tablet/kapsul</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="px-4 py-3 bg-gray-50 text-right sm:px-6">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 mr-3"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || formData.items.length === 0}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <LoadingSpinner size="small" /> 
                      <span className="ml-2">Menyimpan...</span>
                    </>
                  ) : 'Simpan Resep'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
