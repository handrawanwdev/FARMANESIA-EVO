import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FaFileAlt, FaSave, FaPrint, FaDownload, FaEdit, FaPlus,
  FaUserMd, FaStethoscope, FaSyringe, FaXRay, FaClock
} from 'react-icons/fa';

const UGDMedicalDocumentation: React.FC = () => {
  const [selectedForm, setSelectedForm] = useState('emergency_record');
  const [formData, setFormData] = useState({
    patientName: '',
    registrationNumber: '',
    arrivalTime: '',
    chiefComplaint: '',
    historyPresentIllness: '',
    pastMedicalHistory: '',
    allergies: '',
    medications: '',
    vitalSigns: {
      bloodPressure: '',
      heartRate: '',
      temperature: '',
      respiratoryRate: '',
      oxygenSaturation: '',
      painScale: ''
    },
    physicalExamination: '',
    diagnosticTests: '',
    diagnosis: '',
    treatment: '',
    disposition: '',
    followUp: '',
    doctorName: '',
    nurseInCharge: ''
  });

  const documentTypes = {
    emergency_record: {
      title: 'Rekam Medis Gawat Darurat',
      description: 'Dokumentasi lengkap pasien UGD sesuai standar Permenkes',
      sections: ['Identitas', 'Anamnesis', 'Pemeriksaan', 'Diagnosis', 'Tindakan', 'Disposisi']
    },
    triage_form: {
      title: 'Formulir Triase',
      description: 'Penilaian awal kondisi pasien dan penentuan prioritas',
      sections: ['Data Pasien', 'Keluhan Utama', 'Tanda Vital', 'Level Triase', 'Tindakan']
    },
    consent_form: {
      title: 'Informed Consent',
      description: 'Persetujuan tindakan medis dan informasi risiko',
      sections: ['Identitas', 'Penjelasan Tindakan', 'Risiko', 'Persetujuan']
    },
    discharge_summary: {
      title: 'Resume Pulang',
      description: 'Ringkasan perawatan dan instruksi pulang',
      sections: ['Diagnosis', 'Tindakan', 'Obat Pulang', 'Kontrol', 'Edukasi']
    },
    referral_letter: {
      title: 'Surat Rujukan',
      description: 'Rujukan ke fasilitas kesehatan lain',
      sections: ['Tujuan Rujukan', 'Diagnosis', 'Tindakan', 'Kondisi Saat Rujuk']
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-red-700">
            <div className="flex items-center">
              <FaFileAlt className="mr-2" />
              Dokumentasi Medis UGD
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-red-200 hover:bg-red-50">
                <FaDownload className="mr-2 h-3 w-3" />
                Template
              </Button>
              <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
                <FaPlus className="mr-2 h-4 w-4" />
                Dokumen Baru
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Document Type Selection */}
        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-red-700">Jenis Dokumen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(documentTypes).map(([key, doc]) => (
              <div
                key={key}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedForm === key ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-red-200'
                }`}
                onClick={() => setSelectedForm(key)}
              >
                <h4 className="font-medium text-gray-900 text-sm">{doc.title}</h4>
                <p className="text-xs text-gray-600 mt-1">{doc.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {doc.sections.map((section, index) => (
                    <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {section}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Document Form */}
        <div className="lg:col-span-3">
          <Card className="border-red-100 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-red-700">
                <div>
                  {documentTypes[selectedForm as keyof typeof documentTypes].title}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <FaSave className="mr-2 h-3 w-3" />
                    Simpan
                  </Button>
                  <Button variant="outline" size="sm">
                    <FaPrint className="mr-2 h-3 w-3" />
                    Cetak
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {selectedForm === 'emergency_record' && (
                <div className="space-y-6">
                  {/* Patient Identity */}
                  <div className="border-b pb-4">
                    <h3 className="font-medium text-gray-900 mb-3">Identitas Pasien</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Nama Lengkap</label>
                        <Input 
                          value={formData.patientName}
                          onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                          placeholder="Nama lengkap pasien"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">No. Registrasi</label>
                        <Input 
                          value={formData.registrationNumber}
                          onChange={(e) => setFormData({...formData, registrationNumber: e.target.value})}
                          placeholder="REG-2024-001"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Waktu Kedatangan</label>
                        <Input 
                          type="datetime-local"
                          value={formData.arrivalTime}
                          onChange={(e) => setFormData({...formData, arrivalTime: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Anamnesis */}
                  <div className="border-b pb-4">
                    <h3 className="font-medium text-gray-900 mb-3">Anamnesis</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Keluhan Utama</label>
                        <Textarea 
                          value={formData.chiefComplaint}
                          onChange={(e) => setFormData({...formData, chiefComplaint: e.target.value})}
                          placeholder="Keluhan utama yang dirasakan pasien..."
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Riwayat Penyakit Sekarang</label>
                        <Textarea 
                          value={formData.historyPresentIllness}
                          onChange={(e) => setFormData({...formData, historyPresentIllness: e.target.value})}
                          placeholder="Riwayat penyakit sekarang..."
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700">Riwayat Penyakit Dahulu</label>
                          <Textarea 
                            value={formData.pastMedicalHistory}
                            onChange={(e) => setFormData({...formData, pastMedicalHistory: e.target.value})}
                            placeholder="Riwayat penyakit dahulu..."
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700">Alergi</label>
                          <Textarea 
                            value={formData.allergies}
                            onChange={(e) => setFormData({...formData, allergies: e.target.value})}
                            placeholder="Riwayat alergi obat/makanan..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Vital Signs */}
                  <div className="border-b pb-4">
                    <h3 className="font-medium text-gray-900 mb-3">Tanda Vital</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Tekanan Darah</label>
                        <Input 
                          value={formData.vitalSigns.bloodPressure}
                          onChange={(e) => setFormData({
                            ...formData, 
                            vitalSigns: {...formData.vitalSigns, bloodPressure: e.target.value}
                          })}
                          placeholder="120/80 mmHg"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Nadi</label>
                        <Input 
                          value={formData.vitalSigns.heartRate}
                          onChange={(e) => setFormData({
                            ...formData, 
                            vitalSigns: {...formData.vitalSigns, heartRate: e.target.value}
                          })}
                          placeholder="80 bpm"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Suhu</label>
                        <Input 
                          value={formData.vitalSigns.temperature}
                          onChange={(e) => setFormData({
                            ...formData, 
                            vitalSigns: {...formData.vitalSigns, temperature: e.target.value}
                          })}
                          placeholder="36.5°C"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Pernapasan</label>
                        <Input 
                          value={formData.vitalSigns.respiratoryRate}
                          onChange={(e) => setFormData({
                            ...formData, 
                            vitalSigns: {...formData.vitalSigns, respiratoryRate: e.target.value}
                          })}
                          placeholder="20 x/menit"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">SpO2</label>
                        <Input 
                          value={formData.vitalSigns.oxygenSaturation}
                          onChange={(e) => setFormData({
                            ...formData, 
                            vitalSigns: {...formData.vitalSigns, oxygenSaturation: e.target.value}
                          })}
                          placeholder="98%"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Skala Nyeri</label>
                        <Select 
                          value={formData.vitalSigns.painScale}
                          onValueChange={(value) => setFormData({
                            ...formData, 
                            vitalSigns: {...formData.vitalSigns, painScale: value}
                          })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="0-10" />
                          </SelectTrigger>
                          <SelectContent>
                            {[...Array(11)].map((_, i) => (
                              <SelectItem key={i} value={i.toString()}>{i}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Physical Examination */}
                  <div className="border-b pb-4">
                    <h3 className="font-medium text-gray-900 mb-3">Pemeriksaan Fisik</h3>
                    <Textarea 
                      value={formData.physicalExamination}
                      onChange={(e) => setFormData({...formData, physicalExamination: e.target.value})}
                      placeholder="Hasil pemeriksaan fisik lengkap..."
                      rows={4}
                    />
                  </div>

                  {/* Diagnosis and Treatment */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Diagnosis</label>
                      <Textarea 
                        value={formData.diagnosis}
                        onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                        placeholder="Diagnosis kerja dan diagnosis banding..."
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Tindakan/Terapi</label>
                      <Textarea 
                        value={formData.treatment}
                        onChange={(e) => setFormData({...formData, treatment: e.target.value})}
                        placeholder="Tindakan medis dan terapi yang diberikan..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Disposisi</label>
                        <Select 
                          value={formData.disposition}
                          onValueChange={(value) => setFormData({...formData, disposition: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih disposisi" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pulang">Pulang</SelectItem>
                            <SelectItem value="rawat_inap">Rawat Inap</SelectItem>
                            <SelectItem value="rujuk">Rujuk</SelectItem>
                            <SelectItem value="observasi">Observasi</SelectItem>
                            <SelectItem value="meninggal">Meninggal</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Dokter Penanggung Jawab</label>
                        <Input 
                          value={formData.doctorName}
                          onChange={(e) => setFormData({...formData, doctorName: e.target.value})}
                          placeholder="Dr. Nama Dokter, Sp.EM"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedForm === 'triage_form' && (
                <div className="space-y-4">
                  <div className="text-center p-6 bg-yellow-50 rounded-lg border border-yellow-200">
                    <FaClock className="mx-auto h-12 w-12 text-yellow-600 mb-4" />
                    <h3 className="text-lg font-medium text-yellow-800">Formulir Triase</h3>
                    <p className="text-yellow-700">Formulir triase akan ditampilkan di sini</p>
                  </div>
                </div>
              )}

              {selectedForm === 'consent_form' && (
                <div className="space-y-4">
                  <div className="text-center p-6 bg-blue-50 rounded-lg border border-blue-200">
                    <FaFileAlt className="mx-auto h-12 w-12 text-blue-600 mb-4" />
                    <h3 className="text-lg font-medium text-blue-800">Informed Consent</h3>
                    <p className="text-blue-700">Formulir persetujuan tindakan medis</p>
                  </div>
                </div>
              )}

              {selectedForm === 'discharge_summary' && (
                <div className="space-y-4">
                  <div className="text-center p-6 bg-green-50 rounded-lg border border-green-200">
                    <FaUserMd className="mx-auto h-12 w-12 text-green-600 mb-4" />
                    <h3 className="text-lg font-medium text-green-800">Resume Pulang</h3>
                    <p className="text-green-700">Ringkasan perawatan dan instruksi pulang</p>
                  </div>
                </div>
              )}

              {selectedForm === 'referral_letter' && (
                <div className="space-y-4">
                  <div className="text-center p-6 bg-purple-50 rounded-lg border border-purple-200">
                    <FaStethoscope className="mx-auto h-12 w-12 text-purple-600 mb-4" />
                    <h3 className="text-lg font-medium text-purple-800">Surat Rujukan</h3>
                    <p className="text-purple-700">Rujukan ke fasilitas kesehatan lain</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UGDMedicalDocumentation;
