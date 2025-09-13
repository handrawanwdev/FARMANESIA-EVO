import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  FaClipboardList, FaCheck, FaTimes, FaClock, FaEye, 
  FaBed, FaUserMd, FaExclamationTriangle, FaFilter 
} from 'react-icons/fa';
import { OutpatientReferral, ReferralApproval, ReferralNote } from '@/types/referral';
import { Patient } from '@/types/inpatient';

interface ReferralManagementProps {
  userRole: 'doctor' | 'head_nurse' | 'admin' | 'medical_director';
  userId: string;
}

const ReferralManagement: React.FC<ReferralManagementProps> = ({ userRole, userId }) => {
  const [referrals, setReferrals] = useState<OutpatientReferral[]>([]);
  const [selectedReferral, setSelectedReferral] = useState<OutpatientReferral | null>(null);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isBedAssignmentOpen, setIsBedAssignmentOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');
  const [filters, setFilters] = useState({
    urgency: '',
    roomType: '',
    dateRange: { start: '', end: '' }
  });

  const [reviewData, setReviewData] = useState({
    decision: 'approved' as 'approved' | 'rejected' | 'needs_review',
    comments: '',
    conditions: [] as string[]
  });

  const [bedAssignment, setBedAssignment] = useState({
    roomId: '',
    bedId: '',
    assignmentNotes: ''
  });

  // Mock data
  useEffect(() => {
    const mockReferrals: OutpatientReferral[] = [
      {
        id: 'ref-1',
        referralNumber: 'REF-2025-001',
        patientId: 'patient-1',
        patientVisitId: 'visit-1',
        referringDoctorId: 'doc-1',
        referringDoctorName: 'dr. Ahmad Wijaya, Sp.PD',
        referralDate: new Date().toISOString(),
        urgency: 'urgent',
        diagnosis: {
          primary: 'Pneumonia',
          secondary: ['Hipertensi', 'Diabetes Mellitus'],
          icdCode: 'J18.9'
        },
        clinicalSummary: 'Pasien datang dengan keluhan sesak napas, demam tinggi, dan batuk produktif. Hasil rontgen menunjukkan infiltrat di paru kanan.',
        reasonForAdmission: 'Memerlukan observasi ketat dan terapi antibiotik intravena',
        requestedRoomType: 'standard',
        estimatedLengthOfStay: 5,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'ref-2',
        referralNumber: 'REF-2025-002',
        patientId: 'patient-2',
        patientVisitId: 'visit-2',
        referringDoctorId: 'doc-2',
        referringDoctorName: 'dr. Siti Nurhaliza, Sp.A',
        referralDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        urgency: 'emergency',
        diagnosis: {
          primary: 'Appendicitis Acute',
          icdCode: 'K35.9'
        },
        clinicalSummary: 'Anak usia 8 tahun dengan nyeri perut kanan bawah akut, demam, dan muntah.',
        reasonForAdmission: 'Perlu tindakan appendectomy segera',
        requestedRoomType: 'standard',
        estimatedLengthOfStay: 3,
        status: 'approved',
        approvedBy: 'dr. Medical Director',
        approvedDate: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        assignedRoomId: 'room-1',
        assignedBedId: 'bed-3',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
      }
    ];
    setReferrals(mockReferrals);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500 text-white';
      case 'approved': return 'bg-green-500 text-white';
      case 'rejected': return 'bg-red-500 text-white';
      case 'admitted': return 'bg-blue-500 text-white';
      case 'cancelled': return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'emergency': return 'bg-red-500 text-white';
      case 'urgent': return 'bg-orange-500 text-white';
      case 'routine': return 'bg-blue-500 text-white';
      case 'elective': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const filteredReferrals = referrals.filter(referral => {
    if (activeTab !== 'all' && referral.status !== activeTab) return false;
    if (filters.urgency && referral.urgency !== filters.urgency) return false;
    if (filters.roomType && referral.requestedRoomType !== filters.roomType) return false;
    return true;
  });

  const handleReviewReferral = (referral: OutpatientReferral) => {
    setSelectedReferral(referral);
    setIsReviewDialogOpen(true);
  };

  const handleBedAssignment = (referral: OutpatientReferral) => {
    setSelectedReferral(referral);
    setIsBedAssignmentOpen(true);
  };

  const submitReview = async () => {
    if (!selectedReferral) return;

    try {
      const response = await fetch(`/api/referral/${selectedReferral.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...reviewData,
          reviewedBy: userId,
          reviewedByRole: userRole
        })
      });

      if (response.ok) {
        // Update local state
        setReferrals(prev => prev.map(ref => 
          ref.id === selectedReferral.id 
            ? { ...ref, status: reviewData.decision === 'approved' ? 'approved' : 'rejected' }
            : ref
        ));
        setIsReviewDialogOpen(false);
        setReviewData({ decision: 'approved', comments: '', conditions: [] });
      }
    } catch (error) {
      console.error('Error submitting review:', error);
    }
  };

  const submitBedAssignment = async () => {
    if (!selectedReferral) return;

    try {
      const response = await fetch(`/api/referral/${selectedReferral.id}/assign-bed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bedAssignment)
      });

      if (response.ok) {
        setReferrals(prev => prev.map(ref => 
          ref.id === selectedReferral.id 
            ? { 
                ...ref, 
                assignedRoomId: bedAssignment.roomId,
                assignedBedId: bedAssignment.bedId,
                status: 'admitted'
              }
            : ref
        ));
        setIsBedAssignmentOpen(false);
        setBedAssignment({ roomId: '', bedId: '', assignmentNotes: '' });
      }
    } catch (error) {
      console.error('Error assigning bed:', error);
    }
  };

  const canReview = userRole === 'head_nurse' || userRole === 'medical_director';
  const canAssignBed = userRole === 'head_nurse' || userRole === 'admin';

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-red-100">
        <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
          <CardTitle className="text-xl flex items-center gap-2">
            <FaClipboardList className="text-red-600" />
            Manajemen Rujukan Rawat Inap
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FaFilter />
            Filter Rujukan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Tingkat Urgensi</Label>
              <Select value={filters.urgency} onValueChange={(value) => setFilters(prev => ({ ...prev, urgency: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua Urgensi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Semua Urgensi</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="routine">Routine</SelectItem>
                  <SelectItem value="elective">Elective</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tipe Ruangan</Label>
              <Select value={filters.roomType} onValueChange={(value) => setFilters(prev => ({ ...prev, roomType: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Semua Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Semua Tipe</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="vip">VIP</SelectItem>
                  <SelectItem value="icu">ICU</SelectItem>
                  <SelectItem value="isolation">Isolasi</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tanggal</Label>
              <Input 
                type="date" 
                value={filters.dateRange.start}
                onChange={(e) => setFilters(prev => ({ 
                  ...prev, 
                  dateRange: { ...prev.dateRange, start: e.target.value }
                }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referral Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="pending">Menunggu</TabsTrigger>
          <TabsTrigger value="approved">Disetujui</TabsTrigger>
          <TabsTrigger value="rejected">Ditolak</TabsTrigger>
          <TabsTrigger value="admitted">Dirawat</TabsTrigger>
          <TabsTrigger value="all">Semua</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredReferrals.length > 0 ? (
            filteredReferrals.map(referral => (
              <Card key={referral.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{referral.referralNumber}</h3>
                        <Badge className={getStatusColor(referral.status)}>
                          {referral.status}
                        </Badge>
                        <Badge className={getUrgencyColor(referral.urgency)}>
                          {referral.urgency}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Dokter Perujuk</p>
                          <p className="font-medium">{referral.referringDoctorName}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Diagnosis Utama</p>
                          <p className="font-medium">{referral.diagnosis.primary}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Tipe Ruangan</p>
                          <p className="font-medium capitalize">{referral.requestedRoomType}</p>
                        </div>
                      </div>

                      <div className="mt-3">
                        <p className="text-gray-600 text-sm">Alasan Rawat Inap:</p>
                        <p className="text-sm">{referral.reasonForAdmission}</p>
                      </div>

                      {referral.assignedRoomId && (
                        <div className="mt-2 p-2 bg-green-50 rounded text-sm">
                          <p className="text-green-800">
                            <FaBed className="inline mr-1" />
                            Bed telah ditetapkan: Room {referral.assignedRoomId} - Bed {referral.assignedBedId}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div className="ml-4 flex flex-col gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setSelectedReferral(referral)}
                      >
                        <FaEye className="mr-1" size={12} />
                        Detail
                      </Button>
                      
                      {canReview && referral.status === 'pending' && (
                        <Button 
                          size="sm" 
                          className="bg-gradient-to-r from-red-600 to-orange-500"
                          onClick={() => handleReviewReferral(referral)}
                        >
                          <FaCheck className="mr-1" size={12} />
                          Review
                        </Button>
                      )}
                      
                      {canAssignBed && referral.status === 'approved' && !referral.assignedBedId && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleBedAssignment(referral)}
                        >
                          <FaBed className="mr-1" size={12} />
                          Assign Bed
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500 border-t pt-2">
                    Dibuat: {new Date(referral.referralDate).toLocaleString('id-ID')}
                    {referral.approvedDate && (
                      <span className="ml-4">
                        Disetujui: {new Date(referral.approvedDate).toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">Tidak ada rujukan ditemukan</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Rujukan</DialogTitle>
          </DialogHeader>
          
          {selectedReferral && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">{selectedReferral.referralNumber}</h3>
                <p><strong>Diagnosis:</strong> {selectedReferral.diagnosis.primary}</p>
                <p><strong>Alasan:</strong> {selectedReferral.reasonForAdmission}</p>
              </div>

              <div>
                <Label>Keputusan Review</Label>
                <Select 
                  value={reviewData.decision} 
                  onValueChange={(value) => setReviewData(prev => ({ ...prev, decision: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="approved">Disetujui</SelectItem>
                    <SelectItem value="rejected">Ditolak</SelectItem>
                    <SelectItem value="needs_review">Perlu Review Lebih Lanjut</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Komentar</Label>
                <Textarea
                  value={reviewData.comments}
                  onChange={(e) => setReviewData(prev => ({ ...prev, comments: e.target.value }))}
                  placeholder="Berikan komentar atau catatan..."
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
              Batal
            </Button>
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500"
              onClick={submitReview}
            >
              Simpan Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bed Assignment Dialog */}
      <Dialog open={isBedAssignmentOpen} onOpenChange={setIsBedAssignmentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Bed</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Pilih Ruangan</Label>
              <Select 
                value={bedAssignment.roomId} 
                onValueChange={(value) => setBedAssignment(prev => ({ ...prev, roomId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih ruangan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="room-1">Ruang Melati 1</SelectItem>
                  <SelectItem value="room-2">Ruang Melati 2</SelectItem>
                  <SelectItem value="room-3">Ruang Mawar 1</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Pilih Bed</Label>
              <Select 
                value={bedAssignment.bedId} 
                onValueChange={(value) => setBedAssignment(prev => ({ ...prev, bedId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih bed" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bed-1">Bed A1</SelectItem>
                  <SelectItem value="bed-2">Bed A2</SelectItem>
                  <SelectItem value="bed-3">Bed B1</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Catatan Assignment</Label>
              <Textarea
                value={bedAssignment.assignmentNotes}
                onChange={(e) => setBedAssignment(prev => ({ ...prev, assignmentNotes: e.target.value }))}
                placeholder="Catatan khusus untuk assignment..."
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBedAssignmentOpen(false)}>
              Batal
            </Button>
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500"
              onClick={submitBedAssignment}
            >
              Assign Bed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReferralManagement;
