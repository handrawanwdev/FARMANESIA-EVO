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
    from: z.date({ required_error: "Tanggal mulai diperlukan" }),
    to: z.date({ required_error: "Tanggal selesai diperlukan" })
  }),
  startTime: z.string({ required_error: "Waktu mulai diperlukan" }),
  endTime: z.string({ required_error: "Waktu selesai diperlukan" }),
  location: z.string({ required_error: "Lokasi diperlukan" }),
  allDay: z.boolean().default(false),
  participants: z.array(z.string()).optional(),
  offDays: z.array(z.number()).default([]), // 0=Minggu, 1=Senin, dst.
  color: z.string().default("#ef4444"),
  recurring: z.boolean().default(false),
  recurringType: z.enum(["daily", "weekly", "monthly"]).optional(),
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
      startTime: editData?.startTime || '09:00',
      endTime: editData?.endTime || '17:00',
      location: editData?.location || '',
      allDay: editData?.allDay || false,
      participants: editData?.participants || [],
      offDays: editData?.offDays || [0, 6], // Default off: Sabtu & Minggu
      color: editData?.color || '#ef4444',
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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center">
            <FaCalendarDay className="mr-2 text-red-500" />
            {editData ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}
          </DialogTitle>
          <DialogDescription>
            {scheduleType === 'single' 
              ? 'Buat jadwal untuk tanggal tertentu'
              : 'Buat jadwal untuk rentang tanggal dengan pengaturan hari libur'}
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="bg-red-50 rounded-lg p-4">
              <Tabs 
                defaultValue={scheduleType} 
                onValueChange={(v) => setScheduleType(v as 'single' | 'range')}
                className="w-full"
              >
                <TabsList className="grid grid-cols-2 mb-4 bg-white">
                  <TabsTrigger 
                    value="single"
                    className={`${
                      scheduleType === "single" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Tanggal Tunggal
                  </TabsTrigger>
                  <TabsTrigger 
                    value="range"
                    className={`${
                      scheduleType === "range" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Rentang Tanggal
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="single" className="mt-0 space-y-4">
                  {/* Form untuk tanggal tunggal */}
                  <FormField
                    control={form.control}
                    name="dateRange.from"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="flex items-center text-base">
                          <FaCalendarDay className="mr-2 text-red-500" /> Tanggal
                        </FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className="border-red-100 pl-3 text-left font-normal w-full"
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
                                // Set tanggal selesai sama dengan tanggal mulai
                                form.setValue('dateRange.to', date);
                              }}
                              initialFocus
                              className="rounded-md border border-red-100"
                              classNames={{
                                day_selected: "bg-red-500 text-white hover:bg-red-600 hover:text-white focus:bg-red-500 focus:text-white",
                                day_today: "bg-red-50 text-red-600",
                              }}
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
                      <FormItem className="flex flex-col">
                        <FormLabel className="flex items-center text-base">
                          <FaCalendarDay className="mr-2 text-red-500" /> Rentang Tanggal
                        </FormLabel>
                        <div>
                          <DateRangePickerInput
                            value={field.value}
                            onChange={(range) => {
                              if (range?.from && range?.to) {
                                field.onChange(range);
                              }
                            }}
                            locale={id}
                            className="border-red-100"
                          />
                        </div>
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
              <div className="bg-white rounded-lg border border-red-100 p-4 space-y-4">
                <h3 className="font-semibold text-lg flex items-center border-b border-red-100 pb-2">
                  <FaClock className="mr-2 text-red-500" /> Informasi Jadwal
                </h3>
                
                {/* Input judul */}
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Judul Jadwal</FormLabel>
                      <FormControl>
                        <Input placeholder="Masukkan judul jadwal" className="border-red-100" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Waktu */}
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
                
                {/* Deskripsi */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deskripsi</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Deskripsi jadwal" 
                          className="resize-none border-red-100" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="bg-white rounded-lg border border-red-100 p-4 space-y-4">
                <h3 className="font-semibold text-lg flex items-center border-b border-red-100 pb-2">
                  <FaMapMarkerAlt className="mr-2 text-red-500" /> Lokasi dan Peserta
                </h3>
                
                {/* Lokasi */}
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
                
                {/* Peserta */}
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
              
              <div className="bg-white rounded-lg border border-red-100 p-4 space-y-4">
                <h3 className="font-semibold text-lg flex items-center border-b border-red-100 pb-2">
                  <FaPalette className="mr-2 text-red-500" /> Pengaturan Lainnya
                </h3>
                
                {/* All Day dan Color */}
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
                
                {/* Notes */}
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Catatan</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Catatan tambahan" 
                          className="resize-none border-red-100" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            <DialogFooter className="pt-4 border-t border-red-100">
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

export default ScheduleFormDialog;
