import React, { useState, useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { FaSearch, FaPlus, FaTimes } from 'react-icons/fa';
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import AIDiagnosisRecommendation from './AIDiagnosisRecommendation';

// Sample ICD-10 data
const sampleICDCodes = [
  { code: 'A09', description: 'Diare dan gastroenteritis yang diduga karena infeksi' },
  { code: 'E11', description: 'Diabetes melitus tipe 2' },
  { code: 'I10', description: 'Hipertensi esensial (primer)' },
  { code: 'J00', description: 'Nasofaringitis akut [common cold]' },
  { code: 'J02.9', description: 'Faringitis akut, tidak spesifik' },
  { code: 'J06.9', description: 'Infeksi saluran pernapasan atas akut, tidak spesifik' },
  { code: 'J45.9', description: 'Asma, tidak spesifik' },
  { code: 'K29.7', description: 'Gastritis, tidak spesifik' },
  { code: 'K30', description: 'Dispepsia' },
  { code: 'M54.5', description: 'Nyeri punggung bawah' },
  { code: 'R10.4', description: 'Nyeri perut lainnya dan yang tidak spesifik' },
  { code: 'R50.9', description: 'Demam, tidak spesifik' },
  { code: 'R51', description: 'Sakit kepala' },
  { code: 'R52', description: 'Nyeri, tidak terklasifikasi ditempat lain' },
  { code: 'Z00.0', description: 'Pemeriksaan kesehatan umum' },
];

interface DiagnosisFormProps {
  form: UseFormReturn<any>;
  readOnly?: boolean;
}

interface DiagnosisEntry {
  id?: string; // Add id field to the interface
  code: string;
  description: string;
  type: 'primary' | 'secondary';
  notes?: string;
}

const DiagnosisForm: React.FC<DiagnosisFormProps> = ({ form, readOnly = false }) => {
  const [showAiRecommendations, setShowAiRecommendations] = useState<boolean>(true);
  
  // Get chief complaint and history from form for AI recommendations
  const chiefComplaint = form.watch('chiefComplaint');
  const presentIllnessHistory = form.watch('presentIllnessHistory');
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<{ code: string; description: string } | null>(null);
  const [diagnosisType, setDiagnosisType] = useState<'primary' | 'secondary'>('primary');
  const [diagnosisNotes, setDiagnosisNotes] = useState('');
  
  // Filter ICD codes based on search
  const filteredCodes = sampleICDCodes.filter(
    icd => 
      icd.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
      icd.description.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Get diagnoses from form
  const diagnoses: DiagnosisEntry[] = form.watch('diagnoses') || [];
  
  // Add a diagnosis
  const addDiagnosis = () => {
    if (!selectedDiagnosis) return;
    
    const newDiagnosis: DiagnosisEntry = {
      code: selectedDiagnosis.code,
      description: selectedDiagnosis.description,
      type: diagnosisType,
      notes: diagnosisNotes
    };
    
    const updatedDiagnoses = [...diagnoses, newDiagnosis];
    
    // Ensure only one primary diagnosis
    if (diagnosisType === 'primary') {
      const previousPrimaryIndex = diagnoses.findIndex(d => d.type === 'primary');
      if (previousPrimaryIndex !== -1) {
        updatedDiagnoses[previousPrimaryIndex] = {
          ...updatedDiagnoses[previousPrimaryIndex],
          type: 'secondary'
        };
      }
    }
    
    form.setValue('diagnoses', updatedDiagnoses);
    
    // Reset form
    setSelectedDiagnosis(null);
    setDiagnosisNotes('');
    setDiagnosisType('secondary'); // Default to secondary after adding primary
  };
  
  // Remove a diagnosis
  const removeDiagnosis = (index: number) => {
    const updatedDiagnoses = [...diagnoses];
    updatedDiagnoses.splice(index, 1);
    form.setValue('diagnoses', updatedDiagnoses);
  };
  
  return (
    <div className="space-y-6">
      {/* AI Diagnosis Recommendations */}
      {!readOnly && (
        <AIDiagnosisRecommendation
          chiefComplaint={chiefComplaint}
          presentIllnessHistory={presentIllnessHistory}
          isOpen={showAiRecommendations}
          onSelect={(diagnosis) => {
            setSelectedDiagnosis(diagnosis);
            setDiagnosisType('primary'); // Set to primary for the first diagnosis, secondary for subsequent ones
            // Automatically add the diagnosis if it's the first one
            if (diagnoses.length === 0) {
              const newDiagnosis: DiagnosisEntry = {
                id: Math.random().toString(36).substr(2, 9),
                code: diagnosis.code,
                description: diagnosis.description,
                type: 'primary',
                notes: 'Disarankan oleh AI berdasarkan keluhan pasien'
              };
              form.setValue('diagnoses', [newDiagnosis]);
            }
          }}
        />
      )}
      
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg font-bold text-gray-800">
                Diagnosis (ICD-10)
              </CardTitle>
              <CardDescription>
                Masukkan diagnosis menggunakan kode ICD-10
              </CardDescription>
            </div>
            {!readOnly && chiefComplaint && chiefComplaint.length > 5 && (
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
          {!readOnly && (
            <div className="space-y-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-1 block">Kode ICD-10</label>
                  <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between border-red-100 h-10"
                        disabled={readOnly}
                      >
                        {selectedDiagnosis
                          ? `${selectedDiagnosis.code} - ${selectedDiagnosis.description}`
                          : "Cari kode ICD-10..."}
                        <FaSearch className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="p-0 w-[400px]">
                      <Command>
                        <CommandInput placeholder="Cari kode atau diagnosis..." onValueChange={setSearchTerm} />
                        <CommandList>
                          <CommandEmpty>Kode ICD-10 tidak ditemukan.</CommandEmpty>
                          <CommandGroup heading="Hasil pencarian">
                            {filteredCodes.slice(0, 10).map((icd) => (
                              <CommandItem
                                key={icd.code}
                                value={`${icd.code} ${icd.description}`}
                                onSelect={() => {
                                  setSelectedDiagnosis(icd);
                                  setOpen(false);
                                }}
                              >
                                <span className="font-semibold mr-2">{icd.code}</span>
                                <span className="text-sm">{icd.description}</span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Tipe</label>
                  <div className="flex">
                    <Button
                      type="button"
                      variant={diagnosisType === 'primary' ? 'default' : 'outline'}
                      className={cn(
                        "rounded-r-none flex-1 h-10",
                        diagnosisType === 'primary' ? 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white' : 'border-red-100 hover:bg-red-50 text-red-600'
                      )}
                      onClick={() => setDiagnosisType('primary')}
                      disabled={readOnly}
                    >
                      Utama
                    </Button>
                    <Button
                      type="button"
                      variant={diagnosisType === 'secondary' ? 'default' : 'outline'}
                      className={cn(
                        "rounded-l-none flex-1 h-10",
                        diagnosisType === 'secondary' ? 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white' : 'border-red-100 hover:bg-red-50 text-red-600'
                      )}
                      onClick={() => setDiagnosisType('secondary')}
                      disabled={readOnly}
                    >
                      Tambahan
                    </Button>
                  </div>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Catatan Diagnosis</label>
                <Textarea
                  placeholder="Catatan tambahan untuk diagnosis..."
                  value={diagnosisNotes}
                  onChange={(e) => setDiagnosisNotes(e.target.value)}
                  disabled={readOnly}
                  className="min-h-[80px]"
                />
              </div>
              
              <div className="flex justify-end">
                <Button
                  type="button"
                  onClick={addDiagnosis}
                  disabled={!selectedDiagnosis || readOnly}
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                >
                  <FaPlus className="mr-2" size={14} />
                  Tambah Diagnosis
                </Button>
              </div>
            </div>
          )}
          
          {/* List diagnoses */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700">Diagnosis Pasien:</h3>
            
            {diagnoses.length === 0 ? (
              <div className="p-4 text-center text-gray-500 border border-dashed border-gray-200 rounded-lg">
                Belum ada diagnosis yang ditambahkan
              </div>
            ) : (
              <div className="space-y-3">
                {diagnoses.map((diagnosis, index) => (
                  <div 
                    key={index} 
                    className={`p-3 rounded-lg border ${diagnosis.type === 'primary' ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge className={diagnosis.type === 'primary' ? 'bg-red-500' : 'bg-gray-500'}>
                            {diagnosis.type === 'primary' ? 'Utama' : 'Tambahan'}
                          </Badge>
                          <span className="font-medium">{diagnosis.code}</span>
                        </div>
                        <p className="mt-1 text-sm">{diagnosis.description}</p>
                        {diagnosis.notes && (
                          <p className="mt-2 text-xs text-gray-600 bg-white p-2 rounded border border-gray-100">
                            {diagnosis.notes}
                          </p>
                        )}
                      </div>
                      
                      {!readOnly && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeDiagnosis(index)}
                          className="text-gray-500 hover:text-red-500 hover:bg-red-50 -mt-1 -mr-1"
                        >
                          <FaTimes size={14} />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Catatan Diagnosis Tambahan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="diagnosisNotes"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea 
                    placeholder="Catatan tambahan untuk diagnosis..."
                    className="min-h-[100px]"
                    disabled={readOnly}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Catatan lain terkait diagnosis yang tidak tertampung dalam kode ICD-10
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

export default DiagnosisForm;
