import React, { useState, useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { FaInfoCircle, FaRobot, FaLightbulb } from 'react-icons/fa';
import AIAnalysisPanel from './AIAnalysisPanel';
import { Button } from '@/components/ui/button';

interface AnamnesisFormProps {
  form: UseFormReturn<any>;
  readOnly?: boolean;
}

const commonAllergies = [
  { id: 'obat', label: 'Obat-obatan' },
  { id: 'makanan', label: 'Makanan' },
  { id: 'debu', label: 'Debu' },
  { id: 'bulu_hewan', label: 'Bulu Hewan' },
  { id: 'serbuk_bunga', label: 'Serbuk Bunga' },
  { id: 'lateks', label: 'Lateks' },
  { id: 'serangga', label: 'Gigitan Serangga' },
  { id: 'tidak_ada', label: 'Tidak Ada Alergi' },
];

const AnamnesisForm: React.FC<AnamnesisFormProps> = ({ form, readOnly = false }) => {
  const [aiPanelVisible, setAiPanelVisible] = useState<boolean>(false);
  const [analysisDebounce, setAnalysisDebounce] = useState<NodeJS.Timeout | null>(null);
  
  // Watch for changes to the chief complaint to trigger AI analysis
  const chiefComplaint = form.watch('chiefComplaint');
  const presentIllnessHistory = form.watch('presentIllnessHistory');
  const pastMedicalHistory = form.watch('pastMedicalHistory');
  
  // Auto-show AI panel when sufficient text is entered
  useEffect(() => {
    if (chiefComplaint && chiefComplaint.length > 10) {
      if (analysisDebounce) clearTimeout(analysisDebounce);
      
      const timer = setTimeout(() => {
        setAiPanelVisible(true);
      }, 1000);
      
      setAnalysisDebounce(timer);
    }
    
    return () => {
      if (analysisDebounce) clearTimeout(analysisDebounce);
    };
  }, [chiefComplaint]);
  
  // Handle suggestions from AI
  const handleSuggestionSelect = (suggestion: string) => {
    // Add the suggestion to the current text without overwriting
    const currentComplaint = form.getValues('chiefComplaint') || '';
    form.setValue('chiefComplaint', currentComplaint + '\n• ' + suggestion);
  };
  const isAllergicTo = (id: string): boolean => {
    const allergies = form.getValues('allergies') || [];
    return allergies.includes(id);
  };

  return (
    <div className="space-y-6">
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-bold text-gray-800">
              Keluhan Utama
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              className="border-red-100 hover:bg-red-50 hover:text-red-600 flex items-center gap-2"
              onClick={() => setAiPanelVisible(!aiPanelVisible)}
            >
              <FaRobot className="text-red-500" />
              {aiPanelVisible ? 'Sembunyikan Analisis' : 'Tampilkan Analisis'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="chiefComplaint"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea 
                    placeholder="Deskripsikan keluhan utama pasien..."
                    className="min-h-[100px]"
                    disabled={readOnly}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Tuliskan keluhan utama yang disampaikan pasien dengan kata-katanya sendiri
                </FormDescription>
                <FormMessage />
                
                {/* AI Suggestion Button */}
                <div className="flex items-center justify-end mt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 flex items-center gap-1"
                    onClick={() => {
                      const currentComplaint = form.getValues('chiefComplaint') || '';
                      if (currentComplaint) {
                        form.setValue('chiefComplaint', currentComplaint + '\n\nGejala tambahan yang perlu dicatat: ');
                      }
                    }}
                  >
                    <FaLightbulb className="text-amber-500" size={14} />
                    Tambahkan Gejala
                  </Button>
                </div>
              </FormItem>
            )}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold text-gray-800">
              Riwayat Penyakit Sekarang
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="presentIllnessHistory"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea 
                      placeholder="Riwayat penyakit yang diderita sekarang..."
                      className="min-h-[120px]"
                      disabled={readOnly}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Jelaskan detail penyakit yang sedang diderita, termasuk onset, durasi, dan karakteristik
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="border-red-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold text-gray-800">
              Riwayat Penyakit Dahulu
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="pastMedicalHistory"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea 
                      placeholder="Riwayat penyakit yang pernah diderita sebelumnya..."
                      className="min-h-[120px]"
                      disabled={readOnly}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Cantumkan penyakit-penyakit penting yang pernah diderita, operasi, atau rawat inap
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
      </div>
      
      {/* AI Analysis Panel */}
      {aiPanelVisible && (
        <div className="mb-6">
          <AIAnalysisPanel
            chiefComplaint={chiefComplaint}
            presentIllnessHistory={presentIllnessHistory}
            pastMedicalHistory={pastMedicalHistory}
            onSuggestionSelect={handleSuggestionSelect}
          />
        </div>
      )}

      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Riwayat Alergi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="text-sm font-medium mb-2">Jenis Alergi</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {commonAllergies.map((allergy) => (
                  <div key={allergy.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`allergy-${allergy.id}`}
                      checked={isAllergicTo(allergy.id)}
                      onCheckedChange={(checked) => {
                        const currentAllergies = form.getValues('allergies') || [];
                        
                        if (allergy.id === 'tidak_ada') {
                          if (checked) {
                            form.setValue('allergies', ['tidak_ada']);
                          } else {
                            form.setValue('allergies', []);
                          }
                          return;
                        }
                        
                        // Jika sebelumnya tidak ada alergi dan sekarang ada, hapus tidak_ada
                        if (currentAllergies.includes('tidak_ada')) {
                          const newAllergies: string[] = checked ? [allergy.id] : [];
                          form.setValue('allergies', newAllergies);
                          return;
                        }
                        
                        // Update array alergi
                        let newAllergies = [...currentAllergies];
                        if (checked) {
                          newAllergies.push(allergy.id);
                        } else {
                          newAllergies = newAllergies.filter((id: string) => id !== allergy.id);
                        }
                        
                        form.setValue('allergies', newAllergies);
                      }}
                      disabled={
                        readOnly || 
                        (allergy.id !== 'tidak_ada' && isAllergicTo('tidak_ada')) ||
                        (allergy.id === 'tidak_ada' && form.getValues('allergies')?.some(id => id !== 'tidak_ada'))
                      }
                    />
                    <label
                      htmlFor={`allergy-${allergy.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {allergy.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <FormField
              control={form.control}
              name="allergyDetails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Detail Alergi</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Jelaskan detail alergi yang dimiliki pasien..."
                      className="min-h-[80px]"
                      disabled={readOnly || isAllergicTo('tidak_ada')}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Sebutkan nama obat/makanan spesifik, manifestasi, dan reaksi alergi
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Riwayat Keluarga
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="familyHistory"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea 
                    placeholder="Riwayat penyakit dalam keluarga..."
                    className="min-h-[100px]"
                    disabled={readOnly}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Jelaskan penyakit turunan atau penyakit yang diderita oleh anggota keluarga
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

export default AnamnesisForm;
