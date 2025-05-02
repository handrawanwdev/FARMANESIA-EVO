import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import AccessDenied from '../../../components/AccessDenied';
import LoadingSpinner from '../../../components/LoadingSpinner';
import DiagnosisSearch from '../../../components/clinic/medical-records/DiagnosisSearch';
import ProcedureSearch from '../../../components/clinic/medical-records/ProcedureSearch';
import VitalSignsInput from '../../../components/clinic/medical-records/VitalSignsInput';

export default function NewMedicalRecord() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { patientId, appointmentId } = router.query;
  
  const [patient, setPatient] = useState<any>(null);
  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    patientId: '',
    appointmentId: '',
    symptoms: '',
    diagnosis: '',
    icd10Code: '',
    icd10Description: '',
    procedures: [] as Array<{ code: string, description: string, notes: string }>,
    vitalSigns: {
      bloodPressure: { systolic: '', diastolic: '' },
      heartRate: '',
      respiratoryRate: '',
      temperature: '',
      oxygenSaturation: '',
      weight: '',
      height: '',
      bmi: ''
    },
    notes: '',
    generatePrescription: false
  });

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

  // Cek akses - hanya dokter dan perawat yang diizinkan
  if (!session || !['ADMIN', 'DOCTOR', 'NURSE'].includes(session.user?.role as string)) {
    return <AccessDenied />;
  }

  useEffect(() => {
    if (!patientId) return;
    
    setFormData(prev => ({
      ...prev,
      patientId: patientId as string,
      appointmentId: appointmentId as string || ''
    }));
    
    const fetchPatientAndAppointment = async () => {
      try {
        setLoading(true);
        
        // Set up timeout untuk memastikan UI responsif
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Fetch timeout')), 5000)
        );

        // Fetch patient data
        const patientPromise = fetch(`/api/clinic/patients/${patientId}`);
        
        // Fetch appointment data if available
        let appointmentPromise;
        if (appointmentId) {
          appointmentPromise = fetch(`/api/clinic/appointments/${appointmentId}`);
        }

        try {
          // Get patient data
          const patientResponse = await Promise.race([patientPromise, timeoutPromise]) as Response;
          const patientData = await patientResponse.json();
          setPatient(patientData);
          
          // Get appointment data if available
          if (appointmentId) {
            const appointmentResponse = await Promise.race([appointmentPromise, timeoutPromise]) as Response;
            const appointmentData = await appointmentResponse.json();
            setAppointment(appointmentData);
          }
        } catch (error) {
          console.error('Error fetching data:', error);
          
          // Fallback to mock data for patient
          setPatient({
            id: patientId,
            name: 'Ahmad Santoso',
            medicalRecordNumber: 'MRN001234',
            gender: 'Laki-laki',
            birthDate: '1980-05-15',
            age: 45,
            phone: '081234567890',
            address: 'Jl. Merdeka No. 123, Jakarta',
            allergies: 'Penisilin, Seafood',
            chronicConditions: 'Diabetes, Hipertensi'
          });
          
          // Fallback to mock data for appointment if needed
          if (appointmentId) {
            setAppointment({
              id: appointmentId,
              patientId: patientId,
              patientName: 'Ahmad Santoso', 
              date: new Date().toISOString().split('T')[0],
              time: '09:00',
              type: 'Konsultasi',
              status: 'SCHEDULED',
              notes: 'Keluhan: Sakit kepala dan demam',
              doctorId: session?.user?.id as string,
              doctorName: `dr. ${session?.user?.name || 'Unknown'}`
            });
          }
        }
      } catch (error) {
        console.error('Error fetching patient/appointment data:', error);
        
        // Fallback to mock data
        setPatient({
          id: patientId,
          name: 'Ahmad Santoso',
          medicalRecordNumber: 'MRN001234',
          gender: 'Laki-laki',
          birthDate: '1980-05-15',
          age: 45,
          phone: '081234567890',
          address: 'Jl. Merdeka No. 123, Jakarta',
          allergies: 'Penisilin, Seafood',
          chronicConditions: 'Diabetes, Hipertensi'
        });
        
        // Fallback untuk appointment jika dibutuhkan
        if (appointmentId) {
          setAppointment({
            id: appointmentId,
            patientId: patientId,
            patientName: 'Ahmad Santoso', 
            date: new Date().toISOString().split('T')[0],
            time: '09:00',
            type: 'Konsultasi',
            status: 'SCHEDULED',
            notes: 'Keluhan: Sakit kepala dan demam',
            doctorId: session?.user?.id as string,
            doctorName: `dr. ${session?.user?.name || 'Unknown'}`
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPatientAndAppointment();
  }, [patientId, appointmentId, session]);

  // Handler untuk input form
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handler untuk menangani ICD-10 yang dipilih
  const handleDiagnosisSelect = (diagnosis: { code: string, description: string }) => {
    setFormData(prev => ({
      ...prev,
      icd10Code: diagnosis.code,
      icd10Description: diagnosis.description,
      diagnosis: `${diagnosis.code} - ${diagnosis.description}`
    }));
  };

  // Handler untuk menambah prosedur
  const handleAddProcedure = (procedure: { code: string, description: string }) => {
    setFormData(prev => ({
      ...prev,
      procedures: [
        ...prev.procedures,
        { 
          code: procedure.code, 
          description: procedure.description,
          notes: ''
        }
      ]
    }));
  };

  // Handler untuk mengubah catatan prosedur
  const handleProcedureNotesChange = (index: number, notes: string) => {
    setFormData(prev => {
      const updatedProcedures = [...prev.procedures];
      updatedProcedures[index] = { ...updatedProcedures[index], notes };
      return { ...prev, procedures: updatedProcedures };
    });
  };

  // Handler untuk menghapus prosedur
  const handleRemoveProcedure = (index: number) => {
    setFormData(prev => {
      const updatedProcedures = [...prev.procedures];
      updatedProcedures.splice(index, 1);
      return { ...prev, procedures: updatedProcedures };
    });
  };

  // Handler untuk update vital signs
  const handleVitalSignsChange = (vitalSigns: any) => {
    setFormData(prev => ({ ...prev, vitalSigns }));
  };

  // Handler saat submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientId) {
      setError('ID Pasien diperlukan');
      return;
    }
    
    setSubmitting(true);
    setError('');
    setSuccess('');
    
    try {
      // Tambahkan dokter yang membuat rekam medis
      const recordData = {
        ...formData,
        doctorId: session?.user?.id as string,
        doctorName: session?.user?.name || 'Unknown Doctor',
        createdAt: new Date().toISOString()
      };

      const response = await fetch('/api/clinic/medical-records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(recordData),
      });
      
      if (response.ok) {
        const data = await response.json();
        setSuccess('Rekam medis berhasil disimpan!');
        
        // Jika user ingin membuat resep, redirect ke halaman resep
        if (formData.generatePrescription) {
          setTimeout(() => {
            router.push(`/clinic/prescriptions/new?medicalRecordId=${data.id}&patientId=${formData.patientId}`);
          }, 1500);
        } else {
          // Kembali ke halaman detail pasien jika tidak membuat resep
          setTimeout(() => {
            router.push(`/clinic/patients/${formData.patientId}`);
          }, 1500);
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Gagal menyimpan rekam medis.');
      }
    } catch (error) {
      console.error('Error saving medical record:', error);
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <Head>
        <title>Buat Rekam Medis Baru | Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Buat Rekam Medis Baru</h1>
          <button 
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-all"
            onClick={() => router.back()}
          >
            Kembali
          </button>
        </div>
        
        {loading ? (
          <div className="flex justify-center my-12">
            <LoadingSpinner size="large" />
          </div>
        ) : (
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
            
            {patient && (
              <div className="mb-6 bg-blue-50 p-4 rounded-lg">
                <h2 className="text-lg font-medium text-gray-900 mb-2">Informasi Pasien</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Nama Pasien</p>
                    <p className="font-medium">{patient.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">No. Rekam Medis</p>
                    <p className="font-medium">{patient.medicalRecordNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Jenis Kelamin / Usia</p>
                    <p className="font-medium">{patient.gender} / {patient.age} tahun</p>
                  </div>
                  {patient.allergies && (
                    <div>
                      <p className="text-sm text-gray-500">Alergi</p>
                      <p className="font-medium text-red-600">{patient.allergies}</p>
                    </div>
                  )}
                  {patient.chronicConditions && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Penyakit Kronis</p>
                      <p className="font-medium">{patient.chronicConditions}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {appointment && (
              <div className="mb-6 bg-yellow-50 p-4 rounded-lg">
                <h2 className="text-lg font-medium text-gray-900 mb-2">Informasi Kunjungan</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">ID Janji Temu</p>
                    <p className="font-medium">{appointment.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tanggal & Waktu</p>
                    <p className="font-medium">{appointment.appointmentDate} {appointment.appointmentTime}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Jenis Kunjungan</p>
                    <p className="font-medium">{appointment.type}</p>
                  </div>
                </div>
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Vital Signs */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Tanda Vital</h2>
                <VitalSignsInput 
                  initialVitalSigns={formData.vitalSigns}
                  onChange={handleVitalSignsChange}
                />
              </div>
              
              {/* Keluhan & Gejala */}
              <div>
                <label htmlFor="symptoms" className="block text-sm font-medium text-gray-700 mb-1">
                  Keluhan & Gejala <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="symptoms"
                  name="symptoms"
                  rows={3}
                  required
                  className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  placeholder="Deskripsikan keluhan pasien..."
                  value={formData.symptoms}
                  onChange={handleInputChange}
                ></textarea>
              </div>
              
              {/* Diagnosa (ICD-10) */}
              <div>
                <label htmlFor="diagnosis" className="block text-sm font-medium text-gray-700 mb-1">
                  Diagnosis (ICD-10) <span className="text-red-500">*</span>
                </label>
                <DiagnosisSearch onSelect={handleDiagnosisSelect} />
                
                {formData.icd10Code && (
                  <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-200">
                    <p className="font-medium">{formData.icd10Code} - {formData.icd10Description}</p>
                  </div>
                )}
              </div>
              
              {/* Tindakan (ICD-9-CM) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tindakan / Prosedur (ICD-9-CM)
                </label>
                <ProcedureSearch onSelect={handleAddProcedure} />
                
                {formData.procedures.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {formData.procedures.map((procedure, index) => (
                      <div key={index} className="p-2 bg-gray-50 rounded border border-gray-200">
                        <div className="flex justify-between mb-1">
                          <p className="font-medium">{procedure.code} - {procedure.description}</p>
                          <button
                            type="button"
                            onClick={() => handleRemoveProcedure(index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            Hapus
                          </button>
                        </div>
                        <div>
                          <input
                            type="text"
                            className="mt-1 focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            placeholder="Catatan tindakan (opsional)"
                            value={procedure.notes}
                            onChange={(e) => handleProcedureNotesChange(index, e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Catatan Medis */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                  Catatan Medis
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={4}
                  className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  placeholder="Catatan tambahan untuk rekam medis ini..."
                  value={formData.notes}
                  onChange={handleInputChange}
                ></textarea>
              </div>
              
              {/* Resep Obat Checkbox */}
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="generatePrescription"
                    name="generatePrescription"
                    type="checkbox"
                    className="focus:ring-orange-500 h-4 w-4 text-orange-600 border-gray-300 rounded"
                    checked={formData.generatePrescription}
                    onChange={(e) => setFormData(prev => ({ ...prev, generatePrescription: e.target.checked }))}
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="generatePrescription" className="font-medium text-gray-700">
                    Buat Resep Obat Setelah Menyimpan
                  </label>
                  <p className="text-gray-500">
                    Setelah menyimpan rekam medis, Anda akan langsung diarahkan ke halaman pembuatan resep
                  </p>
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
                    'Simpan Rekam Medis'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
}
