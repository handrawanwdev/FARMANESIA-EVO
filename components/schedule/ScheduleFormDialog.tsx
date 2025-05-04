import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { DateRange, DateRangePickerInput } from '@/components/ui/date-range-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format, addDays, isSameDay } from 'date-fns';
import { CalendarIcon, Clock } from 'lucide-react';
import { id } from 'date-fns/locale';
import { FaTimes, FaInfoCircle, FaCalendarDay, FaUser, FaMapMarkerAlt, FaClock, FaPalette } from 'react-icons/fa';
import { cn } from '@/lib/utils';

// Type untuk lokasi
interface Location {
  id: string;
  name: string;
}

// Type untuk karyawan/peserta
interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
}

// Props untuk dialog
interface ScheduleFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  editData?: any;
  locations: Location[];
  employees: Employee[];
}

// Schema validasi form
const formSchema = z.object({
  title: z.string().min(3, { message: "Judul minimal 3 karakter" }),
  description: z.string().optional(),
  dateRange: z.object({
    from: z.date(),
    to: z.date()
  }),
  date: z.date().optional(),
  startTime: z.string(),
  endTime: z.string(),
  location: z.string(),
  allDay: z.boolean().default(false),
  participants: z.array(z.string()).default([]),
  offDays: z.array(z.date()).default([]),
  color: z.string().default("#ff0000"),
  recurring: z.boolean().default(false),
  recurringType: z.string().optional(),
  notes: z.string().optional()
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

export const ScheduleFormDialog = ({
  isOpen,
  onClose,
  onSave,
  editData,
  locations,
  employees
}: ScheduleFormDialogProps) => {
  const [scheduleType, setScheduleType] = useState<'single' | 'range'>('range');
  
  // Setup form dengan react-hook-form dan zod
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: editData?.title || '',
      description: editData?.description || '',
      dateRange: editData?.dateRange || { 
        from: new Date(), 
        to: addDays(new Date(), 7) 
      },
      date: editData?.date || new Date(),
      startTime: editData?.startTime || '09:00',
      endTime: editData?.endTime || '17:00',
      location: editData?.location || '',
      allDay: editData?.allDay || false,
      participants: editData?.participants || [],
      offDays: editData?.offDays || [0, 6], // Default off: Sabtu & Minggu
      color: editData?.color || '#ff0000',
      recurring: editData?.recurring || false,
      recurringType: editData?.recurringType || 'weekly',
      notes: editData?.notes || ''
    }
  });
  
  // Submit handler
  const onSubmit = (values: z.infer<typeof formSchema>) => {
    onSave({
      ...values,
      id: editData?.id
    });
    onClose();
  };

  // Mendapatkan tanggal antara from dan to, mengecualikan off days
  const getDatesBetween = (from: Date, to: Date, offDays: number[]) => {
    const dates: Date[] = [];
    let currentDate = new Date(from);
    
    while (currentDate <= to) {
      // Jika hari ini bukan off day, tambahkan ke array
      if (!offDays.includes(currentDate.getDay())) {
        dates.push(new Date(currentDate));
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dates;
  };
  
  // Render jumlah hari kerja yang akan dibuat jadwalnya
  const renderWorkdaysCount = () => {
    const dateRange = form.watch('dateRange');
    const offDays = form.watch('offDays');
    
    if (!dateRange.from || !dateRange.to) return 0;
    
    const dates = getDatesBetween(dateRange.from, dateRange.to, offDays);
    return dates.length;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px] md:max-w-[800px] max-h-[85vh] overflow-y-auto p-4 sm:p-6 grid gap-4">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-center sm:text-left">
            <FaCalendarDay className="mr-2 text-red-500" />
            {editData ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500 text-center sm:text-left">
            {scheduleType === 'single' 
              ? 'Buat jadwal untuk tanggal tertentu'
              : 'Buat jadwal untuk rentang tanggal dengan pengaturan hari libur'}
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="bg-red-50 rounded-lg p-4">
              <Tabs 
                defaultValue={scheduleType} 
                onValueChange={(value) => setScheduleType(value as 'single' | 'range')}
              >
                <TabsList className="grid w-full grid-cols-2 mb-2">
                  <TabsTrigger 
                    value="single" 
                    className={scheduleType === 'single' 
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                      : ''
                    }
                  >
                    Tanggal Tunggal
                  </TabsTrigger>
                  <TabsTrigger 
                    value="range" 
                    className={scheduleType === 'range' 
                      ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                      : ''
                    }
                  >
                    Rentang Tanggal
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="single" className="mt-0 space-y-4">
                  {/* Form untuk tanggal tunggal */}
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Tanggal</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline" 
                                className={cn("w-full pl-3 text-left font-normal border-red-100 h-10",
                                  !field.value && "text-muted-foreground")}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: id })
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
                              modifiers={{
                                today: [new Date()]
                              }}
                              modifiersStyles={{
                                selected: { backgroundColor: "#dc2626", color: "white" },
                                today: { backgroundColor: "#fee2e2", color: "#dc2626", fontWeight: "bold" }
                              }}
                              onSelect={field.onChange}
                              className="border-red-100 rounded-md"
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>
                
                <TabsContent value="range" className="mt-0 space-y-4">
                  {/* Form untuk rentang tanggal */}
                  <FormField
                    control={form.control}
                    name="dateRange"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rentang Tanggal</FormLabel>
                        <FormControl>
                          <div className="w-full">
                            <DateRangePickerInput
                              value={field.value}
                              onChange={field.onChange}
                              className="border-red-100 max-w-full"
                              locale={id}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Off Days */}
                  <FormField
                    control={form.control}
                    name="offDays"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center text-base">
                          <FaCalendarDay className="mr-2 text-red-500" /> Hari Libur
                          <div className="relative ml-1 group">
                            <FaInfoCircle className="text-gray-400 h-4 w-4" />
                            <div className="absolute left-0 -top-2 w-48 bg-black text-white text-xs p-2 rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity z-10">
                              Jadwal tidak akan dibuat pada hari yang dipilih sebagai hari libur
                            </div>
                          </div>
                        </FormLabel>
                        <div className="flex flex-wrap gap-2 border border-red-100 p-3 rounded-md bg-white">
                          {daysOfWeek.map(day => (
                            <div key={day.value} className="flex items-center space-x-2">
                              <Checkbox
                                id={`day-${day.value}`}
                                checked={field.value.includes(day.value)}
                                onCheckedChange={(checked) => {
                                  const updated = checked
                                    ? [...field.value, day.value]
                                    : field.value.filter(val => val !== day.value);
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
                        
                        {renderWorkdaysCount() > 0 && (
                          <div className="mt-2 text-sm bg-red-50 p-2 rounded-md border border-red-100">
                            Akan membuat jadwal untuk <span className="font-bold text-red-600">{renderWorkdaysCount()}</span> hari kerja
                          </div>
                        )}
                        
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>
              </Tabs>
            </div>
            
            <div className="space-y-5">
              <div className="mb-2">
                <h3 className="flex items-center mb-2 text-md font-medium text-gray-700">
                  <FaInfoCircle className="mr-2 text-red-500" />
                  Detail Jadwal
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4 space-y-3">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className="mb-1">
                        <FormLabel>Judul</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Masukkan judul jadwal" 
                            {...field} 
                            className="border-red-100 focus:border-red-300"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deskripsi</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Deskripsi jadwal (opsional)" 
                            {...field} 
                            className="border-red-100 focus:border-red-300 resize-none h-20"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              <div className="mb-2">
                <h3 className="flex items-center mb-2 text-md font-medium text-gray-700">
                  <FaClock className="mr-2 text-red-500" />
                  Waktu dan Tanggal
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4 space-y-3">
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
                              <Input type="time" className="border-red-100" {...field} />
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
                              <Input type="time" className="border-red-100" {...field} />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
              
              <div className="mb-2">
                <h3 className="flex items-center mb-2 text-md font-medium text-gray-700">
                  <FaMapMarkerAlt className="mr-2 text-red-500" />
                  Lokasi
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lokasi</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="border-red-100">
                              <SelectValue placeholder="Pilih lokasi" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {locations.map(location => (
                              <SelectItem key={location.id} value={location.id}>
                                {location.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              <div className="mb-2">
                <h3 className="flex items-center mb-2 text-md font-medium text-gray-700">
                  <FaUser className="mr-2 text-red-500" />
                  Peserta
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4 max-h-[25vh] overflow-auto">
                  <FormField
                    control={form.control}
                    name="participants"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <FaUser className="mr-2 text-red-500" /> Peserta
                        </FormLabel>
                        <Select 
                          onValueChange={(value) => {
                            if (!field.value.includes(value)) {
                              field.onChange([...field.value, value]);
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger className="border-red-100">
                              <SelectValue placeholder="Pilih peserta" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {employees
                              .filter(emp => !field.value.includes(emp.id))
                              .map(employee => (
                                <SelectItem key={employee.id} value={employee.id}>
                                  {employee.name} ({employee.role})
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                        
                        {field.value.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2 border border-red-100 p-2 rounded-md">
                            {field.value.map(participantId => {
                              const employee = employees.find(emp => emp.id === participantId);
                              return (
                                <Badge 
                                  key={participantId}
                                  className="bg-red-50 text-red-600 hover:bg-red-100 px-2 py-1 flex items-center space-x-1"
                                >
                                  <span>{employee?.name}</span>
                                  <button
                                    type="button"
                                    className="ml-1 text-red-500 hover:text-red-700"
                                    onClick={() => {
                                      field.onChange(field.value.filter(id => id !== participantId));
                                    }}
                                  >
                                    <FaTimes size={12} />
                                  </button>
                                </Badge>
                              );
                            })}
                          </div>
                        )}
                        
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              <div className="mb-2">
                <h3 className="flex items-center mb-2 text-md font-medium text-gray-700">
                  <FaPalette className="mr-2 text-red-500" /> Pengaturan Lainnya
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="allDay"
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
                              Sepanjang Hari
                            </FormLabel>
                            <p className="text-sm text-gray-500">
                              Jadwal berlangsung sepanjang hari
                            </p>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="color"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Warna</FormLabel>
                          <FormControl>
                            <div className="flex items-center space-x-2">
                              <Input 
                                type="color" 
                                className="w-12 h-10 p-1 border-red-100" 
                                {...field} 
                              />
                              <Input 
                                type="text" 
                                className="border-red-100" 
                                value={field.value}
                                onChange={field.onChange}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Catatan</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Catatan tambahan" 
                            {...field} 
                            className="border-red-100 focus:border-red-300 resize-none h-20"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <div className="flex flex-row gap-2 w-full justify-end mt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onClose}
                  className="border-red-200 hover:bg-red-50"
                >
                  Batal
                </Button>
                <Button 
                  type="submit" 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                >
                  {editData ? 'Update Jadwal' : 'Simpan Jadwal'}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleFormDialog;
