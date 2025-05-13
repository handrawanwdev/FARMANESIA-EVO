import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  FaNotesMedical, FaHeartbeat, FaStethoscope, FaPills, 
  FaSyringe, FaCalendarCheck, FaExclamationTriangle
} from 'react-icons/fa';

interface Diagnosis {
  id: string;
  code: string;
  description: string;
  type: 'primary' | 'secondary';
  notes?: string;
}

interface Procedure {
  id: string;
  name: string;
  description: string;
  notes?: string;
  cost?: number;
  images?: string[];
}

interface Medication {
  id: string;
  name: string;
  dose?: string;
  route: string;
  frequency: string;
  quantity: number;
  instructions?: string;
  note?: string;
}

interface FollowUp {
  type: 'discharge' | 'referral' | 'followup';
  specialist?: string;
  referralDate?: string;
  referralReason?: string;
  referralNotes?: string;
  followUpDate?: string;
  followUpDuration?: string;
  followUpReason?: string;
  dischargeInstructions?: string;
  finalNotes?: string;
}

interface RMEMedicalDetailsProps {
  anamnesis: {
    chiefComplaint: string;
    presentIllnessHistory?: string;
    pastMedicalHistory?: string;
    allergies?: string[];
    allergyDetails?: string;
    familyHistory?: string;
  };
  physicalExam: {
    bloodPressureSystolic?: string;
    bloodPressureDiastolic?: string;
    temperature?: string;
    heartRate?: string;
    weight?: string;
    height?: string;
    bmi?: string;
    physicalExamNotes?: string;
  };
  diagnoses: Diagnosis[];
  procedures: {
    selected: string[];
    custom: Procedure[];
    notes?: string;
  };
  medications: Medication[];
  followUp: FollowUp;
}

