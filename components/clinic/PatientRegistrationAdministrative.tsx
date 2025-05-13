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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from "@heroicons/react/24/outline";
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

// Konstanta untuk dropdown options
const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Laki-laki' },
  { value: 'FEMALE', label: 'Perempuan' }
];

const BLOOD_TYPE_OPTIONS = [
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
  { value: 'UNKNOWN', label: 'Tidak Diketahui' }
];

const MARITAL_STATUS_OPTIONS = [
  { value: 'SINGLE', label: 'Belum Menikah' },
  { value: 'MARRIED', label: 'Menikah' },
  { value: 'DIVORCED', label: 'Cerai' },
  { value: 'WIDOWED', label: 'Janda/Duda' }
];

const RELIGION_OPTIONS = [
  { value: 'ISLAM', label: 'Islam' },
  { value: 'PROTESTANT', label: 'Kristen Protestan' },
  { value: 'CATHOLIC', label: 'Kristen Katolik' },
  { value: 'HINDU', label: 'Hindu' },
  { value: 'BUDDHA', label: 'Buddha' },
  { value: 'CONFUCIANISM', label: 'Konghucu' },
  { value: 'OTHER', label: 'Lainnya' }
];

const EDUCATION_OPTIONS = [
  { value: 'NONE', label: 'Tidak Sekolah' },
  { value: 'ELEMENTARY', label: 'SD/Sederajat' },
  { value: 'JUNIOR_HIGH', label: 'SMP/Sederajat' },
  { value: 'SENIOR_HIGH', label: 'SMA/Sederajat' },
  { value: 'DIPLOMA', label: 'Diploma' },
  { value: 'BACHELOR', label: 'Sarjana (S1)' },
  { value: 'MASTER', label: 'Magister (S2)' },
  { value: 'DOCTORATE', label: 'Doktor (S3)' }
];

const OCCUPATION_OPTIONS = [
  { value: 'UNEMPLOYED', label: 'Tidak Bekerja' },
  { value: 'STUDENT', label: 'Pelajar/Mahasiswa' },
  { value: 'CIVIL_SERVANT', label: 'PNS' },
  { value: 'PRIVATE_EMPLOYEE', label: 'Karyawan Swasta' },
  { value: 'ENTREPRENEUR', label: 'Wiraswasta' },
  { value: 'FARMER', label: 'Petani' },
  { value: 'FISHERMAN', label: 'Nelayan' },
  { value: 'RETIRED', label: 'Pensiunan' },
  { value: 'OTHER', label: 'Lainnya' }
];

interface PatientRegistrationAdministrativeProps {
  form: any;
}

const PatientRegistrationAdministrative: React.FC<PatientRegistrationAdministrativeProps> = ({
  form
}) => {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {/* NIK */}
        <FormField
          control={form.control}
          name="identityNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                NIK (Nomor Induk Kependudukan) <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="Masukkan 16 digit NIK"
                  className="border-gray-300 focus:border-red-300"
                  maxLength={16}
                />
              </FormControl>
              <FormDescription>
                NIK terdiri dari 16 digit angka yang tertera pada KTP
              </FormDescription>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Nomor Rekam Medis (otomatis) */}
        <FormField
          control={form.control}
          name="medicalRecordNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Nomor Rekam Medis
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  disabled
                  placeholder="Otomatis terisi setelah pendaftaran"
                  className="bg-gray-100 border-gray-300"
                />
              </FormControl>
              <FormDescription>
                Nomor rekam medis akan diberikan secara otomatis
              </FormDescription>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Nama Lengkap */}
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Nama Lengkap <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="Masukkan nama lengkap sesuai KTP"
                  className="border-gray-300 focus:border-red-300"
                />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Tempat Lahir */}
        <FormField
          control={form.control}
          name="birthPlace"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Tempat Lahir <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="Masukkan tempat lahir"
                  className="border-gray-300 focus:border-red-300"
                />
              </FormControl>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Tanggal Lahir */}
        <FormField
          control={form.control}
          name="birthDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="text-gray-700 font-medium">
                Tanggal Lahir <span className="text-red-500">*</span>
              </FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={`w-full border-gray-300 text-left font-normal ${!field.value ? "text-muted-foreground" : ""}`}
                    >
                      {field.value ? (
                        format(field.value, "dd MMMM yyyy", { locale: id })
                      ) : (
                        <span>Pilih tanggal</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage className="text-red-500" />
            </FormItem>
          )}
        />

        {/* Jenis Kelamin */}
        <FormField
          control={form.control}
          name="gender"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Jenis Kelamin <span className="text-red-500">*</span>
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-gray-300 focus:border-red-300">
                    <SelectValue placeholder="Pilih jenis kelamin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {GENDER_OPTIONS.map((option) => (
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

        {/* Golongan Darah */}
        <FormField
          control={form.control}
          name="bloodType"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Golongan Darah
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-gray-300 focus:border-red-300">
                    <SelectValue placeholder="Pilih golongan darah" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {BLOOD_TYPE_OPTIONS.map((option) => (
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

        {/* Status Pernikahan */}
        <FormField
          control={form.control}
          name="maritalStatus"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Status Pernikahan <span className="text-red-500">*</span>
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-gray-300 focus:border-red-300">
                    <SelectValue placeholder="Pilih status pernikahan" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {MARITAL_STATUS_OPTIONS.map((option) => (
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

        {/* Agama */}
        <FormField
          control={form.control}
          name="religion"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Agama
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-gray-300 focus:border-red-300">
                    <SelectValue placeholder="Pilih agama" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {RELIGION_OPTIONS.map((option) => (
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

        {/* Pendidikan Terakhir */}
        <FormField
          control={form.control}
          name="education"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Pendidikan Terakhir
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-gray-300 focus:border-red-300">
                    <SelectValue placeholder="Pilih pendidikan terakhir" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {EDUCATION_OPTIONS.map((option) => (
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

        {/* Pekerjaan */}
        <FormField
          control={form.control}
          name="occupation"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 font-medium">
                Pekerjaan
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="border-gray-300 focus:border-red-300">
                    <SelectValue placeholder="Pilih pekerjaan" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {OCCUPATION_OPTIONS.map((option) => (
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
      </div>
    </div>
  );
};

export default PatientRegistrationAdministrative;
