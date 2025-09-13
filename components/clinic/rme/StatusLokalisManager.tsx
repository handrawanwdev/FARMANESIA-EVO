import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter 
} from '@/components/ui/dialog';
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaEye } from 'react-icons/fa';
import InteractiveAnatomyViewer from '../anatomy/InteractiveAnatomyViewer';

// Status lokalis data structure
export interface StatusLokalis {
  id: string;
  organSystem: string;
  findings: string;
  date: string;
  doctor: string;
}

interface StatusLokalisManagerProps {
  patientId: string | number;
  patientGender: 'male' | 'female';
  statusLokalis: StatusLokalis[];
  readOnly?: boolean;
  onStatusLokalisChange?: (statusLokalis: StatusLokalis[]) => void;
}

const StatusLokalisManager: React.FC<StatusLokalisManagerProps> = ({
  patientId,
  patientGender,
  statusLokalis,
  readOnly = false,
  onStatusLokalisChange
}) => {
  const [localStatusLokalis, setLocalStatusLokalis] = useState<StatusLokalis[]>(statusLokalis);
  const [showAnatomyViewer, setShowAnatomyViewer] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StatusLokalis | null>(null);
  const [editFindings, setEditFindings] = useState('');

  // Generate unique ID for new status lokalis
  const generateId = () => {
    return `sl_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  };

  // Handle adding new status lokalis from anatomy viewer
  const handleStatusLokalisAdd = (data: Omit<StatusLokalis, 'id'>) => {
    const newStatusLokalis: StatusLokalis = {
      ...data,
      id: generateId()
    };
    
    const updatedList = [...localStatusLokalis, newStatusLokalis];
    setLocalStatusLokalis(updatedList);
    
    if (onStatusLokalisChange) {
      onStatusLokalisChange(updatedList);
    }
  };

  // Handle updating existing status lokalis
  const handleStatusLokalisUpdate = (id: string, data: Partial<StatusLokalis>) => {
    const updatedList = localStatusLokalis.map(item => 
      item.id === id ? { ...item, ...data } : item
    );
    setLocalStatusLokalis(updatedList);
    
    if (onStatusLokalisChange) {
      onStatusLokalisChange(updatedList);
    }
  };

  // Handle deleting status lokalis
  const handleStatusLokalisDelete = (id: string) => {
    const updatedList = localStatusLokalis.filter(item => item.id !== id);
    setLocalStatusLokalis(updatedList);
    
    if (onStatusLokalisChange) {
      onStatusLokalisChange(updatedList);
    }
  };

  // Handle manual edit
  const handleManualEdit = (item: StatusLokalis) => {
    setEditingItem(item);
    setEditFindings(item.findings);
    setIsEditDialogOpen(true);
  };

  // Save manual edit
  const handleSaveManualEdit = () => {
    if (editingItem && editFindings.trim()) {
      handleStatusLokalisUpdate(editingItem.id, {
        findings: editFindings.trim(),
        date: new Date().toISOString()
      });
      setIsEditDialogOpen(false);
      setEditingItem(null);
      setEditFindings('');
    }
  };

  // Get system name mapping
  const getSystemName = (systemId: string) => {
    const systemNames: { [key: string]: string } = {
      'integumentary': 'Sistem Integumen',
      'muscular': 'Sistem Otot',
      'skeletal': 'Sistem Rangka',
      'lymphatic': 'Sistem Limfatik',
      'nervous': 'Sistem Saraf',
      'circulatory': 'Sistem Sirkulasi',
      'reproductive': 'Sistem Reproduksi',
      'respiratory': 'Sistem Pernapasan',
      'endocrine': 'Sistem Endokrin',
      'digestive': 'Sistem Pencernaan',
      'urinary': 'Sistem Kemih'
    };
    return systemNames[systemId] || systemId;
  };

  return (
    <div className="space-y-6">
      {/* Status Lokalis List */}
      <Card className="border-red-100">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-bold text-gray-800">
              Status Lokalis
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAnatomyViewer(!showAnatomyViewer)}
                className="border-red-100 hover:bg-red-50 text-red-600"
              >
                <FaEye className="mr-1" />
                {showAnatomyViewer ? 'Sembunyikan' : 'Tampilkan'} Anatomi
              </Button>
              {!readOnly && (
                <Button
                  size="sm"
                  onClick={() => setShowAnatomyViewer(true)}
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                >
                  <FaPlus className="mr-1" />
                  Tambah
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {localStatusLokalis.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="mb-2">Belum ada temuan status lokalis</div>
              {!readOnly && (
                <div className="text-sm">
                  Klik "Tampilkan Anatomi" untuk menambahkan temuan pada sistem organ
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {localStatusLokalis.map(item => (
                <div 
                  key={item.id}
                  className="p-4 border border-gray-200 rounded-lg bg-white hover:border-red-100 transition-colors"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                        {getSystemName(item.organSystem)}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {new Date(item.date).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    {!readOnly && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleManualEdit(item)}
                          className="h-8 px-2 text-blue-600 hover:bg-blue-50"
                        >
                          <FaEdit size={12} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusLokalisDelete(item.id)}
                          className="h-8 px-2 text-red-600 hover:bg-red-50"
                        >
                          <FaTrash size={12} />
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">
                    {item.findings}
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    Oleh: {item.doctor}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interactive Anatomy Viewer */}
      {showAnatomyViewer && (
        <InteractiveAnatomyViewer
          patientId={patientId}
          gender={patientGender}
          statusLokalis={localStatusLokalis}
          readOnly={readOnly}
          onStatusLokalisAdd={handleStatusLokalisAdd}
          onStatusLokalisUpdate={handleStatusLokalisUpdate}
          onStatusLokalisDelete={handleStatusLokalisDelete}
        />
      )}

      {/* Manual Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>Edit Status Lokalis</DialogTitle>
            <DialogDescription>
              {editingItem && (
                <span>
                  Sistem: <strong>{getSystemName(editingItem.organSystem)}</strong>
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-findings">Temuan Pemeriksaan</Label>
              <Textarea
                id="edit-findings"
                placeholder="Masukkan temuan pemeriksaan..."
                value={editFindings}
                onChange={(e) => setEditFindings(e.target.value)}
                className="mt-1 min-h-[120px]"
              />
            </div>
            
            {editingItem && (
              <div className="text-sm text-gray-500">
                Terakhir diperbarui: {new Date(editingItem.date).toLocaleString('id-ID')}
                <br />
                Oleh: {editingItem.doctor}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditDialogOpen(false)}
            >
              <FaTimes className="mr-1" />
              Batal
            </Button>
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              onClick={handleSaveManualEdit}
              disabled={!editFindings.trim()}
            >
              <FaSave className="mr-1" />
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StatusLokalisManager;