const RMEMedicalDetails: React.FC<RMEMedicalDetailsProps> = ({
  anamnesis,
  physicalExam,
  diagnoses,
  procedures,
  medications,
  followUp
}) => {
  // Helper to render follow-up details based on type
  const renderFollowUpDetails = () => {
    switch (followUp.type) {
      case 'discharge':
        return (
          <div className="mt-2">
            <h4 className="font-medium text-sm">Instruksi untuk Pasien:</h4>
            <p className="text-gray-700 mt-1">{followUp.dischargeInstructions || 'Tidak ada instruksi khusus'}</p>
          </div>
        );
      case 'referral':
        return (
          <div className="space-y-2 mt-2">
            <div>
              <h4 className="font-medium text-sm">Dirujuk ke:</h4>
              <p className="text-gray-700">Poli {followUp.specialist}</p>
            </div>
            <div>
              <h4 className="font-medium text-sm">Tanggal Rujukan:</h4>
              <p className="text-gray-700">{followUp.referralDate}</p>
            </div>
            <div>
              <h4 className="font-medium text-sm">Alasan Rujukan:</h4>
              <p className="text-gray-700">{followUp.referralReason}</p>
            </div>
            {followUp.referralNotes && (
              <div>
                <h4 className="font-medium text-sm">Catatan untuk Spesialis:</h4>
                <p className="text-gray-700">{followUp.referralNotes}</p>
              </div>
            )}
          </div>
        );
      case 'followup':
        return (
          <div className="space-y-2 mt-2">
            <div>
              <h4 className="font-medium text-sm">Tanggal Kontrol:</h4>
              <p className="text-gray-700">{followUp.followUpDate}</p>
            </div>
            <div>
              <h4 className="font-medium text-sm">Durasi:</h4>
              <p className="text-gray-700">{followUp.followUpDuration} hari</p>
            </div>
            <div>
              <h4 className="font-medium text-sm">Tujuan Kontrol:</h4>
              <p className="text-gray-700">{followUp.followUpReason}</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Left Column */}
      <div className="space-y-4">
        {/* Anamnesis Section */}
        <Card className="border-red-100">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
              <FaNotesMedical className="mr-2 text-red-500" />
              Anamnesis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-sm mb-1">Keluhan Utama:</h3>
                <p className="text-gray-700">{anamnesis.chiefComplaint}</p>
              </div>
              
              {anamnesis.presentIllnessHistory && (
                <div>
                  <h3 className="font-medium text-sm mb-1">Riwayat Penyakit Sekarang:</h3>
                  <p className="text-gray-700">{anamnesis.presentIllnessHistory}</p>
                </div>
              )}
              
              {anamnesis.pastMedicalHistory && (
                <div>
                  <h3 className="font-medium text-sm mb-1">Riwayat Penyakit Dahulu:</h3>
                  <p className="text-gray-700">{anamnesis.pastMedicalHistory}</p>
                </div>
              )}
              
              {anamnesis.allergies && anamnesis.allergies.length > 0 && (
                <div>
                  <h3 className="font-medium text-sm mb-1 flex items-center">
                    <FaExclamationTriangle className="mr-1 text-amber-500" size={14} />
                    Alergi:
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {anamnesis.allergies.map((allergy, i) => (
                      <Badge key={i} className="bg-amber-500">
                        {allergy}
                      </Badge>
                    ))}
                  </div>
                  {anamnesis.allergyDetails && (
                    <p className="text-gray-700 mt-1 text-sm">{anamnesis.allergyDetails}</p>
                  )}
                </div>
              )}
              
              {anamnesis.familyHistory && (
                <div>
                  <h3 className="font-medium text-sm mb-1">Riwayat Penyakit Keluarga:</h3>
                  <p className="text-gray-700">{anamnesis.familyHistory}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Physical Examination */}
        <Card className="border-red-100">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
              <FaHeartbeat className="mr-2 text-red-500" />
              Pemeriksaan Fisik
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <h3 className="font-medium text-sm mb-1">Tekanan Darah:</h3>
                <p className="text-gray-700">
                  {physicalExam.bloodPressureSystolic && physicalExam.bloodPressureDiastolic ? 
                    `${physicalExam.bloodPressureSystolic}/${physicalExam.bloodPressureDiastolic} mmHg` : 
                    'Tidak diukur'}
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-sm mb-1">Suhu:</h3>
                <p className="text-gray-700">
                  {physicalExam.temperature ? `${physicalExam.temperature} °C` : 'Tidak diukur'}
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-sm mb-1">Nadi:</h3>
                <p className="text-gray-700">
                  {physicalExam.heartRate ? `${physicalExam.heartRate} bpm` : 'Tidak diukur'}
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-sm mb-1">Berat Badan:</h3>
                <p className="text-gray-700">
                  {physicalExam.weight ? `${physicalExam.weight} kg` : 'Tidak diukur'}
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-sm mb-1">Tinggi Badan:</h3>
                <p className="text-gray-700">
                  {physicalExam.height ? `${physicalExam.height} cm` : 'Tidak diukur'}
                </p>
              </div>
              
              <div>
                <h3 className="font-medium text-sm mb-1">BMI:</h3>
                <p className="text-gray-700">
                  {physicalExam.bmi ? physicalExam.bmi : 'Tidak dihitung'}
                </p>
              </div>
            </div>
            
            {physicalExam.physicalExamNotes && (
              <div>
                <h3 className="font-medium text-sm mb-1">Catatan Pemeriksaan Fisik:</h3>
                <p className="text-gray-700">{physicalExam.physicalExamNotes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Diagnoses */}
        <Card className="border-red-100">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
              <FaStethoscope className="mr-2 text-red-500" />
              Diagnosis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {diagnoses.length === 0 ? (
                <p className="text-gray-500 italic">Tidak ada diagnosis yang dicatat</p>
              ) : (
                diagnoses.map((diagnosis, i) => (
                  <div key={diagnosis.id} className="p-3 bg-gray-50 rounded-md">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2">
                        <Badge className={diagnosis.type === 'primary' ? 'bg-blue-600' : 'bg-gray-600'}>
                          {diagnosis.type === 'primary' ? 'Primer' : 'Sekunder'}
                        </Badge>
                        <span className="font-medium">{diagnosis.code}</span>
                      </div>
                    </div>
                    <p className="mt-1">{diagnosis.description}</p>
                    {diagnosis.notes && (
                      <p className="mt-1 text-sm text-gray-600">{diagnosis.notes}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column */}
      <div className="space-y-4">
        {/* Procedures */}
        <Card className="border-red-100">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
              <FaSyringe className="mr-2 text-red-500" />
              Prosedur Medis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {procedures.selected.length === 0 && procedures.custom.length === 0 ? (
              <p className="text-gray-500 italic">Tidak ada prosedur medis yang dilakukan</p>
            ) : (
              <div className="space-y-3">
                {procedures.selected.length > 0 && (
                  <div>
                    <h3 className="font-medium text-sm mb-1">Prosedur Standar:</h3>
                    <div className="flex flex-wrap gap-1">
                      {procedures.selected.map((proc, i) => (
                        <Badge key={i} className="bg-gray-700">
                          {proc}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {procedures.custom.length > 0 && (
                  <div className="mt-3">
                    <h3 className="font-medium text-sm mb-2">Prosedur Khusus:</h3>
                    <div className="space-y-2">
                      {procedures.custom.map((proc) => (
                        <div key={proc.id} className="p-3 bg-gray-50 rounded-md">
                          <h4 className="font-medium">{proc.name}</h4>
                          <p className="text-sm text-gray-700 mt-1">{proc.description}</p>
                          {proc.notes && (
                            <p className="text-sm text-gray-600 mt-1">{proc.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {procedures.notes && (
                  <div className="mt-3">
                    <h3 className="font-medium text-sm mb-1">Catatan Prosedur:</h3>
                    <p className="text-gray-700">{procedures.notes}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Medications */}
        <Card className="border-red-100">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
              <FaPills className="mr-2 text-red-500" />
              Resep Obat
            </CardTitle>
          </CardHeader>
          <CardContent>
            {medications.length === 0 ? (
              <p className="text-gray-500 italic">Tidak ada resep obat yang diberikan</p>
            ) : (
              <div className="space-y-3">
                {medications.map((med) => (
                  <div key={med.id} className="p-3 bg-gray-50 rounded-md">
                    <h4 className="font-medium">{med.name}</h4>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-sm">
                      <div>
                        <span className="text-gray-500">Dosis:</span>{" "}
                        <span>{med.dose || 'Sesuai aturan'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Rute:</span>{" "}
                        <span>{med.route}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Frekuensi:</span>{" "}
                        <span>{med.frequency}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Jumlah:</span>{" "}
                        <span>{med.quantity}</span>
                      </div>
                    </div>
                    {med.instructions && (
                      <p className="text-sm mt-2">
                        <span className="text-gray-500">Petunjuk:</span>{" "}
                        {med.instructions}
                      </p>
                    )}
                    {med.note && (
                      <p className="text-sm mt-1 text-gray-600">{med.note}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Follow Up */}
        <Card className="border-red-100">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
              <FaCalendarCheck className="mr-2 text-red-500" />
              Tindak Lanjut
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <div className="mb-2 flex items-center">
                <Badge className={`${
                  followUp.type === 'discharge' ? 'bg-gray-700' : 
                  followUp.type === 'referral' ? 'bg-blue-600' : 'bg-green-600'
                }`}>
                  {followUp.type === 'discharge' ? 'Pasien Pulang' : 
                   followUp.type === 'referral' ? 'Rujuk ke Spesialis' : 'Kontrol Kembali'}
                </Badge>
              </div>
              
              {renderFollowUpDetails()}
              
              {followUp.finalNotes && (
                <div className="mt-4 pt-3 border-t border-gray-200">
                  <h3 className="font-medium text-sm mb-1">Catatan Penutup:</h3>
                  <p className="text-gray-700">{followUp.finalNotes}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RMEMedicalDetails;
