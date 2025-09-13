import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  UserPlus, 
  Calendar, 
  Stethoscope, 
  FileText,
  AlertCircle,
  CheckCircle,
  User,
  Bed
} from 'lucide-react';

interface AdmissionData {
  patientId: string;
  patientName: string;
  age: number;
  gender: string;
  diagnosis: string;
  ward: string;
  bedNumber: string;
  admissionType: string;
  referralSource: string;
  referralDoctor: string;
  referralNotes: string;
  paymentMethod: string;
  doctor: string;
  admissionDate: string;
  emergencyContact: string;
  allergies: string;
  currentMedications: string;
}

const AdmissionForm = () => {
  const [formData, setFormData] = useState<AdmissionData>({
    patientId: '',
    patientName: '',
    age: 0,
    gender: '',
    diagnosis: '',
    ward: '',
    bedNumber: '',
    admissionType: '',
    referralSource: '',
    referralDoctor: '',
    referralNotes: '',
    paymentMethod: '',
    doctor: '',
    admissionDate: new Date().toISOString().split('T')[0],
    emergencyContact: '',
    allergies: '',
    currentMedications: ''
  });

  const [step, setStep] = useState(1);

  const wards = [
    { id: 'internal', name: 'Bangsal Penyakit Dalam', available: 8 },
    { id: 'surgery', name: 'Bangsal Bedah', available: 3 },
    { id: 'pediatric', name: 'Bangsal Anak', available: 5 },
    { id: 'maternity', name: 'Bangsal Kebidanan', available: 4 },
    { id: 'icu', name: 'ICU', available: 1 },
    { id: 'iccu', name: 'ICCU', available: 0 }
  ];

  const admissionTypes = [
    { id: 'emergency', name: 'Gawat Darurat', color: 'bg-red-100 text-red-800' },
    { id: 'elective', name: 'Elektif', color: 'bg-blue-100 text-blue-800' },
    { id: 'transfer_ugd', name: 'Transfer dari UGD', color: 'bg-orange-100 text-orange-800' },
    { id: 'referral_poli', name: 'Rujukan dari Poli', color: 'bg-green-100 text-green-800' },
    { id: 'transfer_external', name: 'Transfer RS Lain', color: 'bg-yellow-100 text-yellow-800' }
  ];

  const referralSources = [
    { id: 'ugd', name: 'Unit Gawat Darurat (UGD)', department: 'Emergency' },
    { id: 'poli_umum', name: 'Poliklinik Umum', department: 'General Practice' },
    { id: 'poli_anak', name: 'Poliklinik Anak', department: 'Pediatrics' },
    { id: 'poli_jantung', name: 'Poliklinik Jantung', department: 'Cardiology' },
    { id: 'poli_gigi', name: 'Poliklinik Gigi', department: 'Dentistry' },
    { id: 'external_hospital', name: 'Rumah Sakit Lain', department: 'External' }
  ];

  const referralDoctors = {
    ugd: [
      'Dr. Eko Prasetyo, Sp.Em',
      'Dr. Sari Dewi, Sp.Em',
      'Dr. Ahmad Fauzi, Sp.Em'
    ],
    poli_umum: [
      'Dr. Budi Hartono, Sp.PD',
      'Dr. Ani Susanti, Sp.PD',
      'Dr. Maya Sari, Sp.PD'
    ],
    poli_anak: [
      'Dr. Dedi Kurnia, Sp.A',
      'Dr. Rina Wati, Sp.A',
      'Dr. Fitri Handayani, Sp.A'
    ],
    poli_jantung: [
      'Dr. Ahmad Santoso, Sp.JP',
      'Dr. Dewi Lestari, Sp.JP'
    ],
    poli_gigi: [
      'Dr. Budi Prasetyo, Sp.KG',
      'Dr. Siti Nurhaliza, Sp.KG'
    ],
    external_hospital: [
      'Dr. External Doctor'
    ]
  };

  const paymentMethods = [
    { id: 'bpjs', name: 'BPJS Kesehatan' },
    { id: 'insurance', name: 'Asuransi Swasta' },
    { id: 'cash', name: 'Bayar Tunai' },
    { id: 'company', name: 'Perusahaan' }
  ];

  const handleInputChange = (field: keyof AdmissionData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = () => {
    // Process admission
    console.log('Admission data:', formData);
    alert('Pasien berhasil diadmisi!');
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ID Pasien / No. RM</label>
          <input 
            type="text" 
            className="w-full p-2 border rounded-md"
            value={formData.patientId}
            onChange={(e) => handleInputChange('patientId', e.target.value)}
            placeholder="Masukkan ID pasien"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
          <input 
            type="text" 
            className="w-full p-2 border rounded-md"
            value={formData.patientName}
            onChange={(e) => handleInputChange('patientName', e.target.value)}
            placeholder="Nama lengkap pasien"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Umur</label>
          <input 
            type="number" 
            className="w-full p-2 border rounded-md"
            value={formData.age}
            onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
            placeholder="Tahun"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin</label>
          <select 
            className="w-full p-2 border rounded-md"
            value={formData.gender}
            onChange={(e) => handleInputChange('gender', e.target.value)}
          >
            <option value="">Pilih</option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Admisi</label>
          <input 
            type="date" 
            className="w-full p-2 border rounded-md"
            value={formData.admissionDate}
            onChange={(e) => handleInputChange('admissionDate', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Kontak Darurat</label>
        <input 
          type="text" 
          className="w-full p-2 border rounded-md"
          value={formData.emergencyContact}
          onChange={(e) => handleInputChange('emergencyContact', e.target.value)}
          placeholder="Nama & No. HP kontak darurat"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Admisi</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {admissionTypes.map((type) => (
            <div 
              key={type.id}
              className={`p-3 border rounded-lg cursor-pointer transition-all ${
                formData.admissionType === type.id 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleInputChange('admissionType', type.id)}
            >
              <Badge className={type.color}>
                {type.name}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Referral/Transfer Information */}
      {(formData.admissionType === 'transfer_ugd' || formData.admissionType === 'referral_poli' || formData.admissionType === 'transfer_external') && (
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-800 mb-3">Informasi Rujukan/Transfer</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sumber Rujukan</label>
              <select 
                className="w-full p-2 border rounded-md"
                value={formData.referralSource}
                onChange={(e) => handleInputChange('referralSource', e.target.value)}
              >
                <option value="">Pilih Sumber</option>
                {referralSources.map((source) => (
                  <option key={source.id} value={source.id}>
                    {source.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Dokter Perujuk</label>
              <select 
                className="w-full p-2 border rounded-md"
                value={formData.referralDoctor}
                onChange={(e) => handleInputChange('referralDoctor', e.target.value)}
                disabled={!formData.referralSource}
              >
                <option value="">Pilih Dokter</option>
                {formData.referralSource && referralDoctors[formData.referralSource as keyof typeof referralDoctors]?.map((doctor) => (
                  <option key={doctor} value={doctor}>
                    {doctor}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Rujukan</label>
            <textarea 
              className="w-full p-2 border rounded-md" 
              rows={3}
              value={formData.referralNotes}
              onChange={(e) => handleInputChange('referralNotes', e.target.value)}
              placeholder="Catatan dari dokter perujuk, kondisi pasien, tindakan yang sudah dilakukan, dll."
            />
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis Awal</label>
        <textarea 
          className="w-full p-2 border rounded-md" 
          rows={3}
          value={formData.diagnosis}
          onChange={(e) => handleInputChange('diagnosis', e.target.value)}
          placeholder="Diagnosis atau keluhan utama"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Dokter Penanggung Jawab</label>
        <select 
          className="w-full p-2 border rounded-md"
          value={formData.doctor}
          onChange={(e) => handleInputChange('doctor', e.target.value)}
        >
          <option value="">Pilih Dokter</option>
          <option value="Dr. Budi Hartono, Sp.PD">Dr. Budi Hartono, Sp.PD</option>
          <option value="Dr. Ani Susanti, Sp.PD">Dr. Ani Susanti, Sp.PD</option>
          <option value="Dr. Dedi Kurnia, Sp.B">Dr. Dedi Kurnia, Sp.B</option>
          <option value="Dr. Eko Prasetyo, Sp.An">Dr. Eko Prasetyo, Sp.An</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Alergi</label>
          <textarea 
            className="w-full p-2 border rounded-md" 
            rows={2}
            value={formData.allergies}
            onChange={(e) => handleInputChange('allergies', e.target.value)}
            placeholder="Riwayat alergi (jika ada)"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Obat Saat Ini</label>
          <textarea 
            className="w-full p-2 border rounded-md" 
            rows={2}
            value={formData.currentMedications}
            onChange={(e) => handleInputChange('currentMedications', e.target.value)}
            placeholder="Obat yang sedang dikonsumsi"
          />
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Bangsal</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {wards.map((ward) => (
            <div 
              key={ward.id}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                formData.ward === ward.id 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : ward.available === 0 
                    ? 'bg-gray-100 cursor-not-allowed opacity-50'
                    : 'hover:bg-gray-50'
              }`}
              onClick={() => ward.available > 0 && handleInputChange('ward', ward.id)}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">{ward.name}</h4>
                <Bed className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Bed tersedia:</span>
                <Badge className={ward.available > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {ward.available}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Bed</label>
        <input 
          type="text" 
          className="w-full p-2 border rounded-md"
          value={formData.bedNumber}
          onChange={(e) => handleInputChange('bedNumber', e.target.value)}
          placeholder="Contoh: A-15, ICU-3"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {paymentMethods.map((method) => (
            <div 
              key={method.id}
              className={`p-3 border rounded-lg cursor-pointer transition-all ${
                formData.paymentMethod === method.id 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleInputChange('paymentMethod', method.id)}
            >
              <p className="text-sm font-medium text-center">{method.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        {[1, 2, 3].map((stepNum) => (
          <div key={stepNum} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= stepNum 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>
              {step > stepNum ? <CheckCircle className="w-4 h-4" /> : stepNum}
            </div>
            {stepNum < 3 && (
              <div className={`w-16 h-1 mx-2 ${
                step > stepNum ? 'bg-blue-600' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserPlus className="w-5 h-5 mr-2" />
            Admisi Pasien Rawat Inap
            <Badge className="ml-2 bg-blue-100 text-blue-800">
              Step {step} of 3
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}

          <div className="flex justify-between mt-8 pt-6 border-t">
            <Button 
              variant="outline" 
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
            >
              Sebelumnya
            </Button>
            
            {step < 3 ? (
              <Button 
                onClick={() => setStep(Math.min(3, step + 1))}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Selanjutnya
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Selesai Admisi
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Summary Preview */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Ringkasan Admisi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p><strong>Pasien:</strong> {formData.patientName}</p>
                <p><strong>ID:</strong> {formData.patientId}</p>
                <p><strong>Umur:</strong> {formData.age} tahun</p>
                <p><strong>Jenis Admisi:</strong> {admissionTypes.find(t => t.id === formData.admissionType)?.name}</p>
                {formData.referralSource && (
                  <>
                    <p><strong>Sumber Rujukan:</strong> {referralSources.find(s => s.id === formData.referralSource)?.name}</p>
                    <p><strong>Dokter Perujuk:</strong> {formData.referralDoctor}</p>
                  </>
                )}
                <p><strong>Diagnosis:</strong> {formData.diagnosis}</p>
              </div>
              <div>
                <p><strong>Bangsal:</strong> {wards.find(w => w.id === formData.ward)?.name}</p>
                <p><strong>Bed:</strong> {formData.bedNumber}</p>
                <p><strong>Dokter:</strong> {formData.doctor}</p>
                <p><strong>Pembayaran:</strong> {paymentMethods.find(p => p.id === formData.paymentMethod)?.name}</p>
                {formData.referralNotes && (
                  <div className="mt-2">
                    <p><strong>Catatan Rujukan:</strong></p>
                    <p className="text-gray-600 text-xs mt-1">{formData.referralNotes}</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdmissionForm;
