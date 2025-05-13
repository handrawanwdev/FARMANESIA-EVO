import React, { useState, useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { FaPlus, FaTimes, FaUpload, FaFileImage } from 'react-icons/fa';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter, DialogTrigger 
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import AIProcedureRecommendation from './AIProcedureRecommendation';

interface MedicalProcedureFormProps {
  form: UseFormReturn<any>;
  readOnly?: boolean;
}

// Daftar tindakan medis minor yang umum
const commonProcedures = [
  { id: 'injeksi', label: 'Injeksi', description: 'Pemberian obat melalui suntikan' },
  { id: 'perban', label: 'Pemasangan Perban', description: 'Pemasangan perban pada luka' },
  { id: 'nebulizer', label: 'Nebulizer', description: 'Terapi uap untuk masalah pernapasan' },
  { id: 'suction', label: 'Suction', description: 'Penghisapan cairan/lendir' },
  { id: 'jahit_luka', label: 'Jahit Luka', description: 'Penjahitan luka (Suture)' },
  { id: 'debridement', label: 'Debridement', description: 'Pembersihan jaringan luka' },
  { id: 'pemasangan_infus', label: 'Pemasangan Infus', description: 'Pemberian cairan melalui infus' },
  { id: 'pemasangan_kateter', label: 'Pemasangan Kateter', description: 'Pemasangan kateter urin' },
  { id: 'ekg', label: 'EKG', description: 'Pemeriksaan Elektrokardiogram' },
];

// Custom procedure item with details
interface CustomProcedureItem {
  id: string;
  name: string;
  description: string;
  notes?: string;
  cost?: number;
  images?: string[]; // URLs to images
}

const MedicalProcedureForm: React.FC<MedicalProcedureFormProps> = ({ form, readOnly = false }) => {
  const [showAiRecommendations, setShowAiRecommendations] = useState<boolean>(true);
  
  // Get diagnoses from form for AI recommendations
  const diagnoses = form.watch('diagnoses') || [];
  const chiefComplaint = form.watch('chiefComplaint');
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [customProcedure, setCustomProcedure] = useState({
    name: '',
    description: '',
    notes: '',
    cost: 0,
  });
  
  // Get procedures from form
  const selectedProcedureIds: string[] = form.watch('procedures.selected') || [];
  const customProcedures: CustomProcedureItem[] = form.watch('procedures.custom') || [];
  
  // Check if a procedure is selected
  const isProcedureSelected = (id: string) => {
    return selectedProcedureIds.includes(id);
  };
  
  // Toggle a common procedure
  const toggleProcedure = (id: string) => {
    if (readOnly) return;
    
    const currentProcedures = [...selectedProcedureIds];
    
    if (currentProcedures.includes(id)) {
      const updated = currentProcedures.filter(procId => procId !== id);
      form.setValue('procedures.selected', updated);
    } else {
      form.setValue('procedures.selected', [...currentProcedures, id]);
    }
  };
  
  // Add a custom procedure
  const addCustomProcedure = () => {
    if (!customProcedure.name.trim()) return;
    
    const newCustomProcedure: CustomProcedureItem = {
      id: `custom-${Date.now()}`,
      name: customProcedure.name,
      description: customProcedure.description,
      notes: customProcedure.notes,
      cost: customProcedure.cost,
      images: []
    };
    
    const current = [...customProcedures];
    form.setValue('procedures.custom', [...current, newCustomProcedure]);
    
    // Reset the form
    setCustomProcedure({
      name: '',
      description: '',
      notes: '',
      cost: 0,
    });
    
    setCustomDialogOpen(false);
  };
  
  // Remove a custom procedure
  const removeCustomProcedure = (id: string) => {
    if (readOnly) return;
    
    const updated = customProcedures.filter(proc => proc.id !== id);
    form.setValue('procedures.custom', updated);
  };
  
  return (
    <div className="space-y-6">
      {/* AI Procedure Recommendations */}
      {!readOnly && diagnoses.length > 0 && (
        <AIProcedureRecommendation
          diagnoses={diagnoses}
          chiefComplaint={chiefComplaint}
          isOpen={showAiRecommendations}
          onSelect={(procedure) => {
            // For common procedures, select it if it exists in the list
            const commonProc = commonProcedures.find(p => 
              p.label.toLowerCase() === procedure.name.toLowerCase() ||
              p.description.toLowerCase().includes(procedure.name.toLowerCase())
            );
            
            if (commonProc) {
              if (!selectedProcedureIds.includes(commonProc.id)) {
                const updated = [...selectedProcedureIds, commonProc.id];
                form.setValue('procedures.selected', updated);
              }
            } 
            // Otherwise add as a custom procedure
            else {
              const newCustomProcedure: CustomProcedureItem = {
                id: `ai-${Date.now()}`,
                name: procedure.name,
                description: procedure.description,
                notes: 'Disarankan oleh AI berdasarkan diagnosis pasien',
                images: []
              };
              
              const current = [...customProcedures];
              form.setValue('procedures.custom', [...current, newCustomProcedure]);
            }
          }}
        />
      )}
      
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg font-bold text-gray-800">
                Tindakan Medis
              </CardTitle>
              <CardDescription>
                Pilih atau tambahkan tindakan medis yang dilakukan
              </CardDescription>
            </div>
            {!readOnly && diagnoses.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAiRecommendations(!showAiRecommendations)}
                className="border-red-100 hover:bg-red-50 hover:text-red-600"
              >
                {showAiRecommendations ? 'Sembunyikan Rekomendasi' : 'Tampilkan Rekomendasi'}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Tindakan Umum:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {commonProcedures.map((procedure) => (
                  <div
                    key={procedure.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      isProcedureSelected(procedure.id) 
                        ? 'bg-red-50 border-red-200' 
                        : 'bg-white border-gray-200 hover:border-red-100'
                    }`}
                    onClick={() => toggleProcedure(procedure.id)}
                  >
                    <div className="flex items-start space-x-2">
                      <Checkbox
                        id={`procedure-${procedure.id}`}
                        checked={isProcedureSelected(procedure.id)}
                        onCheckedChange={() => toggleProcedure(procedure.id)}
                        disabled={readOnly}
                        className="mt-0.5"
                      />
                      <div>
                        <label
                          htmlFor={`procedure-${procedure.id}`}
                          className="text-sm font-medium cursor-pointer"
                        >
                          {procedure.label}
                        </label>
                        <p className="text-xs text-gray-500 mt-1">{procedure.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {!readOnly && (
              <div className="flex justify-end">
                <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="border-red-100 hover:bg-red-50 text-red-600"
                    >
                      <FaPlus className="mr-2" size={14} />
                      Tambah Tindakan Kustom
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader>
                      <DialogTitle>Tambah Tindakan Medis Kustom</DialogTitle>
                      <DialogDescription>
                        Masukkan detail tindakan medis tambahan yang dilakukan
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Nama Tindakan <span className="text-red-500">*</span></label>
                        <Input
                          placeholder="Nama tindakan medis"
                          value={customProcedure.name}
                          onChange={(e) => setCustomProcedure({...customProcedure, name: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Deskripsi</label>
                        <Input
                          placeholder="Deskripsi singkat"
                          value={customProcedure.description}
                          onChange={(e) => setCustomProcedure({...customProcedure, description: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Catatan Tambahan</label>
                        <Textarea
                          placeholder="Detail pelaksanaan tindakan..."
                          value={customProcedure.notes}
                          onChange={(e) => setCustomProcedure({...customProcedure, notes: e.target.value})}
                          className="min-h-[80px]"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Biaya (Rp)</label>
                        <Input
                          type="number"
                          placeholder="Estimasi biaya"
                          value={customProcedure.cost}
                          onChange={(e) => setCustomProcedure({...customProcedure, cost: parseInt(e.target.value) || 0})}
                        />
                      </div>
                    </div>
                    
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCustomDialogOpen(false)}
                      >
                        Batal
                      </Button>
                      <Button
                        type="button"
                        onClick={addCustomProcedure}
                        disabled={!customProcedure.name.trim()}
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                      >
                        Tambah Tindakan
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            )}
            
            {/* Custom procedures */}
            {customProcedures.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Tindakan Kustom:</h3>
                <div className="space-y-3">
                  {customProcedures.map((procedure) => (
                    <div
                      key={procedure.id}
                      className="p-3 rounded-lg bg-white border border-gray-200"
                    >
                      <div className="flex justify-between">
                        <div className="flex-1">
                          <div className="flex items-center">
                            <Badge className="bg-blue-500 mr-2">Kustom</Badge>
                            <h4 className="font-medium">{procedure.name}</h4>
                          </div>
                          {procedure.description && (
                            <p className="text-sm text-gray-500 mt-1">{procedure.description}</p>
                          )}
                          {procedure.notes && (
                            <p className="text-xs bg-gray-50 p-2 rounded mt-2 border border-gray-100">{procedure.notes}</p>
                          )}
                          {procedure.cost > 0 && (
                            <p className="text-sm font-medium text-gray-700 mt-2">
                              Biaya: Rp {procedure.cost.toLocaleString('id-ID')}
                            </p>
                          )}
                        </div>
                        
                        {!readOnly && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeCustomProcedure(procedure.id)}
                            className="text-gray-500 hover:text-red-500 hover:bg-red-50 -mt-1 -mr-1 h-8 w-8 p-0"
                          >
                            <FaTimes size={14} />
                          </Button>
                        )}
                      </div>
                      
                      {/* Here you would normally display images if procedure.images has content */}
                      {!readOnly && (
                        <div className="mt-3">
                          <Button 
                            variant="outline"
                            size="sm"
                            className="text-xs h-8 border-blue-100 text-blue-600 hover:bg-blue-50"
                          >
                            <FaUpload className="mr-1" size={12} />
                            Unggah Foto Tindakan
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Catatan Tindakan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="procedures.notes"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea 
                    placeholder="Catatan tambahan untuk tindakan yang dilakukan..."
                    className="min-h-[100px]"
                    disabled={readOnly}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Jelaskan detail pelaksanaan tindakan, respon pasien, atau temuan penting lainnya
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicalProcedureForm;
