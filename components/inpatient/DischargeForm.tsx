import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  UserMinus, 
  FileText, 
  Calendar, 
  Stethoscope,
  CheckCircle,
  AlertCircle,
  Clock,
  Printer,
  Download,
  User
} from 'lucide-react';

interface DischargeData {
  patientId: string;
  patientName: string;
  admissionDate: string;
  dischargeDate: string;
  lengthOfStay: number;
  finalDiagnosis: string;
  dischargeCondition: string;
  dischargeType: string;
  followUpInstructions: string;
  medications: string;
  restrictions: string;
  nextAppointment: string;
  dischargedBy: string;
  notes: string;
}

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  bedNumber: string;
  admissionDate: string;
  diagnosis: string;
  doctor: string;
  condition: string;
}

const DischargeForm = () => {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [dischargeData, setDischargeData] = useState<DischargeData>({
    patientId: '',
    patientName: '',
    admissionDate: '',
    dischargeDate: new Date().toISOString().split('T')[0],
    lengthOfStay: 0,
    finalDiagnosis: '',
    dischargeCondition: '',
    dischargeType: '',
    followUpInstructions: '',
    medications: '',
    restrictions: '',
    nextAppointment: '',
    dischargedBy: '',
    notes: ''
  });

  const [step, setStep] = useState(1);

  // Mock patients ready for discharge
  const patientsReadyForDischarge: Patient[] = [
    {
      id: 'P001',
      name: 'Ahmad Santoso',
      age: 45,
      gender: 'L',
      bedNumber: 'A-15',
      admissionDate: '2025-01-12',
      diagnosis: 'Pneumonia',
      doctor: 'Dr. Budi Hartono, Sp.PD',
      condition: 'stable'
    },
    {
      id: 'P002',
      name: 'Siti Nurhaliza',
      age: 38,
      gender: 'P',
      bedNumber: 'A-12',
      admissionDate: '2025-01-11',
      diagnosis: 'Diabetes Mellitus',
      doctor: 'Dr. Ani Susanti, Sp.PD',
      condition: 'stable'
    },
    {
      id: 'P003',
      name: 'Budi Prasetyo',
      age: 32,
      gender: 'L',
      bedNumber: 'B-8',
      admissionDate: '2025-01-13',
      diagnosis: 'Post Op Appendectomy',
      doctor: 'Dr. Dedi Kurnia, Sp.B',
      condition: 'stable'
    }
  ];

  const dischargeConditions = [
    { id: 'recovered', name: 'Sembuh', color: 'bg-green-100 text-green-800' },
    { id: 'improved', name: 'Membaik', color: 'bg-blue-100 text-blue-800' },
    { id: 'stable', name: 'Stabil', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'transfer', name: 'Pindah RS', color: 'bg-orange-100 text-orange-800' },
    { id: 'ama', name: 'Pulang Paksa (AMA)', color: 'bg-red-100 text-red-800' }
  ];

  const dischargeTypes = [
    { id: 'home', name: 'Pulang ke Rumah' },
    { id: 'transfer', name: 'Transfer ke RS Lain' },
    { id: 'referral', name: 'Rujuk ke Spesialis' },
    { id: 'ama', name: 'Against Medical Advice' }
  ];

  const calculateLengthOfStay = (admission: string, discharge: string) => {
    const admissionDate = new Date(admission);
    const dischargeDate = new Date(discharge);
    const diffTime = Math.abs(dischargeDate.getTime() - admissionDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    const los = calculateLengthOfStay(patient.admissionDate, dischargeData.dischargeDate);
    setDischargeData({
      ...dischargeData,
      patientId: patient.id,
      patientName: patient.name,
      admissionDate: patient.admissionDate,
      finalDiagnosis: patient.diagnosis,
      lengthOfStay: los
    });
    setStep(2);
  };

  const handleInputChange = (field: keyof DischargeData, value: string | number) => {
    setDischargeData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Recalculate length of stay when discharge date changes
      if (field === 'dischargeDate' && prev.admissionDate) {
        updated.lengthOfStay = calculateLengthOfStay(prev.admissionDate, value as string);
      }
      
      return updated;
    });
  };

  const handleDischarge = () => {
    console.log('Discharge data:', dischargeData);
    alert('Pasien berhasil dipulangkan!');
    setStep(4);
  };

  const renderPatientSelection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-800 mb-4">Pilih Pasien untuk Dipulangkan</h3>
      {patientsReadyForDischarge.map((patient) => (
        <Card 
          key={patient.id} 
          className="cursor-pointer hover:shadow-md transition-all"
          onClick={() => handlePatientSelect(patient)}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-2 rounded-full">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-800">{patient.name}</h4>
                  <p className="text-sm text-gray-600">
                    {patient.age} tahun, {patient.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                  </p>
                  <p className="text-sm text-gray-600">Bed: {patient.bedNumber}</p>
                </div>
              </div>
              <div className="text-right">
                <Badge className="bg-green-100 text-green-800 mb-2">
                  {patient.condition}
                </Badge>
                <p className="text-sm text-gray-600">{patient.diagnosis}</p>
                <p className="text-xs text-gray-500">{patient.doctor}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderDischargeForm = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Pulang</label>
          <input 
            type="date" 
            className="w-full p-2 border rounded-md"
            value={dischargeData.dischargeDate}
            onChange={(e) => handleInputChange('dischargeDate', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lama Rawat</label>
          <div className="p-2 bg-gray-50 border rounded-md">
            <span className="font-medium">{dischargeData.lengthOfStay} hari</span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Kondisi Pulang</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {dischargeConditions.map((condition) => (
            <div 
              key={condition.id}
              className={`p-3 border rounded-lg cursor-pointer transition-all ${
                dischargeData.dischargeCondition === condition.id 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleInputChange('dischargeCondition', condition.id)}
            >
              <Badge className={condition.color}>
                {condition.name}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Pulang</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {dischargeTypes.map((type) => (
            <div 
              key={type.id}
              className={`p-3 border rounded-lg cursor-pointer transition-all ${
                dischargeData.dischargeType === type.id 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleInputChange('dischargeType', type.id)}
            >
              <p className="text-sm font-medium text-center">{type.name}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis Akhir</label>
        <textarea 
          className="w-full p-2 border rounded-md" 
          rows={3}
          value={dischargeData.finalDiagnosis}
          onChange={(e) => handleInputChange('finalDiagnosis', e.target.value)}
          placeholder="Diagnosis lengkap saat pulang"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Dokter yang Memulangkan</label>
        <select 
          className="w-full p-2 border rounded-md"
          value={dischargeData.dischargedBy}
          onChange={(e) => handleInputChange('dischargedBy', e.target.value)}
        >
          <option value="">Pilih Dokter</option>
          <option value="Dr. Budi Hartono, Sp.PD">Dr. Budi Hartono, Sp.PD</option>
          <option value="Dr. Ani Susanti, Sp.PD">Dr. Ani Susanti, Sp.PD</option>
          <option value="Dr. Dedi Kurnia, Sp.B">Dr. Dedi Kurnia, Sp.B</option>
          <option value="Dr. Eko Prasetyo, Sp.An">Dr. Eko Prasetyo, Sp.An</option>
        </select>
      </div>
    </div>
  );

  const renderInstructions = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Instruksi Follow-up</label>
        <textarea 
          className="w-full p-2 border rounded-md" 
          rows={3}
          value={dischargeData.followUpInstructions}
          onChange={(e) => handleInputChange('followUpInstructions', e.target.value)}
          placeholder="Instruksi perawatan di rumah dan kontrol"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Obat Pulang</label>
        <textarea 
          className="w-full p-2 border rounded-md" 
          rows={4}
          value={dischargeData.medications}
          onChange={(e) => handleInputChange('medications', e.target.value)}
          placeholder="Daftar obat yang harus diminum di rumah"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Pantangan/Batasan</label>
        <textarea 
          className="w-full p-2 border rounded-md" 
          rows={3}
          value={dischargeData.restrictions}
          onChange={(e) => handleInputChange('restrictions', e.target.value)}
          placeholder="Aktivitas yang harus dihindari"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Jadwal Kontrol Berikutnya</label>
        <input 
          type="date" 
          className="w-full p-2 border rounded-md"
          value={dischargeData.nextAppointment}
          onChange={(e) => handleInputChange('nextAppointment', e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Tambahan</label>
        <textarea 
          className="w-full p-2 border rounded-md" 
          rows={3}
          value={dischargeData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          placeholder="Catatan khusus atau informasi penting lainnya"
        />
      </div>
    </div>
  );

  const renderSummary = () => (
    <div className="space-y-6">
      <div className="text-center py-8">
        <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Pasien Berhasil Dipulangkan</h3>
        <p className="text-gray-600">{dischargeData.patientName} telah selesai diproses untuk pulang</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ringkasan Pulang</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Pasien:</strong> {dischargeData.patientName}</p>
              <p><strong>ID:</strong> {dischargeData.patientId}</p>
              <p><strong>Lama Rawat:</strong> {dischargeData.lengthOfStay} hari</p>
              <p><strong>Kondisi Pulang:</strong> {dischargeConditions.find(c => c.id === dischargeData.dischargeCondition)?.name}</p>
            </div>
            <div>
              <p><strong>Diagnosis Akhir:</strong> {dischargeData.finalDiagnosis}</p>
              <p><strong>Dokter:</strong> {dischargeData.dischargedBy}</p>
              <p><strong>Kontrol:</strong> {dischargeData.nextAppointment ? new Date(dischargeData.nextAppointment).toLocaleDateString('id-ID') : '-'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex space-x-4">
        <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
          <Printer className="w-4 h-4 mr-2" />
          Cetak Surat Pulang
        </Button>
        <Button variant="outline" className="flex-1">
          <Download className="w-4 h-4 mr-2" />
          Download Resume
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      {step < 4 && (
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
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserMinus className="w-5 h-5 mr-2" />
            {step === 1 && 'Pilih Pasien'}
            {step === 2 && 'Data Pulang'}
            {step === 3 && 'Instruksi Pulang'}
            {step === 4 && 'Selesai'}
            {step < 4 && (
              <Badge className="ml-2 bg-blue-100 text-blue-800">
                Step {step} of 3
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {step === 1 && renderPatientSelection()}
          {step === 2 && renderDischargeForm()}
          {step === 3 && renderInstructions()}
          {step === 4 && renderSummary()}

          {step > 1 && step < 4 && (
            <div className="flex justify-between mt-8 pt-6 border-t">
              <Button 
                variant="outline" 
                onClick={() => setStep(Math.max(1, step - 1))}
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
                  onClick={handleDischarge}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Pulangkan Pasien
                </Button>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="flex justify-center mt-8 pt-6 border-t">
              <Button 
                onClick={() => {
                  setStep(1);
                  setSelectedPatient(null);
                  setDischargeData({
                    patientId: '',
                    patientName: '',
                    admissionDate: '',
                    dischargeDate: new Date().toISOString().split('T')[0],
                    lengthOfStay: 0,
                    finalDiagnosis: '',
                    dischargeCondition: '',
                    dischargeType: '',
                    followUpInstructions: '',
                    medications: '',
                    restrictions: '',
                    nextAppointment: '',
                    dischargedBy: '',
                    notes: ''
                  });
                }}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Pulangkan Pasien Lain
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Patient Info Card */}
      {selectedPatient && step > 1 && step < 4 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Informasi Pasien
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p><strong>Nama:</strong> {selectedPatient.name}</p>
                <p><strong>Umur:</strong> {selectedPatient.age} tahun</p>
                <p><strong>Bed:</strong> {selectedPatient.bedNumber}</p>
              </div>
              <div>
                <p><strong>Masuk:</strong> {new Date(selectedPatient.admissionDate).toLocaleDateString('id-ID')}</p>
                <p><strong>Diagnosis:</strong> {selectedPatient.diagnosis}</p>
                <p><strong>Dokter:</strong> {selectedPatient.doctor}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DischargeForm;
