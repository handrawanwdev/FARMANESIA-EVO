import React from 'react';
import { 
  FormField, 
  FormItem, 
  FormLabel, 
  FormControl, 
  FormMessage,
  FormDescription 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
// Tidak menggunakan RadioGroup karena tidak tersedia di project

// Konstanta untuk dropdown options
const INSURANCE_TYPE_OPTIONS = [
  { value: 'NONE', label: 'Tidak Ada' },
  { value: 'BPJS', label: 'BPJS Kesehatan' },
  { value: 'COMPANY', label: 'Asuransi Perusahaan' },
  { value: 'PRIVATE', label: 'Asuransi Swasta' },
  { value: 'OTHER', label: 'Lainnya' }
];

const BPJS_CLASS_OPTIONS = [
  { value: '1', label: 'Kelas I' },
  { value: '2', label: 'Kelas II' },
  { value: '3', label: 'Kelas III' }
];

const COMMON_ALLERGIES = [
  { id: 'paracetamol', label: 'Paracetamol' },
  { id: 'penisilin', label: 'Penisilin' },
  { id: 'aspirin', label: 'Aspirin' },
  { id: 'ibuprofen', label: 'Ibuprofen' },
  { id: 'seafood', label: 'Makanan Laut' },
  { id: 'nuts', label: 'Kacang-kacangan' },
  { id: 'dust', label: 'Debu' },
  { id: 'pollen', label: 'Serbuk Sari' }
];

const COMMON_DISEASES = [
  { id: 'diabetes', label: 'Diabetes Mellitus' },
  { id: 'hypertension', label: 'Hipertensi' },
  { id: 'heart-disease', label: 'Penyakit Jantung' },
  { id: 'asthma', label: 'Asma' },
  { id: 'stroke', label: 'Stroke' },
  { id: 'cancer', label: 'Kanker' },
  { id: 'tuberculosis', label: 'Tuberkulosis' },
  { id: 'kidney-disease', label: 'Penyakit Ginjal' }
];

interface PatientRegistrationHealthProps {
  form: any;
}

const PatientRegistrationHealth: React.FC<PatientRegistrationHealthProps> = ({
  form
}) => {
  const watchInsuranceType = form.watch('insuranceType');
  const isBPJS = watchInsuranceType === 'BPJS';

  return (
    <div className="space-y-6">
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {/* Jenis Asuransi */}
        <FormField
          control={form.control}
          name="insuranceType"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Jenis Asuransi <span className="text-red-500">*</span>
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-gray-300 focus:border-red-300">
                    <SelectValue placeholder="Pilih jenis asuransi" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {INSURANCE_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Nomor Kartu Asuransi */}
        {watchInsuranceType && watchInsuranceType !== 'NONE' && (
          <FormField
            control={form.control}
            name="insuranceNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 font-medium">
                  Nomor Kartu Asuransi <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder={`Masukkan nomor ${watchInsuranceType === 'BPJS' ? 'BPJS' : 'asuransi'}`}
                    className="border-gray-300 focus:border-red-300"
                  />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />
        )}

        {/* Kelas BPJS */}
        {isBPJS && (
          <FormField
            control={form.control}
            name="bpjsClass"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 font-medium">
                  Kelas BPJS <span className="text-red-500">*</span>
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="border-gray-300 focus:border-red-300">
                      <SelectValue placeholder="Pilih kelas BPJS" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {BPJS_CLASS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />
        )}

        {/* Faskes Tingkat 1 (untuk BPJS) */}
        {isBPJS && (
          <FormField
            control={form.control}
            name="primaryHealthcareProvider"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 font-medium">
                  Faskes Tingkat 1
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Masukkan nama faskes tingkat 1"
                    className="border-gray-300 focus:border-red-300"
                  />
                </FormControl>
                <FormDescription>
                  Fasilitas kesehatan tingkat pertama seperti Puskesmas atau klinik
                </FormDescription>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />
        )}

        {/* Informasi Kesehatan */}
        <div className="md:col-span-2 pt-4 border-t border-gray-200">
          <h3 className="text-md font-medium text-gray-700 mb-4">Informasi Kesehatan</h3>
        </div>

        {/* Golongan Rhesus (Rhesus + atau -) */}
        <FormField
          control={form.control}
          name="rhesus"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">Golongan Rhesus</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-gray-300 focus:border-red-300">
                    <SelectValue placeholder="Pilih golongan rhesus" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="positive">Rhesus Positif (+)</SelectItem>
                  <SelectItem value="negative">Rhesus Negatif (-)</SelectItem>
                  <SelectItem value="unknown">Tidak diketahui</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Tinggi dan Berat Badan */}
        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="height"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 font-medium">
                  Tinggi Badan (cm)
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    placeholder="Masukkan tinggi badan"
                    className="border-gray-300 focus:border-red-300"
                  />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="weight"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 font-medium">
                  Berat Badan (kg)
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    placeholder="Masukkan berat badan"
                    className="border-gray-300 focus:border-red-300"
                  />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />
        </div>

        {/* Riwayat Alergi */}
        <div className="md:col-span-2">
          <FormField
            control={form.control}
            name="allergiesText"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 font-medium">
                  Riwayat Alergi
                </FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Tuliskan jika ada riwayat alergi (obat, makanan, dll)"
                    className="resize-none min-h-[80px] border-gray-300 focus:border-red-300"
                  />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />
        </div>

        {/* Pilihan Alergi Umum */}
        <div className="md:col-span-2 space-y-3">
          <FormLabel className="text-gray-700 font-medium">Alergi yang Umum</FormLabel>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {COMMON_ALLERGIES.map((item) => (
              <FormField
                key={item.id}
                control={form.control}
                name={`allergies.${item.id}`}
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">
                      {item.label}
                    </FormLabel>
                  </FormItem>
                )}
              />
            ))}
          </div>
        </div>

        {/* Riwayat Penyakit Dahulu */}
        <div className="md:col-span-2">
          <FormField
            control={form.control}
            name="medicalHistoryText"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 font-medium">
                  Riwayat Penyakit Dahulu
                </FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Tuliskan jika ada riwayat penyakit terdahulu"
                    className="resize-none min-h-[80px] border-gray-300 focus:border-red-300"
                  />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />
        </div>

        {/* Pilihan Penyakit Umum */}
        <div className="md:col-span-2 space-y-3">
          <FormLabel className="text-gray-700 font-medium">Riwayat Penyakit Umum</FormLabel>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {COMMON_DISEASES.map((item) => (
              <FormField
                key={item.id}
                control={form.control}
                name={`diseases.${item.id}`}
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">
                      {item.label}
                    </FormLabel>
                  </FormItem>
                )}
              />
            ))}
          </div>
        </div>

        {/* Riwayat Penyakit Keluarga */}
        <div className="md:col-span-2">
          <FormField
            control={form.control}
            name="familyDiseaseHistory"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-700 font-medium">
                  Riwayat Penyakit Keluarga
                </FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Tuliskan jika ada riwayat penyakit dalam keluarga"
                    className="resize-none min-h-[80px] border-gray-300 focus:border-red-300"
                  />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default PatientRegistrationHealth;
