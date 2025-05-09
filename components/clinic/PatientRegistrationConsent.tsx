import React from 'react';
import { 
  FormField, 
  FormItem, 
  FormLabel, 
  FormControl, 
  FormMessage,
  FormDescription 
} from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
// Untuk implementasi tanda tangan sebenarnya, perlu menginstall react-signature-canvas
// Sementara kita gunakan canvas HTML biasa

interface PatientRegistrationConsentProps {
  form: any;
  signatureRef: React.RefObject<HTMLCanvasElement>;
  clearSignature: () => void;
}

const PatientRegistrationConsent: React.FC<PatientRegistrationConsentProps> = ({
  form,
  signatureRef,
  clearSignature
}) => {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 grid-cols-1">
        {/* Persetujuan Penggunaan Data Medis */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-md font-medium text-blue-800 mb-2">Persetujuan Penggunaan Data Medis</h3>
          <p className="text-sm text-blue-700">
            Dengan ini saya memberikan persetujuan kepada klinik untuk mengumpulkan, menyimpan, dan memproses data pribadi dan medis saya untuk tujuan pelayanan kesehatan. 
            Saya memahami bahwa data saya akan digunakan sesuai dengan Undang-Undang Nomor 24 Tahun 2023 tentang Kesehatan dan peraturan terkait perlindungan data pribadi.
          </p>
        </div>

        <FormField
          control={form.control}
          name="consentMedicalData"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-4 border border-gray-200">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel className="text-gray-700 font-medium">
                  Penggunaan Data Medis <span className="text-red-500">*</span>
                </FormLabel>
                <FormDescription>
                  Saya menyetujui penggunaan data medis saya untuk keperluan pelayanan kesehatan di klinik ini.
                </FormDescription>
              </div>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Persetujuan Tindakan Medis Umum */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-md font-medium text-blue-800 mb-2">Persetujuan Tindakan Medis Umum</h3>
          <p className="text-sm text-blue-700">
            Saya memberikan persetujuan untuk tindakan medis yang diperlukan sesuai dengan kondisi saya. 
            Saya memahami bahwa tindakan medis khusus akan memerlukan persetujuan tambahan yang akan diminta saat diperlukan. 
            Saya berhak mendapatkan penjelasan tentang tindakan medis yang akan dilakukan, risiko, dan alternatif pengobatan.
          </p>
        </div>

        <FormField
          control={form.control}
          name="consentMedicalProcedure"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-4 border border-gray-200">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel className="text-gray-700 font-medium">
                  Tindakan Medis Umum <span className="text-red-500">*</span>
                </FormLabel>
                <FormDescription>
                  Saya menyetujui dilakukannya tindakan medis umum yang diperlukan untuk pengobatan saya.
                </FormDescription>
              </div>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Informasi Tambahan */}
        <FormField
          control={form.control}
          name="additionalNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Catatan Tambahan
              </FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Tambahkan catatan khusus jika diperlukan"
                  className="resize-none min-h-[80px] border-gray-300 focus:border-red-300"
                />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Tanda Tangan */}
        <div className="space-y-2">
          <FormLabel className="text-gray-700 font-medium">
            Tanda Tangan <span className="text-red-500">*</span>
          </FormLabel>
          <div className="border border-gray-300 rounded-md p-2 bg-white">
            <div className="border border-dashed border-gray-300 rounded-md p-2 h-40 bg-gray-50">
              <canvas
                ref={signatureRef}
                className="w-full h-full cursor-crosshair"
                onClick={() => form.setValue('signatureProvided', true)}
              />
            </div>
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={clearSignature}
              className="text-sm text-red-600 hover:text-red-700"
            >
              Hapus Tanda Tangan
            </button>
          </div>
          <FormField
            control={form.control}
            name="signatureProvided"
            render={({ field }) => (
              <FormItem className="hidden">
                <FormControl>
                  <input {...field} type="hidden" />
                </FormControl>
                <FormMessage className="text-red-500" />
              </FormItem>
            )}
          />
          <FormDescription>
            Tanda tangan pasien atau wali yang sah
          </FormDescription>
        </div>

        {/* Disclaimer dan Validasi Informasi */}
        <FormField
          control={form.control}
          name="confirmTrueInformation"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-4 border border-red-100 bg-red-50">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel className="text-gray-700 font-medium">
                  Pernyataan Informasi <span className="text-red-500">*</span>
                </FormLabel>
                <FormDescription>
                  Saya menyatakan bahwa semua informasi yang saya berikan adalah benar dan lengkap. Saya memahami bahwa memberikan informasi yang tidak benar dapat mempengaruhi perawatan medis saya.
                </FormDescription>
              </div>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
};

export default PatientRegistrationConsent;
