import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaCalendarAlt, 
  FaUserMd, FaStethoscope, FaPills, FaSyringe, FaScalpel,
  FaBandAid, FaHeartbeat, FaEye, FaXRay, FaFlask
} from 'react-icons/fa';
import { toast } from '@/components/ui/use-toast';

// Medical Action Types according to Indonesian Ministry of Health standards
export interface MedicalAction {
  id: string;
  patientId: string;
  visitId: string;
  actionType: 'diagnostic' | 'therapeutic' | 'preventive' | 'rehabilitative' | 'supportive';
  category: string;
  code: string; // ICD-9-CM procedure code
  name: string;
  description: string;
  indication: string;
  contraindication?: string;
  technique: string;
  materials: string[];
  medications: MedicationUsed[];
  duration: number; // in minutes
  complications?: string;
  results: string;
  followUpInstructions: string;
  performedBy: {
    doctorId: string;
    doctorName: string;
    specialization: string;
    licenseNumber: string;
  };
  assistedBy?: {
    staffId: string;
    staffName: string;
    role: string;
  }[];
  location: string;
  equipment: string[];
  anesthesia?: {
    type: 'local' | 'regional' | 'general' | 'none';
    agent?: string;
    dosage?: string;
  };
  vitalSigns: {
    before: VitalSigns;
    during?: VitalSigns[];
    after: VitalSigns;
  };
  consent: {
    obtained: boolean;
    type: 'verbal' | 'written';
    witnessName?: string;
    date: string;
  };
  billing: {
    tariff: number;
    insuranceCovered: boolean;
    patientPayment: number;
  };
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled' | 'postponed';
  priority: 'emergency' | 'urgent' | 'routine' | 'elective';
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  notes: string;
}

interface MedicationUsed {
  name: string;
  dosage: string;
  route: string;
  frequency: string;
  duration: string;
}

interface VitalSigns {
  timestamp: string;
  bloodPressure: string;
  heartRate: number;
  temperature: number;
  respiratoryRate: number;
  oxygenSaturation: number;
  consciousness: string;
}

// Predefined medical action categories according to Indonesian standards
const MEDICAL_ACTION_CATEGORIES = {
  diagnostic: {
    name: 'Diagnostik',
    icon: FaStethoscope,
    subcategories: [
      'Pemeriksaan Fisik',
      'Pemeriksaan Laboratorium',
      'Pemeriksaan Radiologi',
      'Pemeriksaan Patologi',
      'Endoskopi',
      'Biopsi',
      'Elektrokardiografi',
      'Ultrasonografi'
    ]
  },
  therapeutic: {
    name: 'Terapeutik',
    icon: FaPills,
    subcategories: [
      'Pemberian Obat',
      'Injeksi',
      'Infus',
      'Transfusi Darah',
      'Operasi Minor',
      'Operasi Mayor',
      'Perawatan Luka',
      'Fisioterapi'
    ]
  },
  preventive: {
    name: 'Preventif',
    icon: FaSyringe,
    subcategories: [
      'Imunisasi',
      'Vaksinasi',
      'Skrining',
      'Konseling Kesehatan',
      'Edukasi Pasien',
      'Promosi Kesehatan'
    ]
  },
  rehabilitative: {
    name: 'Rehabilitatif',
    icon: FaBandAid,
    subcategories: [
      'Fisioterapi',
      'Okupasi Terapi',
      'Terapi Wicara',
      'Rehabilitasi Medik',
      'Latihan Gerak',
      'Terapi Psikologi'
    ]
  },
  supportive: {
    name: 'Suportif',
    icon: FaHeartbeat,
    subcategories: [
      'Perawatan Paliatif',
      'Manajemen Nyeri',
      'Dukungan Nutrisi',
      'Perawatan Intensif',
      'Monitoring Vital',
      'Oksigenasi'
    ]
  }
};

