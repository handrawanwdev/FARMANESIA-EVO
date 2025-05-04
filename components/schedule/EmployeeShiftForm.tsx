import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CalendarIcon, Clock } from 'lucide-react';

// Interface untuk data karyawan
interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
}

// Interface untuk data shift
interface ShiftData {
  id?: string;
  employeeId: string;
  date: Date;
  startTime: string;
  endTime: string;
  breakTime?: number;
  notes?: string;
  isRecurring?: boolean;
  recurringDays?: number[];
  recurringEndDate?: Date;
}

// Props untuk komponen form
interface EmployeeShiftFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ShiftData) => void;
  employees: Employee[];
  editData?: ShiftData | null;
}

// Validasi form dengan zod
const formSchema = z.object({
  employeeId: z.string({
    required_error: "Silakan pilih karyawan",
  }),
  date: z.date({
    required_error: "Silakan pilih tanggal",
  }),
  startTime: z.string({
    required_error: "Waktu mulai diperlukan",
  }),
  endTime: z.string({
    required_error: "Waktu selesai diperlukan",
  }),
  breakTime: z.number().optional(),
  notes: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurringDays: z.array(z.number()).optional(),
  recurringEndDate: z.date().optional(),
});

const daysOfWeek = [
  { value: 0, label: 'Minggu' },
  { value: 1, label: 'Senin' },
  { value: 2, label: 'Selasa' },
  { value: 3, label: 'Rabu' },
  { value: 4, label: 'Kamis' },
  { value: 5, label: 'Jumat' },
  { value: 6, label: 'Sabtu' },
];

const EmployeeShiftForm: React.FC<EmployeeShiftFormProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  employees, 
  editData 
}) => {
  // Inisialisasi form dengan react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeId: editData?.employeeId || "",
      date: editData?.date || new Date(),
      startTime: editData?.startTime || "08:00",
      endTime: editData?.endTime || "16:00",
      breakTime: editData?.breakTime || 60,
      notes: editData?.notes || "",
      isRecurring: editData?.isRecurring || false,
      recurringDays: editData?.recurringDays || [],
      recurringEndDate: editData?.recurringEndDate,
    },
  });

  // State untuk menampilkan popover kalender
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isEndDateOpen, setIsEndDateOpen] = useState(false);

  // Handler untuk submit form
  const onSubmit = (values: z.infer<typeof formSchema>) => {
    onSave({
      id: editData?.id,
      ...values
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="text-xl text-gray-800">
            {editData ? 'Edit Jadwal Karyawan' : 'Tambah Jadwal Karyawan Baru'}
          </DialogTitle>
          <DialogDescription>
            {editData 
              ? 'Perbarui informasi jadwal shift karyawan di bawah ini.' 
              : 'Tambahkan jadwal shift baru untuk karyawan.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="employeeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Karyawan</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="border-red-100">
                        <SelectValue placeholder="Pilih karyawan" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {employees.map(employee => (
                        <SelectItem key={employee.id} value={employee.id}>
                          {employee.name} - {employee.role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Tanggal</FormLabel>
                  <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className="border-red-100 text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4 text-red-500" />
                          {field.value ? (
                            format(field.value, "EEEE, d MMMM yyyy", { locale: id })
                          ) : (
                            <span>Pilih tanggal</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          field.onChange(date);
                          setIsCalendarOpen(false);
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Waktu Mulai</FormLabel>
                    <div className="flex items-center">
                      <Clock className="mr-2 h-4 w-4 text-red-500" />
                      <FormControl>
                        <Input 
                          type="time" 
                          {...field} 
                          className="border-red-100" 
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Waktu Selesai</FormLabel>
                    <div className="flex items-center">
                      <Clock className="mr-2 h-4 w-4 text-red-500" />
                      <FormControl>
                        <Input 
                          type="time" 
                          {...field} 
                          className="border-red-100" 
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="breakTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Waktu Istirahat (menit)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      {...field} 
                      className="border-red-100"
                      onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Catatan</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Tambahkan catatan penting tentang shift ini" 
                      className="resize-none border-red-100" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isRecurring"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-red-100 p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="data-[state=checked]:bg-red-600"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Jadwal Berulang
                    </FormLabel>
                    <p className="text-sm text-gray-500">
                      Jadwal ini akan diulang pada periode tertentu
                    </p>
                  </div>
                </FormItem>
              )}
            />

            {form.watch("isRecurring") && (
              <>
                <FormField
                  control={form.control}
                  name="recurringDays"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hari Pengulangan</FormLabel>
                      <div className="flex flex-wrap gap-2">
                        {daysOfWeek.map(day => (
                          <div key={day.value} className="flex items-center space-x-2">
                            <Checkbox
                              id={`day-${day.value}`}
                              checked={field.value?.includes(day.value)}
                              onCheckedChange={(checked) => {
                                const updated = checked
                                  ? [...(field.value || []), day.value]
                                  : (field.value || []).filter(val => val !== day.value);
                                field.onChange(updated);
                              }}
                              className="data-[state=checked]:bg-red-600"
                            />
                            <label
                              htmlFor={`day-${day.value}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {day.label}
                            </label>
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="recurringEndDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Tanggal Akhir Pengulangan</FormLabel>
                      <Popover open={isEndDateOpen} onOpenChange={setIsEndDateOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className="border-red-100 text-left font-normal"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4 text-red-500" />
                              {field.value ? (
                                format(field.value, "d MMMM yyyy", { locale: id })
                              ) : (
                                <span>Pilih tanggal akhir</span>
                              )}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                              setIsEndDateOpen(false);
                            }}
                            disabled={(date) => date < form.getValues("date")}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="border-red-200 text-gray-700 hover:bg-red-50"
              >
                Batal
              </Button>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              >
                {editData ? 'Perbarui' : 'Simpan'} Jadwal
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EmployeeShiftForm;
