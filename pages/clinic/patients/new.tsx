import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import AccessDenied from '@/components/AccessDenied';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function NewPatient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    nik: '',
    bpjsNumber: '',
    gender: '',
    birthDate: '',
    address: '',
    phone: '',
    email: '',
    bloodType: '',
    allergies: '',
    chronicConditions: ''
  });
  
  const [formErrors, setFormErrors] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Validasi NIK
  const [validatingNik, setValidatingNik] = useState(false);
  const [nikValidated, setNikValidated] = useState(false);
  const [nikStatus, setNikStatus] = useState<'VALID' | 'INVALID' | 'UNKNOWN'>('UNKNOWN');
  
  // Validasi BPJS
  const [validatingBpjs, setValidatingBpjs] = useState(false);
  const [bpjsValidated, setBpjsValidated] = useState(false);
  const [bpjsStatus, setBpjsStatus] = useState<'ACTIVE' | 'INACTIVE' | 'UNKNOWN'>('UNKNOWN');
  const [bpjsInfo, setBpjsInfo] = useState<any>(null);

  // Cek loading status
  if (status === 'loading') {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-screen">
          <LoadingSpinner size="large" />
        </div>
      </Layout>
    );
  }

  // Cek akses - hanya role yang diizinkan
  if (!session || !['ADMIN', 'RECEPTIONIST', 'NURSE', 'CLINICIAN'].includes(session.user.role)) {
    return <AccessDenied />;
  }

  // Handler untuk mengubah input form
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Reset error untuk field ini
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Reset validasi NIK jika NIK diubah
    if (name === 'nik' && nikValidated) {
      setNikValidated(false);
      setNikStatus('UNKNOWN');
    }
    
    // Reset validasi BPJS jika BPJS diubah
    if (name === 'bpjsNumber' && bpjsValidated) {
      setBpjsValidated(false);
      setBpjsStatus('UNKNOWN');
      setBpjsInfo(null);
    }
  };

  // Validasi NIK
  const validateNik = async () => {
    if (!formData.nik || formData.nik.length !== 16) {
      setFormErrors(prev => ({ 
        ...prev, 
        nik: 'NIK harus 16 digit'
      }));
      return;
    }
    
    setValidatingNik(true);
    
    try {
      const response = await fetch(`/api/clinic/patients/verify-nik?nik=${formData.nik}`);
      const data = await response.json();
      
      setNikValidated(true);
      setNikStatus(data.isValid ? 'VALID' : 'INVALID');
      
      // Auto-fill data dari validasi NIK jika tersedia
      if (data.isValid && data.patientData) {
        const { gender, birthDate, address } = data.patientData;
        
        setFormData(prev => ({
          ...prev,
          gender: gender || prev.gender,
          birthDate: birthDate || prev.birthDate,
          address: address || prev.address
        }));
      }
    } catch (error) {
      console.error('Error validating NIK:', error);
      setNikValidated(true);
      setNikStatus('UNKNOWN');
    } finally {
      setValidatingNik(false);
    }
  };

  // Validasi BPJS
  const validateBpjs = async () => {
    if (!formData.bpjsNumber) {
      setFormErrors(prev => ({ 
        ...prev, 
        bpjsNumber: 'Nomor BPJS diperlukan untuk validasi'
      }));
      return;
    }
    
    setValidatingBpjs(true);
    
    try {
      const response = await fetch(`/api/clinic/patients/verify-bpjs?bpjsNumber=${formData.bpjsNumber}`);
      const data = await response.json();
      
      setBpjsValidated(true);
      setBpjsStatus(data.isActive ? 'ACTIVE' : 'INACTIVE');
      setBpjsInfo(data.bpjsInfo || null);
      
      // Auto-fill data dari validasi BPJS jika tersedia
      if (data.isActive && data.bpjsInfo) {
        const { name, nik, birthDate, address } = data.bpjsInfo;
        
        setFormData(prev => ({
          ...prev,
          name: name || prev.name,
          nik: nik || prev.nik,
          birthDate: birthDate || prev.birthDate,
          address: address || prev.address
        }));
        
        // Update NIK status jika terisi dari BPJS
        if (nik && nik !== prev.nik) {
          setNikValidated(false);
          setNikStatus('UNKNOWN');
        }
      }
    } catch (error) {
      console.error('Error validating BPJS:', error);
      setBpjsValidated(true);
      setBpjsStatus('UNKNOWN');
    } finally {
      setValidatingBpjs(false);
    }
  };

  // Validasi form sebelum submit
  const validateForm = () => {
    const errors: any = {};
    
    if (!formData.name.trim()) errors.name = 'Nama pasien wajib diisi';
    if (!formData.gender) errors.gender = 'Jenis kelamin wajib dipilih';
    if (!formData.birthDate) errors.birthDate = 'Tanggal lahir wajib diisi';
    if (!formData.phone.trim()) errors.phone = 'Nomor telepon wajib diisi';
    
    if (formData.nik && formData.nik.length !== 16) {
      errors.nik = 'NIK harus 16 digit';
    }
    
    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      errors.email = 'Format email tidak valid';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handler untuk submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await fetch('/api/clinic/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        const data = await response.json();
        setSuccess('Data pasien berhasil disimpan!');
        
        // Reset form setelah sukses
        setTimeout(() => {
          // Redirect ke detail pasien atau daftar pasien
          router.push(`/clinic/patients/${data.id}`);
        }, 2000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Gagal menyimpan data pasien. Silakan coba lagi.');
      }
    } catch (error) {
      console.error('Error saving patient data:', error);
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <Head>
        <title>Tambah Pasien Baru | Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Tambah Pasien Baru</h1>
          <button 
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-all"
            onClick={() => router.back()}
          >
            Kembali
          </button>
        </div>
        
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
              <div className="flex">
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
          
          {success && (
            <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-6">
              <div className="flex">
                <div className="ml-3">
                  <p className="text-sm text-green-700">{success}</p>
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Data Identitas Pasien */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Identitas Pasien</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Nama lengkap pasien"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                    Jenis Kelamin <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value="">-- Pilih Jenis Kelamin --</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                  {formErrors.gender && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.gender}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="birthDate" className="block text-sm font-medium text-gray-700 mb-1">
                    Tanggal Lahir <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="birthDate"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                  {formErrors.birthDate && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.birthDate}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="bloodType" className="block text-sm font-medium text-gray-700 mb-1">
                    Golongan Darah
                  </label>
                  <select
                    id="bloodType"
                    name="bloodType"
                    value={formData.bloodType}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value="">-- Pilih Golongan Darah --</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="AB">AB</option>
                    <option value="O">O</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                    Alamat
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    value={formData.address}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Alamat lengkap pasien"
                  ></textarea>
                </div>
              </div>
            </div>
            
            {/* Dokumen Identitas & Validasi */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Dokumen Identitas & Validasi</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="nik" className="block text-sm font-medium text-gray-700 mb-1">
                    NIK
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      id="nik"
                      name="nik"
                      value={formData.nik}
                      onChange={handleChange}
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-l-md"
                      placeholder="16 digit NIK"
                      maxLength={16}
                    />
                    <button
                      type="button"
                      onClick={validateNik}
                      disabled={validatingNik || !formData.nik || formData.nik.length !== 16}
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-r-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      {validatingNik ? (
                        <>
                          <LoadingSpinner size="small" />
                          <span className="ml-2">Validasi...</span>
                        </>
                      ) : (
                        'Validasi'
                      )}
                    </button>
                  </div>
                  {formErrors.nik && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.nik}</p>
                  )}
                  {nikValidated && (
                    <div className={`mt-1 text-sm ${
                      nikStatus === 'VALID' ? 'text-green-600' : 
                      nikStatus === 'INVALID' ? 'text-red-600' : 'text-yellow-600'
                    }`}>
                      {nikStatus === 'VALID' ? 'NIK valid dan terverifikasi' : 
                       nikStatus === 'INVALID' ? 'NIK tidak valid' : 
                       'Status NIK tidak dapat diverifikasi'}
                    </div>
                  )}
                </div>
                
                <div>
                  <label htmlFor="bpjsNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    Nomor BPJS
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      id="bpjsNumber"
                      name="bpjsNumber"
                      value={formData.bpjsNumber}
                      onChange={handleChange}
                      className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-l-md"
                      placeholder="Nomor kartu BPJS"
                    />
                    <button
                      type="button"
                      onClick={validateBpjs}
                      disabled={validatingBpjs || !formData.bpjsNumber}
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-r-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      {validatingBpjs ? (
                        <>
                          <LoadingSpinner size="small" />
                          <span className="ml-2">Validasi...</span>
                        </>
                      ) : (
                        'Validasi'
                      )}
                    </button>
                  </div>
                  {formErrors.bpjsNumber && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.bpjsNumber}</p>
                  )}
                  {bpjsValidated && (
                    <div className={`mt-1 text-sm ${
                      bpjsStatus === 'ACTIVE' ? 'text-green-600' : 
                      bpjsStatus === 'INACTIVE' ? 'text-red-600' : 'text-yellow-600'
                    }`}>
                      {bpjsStatus === 'ACTIVE' ? 'BPJS aktif dan terverifikasi' : 
                       bpjsStatus === 'INACTIVE' ? 'BPJS tidak aktif' : 
                       'Status BPJS tidak dapat diverifikasi'}
                    </div>
                  )}
                  {bpjsInfo && bpjsStatus === 'ACTIVE' && (
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-100 rounded-md text-xs">
                      <p><strong>Nama:</strong> {bpjsInfo.name}</p>
                      <p><strong>Kelas:</strong> {bpjsInfo.class}</p>
                      <p><strong>Faskes:</strong> {bpjsInfo.healthFacility}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Kontak */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Informasi Kontak</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    Nomor Telepon <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Format: 08xxxxxxxxxx"
                  />
                  {formErrors.phone && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.phone}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="email@contoh.com"
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Informasi Medis */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Informasi Medis</h2>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                <div>
                  <label htmlFor="allergies" className="block text-sm font-medium text-gray-700 mb-1">
                    Riwayat Alergi
                  </label>
                  <textarea
                    id="allergies"
                    name="allergies"
                    rows={2}
                    value={formData.allergies}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Alergi obat, makanan, dll."
                  ></textarea>
                </div>
                
                <div>
                  <label htmlFor="chronicConditions" className="block text-sm font-medium text-gray-700 mb-1">
                    Penyakit Kronis
                  </label>
                  <textarea
                    id="chronicConditions"
                    name="chronicConditions"
                    rows={2}
                    value={formData.chronicConditions}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Penyakit jantung, diabetes, hipertensi, dll."
                  ></textarea>
                </div>
              </div>
            </div>
            
            {/* Tombol Submit */}
            <div className="flex justify-end">
              <button
                type="button"
                className="mr-3 inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                onClick={() => router.back()}
                disabled={submitting}
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span className="ml-2">Menyimpan...</span>
                  </>
                ) : (
                  'Simpan Data Pasien'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
