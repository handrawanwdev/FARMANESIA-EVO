import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FaHeartbeat, FaThermometerHalf, FaLungs, FaTint, FaPlus, FaEye } from 'react-icons/fa';
import { VitalSigns, NursingNote, Patient } from '@/types/inpatient';

interface PatientMonitoringProps {
  patient: Patient;
  vitalSigns: VitalSigns[];
  nursingNotes: NursingNote[];
  onVitalSignsAdd?: (vitalSigns: Omit<VitalSigns, 'id'>) => void;
  onNursingNoteAdd?: (note: Omit<NursingNote, 'id'>) => void;
}

const PatientMonitoring: React.FC<PatientMonitoringProps> = ({
  patient,
  vitalSigns,
  nursingNotes,
  onVitalSignsAdd,
  onNursingNoteAdd
}) => {
  const [isVitalDialogOpen, setIsVitalDialogOpen] = useState(false);
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);

  const latestVitals = vitalSigns[0];

  const getVitalStatus = (value: number, normal: [number, number]) => {
    if (value < normal[0] || value > normal[1]) return 'abnormal';
    return 'normal';
  };

  return (
    <div className="space-y-6">
      {/* Latest Vital Signs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Tanda Vital Terkini</CardTitle>
          <Button 
            size="sm" 
            className="bg-gradient-to-r from-red-600 to-orange-500"
            onClick={() => setIsVitalDialogOpen(true)}
          >
            <FaPlus className="mr-2" size={12} />
            Input Vital
          </Button>
        </CardHeader>
        <CardContent>
          {latestVitals ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <FaHeartbeat className="text-red-500" size={20} />
                <div>
                  <p className="text-sm text-gray-600">Nadi</p>
                  <p className="font-semibold">{latestVitals.heartRate} bpm</p>
                  <Badge 
                    variant={getVitalStatus(latestVitals.heartRate, [60, 100]) === 'normal' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {getVitalStatus(latestVitals.heartRate, [60, 100])}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <FaThermometerHalf className="text-orange-500" size={20} />
                <div>
                  <p className="text-sm text-gray-600">Suhu</p>
                  <p className="font-semibold">{latestVitals.temperature}°C</p>
                  <Badge 
                    variant={getVitalStatus(latestVitals.temperature, [36.1, 37.2]) === 'normal' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {getVitalStatus(latestVitals.temperature, [36.1, 37.2])}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <FaTint className="text-blue-500" size={20} />
                <div>
                  <p className="text-sm text-gray-600">Tekanan Darah</p>
                  <p className="font-semibold">{latestVitals.bloodPressure.systolic}/{latestVitals.bloodPressure.diastolic}</p>
                  <Badge 
                    variant={getVitalStatus(latestVitals.bloodPressure.systolic, [90, 140]) === 'normal' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {getVitalStatus(latestVitals.bloodPressure.systolic, [90, 140])}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <FaLungs className="text-green-500" size={20} />
                <div>
                  <p className="text-sm text-gray-600">Respirasi</p>
                  <p className="font-semibold">{latestVitals.respiratoryRate} /min</p>
                  <Badge 
                    variant={getVitalStatus(latestVitals.respiratoryRate, [12, 20]) === 'normal' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {getVitalStatus(latestVitals.respiratoryRate, [12, 20])}
                  </Badge>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">Belum ada data tanda vital</p>
          )}
        </CardContent>
      </Card>

      {/* Nursing Notes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Catatan Keperawatan</CardTitle>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => setIsNoteDialogOpen(true)}
          >
            <FaPlus className="mr-2" size={12} />
            Tambah Catatan
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {nursingNotes.length > 0 ? (
              nursingNotes.map(note => (
                <div key={note.id} className="p-3 border rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-sm">{note.nurse}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(note.timestamp).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {note.type}
                    </Badge>
                  </div>
                  <p className="text-sm">{note.note}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">Belum ada catatan keperawatan</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Vital Signs Input Dialog */}
      <Dialog open={isVitalDialogOpen} onOpenChange={setIsVitalDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Input Tanda Vital</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="heartRate">Nadi (bpm)</Label>
                <Input id="heartRate" type="number" placeholder="80" />
              </div>
              <div>
                <Label htmlFor="temperature">Suhu (°C)</Label>
                <Input id="temperature" type="number" step="0.1" placeholder="36.5" />
              </div>
              <div>
                <Label htmlFor="systolic">Sistolik (mmHg)</Label>
                <Input id="systolic" type="number" placeholder="120" />
              </div>
              <div>
                <Label htmlFor="diastolic">Diastolik (mmHg)</Label>
                <Input id="diastolic" type="number" placeholder="80" />
              </div>
              <div>
                <Label htmlFor="respiratory">Respirasi (/min)</Label>
                <Input id="respiratory" type="number" placeholder="16" />
              </div>
              <div>
                <Label htmlFor="oxygen">Saturasi O2 (%)</Label>
                <Input id="oxygen" type="number" placeholder="98" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsVitalDialogOpen(false)}>
                Batal
              </Button>
              <Button className="bg-gradient-to-r from-red-600 to-orange-500">
                Simpan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Nursing Note Dialog */}
      <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Catatan Keperawatan</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="noteType">Tipe Catatan</Label>
              <select className="w-full p-2 border rounded">
                <option value="assessment">Assessment</option>
                <option value="intervention">Intervention</option>
                <option value="observation">Observation</option>
                <option value="medication">Medication</option>
                <option value="general">General</option>
              </select>
            </div>
            <div>
              <Label htmlFor="nurseNote">Catatan</Label>
              <Textarea 
                id="nurseNote" 
                placeholder="Tulis catatan keperawatan..."
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsNoteDialogOpen(false)}>
                Batal
              </Button>
              <Button className="bg-gradient-to-r from-red-600 to-orange-500">
                Simpan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PatientMonitoring;