interface MedicalActionHistoryProps {
  patientId: string;
  visitId?: string;
  medicalActions: MedicalAction[];
  readOnly?: boolean;
  onMedicalActionAdd?: (action: Omit<MedicalAction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onMedicalActionUpdate?: (id: string, action: Partial<MedicalAction>) => void;
  onMedicalActionDelete?: (id: string) => void;
}

const MedicalActionHistory: React.FC<MedicalActionHistoryProps> = ({
  patientId,
  visitId,
  medicalActions,
  readOnly = false,
  onMedicalActionAdd,
  onMedicalActionUpdate,
  onMedicalActionDelete
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAction, setEditingAction] = useState<MedicalAction | null>(null);
  const [formData, setFormData] = useState<Partial<MedicalAction>>({});
  const [activeTab, setActiveTab] = useState('all');

  // Initialize form data
  const initializeForm = () => {
    setFormData({
      patientId,
      visitId: visitId || '',
      actionType: 'diagnostic',
      category: '',
      code: '',
      name: '',
      description: '',
      indication: '',
      technique: '',
      materials: [],
      medications: [],
      duration: 0,
      results: '',
      followUpInstructions: '',
      performedBy: {
        doctorId: '',
        doctorName: '',
        specialization: '',
        licenseNumber: ''
      },
      location: '',
      equipment: [],
      vitalSigns: {
        before: {
          timestamp: new Date().toISOString(),
          bloodPressure: '',
          heartRate: 0,
          temperature: 0,
          respiratoryRate: 0,
          oxygenSaturation: 0,
          consciousness: 'Compos Mentis'
        },
        after: {
          timestamp: new Date().toISOString(),
          bloodPressure: '',
          heartRate: 0,
          temperature: 0,
          respiratoryRate: 0,
          oxygenSaturation: 0,
          consciousness: 'Compos Mentis'
        }
      },
      consent: {
        obtained: false,
        type: 'verbal',
        date: new Date().toISOString()
      },
      billing: {
        tariff: 0,
        insuranceCovered: false,
        patientPayment: 0
      },
      status: 'planned',
      priority: 'routine',
      notes: ''
    });
  };

  // Handle form submission
  const handleSubmit = () => {
    if (!formData.name || !formData.actionType || !formData.category) {
      toast({
        title: "Error",
        description: "Mohon lengkapi data yang diperlukan",
        variant: "destructive"
      });
      return;
    }

    if (editingAction) {
      // Update existing action
      if (onMedicalActionUpdate) {
        onMedicalActionUpdate(editingAction.id, {
          ...formData,
          updatedAt: new Date().toISOString()
        });
      }
      toast({
        title: "Berhasil",
        description: "Riwayat tindakan berhasil diperbarui"
      });
    } else {
      // Add new action
      if (onMedicalActionAdd) {
        onMedicalActionAdd({
          ...formData as Omit<MedicalAction, 'id' | 'createdAt' | 'updatedAt'>
        });
      }
      toast({
        title: "Berhasil",
        description: "Riwayat tindakan berhasil ditambahkan"
      });
    }

    setIsDialogOpen(false);
    setEditingAction(null);
    initializeForm();
  };

  // Handle edit action
  const handleEdit = (action: MedicalAction) => {
    setEditingAction(action);
    setFormData(action);
    setIsDialogOpen(true);
  };

  // Handle delete action
  const handleDelete = (actionId: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus riwayat tindakan ini?')) {
      if (onMedicalActionDelete) {
        onMedicalActionDelete(actionId);
      }
      toast({
        title: "Berhasil",
        description: "Riwayat tindakan berhasil dihapus"
      });
    }
  };

  // Filter actions by type
  const filteredActions = medicalActions.filter(action => {
    if (activeTab === 'all') return true;
    return action.actionType === activeTab;
  });

