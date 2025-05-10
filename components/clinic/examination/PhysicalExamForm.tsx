import React, { useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { FaCalculator, FaHeartbeat, FaThermometerHalf, FaWeight, FaRulerVertical } from 'react-icons/fa';

interface PhysicalExamFormProps {
  form: UseFormReturn<any>;
  readOnly?: boolean;
}

const PhysicalExamForm: React.FC<PhysicalExamFormProps> = ({ form, readOnly = false }) => {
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
      
      <Card className="border-red-100">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800">
            Pemeriksaan Fisik Tambahan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FormField
            control={form.control}
            name="physicalExamNotes"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea 
                    placeholder="Catatan pemeriksaan fisik..."
                    className="min-h-[150px]"
                    disabled={readOnly}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Masukkan catatan pemeriksaan fisik tambahan, seperti pemeriksaan kepala, dada, abdomen, ekstremitas, dll.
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

export default PhysicalExamForm;
