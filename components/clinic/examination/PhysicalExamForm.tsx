import React, { useEffect, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  FaCalculator, 
  FaHeartbeat, 
  FaThermometerHalf, 
  FaWeight, 
  FaRulerVertical, 
  FaLungs, 
  FaEye, 
  FaStethoscope, 
  FaWalking, 
  FaPercentage,
  FaSearch
} from 'react-icons/fa';

interface PhysicalExamFormProps {
  form: UseFormReturn<any>;
  readOnly?: boolean;
}

const PhysicalExamForm: React.FC<PhysicalExamFormProps> = ({ form, readOnly = false }) => {
  const [activeExamTab, setActiveExamTab] = useState<string>('mata');
  // Untuk menghitung IMT
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'weight' || name === 'height') {
        const weight = parseFloat(value.weight);
        const height = parseFloat(value.height);
        
        if (!isNaN(weight) && !isNaN(height) && height > 0) {
          // IMT = BB (kg) / TB (m)^2
          const heightInMeters = height / 100; // Konversi cm ke m
          const bmi = weight / (heightInMeters * heightInMeters);
          form.setValue('bmi', bmi.toFixed(1).toString());
        } else {
          form.setValue('bmi', '');
        }
      }
    });
    
    return () => subscription.unsubscribe();
  }, [form]);
  
  // Fungsi untuk mendapatkan status IMT
  const getBMIStatus = (bmi: number) => {
    if (bmi < 18.5) return { status: 'Kurus', color: 'text-blue-500' };
    if (bmi < 25) return { status: 'Normal', color: 'text-green-500' };
    if (bmi < 30) return { status: 'Kelebihan berat badan', color: 'text-amber-500' };
    return { status: 'Obesitas', color: 'text-red-500' };
  };
  
  // Format nilai IMT dan statusnya
  const bmiValue = parseFloat(form.watch('bmi') || '0');
  const bmiStatus = !isNaN(bmiValue) && bmiValue > 0 ? getBMIStatus(bmiValue) : null;

  return (
    <div className="space-y-6">
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Tanda Vital
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Tekanan Darah */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md bg-red-100 flex items-center justify-center">
                  <FaHeartbeat className="text-red-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">Tekanan Darah</div>
                  <div className="text-xs text-gray-500">mmHg</div>
                </div>
              </div>
              
              <div className="flex gap-2 items-center">
                <FormField
                  control={form.control}
                  name="bloodPressureSystolic"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Systole" 
                          disabled={readOnly}
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Prevent negative values
                            field.onChange(value === '' ? '' : Math.max(0, parseInt(value)).toString());
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <span className="text-lg text-gray-500">/</span>
                <FormField
                  control={form.control}
                  name="bloodPressureDiastolic"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Diastole" 
                          disabled={readOnly}
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? '' : Math.max(0, parseInt(value)).toString());
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            {/* Suhu */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md bg-red-100 flex items-center justify-center">
                  <FaThermometerHalf className="text-red-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">Suhu</div>
                  <div className="text-xs text-gray-500">°C</div>
                </div>
              </div>
              
              <FormField
                control={form.control}
                name="temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1"
                        placeholder="Suhu tubuh" 
                        disabled={readOnly}
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? '' : Math.max(0, parseFloat(value)).toString());
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Nadi */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md bg-red-100 flex items-center justify-center">
                  <FaHeartbeat className="text-red-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">Nadi</div>
                  <div className="text-xs text-gray-500">bpm</div>
                </div>
              </div>
              
              <FormField
                control={form.control}
                name="heartRate"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Denyut nadi" 
                        disabled={readOnly}
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? '' : Math.max(0, parseInt(value)).toString());
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* SpO2 */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md bg-red-100 flex items-center justify-center">
                  <FaPercentage className="text-red-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">Saturasi Oksigen</div>
                  <div className="text-xs text-gray-500">%</div>
                </div>
              </div>
              
              <FormField
                control={form.control}
                name="oxygenSaturation"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="SpO2" 
                        disabled={readOnly}
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value;
                          // Limit to 100%
                          field.onChange(value === '' ? '' : Math.min(100, Math.max(0, parseInt(value))).toString());
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Antropometri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Berat Badan */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md bg-red-100 flex items-center justify-center">
                  <FaWeight className="text-red-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">Berat Badan</div>
                  <div className="text-xs text-gray-500">kg</div>
                </div>
              </div>
              
              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1"
                        placeholder="Berat badan" 
                        disabled={readOnly}
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? '' : Math.max(0, parseFloat(value)).toString());
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Tinggi Badan */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md bg-red-100 flex items-center justify-center">
                  <FaRulerVertical className="text-red-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">Tinggi Badan</div>
                  <div className="text-xs text-gray-500">cm</div>
                </div>
              </div>
              
              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1"
                        placeholder="Tinggi badan" 
                        disabled={readOnly}
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? '' : Math.max(0, parseFloat(value)).toString());
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* IMT */}
            <div className="space-y-2 md:col-span-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md bg-red-100 flex items-center justify-center">
                  <FaCalculator className="text-red-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">IMT</div>
                  <div className="text-xs text-gray-500">kg/m²</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <FormField
                  control={form.control}
                  name="bmi"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          placeholder="IMT" 
                          disabled={true}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {bmiStatus && (
                  <div className={`text-sm font-medium ${bmiStatus.color}`}>
                    {bmiStatus.status}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Status Generalis dengan Tab-Based Interface */}
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Status Generalis
          </CardTitle>
          <CardDescription>
            Pemeriksaan fisik terstruktur per organ dan sistem
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeExamTab} onValueChange={setActiveExamTab} className="w-full">
            <TabsList className="grid grid-cols-6 mb-4">
              <TabsTrigger value="mata" className="text-xs sm:text-sm">Mata</TabsTrigger>
              <TabsTrigger value="thorax" className="text-xs sm:text-sm">Thorax</TabsTrigger>
              <TabsTrigger value="jantung" className="text-xs sm:text-sm">Jantung</TabsTrigger>
              <TabsTrigger value="paru" className="text-xs sm:text-sm">Paru</TabsTrigger>
              <TabsTrigger value="abdomen" className="text-xs sm:text-sm">Abdomen</TabsTrigger>
              <TabsTrigger value="ekstremitas" className="text-xs sm:text-sm">Ekstremitas</TabsTrigger>
            </TabsList>
            
            {/* Tab Content untuk Mata */}
            <TabsContent value="mata" className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bentuk Pupil */}
                <FormField
                  control={form.control}
                  name="eyePupilShape"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Bentuk Pupil</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="isokor"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih bentuk pupil" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="isokor">Isokor</SelectItem>
                          <SelectItem value="anisokor">Anisokor</SelectItem>
                          <SelectItem value="irregular">Ireguler</SelectItem>
                          <SelectItem value="miosis">Miosis</SelectItem>
                          <SelectItem value="midriasis">Midriasis</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Refleks Cahaya */}
                <FormField
                  control={form.control}
                  name="eyeLightReflex"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Refleks Cahaya</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih refleks cahaya" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal (+/+)</SelectItem>
                          <SelectItem value="decreased">Menurun (±/±)</SelectItem>
                          <SelectItem value="absent">Tidak ada (-/-)</SelectItem>
                          <SelectItem value="asymmetric">Asimetris</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Sklera */}
                <FormField
                  control={form.control}
                  name="eyeSclera"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Sklera</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kondisi sklera" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="ikterik">Ikterik</SelectItem>
                          <SelectItem value="hiperemis">Hiperemis</SelectItem>
                          <SelectItem value="lainnya">Lainnya</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Konjungtiva */}
                <FormField
                  control={form.control}
                  name="eyeConjunctiva"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Konjungtiva</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kondisi konjungtiva" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="pucat">Pucat</SelectItem>
                          <SelectItem value="hiperemis">Hiperemis</SelectItem>
                          <SelectItem value="edema">Edema</SelectItem>
                          <SelectItem value="lainnya">Lainnya</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Pergerakan Bola Mata */}
                <FormField
                  control={form.control}
                  name="eyeMovement"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Gerakan Bola Mata</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih gerakan bola mata" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="nistagmus">Nistagmus</SelectItem>
                          <SelectItem value="strabismus">Strabismus</SelectItem>
                          <SelectItem value="terbatas">Terbatas</SelectItem>
                          <SelectItem value="lainnya">Lainnya</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Catatan Mata */}
              <FormField
                control={form.control}
                name="eyeNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium">Catatan Pemeriksaan Mata</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Catatan tambahan untuk pemeriksaan mata..."
                        className="min-h-[80px]"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
            
            {/* Tab Content untuk Thorax */}
            <TabsContent value="thorax" className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bentuk Thorax */}
                <FormField
                  control={form.control}
                  name="thoraxShape"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Bentuk Thorax</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih bentuk thorax" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="barrel">Barrel Chest</SelectItem>
                          <SelectItem value="pectus_excavatum">Pectus Excavatum</SelectItem>
                          <SelectItem value="pectus_carinatum">Pectus Carinatum</SelectItem>
                          <SelectItem value="scoliosis">Skoliosis</SelectItem>
                          <SelectItem value="kyphosis">Kifosis</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Gerak Dada */}
                <FormField
                  control={form.control}
                  name="thoraxMovement"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Gerak Dada</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="simetris"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih gerak dada" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="simetris">Simetris</SelectItem>
                          <SelectItem value="asimetris">Asimetris</SelectItem>
                          <SelectItem value="paradoksal">Paradoksal</SelectItem>
                          <SelectItem value="retraksi">Retraksi</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ekspansi Dada */}
                <FormField
                  control={form.control}
                  name="thoraxExpansion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Ekspansi Dada</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih ekspansi dada" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="decreased">Menurun</SelectItem>
                          <SelectItem value="uneven">Tidak Rata</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Palpasi */}
                <FormField
                  control={form.control}
                  name="thoraxPalpation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Palpasi</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih hasil palpasi" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="vocal_fremitus_increased">Fremitus Taktil Meningkat</SelectItem>
                          <SelectItem value="vocal_fremitus_decreased">Fremitus Taktil Menurun</SelectItem>
                          <SelectItem value="tenderness">Nyeri Tekan</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Catatan Thorax */}
              <FormField
                control={form.control}
                name="thoraxNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium">Catatan Pemeriksaan Thorax</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Catatan tambahan untuk pemeriksaan thorax..."
                        className="min-h-[80px]"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
            
            <TabsContent value="jantung" className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bunyi Jantung */}
                <FormField
                  control={form.control}
                  name="heartSound"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Bunyi Jantung</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih bunyi jantung" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal (S1-S2)</SelectItem>
                          <SelectItem value="s3">S3 Gallop</SelectItem>
                          <SelectItem value="s4">S4 Gallop</SelectItem>
                          <SelectItem value="split_s1">Split S1</SelectItem>
                          <SelectItem value="split_s2">Split S2</SelectItem>
                          <SelectItem value="summation">Summation Gallop</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Irama Jantung */}
                <FormField
                  control={form.control}
                  name="heartRhythm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Irama Jantung</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="reguler"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih irama jantung" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="reguler">Reguler</SelectItem>
                          <SelectItem value="irreguler">Irreguler</SelectItem>
                          <SelectItem value="irreguler_irregularis">Irreguler irregularis</SelectItem>
                          <SelectItem value="bradikardia">Bradikardia</SelectItem>
                          <SelectItem value="takikardia">Takikardia</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Murmur */}
                <FormField
                  control={form.control}
                  name="heartMurmur"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Murmur</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="tidak_ada"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih status murmur" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="sistolik">Sistolik</SelectItem>
                          <SelectItem value="diastolik">Diastolik</SelectItem>
                          <SelectItem value="kontinyu">Kontinyu</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Ictus Cordis */}
                <FormField
                  control={form.control}
                  name="ictus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Ictus Cordis</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih status ictus cordis" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="bergeser">Bergeser</SelectItem>
                          <SelectItem value="tidak_teraba">Tidak Teraba</SelectItem>
                          <SelectItem value="kuat">Kuat</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Catatan Jantung */}
              <FormField
                control={form.control}
                name="heartNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium">Catatan Pemeriksaan Jantung</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Catatan tambahan untuk pemeriksaan jantung..."
                        className="min-h-[80px]"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
            
            <TabsContent value="paru" className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Suara Nafas */}
                <FormField
                  control={form.control}
                  name="breathSound"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Suara Nafas</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="vesikular"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih suara nafas" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="vesikular">Vesikular</SelectItem>
                          <SelectItem value="bronkial">Bronkial</SelectItem>
                          <SelectItem value="bronkovesikular">Bronkovesikular</SelectItem>
                          <SelectItem value="mengi">Mengi (wheezing)</SelectItem>
                          <SelectItem value="rhonki">Rhonki</SelectItem>
                          <SelectItem value="stridor">Stridor</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Suara Tambahan */}
                <FormField
                  control={form.control}
                  name="additionalBreathSound"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Suara Tambahan</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="tidak_ada"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih suara tambahan" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="ronki_basah">Ronki Basah</SelectItem>
                          <SelectItem value="ronki_kering">Ronki Kering</SelectItem>
                          <SelectItem value="pleural_friction_rub">Pleural Friction Rub</SelectItem>
                          <SelectItem value="krepitasi">Krepitasi</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Lokasi Abnormal Sound */}
                <FormField
                  control={form.control}
                  name="abnormalSoundLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Lokasi Suara Abnormal</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="tidak_ada"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih lokasi" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="lobus_superior_kanan">Lobus Superior Kanan</SelectItem>
                          <SelectItem value="lobus_superior_kiri">Lobus Superior Kiri</SelectItem>
                          <SelectItem value="lobus_medius_kanan">Lobus Medius Kanan</SelectItem>
                          <SelectItem value="lobus_inferior_kanan">Lobus Inferior Kanan</SelectItem>
                          <SelectItem value="lobus_inferior_kiri">Lobus Inferior Kiri</SelectItem>
                          <SelectItem value="bilateral">Bilateral</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Perkusi */}
                <FormField
                  control={form.control}
                  name="lungPercussion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Perkusi</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="sonor"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih hasil perkusi" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sonor">Sonor</SelectItem>
                          <SelectItem value="redup">Redup</SelectItem>
                          <SelectItem value="pekak">Pekak</SelectItem>
                          <SelectItem value="hipersonor">Hipersonor</SelectItem>
                          <SelectItem value="timpani">Timpani</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Pola Nafas */}
              <FormField
                control={form.control}
                name="breathingPattern"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium">Pola Pernafasan</FormLabel>
                    <Select
                      disabled={readOnly}
                      onValueChange={field.onChange}
                      value={field.value}
                      defaultValue="normal"
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih pola pernafasan" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="takipnea">Takipnea</SelectItem>
                        <SelectItem value="bradipnea">Bradipnea</SelectItem>
                        <SelectItem value="kussmaul">Kussmaul</SelectItem>
                        <SelectItem value="cheyne_stokes">Cheyne-Stokes</SelectItem>
                        <SelectItem value="biot">Biot</SelectItem>
                        <SelectItem value="apneustik">Apneustik</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Catatan Paru */}
              <FormField
                control={form.control}
                name="lungNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium">Catatan Pemeriksaan Paru</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Catatan tambahan untuk pemeriksaan paru..."
                        className="min-h-[80px]"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
            
            <TabsContent value="abdomen" className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Inspeksi */}
                <FormField
                  control={form.control}
                  name="abdomenInspection"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Inspeksi</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="datar"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih hasil inspeksi" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="datar">Datar</SelectItem>
                          <SelectItem value="cekung">Cekung (scaphoid)</SelectItem>
                          <SelectItem value="membuncit">Membuncit</SelectItem>
                          <SelectItem value="asites">Asites</SelectItem>
                          <SelectItem value="distensi">Distensi</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Peristaltik */}
                <FormField
                  control={form.control}
                  name="peristalsis"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Bising Usus</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih hasil auskultasi" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal (5-30x/menit)</SelectItem>
                          <SelectItem value="hiperaktif">Hiperaktif</SelectItem>
                          <SelectItem value="hipoaktif">Hipoaktif</SelectItem>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="metalik">Metalik</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Perkusi */}
                <FormField
                  control={form.control}
                  name="abdomenPercussion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Perkusi</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="timpani"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih hasil perkusi" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="timpani">Timpani</SelectItem>
                          <SelectItem value="redup">Redup</SelectItem>
                          <SelectItem value="shifting_dullness">Shifting Dullness (+)</SelectItem>
                          <SelectItem value="pekak">Pekak</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Palpasi */}
                <FormField
                  control={form.control}
                  name="abdomenPalpation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Palpasi</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="supel"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih hasil palpasi" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="supel">Supel</SelectItem>
                          <SelectItem value="nyeri_tekan">Nyeri Tekan</SelectItem>
                          <SelectItem value="defans_muskuler">Defans Muskuler</SelectItem>
                          <SelectItem value="massa">Massa Teraba</SelectItem>
                          <SelectItem value="hepatomegali">Hepatomegali</SelectItem>
                          <SelectItem value="splenomegali">Splenomegali</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Lokasi Nyeri */}
                <FormField
                  control={form.control}
                  name="abdomenPainLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Lokasi Nyeri (jika ada)</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="tidak_ada"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih lokasi nyeri" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="epigastrium">Epigastrium</SelectItem>
                          <SelectItem value="hipokondrium_kanan">Hipokondrium Kanan</SelectItem>
                          <SelectItem value="hipokondrium_kiri">Hipokondrium Kiri</SelectItem>
                          <SelectItem value="umbilikal">Umbilikal</SelectItem>
                          <SelectItem value="flank_kanan">Flank Kanan</SelectItem>
                          <SelectItem value="flank_kiri">Flank Kiri</SelectItem>
                          <SelectItem value="suprapubik">Suprapubik</SelectItem>
                          <SelectItem value="fossa_iliaka_kanan">Fossa Iliaka Kanan</SelectItem>
                          <SelectItem value="fossa_iliaka_kiri">Fossa Iliaka Kiri</SelectItem>
                          <SelectItem value="seluruh_abdomen">Seluruh Abdomen</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Tanda Khusus */}
                <FormField
                  control={form.control}
                  name="abdomenSpecialSigns"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Tanda Khusus</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="tidak_ada"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih tanda khusus" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="murphy">Murphy Sign (+)</SelectItem>
                          <SelectItem value="mcburney">McBurney Point (+)</SelectItem>
                          <SelectItem value="psoas">Psoas Sign (+)</SelectItem>
                          <SelectItem value="obturator">Obturator Sign (+)</SelectItem>
                          <SelectItem value="rovsing">Rovsing Sign (+)</SelectItem>
                          <SelectItem value="cullen">Cullen Sign (+)</SelectItem>
                          <SelectItem value="grey_turner">Grey Turner Sign (+)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Catatan Abdomen */}
              <FormField
                control={form.control}
                name="abdomenNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium">Catatan Pemeriksaan Abdomen</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Catatan tambahan untuk pemeriksaan abdomen..."
                        className="min-h-[80px]"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
            
            <TabsContent value="ekstremitas" className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ekstremitas Atas */}
                <FormField
                  control={form.control}
                  name="upperExtremities"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Ekstremitas Atas</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kondisi ekstremitas atas" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="edema">Edema</SelectItem>
                          <SelectItem value="parese">Parese</SelectItem>
                          <SelectItem value="paralisis">Paralisis</SelectItem>
                          <SelectItem value="tremor">Tremor</SelectItem>
                          <SelectItem value="deformitas">Deformitas</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Ekstremitas Bawah */}
                <FormField
                  control={form.control}
                  name="lowerExtremities"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Ekstremitas Bawah</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kondisi ekstremitas bawah" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="edema">Edema</SelectItem>
                          <SelectItem value="parese">Parese</SelectItem>
                          <SelectItem value="paralisis">Paralisis</SelectItem>
                          <SelectItem value="deformitas">Deformitas</SelectItem>
                          <SelectItem value="varises">Varises</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Kekuatan Otot */}
                <FormField
                  control={form.control}
                  name="muscleStrength"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Kekuatan Otot</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="55"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kekuatan otot" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="55">5/5 (Normal)</SelectItem>
                          <SelectItem value="45">4/5 (Melawan gravitasi & tahanan)</SelectItem>
                          <SelectItem value="35">3/5 (Melawan gravitasi)</SelectItem>
                          <SelectItem value="25">2/5 (Tidak melawan gravitasi)</SelectItem>
                          <SelectItem value="15">1/5 (Kontraksi minimal)</SelectItem>
                          <SelectItem value="05">0/5 (Paralisis total)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Refleks Fisiologis */}
                <FormField
                  control={form.control}
                  name="physiologicalReflex"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Refleks Fisiologis</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="normal"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kondisi refleks" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="hiperaktif">Hiperaktif</SelectItem>
                          <SelectItem value="hipoaktif">Hipoaktif</SelectItem>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="asimetris">Asimetris</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Refleks Patologis */}
                <FormField
                  control={form.control}
                  name="pathologicalReflex"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Refleks Patologis</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="tidak_ada"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih refleks patologis" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="babinski">Babinski (+)</SelectItem>
                          <SelectItem value="chaddock">Chaddock (+)</SelectItem>
                          <SelectItem value="gordon">Gordon (+)</SelectItem>
                          <SelectItem value="hoffman">Hoffman (+)</SelectItem>
                          <SelectItem value="trommer">Trommer (+)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Edema */}
                <FormField
                  control={form.control}
                  name="edemaLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Derajat Edema</FormLabel>
                      <Select
                        disabled={readOnly}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue="tidak_ada"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih derajat edema" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="tidak_ada">Tidak Ada</SelectItem>
                          <SelectItem value="plus1">+1 (Ringan)</SelectItem>
                          <SelectItem value="plus2">+2 (Sedang, kedalaman 5-10mm)</SelectItem>
                          <SelectItem value="plus3">+3 (Berat, kedalaman 10-15mm)</SelectItem>
                          <SelectItem value="plus4">+4 (Sangat berat, &gt;15mm)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Catatan Ekstremitas */}
              <FormField
                control={form.control}
                name="extremitiesNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium">Catatan Pemeriksaan Ekstremitas</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Catatan tambahan untuk pemeriksaan ekstremitas..."
                        className="min-h-[80px]"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex justify-between pt-2 border-t">
          <FormField
            control={form.control}
            name="physicalExamNotes"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel className="font-medium">Catatan Umum Pemeriksaan Fisik</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Catatan pemeriksaan fisik tambahan..."
                    className="min-h-[80px]"
                    disabled={readOnly}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardFooter>
      </Card>
    </div>
  );
};

export default PhysicalExamForm;