  // Get status badge color
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'in_progress': return 'bg-blue-500';
      case 'planned': return 'bg-yellow-500';
      case 'cancelled': return 'bg-red-500';
      case 'postponed': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  // Get priority badge color
  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'emergency': return 'bg-red-600';
      case 'urgent': return 'bg-orange-500';
      case 'routine': return 'bg-blue-500';
      case 'elective': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="border-red-100">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-semibold">Riwayat Tindakan Medis</CardTitle>
            <CardDescription>
              Dokumentasi lengkap tindakan medis sesuai standar Kemenkes RI
            </CardDescription>
          </div>
          {!readOnly && (
            <Button 
              onClick={() => {
                initializeForm();
                setIsDialogOpen(true);
              }}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaPlus className="mr-2" size={14} />
              Tambah Tindakan
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="all">Semua</TabsTrigger>
            <TabsTrigger value="diagnostic">Diagnostik</TabsTrigger>
            <TabsTrigger value="therapeutic">Terapeutik</TabsTrigger>
            <TabsTrigger value="preventive">Preventif</TabsTrigger>
            <TabsTrigger value="rehabilitative">Rehabilitatif</TabsTrigger>
            <TabsTrigger value="supportive">Suportif</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {filteredActions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FaStethoscope className="mx-auto text-4xl mb-4 opacity-50" />
                <p>Belum ada riwayat tindakan medis</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredActions.map(action => {
                  const CategoryIcon = MEDICAL_ACTION_CATEGORIES[action.actionType]?.icon || FaStethoscope;
                  
                  return (
                    <Card key={action.id} className="border-l-4 border-l-red-500">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <CategoryIcon className="text-red-600" size={20} />
                            <div>
                              <h3 className="font-semibold text-lg">{action.name}</h3>
                              <p className="text-sm text-gray-600">{action.category}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`${getStatusBadgeColor(action.status)} text-white`}>
                              {action.status}
                            </Badge>
                            <Badge className={`${getPriorityBadgeColor(action.priority)} text-white`}>
                              {action.priority}
                            </Badge>
                            {!readOnly && (
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEdit(action)}
                                >
                                  <FaEdit size={12} />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDelete(action.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <FaTrash size={12} />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p><strong>Kode Tindakan:</strong> {action.code}</p>
                            <p><strong>Indikasi:</strong> {action.indication}</p>
                            <p><strong>Durasi:</strong> {action.duration} menit</p>
                            <p><strong>Lokasi:</strong> {action.location}</p>
                          </div>
                          <div>
                            <p><strong>Dokter:</strong> {action.performedBy.doctorName}</p>
                            <p><strong>Spesialisasi:</strong> {action.performedBy.specialization}</p>
                            <p><strong>Tanggal:</strong> {new Date(action.createdAt).toLocaleDateString('id-ID')}</p>
                            <p><strong>Tarif:</strong> Rp {action.billing.tariff.toLocaleString('id-ID')}</p>
                          </div>
                        </div>

                        {action.description && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm"><strong>Deskripsi:</strong> {action.description}</p>
                          </div>
                        )}

                        {action.results && (
                          <div className="mt-3 p-3 bg-green-50 rounded-lg">
                            <p className="text-sm"><strong>Hasil:</strong> {action.results}</p>
                          </div>
                        )}

                        {action.complications && (
                          <div className="mt-3 p-3 bg-red-50 rounded-lg">
                            <p className="text-sm"><strong>Komplikasi:</strong> {action.complications}</p>
                          </div>
                        )}

                        {action.followUpInstructions && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm"><strong>Instruksi Lanjutan:</strong> {action.followUpInstructions}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingAction ? 'Edit Tindakan Medis' : 'Tambah Tindakan Medis'}
            </DialogTitle>
            <DialogDescription>
              Lengkapi informasi tindakan medis sesuai standar dokumentasi RME
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="actionType">Jenis Tindakan *</Label>
                <Select 
                  value={formData.actionType} 
                  onValueChange={(value) => setFormData({...formData, actionType: value as any})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis tindakan" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(MEDICAL_ACTION_CATEGORIES).map(([key, category]) => (
                      <SelectItem key={key} value={key}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="category">Kategori *</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({...formData, category: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.actionType && MEDICAL_ACTION_CATEGORIES[formData.actionType]?.subcategories.map(sub => (
                      <SelectItem key={sub} value={sub}>
                        {sub}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="code">Kode Tindakan (ICD-9-CM)</Label>
                <Input
                  id="code"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({...formData, code: e.target.value})}
                  placeholder="Contoh: 99.25"
                />
              </div>

              <div>
                <Label htmlFor="name">Nama Tindakan *</Label>
                <Input
                  id="name"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Nama tindakan medis"
                />
              </div>
            </div>

            {/* Description and Indication */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="indication">Indikasi *</Label>
                <Textarea
                  id="indication"
                  value={formData.indication || ''}
                  onChange={(e) => setFormData({...formData, indication: e.target.value})}
                  placeholder="Indikasi dilakukan tindakan"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="description">Deskripsi Tindakan</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Deskripsi detail tindakan"
                  rows={3}
                />
              </div>
            </div>

            {/* Status and Priority */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData({...formData, status: value as any})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planned">Direncanakan</SelectItem>
                    <SelectItem value="in_progress">Sedang Berlangsung</SelectItem>
                    <SelectItem value="completed">Selesai</SelectItem>
                    <SelectItem value="cancelled">Dibatalkan</SelectItem>
                    <SelectItem value="postponed">Ditunda</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="priority">Prioritas</Label>
                <Select 
                  value={formData.priority} 
                  onValueChange={(value) => setFormData({...formData, priority: value as any})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="emergency">Darurat</SelectItem>
                    <SelectItem value="urgent">Mendesak</SelectItem>
                    <SelectItem value="routine">Rutin</SelectItem>
                    <SelectItem value="elective">Elektif</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="duration">Durasi (menit)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration || 0}
                  onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value) || 0})}
                  placeholder="0"
                />
              </div>
            </div>

            {/* Results and Follow-up */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="results">Hasil Tindakan</Label>
                <Textarea
                  id="results"
                  value={formData.results || ''}
                  onChange={(e) => setFormData({...formData, results: e.target.value})}
                  placeholder="Hasil dan outcome tindakan"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="followUpInstructions">Instruksi Lanjutan</Label>
                <Textarea
                  id="followUpInstructions"
                  value={formData.followUpInstructions || ''}
                  onChange={(e) => setFormData({...formData, followUpInstructions: e.target.value})}
                  placeholder="Instruksi perawatan lanjutan"
                  rows={3}
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="notes">Catatan Tambahan</Label>
              <Textarea
                id="notes"
                value={formData.notes || ''}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Catatan tambahan terkait tindakan"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              <FaTimes className="mr-2" size={14} />
              Batal
            </Button>
            <Button onClick={handleSubmit}>
              <FaSave className="mr-2" size={14} />
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default MedicalActionHistory;
