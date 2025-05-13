import React, { useState, useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { FaPlus, FaTimes, FaPills, FaEdit, FaMagic } from 'react-icons/fa';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AIDrugRecommendation from './AIDrugRecommendation';
import DrugInteractionAlert from './DrugInteractionAlert';

interface PrescriptionFormProps {
  form: UseFormReturn<any>;
  readOnly?: boolean;
  diagnoses?: Array<{
    id: string;
    code: string;
    name: string;
    type: string;
  }>;
  chiefComplaint?: string;
}

interface MedicationItem {
  id: string;
  name: string;
  dose: string;
  route: string;
  frequency: string;
  quantity: number;
  instructions: string;
  note?: string;
}

// Sample dosage frequencies
const frequencyOptions = [
  { value: '1x1', label: '1x1 (Sehari sekali)' },
  { value: '2x1', label: '2x1 (Dua kali sehari)' },
  { value: '3x1', label: '3x1 (Tiga kali sehari)' },
  { value: '4x1', label: '4x1 (Empat kali sehari)' },
  { value: '1x2', label: '1x2 (Sehari sekali, 2 tablet)' },
  { value: '2x2', label: '2x2 (Dua kali sehari, 2 tablet)' },
  { value: '3x2', label: '3x2 (Tiga kali sehari, 2 tablet)' },
  { value: 'prn', label: 'PRN (Bila perlu)' },
  { value: 'qid', label: 'QID (Empat kali sehari)' },
  { value: 'tid', label: 'TID (Tiga kali sehari)' },
  { value: 'bid', label: 'BID (Dua kali sehari)' },
  { value: 'qd', label: 'QD (Setiap hari)' },
  { value: 'qod', label: 'QOD (Selang sehari)' },
  { value: 'qhs', label: 'QHS (Setiap malam sebelum tidur)' },
  { value: 'qam', label: 'QAM (Setiap pagi)' },
];

// Sample routes of administration
const routeOptions = [
  { value: 'oral', label: 'Oral (diminum)' },
  { value: 'topical', label: 'Topikal (dioleskan)' },
  { value: 'iv', label: 'Intravena (infus)' },
  { value: 'im', label: 'Intramuskular (suntik ke otot)' },
  { value: 'sc', label: 'Subkutan (suntik di bawah kulit)' },
  { value: 'sublingual', label: 'Sublingual (di bawah lidah)' },
  { value: 'inhalation', label: 'Inhalasi (dihirup)' },
  { value: 'rectal', label: 'Rektal (dubur)' },
  { value: 'vaginal', label: 'Vaginal' },
  { value: 'nasal', label: 'Nasal (hidung)' },
  { value: 'ophthalmic', label: 'Optalmik (mata)' },
  { value: 'otic', label: 'Otik (telinga)' },
];

// Sample common medications
const commonMedications = [
  { value: 'paracetamol', label: 'Paracetamol 500mg' },
  { value: 'ibuprofen', label: 'Ibuprofen 400mg' },
  { value: 'amoxicillin', label: 'Amoxicillin 500mg' },
  { value: 'cetirizine', label: 'Cetirizine 10mg' },
  { value: 'omeprazole', label: 'Omeprazole 20mg' },
  { value: 'metformin', label: 'Metformin 500mg' },
  { value: 'captopril', label: 'Captopril 25mg' },
  { value: 'amlodipine', label: 'Amlodipine 5mg' },
  { value: 'simvastatin', label: 'Simvastatin 20mg' },
  { value: 'allopurinol', label: 'Allopurinol 100mg' },
];

const PrescriptionForm: React.FC<PrescriptionFormProps> = ({ form, readOnly = false, diagnoses = [], chiefComplaint = '' }) => {
  const [medicationForm, setMedicationForm] = useState({
    name: '',
    dose: '',
    route: 'oral',
    frequency: '',
    quantity: 0,
    instructions: '',
    note: ''
  });
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [showRecommendations, setShowRecommendations] = useState<boolean>(true);
  
  // Get medications from form
  const medications: MedicationItem[] = form.watch('medications') || [];
  
  // Add a medication
  const addMedication = () => {
    if (!medicationForm.name.trim() || !medicationForm.frequency) return;
    
    const newMedication: MedicationItem = {
      id: `med-${Date.now()}`,
      name: medicationForm.name,
      dose: medicationForm.dose,
      route: medicationForm.route,
      frequency: medicationForm.frequency,
      quantity: medicationForm.quantity || 0,
      instructions: medicationForm.instructions,
      note: medicationForm.note
    };
    
    if (isEditing) {
      // Update existing medication
      const updatedMedications = medications.map(med => 
        med.id === isEditing ? { ...newMedication, id: med.id } : med
      );
      form.setValue('medications', updatedMedications);
      setIsEditing(null);
    } else {
      // Add new medication
      form.setValue('medications', [...medications, newMedication]);
    }
    
    // Reset the form
    resetMedicationForm();
  };
  
  // Remove a medication
  const removeMedication = (id: string) => {
    if (readOnly) return;
    
    const updatedMedications = medications.filter(med => med.id !== id);
    form.setValue('medications', updatedMedications);
    
    if (isEditing === id) {
      resetMedicationForm();
    }
  };
  
  // Edit a medication
  const editMedication = (medication: MedicationItem) => {
    if (readOnly) return;
    
    setMedicationForm({
      name: medication.name,
      dose: medication.dose,
      route: medication.route,
      frequency: medication.frequency,
      quantity: medication.quantity,
      instructions: medication.instructions,
      note: medication.note || ''
    });
    
    setIsEditing(medication.id);
  };
  
  // Reset medication form
  const resetMedicationForm = () => {
    setMedicationForm({
      name: '',
      dose: '',
      route: 'oral',
      frequency: '',
      quantity: 0,
      instructions: '',
      note: ''
    });
    setIsEditing(null);
  };
  
  // Handle AI medication recommendation
  const handleMedicationRecommendation = (medication: {
    name: string;
    dose: string;
    route: string;
    frequency: string;
    quantity: number;
    instructions: string;
  }) => {
    setMedicationForm({
      name: medication.name,
      dose: medication.dose,
      route: medication.route,
      frequency: medication.frequency,
      quantity: medication.quantity,
      instructions: medication.instructions,
      note: ''
    });
    
    // Automatically add the recommended medication
    const newMedication: MedicationItem = {
      id: `med-${Date.now()}`,
      name: medication.name,
      dose: medication.dose,
      route: medication.route,
      frequency: medication.frequency,
      quantity: medication.quantity,
      instructions: medication.instructions,
    };
    
    form.setValue('medications', [...medications, newMedication]);
  };

  return (
    <div className="space-y-6">
      {/* Display drug interaction alert if there are medications */}
      {medications.length > 1 && !readOnly && (
        <DrugInteractionAlert medications={medications} />
      )}
      
      {/* AI Drug recommendations */}
      {showRecommendations && !readOnly && diagnoses && diagnoses.length > 0 && (
        <AIDrugRecommendation
          diagnoses={diagnoses}
          chiefComplaint={chiefComplaint}
          onAddMedication={handleMedicationRecommendation}
        />
      )}
    
      <Card className="border-red-100">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold text-gray-800">
              Resep Obat
            </CardTitle>
            <CardDescription>
              Tambahkan obat-obatan yang diresepkan untuk pasien
            </CardDescription>
          </div>
          
          {!readOnly && diagnoses && diagnoses.length > 0 && (
            <Button
              variant="outline"
              className="h-8 gap-1 text-xs border-red-100 hover:bg-red-50 hover:text-red-600"
              onClick={() => setShowRecommendations(!showRecommendations)}
            >
              <FaMagic className="text-red-500" size={12} />
              {showRecommendations ? 'Sembunyikan Rekomendasi' : 'Tampilkan Rekomendasi AI'}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {!readOnly && (
            <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nama Obat <span className="text-red-500">*</span></label>
                  <div className="flex gap-2">
                    <Select
                      value={medicationForm.name}
                      onValueChange={(value) => setMedicationForm({...medicationForm, name: value})}
                    >
                      <SelectTrigger className="w-full flex-1">
                        <SelectValue placeholder="Pilih obat..." />
                      </SelectTrigger>
                      <SelectContent>
                        {commonMedications.map(med => (
                          <SelectItem key={med.value} value={med.label}>
                            {med.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Atau ketik manual..."
                      value={medicationForm.name.includes('Paracetamol') || medicationForm.name.includes('Ibuprofen') ? '' : medicationForm.name}
                      onChange={(e) => setMedicationForm({...medicationForm, name: e.target.value})}
                      className="flex-1"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Dosis</label>
                  <Input
                    placeholder="Misal: 500mg, 5ml, dll"
                    value={medicationForm.dose}
                    onChange={(e) => setMedicationForm({...medicationForm, dose: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Rute Pemberian <span className="text-red-500">*</span></label>
                  <Select
                    value={medicationForm.route}
                    onValueChange={(value) => setMedicationForm({...medicationForm, route: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih rute..." />
                    </SelectTrigger>
                    <SelectContent>
                      {routeOptions.map(route => (
                        <SelectItem key={route.value} value={route.value}>
                          {route.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Frekuensi <span className="text-red-500">*</span></label>
                  <Select
                    value={medicationForm.frequency}
                    onValueChange={(value) => setMedicationForm({...medicationForm, frequency: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih frekuensi..." />
                    </SelectTrigger>
                    <SelectContent>
                      {frequencyOptions.map(freq => (
                        <SelectItem key={freq.value} value={freq.value}>
                          {freq.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Jumlah <span className="text-red-500">*</span></label>
                  <Input
                    type="number"
                    placeholder="Jumlah obat"
                    value={medicationForm.quantity}
                    onChange={(e) => setMedicationForm({...medicationForm, quantity: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Petunjuk Penggunaan</label>
                <Input
                  placeholder="Misal: Diminum setelah makan, hindari alkohol, dll"
                  value={medicationForm.instructions}
                  onChange={(e) => setMedicationForm({...medicationForm, instructions: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Catatan untuk Apoteker</label>
                <Textarea
                  placeholder="Catatan khusus untuk apoteker..."
                  value={medicationForm.note}
                  onChange={(e) => setMedicationForm({...medicationForm, note: e.target.value})}
                  className="min-h-[60px]"
                />
              </div>
              
              <div className="flex justify-end space-x-2 pt-2">
                {isEditing && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetMedicationForm}
                  >
                    Batal
                  </Button>
                )}
                <Button
                  type="button"
                  onClick={addMedication}
                  disabled={!medicationForm.name.trim() || !medicationForm.frequency || medicationForm.quantity <= 0}
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                >
                  <FaPlus className="mr-2" size={14} />
                  {isEditing ? 'Perbarui Obat' : 'Tambah Obat'}
                </Button>
              </div>
            </div>
          )}
          
          {/* Medications list */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700">Daftar Obat:</h3>
            
            {medications.length === 0 ? (
              <div className="p-4 text-center text-gray-500 border border-dashed border-gray-200 rounded-lg">
                Belum ada obat yang ditambahkan
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Obat</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dosis</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Frekuensi</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rute</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Jumlah</th>
                      {!readOnly && (
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {medications.map((med) => (
                      <tr 
                        key={med.id} 
                        className={`border-b hover:bg-gray-50 ${isEditing === med.id ? 'bg-blue-50' : ''}`}
                      >
                        <td className="px-4 py-3">
                          <div>
                            <div className="font-medium text-sm">{med.name}</div>
                            {med.instructions && (
                              <div className="text-xs text-gray-500 mt-1">{med.instructions}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm">{med.dose || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          {frequencyOptions.find(f => f.value === med.frequency)?.label || med.frequency}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {routeOptions.find(r => r.value === med.route)?.label || med.route}
                        </td>
                        <td className="px-4 py-3 text-sm text-center">{med.quantity}</td>
                        {!readOnly && (
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => editMedication(med)}
                                className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-50"
                              >
                                <FaEdit size={14} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeMedication(med.id)}
                                className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                              >
                                <FaTimes size={14} />
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Catatan Resep
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="prescriptionNotes"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea 
                    placeholder="Catatan tambahan untuk resep..."
                    className="min-h-[100px]"
                    disabled={readOnly}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Catatan khusus untuk resep, instruksi penggunaan, atau peringatan untuk pasien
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

export default PrescriptionForm;
