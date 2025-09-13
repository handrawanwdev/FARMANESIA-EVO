import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { FaHospital, FaBed, FaUserMd, FaClipboardList, FaExclamationTriangle, FaClock } from 'react-icons/fa';
import { OutpatientReferral, BedAvailabilityResponse } from '@/types/referral';
import { Patient } from '@/types/inpatient';

interface OutpatientReferralFormProps {
  patient: Patient;
  visitId: string;
  doctorId: string;
  doctorName: string;
  onSubmit?: (referral: Omit<OutpatientReferral, 'id' | 'referralNumber' | 'createdAt' | 'updatedAt'>) => void;
  onCancel?: () => void;
}

const OutpatientReferralForm: React.FC<OutpatientReferralFormProps> = ({
  patient,
  visitId,
  doctorId,
  doctorName,
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    urgency: 'routine' as const,
    primaryDiagnosis: '',
    secondaryDiagnosis: [] as string[],
    icdCode: '',
    clinicalSummary: '',
    reasonForAdmission: '',
    recommendedTreatment: '',
    requestedRoomType: 'standard' as const,
    estimatedLengthOfStay: '',
    specialRequirements: [] as string[],
  });

  const [availableBeds, setAvailableBeds] = useState<BedAvailabilityResponse | null>(null);
  const [isCheckingBeds, setIsCheckingBeds] = useState(false);
  const [showBedDialog, setShowBedDialog] = useState(false);
  const [newSecondaryDiagnosis, setNewSecondaryDiagnosis] = useState('');
  const [newRequirement, setNewRequirement] = useState('');

  const urgencyOptions = [
    { value: 'emergency', label: 'Emergency', color: 'bg-red-500', icon: <FaExclamationTriangle /> },
    { value: 'urgent', label: 'Urgent', color: 'bg-orange-500', icon: <FaClock /> },
    { value: 'routine', label: 'Routine', color: 'bg-blue-500', icon: <FaClipboardList /> },
    { value: 'elective', label: 'Elective', color: 'bg-green-500', icon: <FaHospital /> }
  ];

  const roomTypeOptions = [
    { value: 'standard', label: 'Standard', description: 'Ruang perawatan standar' },
    { value: 'vip', label: 'VIP', description: 'Ruang VIP dengan fasilitas lengkap' },
    { value: 'icu', label: 'ICU', description: 'Intensive Care Unit' },
    { value: 'isolation', label: 'Isolasi', description: 'Ruang isolasi khusus' }
  ];

  const checkBedAvailability = async () => {
    setIsCheckingBeds(true);
    try {
      const response = await fetch('/api/referral/bed-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomType: formData.requestedRoomType,
          urgency: formData.urgency,
          specialRequirements: formData.specialRequirements,
          genderPreference: patient.gender
        })
      });
      
      if (response.ok) {
        const bedData = await response.json();
        setAvailableBeds(bedData.data);
        setShowBedDialog(true);
      }
    } catch (error) {
      console.error('Error checking bed availability:', error);
      // Show mock data for demo
      setAvailableBeds({
        availableBeds: [
          {
            roomId: 'room-1',
            roomName: 'Ruang Melati 1',
            bedId: 'bed-2',
            bedNumber: 'A2',
            roomType: formData.requestedRoomType,
            facilities: ['AC', 'TV', 'Kamar Mandi Dalam'],
            estimatedCost: 350000
          },
          {
            roomId: 'room-2',
            roomName: 'Ruang Mawar 2',
            bedId: 'bed-6',
            bedNumber: 'B1',
            roomType: formData.requestedRoomType,
            facilities: ['AC', 'TV', 'Kulkas'],
            estimatedCost: 400000
          }
        ]
      });
      setShowBedDialog(true);
    } finally {
      setIsCheckingBeds(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const referralData: Omit<OutpatientReferral, 'id' | 'referralNumber' | 'createdAt' | 'updatedAt'> = {
      patientId: patient.id,
      patientVisitId: visitId,
      referringDoctorId: doctorId,
      referringDoctorName: doctorName,
      referralDate: new Date().toISOString(),
      urgency: formData.urgency,
      diagnosis: {
        primary: formData.primaryDiagnosis,
        secondary: formData.secondaryDiagnosis,
        icdCode: formData.icdCode
      },
      clinicalSummary: formData.clinicalSummary,
      reasonForAdmission: formData.reasonForAdmission,
      recommendedTreatment: formData.recommendedTreatment,
      requestedRoomType: formData.requestedRoomType,
      estimatedLengthOfStay: formData.estimatedLengthOfStay ? parseInt(formData.estimatedLengthOfStay) : undefined,
      specialRequirements: formData.specialRequirements,
      status: 'pending'
    };

    if (onSubmit) {
      onSubmit(referralData);
    }
  };

  const addSecondaryDiagnosis = () => {
    if (newSecondaryDiagnosis.trim()) {
      setFormData(prev => ({
        ...prev,
        secondaryDiagnosis: [...prev.secondaryDiagnosis, newSecondaryDiagnosis.trim()]
      }));
      setNewSecondaryDiagnosis('');
    }
  };

  const removeSecondaryDiagnosis = (index: number) => {
    setFormData(prev => ({
      ...prev,
      secondaryDiagnosis: prev.secondaryDiagnosis.filter((_, i) => i !== index)
    }));
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setFormData(prev => ({
        ...prev,
        specialRequirements: [...prev.specialRequirements, newRequirement.trim()]
      }));
      setNewRequirement('');
    }
  };

  const removeRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specialRequirements: prev.specialRequirements.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="space-y-6">
      {/* Patient Information */}
      <Card className="border-red-100">
        <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
          <CardTitle className="text-lg flex items-center gap-2">
            <FaUserMd className="text-red-600" />
            Rujukan Rawat Inap
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <Label className="text-gray-600">Nama Pasien</Label>
              <p className="font-medium">{patient.name}</p>
            </div>
            <div>
              <Label className="text-gray-600">No. MR</Label>
              <p className="font-medium">{patient.mrNumber}</p>
            </div>
            <div>
              <Label className="text-gray-600">Dokter Perujuk</Label>
              <p className="font-medium">{doctorName}</p>
            </div>
            <div>
              <Label className="text-gray-600">Tanggal Rujukan</Label>
              <p className="font-medium">{new Date().toLocaleDateString('id-ID')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Urgency and Room Type */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tingkat Urgensi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {urgencyOptions.map(option => (
                <div
                  key={option.value}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    formData.urgency === option.value
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setFormData(prev => ({ ...prev, urgency: option.value as any }))}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${option.color} text-white`}>
                      {option.icon}
                    </div>
                    <span className="font-medium">{option.label}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tipe Ruangan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {roomTypeOptions.map(option => (
                <div
                  key={option.value}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    formData.requestedRoomType === option.value
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setFormData(prev => ({ ...prev, requestedRoomType: option.value as any }))}
                >
                  <div className="flex items-center gap-3">
                    <FaBed className="text-gray-600" />
                    <div>
                      <p className="font-medium">{option.label}</p>
                      <p className="text-xs text-gray-600">{option.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Medical Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informasi Medis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="primaryDiagnosis">Diagnosis Utama *</Label>
                <Input
                  id="primaryDiagnosis"
                  value={formData.primaryDiagnosis}
                  onChange={(e) => setFormData(prev => ({ ...prev, primaryDiagnosis: e.target.value }))}
                  placeholder="Masukkan diagnosis utama"
                  required
                />
              </div>
              <div>
                <Label htmlFor="icdCode">Kode ICD *</Label>
                <Input
                  id="icdCode"
                  value={formData.icdCode}
                  onChange={(e) => setFormData(prev => ({ ...prev, icdCode: e.target.value }))}
                  placeholder="Contoh: A09.9"
                  required
                />
              </div>
            </div>

            {/* Secondary Diagnosis */}
            <div>
              <Label>Diagnosis Sekunder</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newSecondaryDiagnosis}
                  onChange={(e) => setNewSecondaryDiagnosis(e.target.value)}
                  placeholder="Tambah diagnosis sekunder"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSecondaryDiagnosis())}
                />
                <Button type="button" onClick={addSecondaryDiagnosis} size="sm">
                  Tambah
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.secondaryDiagnosis.map((diagnosis, index) => (
                  <Badge key={index} variant="outline" className="cursor-pointer" onClick={() => removeSecondaryDiagnosis(index)}>
                    {diagnosis} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="clinicalSummary">Ringkasan Klinis *</Label>
              <Textarea
                id="clinicalSummary"
                value={formData.clinicalSummary}
                onChange={(e) => setFormData(prev => ({ ...prev, clinicalSummary: e.target.value }))}
                placeholder="Jelaskan kondisi klinis pasien saat ini..."
                rows={3}
                required
              />
            </div>

            <div>
              <Label htmlFor="reasonForAdmission">Alasan Rawat Inap *</Label>
              <Textarea
                id="reasonForAdmission"
                value={formData.reasonForAdmission}
                onChange={(e) => setFormData(prev => ({ ...prev, reasonForAdmission: e.target.value }))}
                placeholder="Jelaskan mengapa pasien perlu dirawat inap..."
                rows={3}
                required
              />
            </div>

            <div>
              <Label htmlFor="recommendedTreatment">Rencana Terapi</Label>
              <Textarea
                id="recommendedTreatment"
                value={formData.recommendedTreatment}
                onChange={(e) => setFormData(prev => ({ ...prev, recommendedTreatment: e.target.value }))}
                placeholder="Rencana pengobatan dan terapi..."
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {/* Additional Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informasi Tambahan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="estimatedLengthOfStay">Perkiraan Lama Rawat (hari)</Label>
              <Input
                id="estimatedLengthOfStay"
                type="number"
                value={formData.estimatedLengthOfStay}
                onChange={(e) => setFormData(prev => ({ ...prev, estimatedLengthOfStay: e.target.value }))}
                placeholder="Contoh: 3"
                min="1"
              />
            </div>

            {/* Special Requirements */}
            <div>
              <Label>Kebutuhan Khusus</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newRequirement}
                  onChange={(e) => setNewRequirement(e.target.value)}
                  placeholder="Tambah kebutuhan khusus"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                />
                <Button type="button" onClick={addRequirement} size="sm">
                  Tambah
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.specialRequirements.map((req, index) => (
                  <Badge key={index} variant="outline" className="cursor-pointer" onClick={() => removeRequirement(index)}>
                    {req} ×
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={checkBedAvailability}
            disabled={isCheckingBeds}
            className="flex items-center gap-2"
          >
            <FaBed />
            {isCheckingBeds ? 'Mengecek...' : 'Cek Ketersediaan Bed'}
          </Button>
          <Button
            type="submit"
            className="bg-gradient-to-r from-red-600 to-orange-500 flex-1"
          >
            Kirim Rujukan
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Batal
          </Button>
        </div>
      </form>

      {/* Bed Availability Dialog */}
      <Dialog open={showBedDialog} onOpenChange={setShowBedDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Ketersediaan Bed</DialogTitle>
          </DialogHeader>
          
          {availableBeds && (
            <div className="space-y-4">
              {availableBeds.availableBeds.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Ditemukan {availableBeds.availableBeds.length} bed tersedia untuk tipe ruangan {formData.requestedRoomType}:
                  </p>
                  {availableBeds.availableBeds.map(bed => (
                    <div key={bed.bedId} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{bed.roomName} - Bed {bed.bedNumber}</h4>
                          <p className="text-sm text-gray-600 capitalize">{bed.roomType}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {bed.facilities.map(facility => (
                              <Badge key={facility} variant="outline" className="text-xs">
                                {facility}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-green-600">
                            Rp {bed.estimatedCost.toLocaleString('id-ID')}/hari
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500">Tidak ada bed tersedia saat ini</p>
                  {availableBeds.waitingList && (
                    <p className="text-sm text-orange-600 mt-2">
                      Posisi waiting list: {availableBeds.waitingList.position}
                      <br />
                      Estimasi waktu tunggu: {availableBeds.waitingList.estimatedWaitTime}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBedDialog(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OutpatientReferralForm;
