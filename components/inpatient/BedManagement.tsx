import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FaBed, FaUserInjured, FaTools, FaClipboardCheck, 
  FaEdit, FaTrash, FaPlus, FaEye, FaExclamationTriangle
} from 'react-icons/fa';
import { Bed, Room, Patient, InpatientAdmission } from '@/types/inpatient';

interface BedManagementProps {
  roomId: string;
  beds: Bed[];
  patients: Patient[];
  admissions: InpatientAdmission[];
  onBedUpdate?: (bedId: string, updates: Partial<Bed>) => void;
  onBedStatusChange?: (bedId: string, status: Bed['status']) => void;
  onPatientAdmit?: (bedId: string, patientId: string) => void;
  onPatientDischarge?: (bedId: string) => void;
}

const BedManagement: React.FC<BedManagementProps> = ({
  roomId,
  beds,
  patients,
  admissions,
  onBedUpdate,
  onBedStatusChange,
  onPatientAdmit,
  onPatientDischarge
}) => {
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'view' | 'edit' | 'admit' | 'discharge'>('view');

  const roomBeds = beds.filter(bed => bed.roomId === roomId);

  const getBedStatusColor = (status: string) => {
    switch (status) {
      case 'occupied': return 'bg-red-500 text-white';
      case 'available': return 'bg-green-500 text-white';
      case 'maintenance': return 'bg-yellow-500 text-white';
      case 'cleaning': return 'bg-blue-500 text-white';
      case 'reserved': return 'bg-purple-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getBedStatusIcon = (status: string) => {
    switch (status) {
      case 'occupied': return <FaUserInjured />;
      case 'available': return <FaBed />;
      case 'maintenance': return <FaTools />;
      case 'cleaning': return <FaClipboardCheck />;
      case 'reserved': return <FaExclamationTriangle />;
      default: return <FaBed />;
    }
  };

  const getPatientByBed = (bedId: string) => {
    const bed = beds.find(b => b.id === bedId);
    if (!bed || !bed.patientId) return null;
    return patients.find(p => p.id === bed.patientId);
  };

  const getAdmissionByBed = (bedId: string) => {
    const bed = beds.find(b => b.id === bedId);
    if (!bed || !bed.admissionId) return null;
    return admissions.find(a => a.id === bed.admissionId);
  };

  const handleBedClick = (bed: Bed, type: 'view' | 'edit' | 'admit' | 'discharge') => {
    setSelectedBed(bed);
    setDialogType(type);
    setIsDialogOpen(true);
  };

  const handleStatusChange = (bedId: string, newStatus: Bed['status']) => {
    if (onBedStatusChange) {
      onBedStatusChange(bedId, newStatus);
    }
  };

  return (
    <div className="space-y-6">
      {/* Bed Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {roomBeds.map(bed => {
          const patient = getPatientByBed(bed.id);
          const admission = getAdmissionByBed(bed.id);
          
          return (
            <Card key={bed.id} className="relative overflow-hidden">
              <div className={`p-3 ${getBedStatusColor(bed.status)}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getBedStatusIcon(bed.status)}
                    <span className="font-semibold">{bed.number}</span>
                  </div>
                  <Badge variant="outline" className="text-xs bg-white/20 border-white/30">
                    {bed.type}
                  </Badge>
                </div>
                
                <div className="text-sm opacity-90">
                  <p className="capitalize">{bed.status.replace('_', ' ')}</p>
                  <p className="text-xs">{bed.position}</p>
                </div>
              </div>
              
              <CardContent className="p-3">
                {patient && admission ? (
                  <div className="space-y-2">
                    <div>
                      <p className="font-medium text-sm truncate">{patient.name}</p>
                      <p className="text-xs text-gray-500">{patient.mrNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">{admission.diagnosis.primary}</p>
                      <p className="text-xs text-gray-500">
                        Masuk: {new Date(admission.admissionDate).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex-1 text-xs"
                        onClick={() => handleBedClick(bed, 'view')}
                      >
                        <FaEye className="mr-1" size={10} />
                        Detail
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex-1 text-xs text-red-600"
                        onClick={() => handleBedClick(bed, 'discharge')}
                      >
                        Pulang
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">Bed kosong</p>
                    {bed.equipment.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Equipment:</p>
                        <div className="flex flex-wrap gap-1">
                          {bed.equipment.slice(0, 2).map(eq => (
                            <Badge key={eq} variant="outline" className="text-xs">
                              {eq}
                            </Badge>
                          ))}
                          {bed.equipment.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{bed.equipment.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="flex gap-1">
                      {bed.status === 'available' && (
                        <Button 
                          size="sm" 
                          className="flex-1 text-xs bg-gradient-to-r from-red-600 to-orange-500"
                          onClick={() => handleBedClick(bed, 'admit')}
                        >
                          <FaPlus className="mr-1" size={10} />
                          Admisi
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-xs"
                        onClick={() => handleBedClick(bed, 'edit')}
                      >
                        <FaEdit size={10} />
                      </Button>
                    </div>
                  </div>
                )}
                
                {bed.notes && (
                  <div className="mt-2 p-2 bg-yellow-50 rounded text-xs">
                    <p className="text-yellow-800">{bed.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Bed Status Legend */}
      <Card className="border-gray-100">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Status Bed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-red-500"></div>
              <span>Terisi</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-green-500"></div>
              <span>Tersedia</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-yellow-500"></div>
              <span>Maintenance</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-blue-500"></div>
              <span>Cleaning</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-purple-500"></div>
              <span>Reserved</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bed Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {dialogType === 'view' && 'Detail Bed'}
              {dialogType === 'edit' && 'Edit Bed'}
              {dialogType === 'admit' && 'Admisi Pasien'}
              {dialogType === 'discharge' && 'Pulangkan Pasien'}
            </DialogTitle>
            <DialogDescription>
              {selectedBed && `Bed ${selectedBed.number}`}
            </DialogDescription>
          </DialogHeader>

          {selectedBed && (
            <div className="space-y-4">
              {dialogType === 'view' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Nomor Bed</Label>
                      <p className="text-sm">{selectedBed.number}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Tipe</Label>
                      <p className="text-sm capitalize">{selectedBed.type}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Posisi</Label>
                      <p className="text-sm capitalize">{selectedBed.position}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Status</Label>
                      <Badge className={getBedStatusColor(selectedBed.status)}>
                        {selectedBed.status}
                      </Badge>
                    </div>
                  </div>

                  {selectedBed.equipment.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium">Equipment</Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedBed.equipment.map(eq => (
                          <Badge key={eq} variant="outline">{eq}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedBed.patientId && (
                    <div>
                      <Label className="text-sm font-medium">Pasien</Label>
                      {(() => {
                        const patient = getPatientByBed(selectedBed.id);
                        const admission = getAdmissionByBed(selectedBed.id);
                        return patient && admission ? (
                          <div className="mt-2 p-3 border rounded-lg">
                            <p className="font-medium">{patient.name}</p>
                            <p className="text-sm text-gray-600">{patient.mrNumber}</p>
                            <p className="text-sm text-gray-600">{admission.diagnosis.primary}</p>
                            <p className="text-sm text-gray-500">
                              Masuk: {new Date(admission.admissionDate).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                        ) : null;
                      })()}
                    </div>
                  )}

                  {selectedBed.notes && (
                    <div>
                      <Label className="text-sm font-medium">Catatan</Label>
                      <p className="text-sm mt-1 p-2 bg-gray-50 rounded">{selectedBed.notes}</p>
                    </div>
                  )}
                </div>
              )}

              {dialogType === 'edit' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="bedNumber">Nomor Bed</Label>
                      <Input id="bedNumber" defaultValue={selectedBed.number} />
                    </div>
                    <div>
                      <Label htmlFor="bedType">Tipe Bed</Label>
                      <Select defaultValue={selectedBed.type}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="electric">Electric</SelectItem>
                          <SelectItem value="icu">ICU</SelectItem>
                          <SelectItem value="isolation">Isolation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="bedPosition">Posisi</Label>
                      <Select defaultValue={selectedBed.position}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="window">Dekat Jendela</SelectItem>
                          <SelectItem value="door">Dekat Pintu</SelectItem>
                          <SelectItem value="middle">Tengah</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="bedStatus">Status</Label>
                      <Select 
                        defaultValue={selectedBed.status}
                        onValueChange={(value) => handleStatusChange(selectedBed.id, value as Bed['status'])}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Tersedia</SelectItem>
                          <SelectItem value="occupied">Terisi</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="cleaning">Cleaning</SelectItem>
                          <SelectItem value="reserved">Reserved</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="bedNotes">Catatan</Label>
                    <Textarea 
                      id="bedNotes" 
                      defaultValue={selectedBed.notes || ''} 
                      placeholder="Catatan khusus untuk bed ini..."
                    />
                  </div>
                </div>
              )}

              {dialogType === 'admit' && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="patientSelect">Pilih Pasien</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih pasien untuk diadmisi" />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.filter(p => !beds.some(b => b.patientId === p.id)).map(patient => (
                          <SelectItem key={patient.id} value={patient.id}>
                            {patient.name} - {patient.mrNumber}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="admissionType">Tipe Admisi</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih tipe admisi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="emergency">Emergency</SelectItem>
                        <SelectItem value="elective">Elective</SelectItem>
                        <SelectItem value="transfer">Transfer</SelectItem>
                        <SelectItem value="referral">Referral</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="diagnosis">Diagnosis Utama</Label>
                    <Input id="diagnosis" placeholder="Diagnosis utama pasien" />
                  </div>

                  <div>
                    <Label htmlFor="attendingDoctor">Dokter Penanggung Jawab</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih dokter" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="doc1">dr. Anisa Wijaya, Sp.PD</SelectItem>
                        <SelectItem value="doc2">dr. Budi Santoso, Sp.JP</SelectItem>
                        <SelectItem value="doc3">dr. Citra Dewi, Sp.A</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {dialogType === 'discharge' && (
                <div className="space-y-4">
                  {(() => {
                    const patient = getPatientByBed(selectedBed.id);
                    const admission = getAdmissionByBed(selectedBed.id);
                    return patient && admission ? (
                      <>
                        <div className="p-4 border rounded-lg bg-gray-50">
                          <h3 className="font-medium mb-2">Informasi Pasien</h3>
                          <p><strong>Nama:</strong> {patient.name}</p>
                          <p><strong>MR:</strong> {patient.mrNumber}</p>
                          <p><strong>Diagnosis:</strong> {admission.diagnosis.primary}</p>
                          <p><strong>Lama Rawat:</strong> {Math.ceil((new Date().getTime() - new Date(admission.admissionDate).getTime()) / (1000 * 60 * 60 * 24))} hari</p>
                        </div>

                        <div>
                          <Label htmlFor="dischargeType">Tipe Pulang</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih tipe pulang" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="normal">Pulang Normal</SelectItem>
                              <SelectItem value="aps">Pulang Atas Permintaan Sendiri</SelectItem>
                              <SelectItem value="transfer">Transfer ke RS Lain</SelectItem>
                              <SelectItem value="deceased">Meninggal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="dischargeNotes">Catatan Pulang</Label>
                          <Textarea 
                            id="dischargeNotes" 
                            placeholder="Instruksi dan catatan untuk pasien..."
                            rows={3}
                          />
                        </div>
                      </>
                    ) : null;
                  })()}
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Batal
            </Button>
            {dialogType !== 'view' && (
              <Button className="bg-gradient-to-r from-red-600 to-orange-500">
                {dialogType === 'edit' && 'Simpan Perubahan'}
                {dialogType === 'admit' && 'Admisi Pasien'}
                {dialogType === 'discharge' && 'Pulangkan Pasien'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BedManagement;
