import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  FaCalendarAlt,
  FaUserMd,
  FaPills,
  FaFlask,
  FaChartLine,
  FaNotesMedical,
  FaClock
} from 'react-icons/fa';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export interface PatientVisitHistory {
  id: string;
  date: string;
  doctor: string;
  diagnosis: string;
  diagnosisCode?: string;
  medications?: Array<{
    name: string;
    dose?: string;
  }>;
  labResults?: Array<{
    name: string;
    result: string;
    normalRange?: string;
    isAbnormal?: boolean;
  }>;
  vitalSigns?: {
    bloodPressure?: string;
    heartRate?: string;
    temperature?: string;
  };
  notes?: string;
}

interface PatientHistoryTimelineProps {
  history: PatientVisitHistory[];
  patientId: string;
}

const PatientHistoryTimeline: React.FC<PatientHistoryTimelineProps> = ({ history, patientId }) => {
  if (!history || history.length === 0) {
    return (
      <Card className="border-red-100">
        <CardContent className="p-6 text-center text-gray-500">
          <FaNotesMedical className="mx-auto text-red-300 mb-2" size={32} />
          <p>Belum ada riwayat kunjungan sebelumnya untuk pasien ini.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-red-100">
      <CardContent className="p-6">
        <h2 className="text-lg font-bold text-gray-800 flex items-center mb-4">
          <FaClock className="mr-2 text-red-500" />
          Riwayat Kunjungan Pasien
        </h2>

        <div className="relative">
          {/* Vertical timeline line */}
          <div className="absolute h-full w-0.5 bg-gradient-to-b from-red-500 to-orange-400 left-1.5 top-1.5"></div>
          
          <div className="space-y-6 pl-8 relative">
            {history.map((visit) => (
              <div key={visit.id} className="relative">
                {/* Circle marker */}
                <div className="absolute -left-8 mt-1.5 w-3 h-3 rounded-full bg-gradient-to-r from-red-600 to-orange-500"></div>
                
                <Card className="border-red-50 shadow-sm overflow-hidden hover:border-red-200 transition-all">
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 px-4 py-2 font-medium flex justify-between items-center">
                    <div className="flex items-center">
                      <FaCalendarAlt className="text-red-500 mr-2" size={14} />
                      <span>{visit.date}</span>
                    </div>
                    <Badge className="bg-gradient-to-r from-red-600 to-orange-500">
                      {visit.diagnosisCode ? `${visit.diagnosisCode}` : ''}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 mb-1 flex items-center">
                          <FaUserMd className="mr-1 text-red-500" size={12} />
                          Dokter
                        </h4>
                        <p className="text-sm">{visit.doctor}</p>
                        <h4 className="text-sm font-medium text-gray-500 mb-1 mt-3 flex items-center">
                          <FaNotesMedical className="mr-1 text-red-500" size={12} />
                          Diagnosis
                        </h4>
                        <p className="text-sm">{visit.diagnosis}</p>
                      </div>

                      {/* Medications */}
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 mb-1 flex items-center">
                          <FaPills className="mr-1 text-red-500" size={12} />
                          Obat
                        </h4>
                        {visit.medications && visit.medications.length > 0 ? (
                          <ul className="text-sm list-disc list-inside">
                            {visit.medications.map((med, index) => (
                              <li key={index}>
                                {med.name} {med.dose ? `(${med.dose})` : ''}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-500">Tidak ada data obat</p>
                        )}
                      </div>

                      {/* Vital Signs & Lab Results */}
                      <div>
                        {visit.vitalSigns && (
                          <>
                            <h4 className="text-sm font-medium text-gray-500 mb-1 flex items-center">
                              <FaChartLine className="mr-1 text-red-500" size={12} />
                              Tanda Vital
                            </h4>
                            <div className="text-sm grid grid-cols-3 gap-1">
                              {visit.vitalSigns.bloodPressure && (
                                <div>
                                  <span className="text-gray-500">TD:</span> {visit.vitalSigns.bloodPressure}
                                </div>
                              )}
                              {visit.vitalSigns.heartRate && (
                                <div>
                                  <span className="text-gray-500">HR:</span> {visit.vitalSigns.heartRate}
                                </div>
                              )}
                              {visit.vitalSigns.temperature && (
                                <div>
                                  <span className="text-gray-500">Suhu:</span> {visit.vitalSigns.temperature}°C
                                </div>
                              )}
                            </div>
                          </>
                        )}

                        {visit.labResults && visit.labResults.length > 0 && (
                          <>
                            <h4 className="text-sm font-medium text-gray-500 mb-1 mt-3 flex items-center">
                              <FaFlask className="mr-1 text-red-500" size={12} />
                              Hasil Lab
                            </h4>
                            <ul className="text-xs">
                              {visit.labResults.map((lab, index) => (
                                <li key={index} className="mb-1 flex justify-between">
                                  <span>{lab.name}:</span>
                                  <span className={lab.isAbnormal ? "font-medium text-red-600" : ""}>
                                    {lab.result} {lab.normalRange ? `(${lab.normalRange})` : ''}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Notes */}
                    {visit.notes && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-sm">{visit.notes}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-4 text-right">
                      <Link href={`/klinik/poli-umum/rme/${visit.id}`} passHref>
                        <Button size="sm" variant="outline" 
                          className="border-red-100 hover:bg-red-50 text-red-600">
                          Lihat Detail
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* Show all history button */}
        <div className="text-center mt-8">
          <Link href={`/klinik/poli-umum/riwayat/${patientId}`} passHref>
            <Button 
              variant="outline"
              className="border-red-100 hover:bg-red-50 text-red-600">
              Lihat Seluruh Riwayat Pasien
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default PatientHistoryTimeline;
