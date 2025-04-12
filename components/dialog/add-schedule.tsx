/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @next/next/no-img-element */
import useScheduler from "@/hooks/use-scheduler"
import useStaff from "@/hooks/use-staff"
import { convertToISOString, getTimeClassNames } from "@/lib/utils"
import { TypeScheduleStaff, TypeStaff, scheduleStaffSchema } from "@/types/staff"
import { zodResolver } from "@hookform/resolvers/zod"
import React, { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { Icons } from "../common/Icons"
import SkeltonScheduleStaff from "../common/skelton-schedule-staff"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Form, FormControl, FormField, FormItem, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
// Remove Switch import
import { format, addDays, eachDayOfInterval, isWithinInterval, isSameDay } from "date-fns"


interface Staff {
  id: string;
  image_id: string;
  first_name: string;
  last_name: string;
  staff_data: {
    id: string;
    position?: string;
    branch?: string;
    area_info?: string;
    department?: string;
    job?: string;
    specialist?: string;
  }
}

interface AddScheduleProps {
  show?: boolean;
  onClose?: () => void;
  onAddSchedule?: (scheduleData: any) => void;
  availableStaff?: any[];
}

const AddSchedule: React.FC<AddScheduleProps> = ({ 
  show, 
  onClose,
  onAddSchedule,
  availableStaff = []
}) => {
  const { createScheduler } = useScheduler();
  const { staff, isLoading } = useStaff();
  const [selectedId, setSelectedId] = useState<string>('');
  const [selectorColor, setColor] = useState<string>('');
  const [date, setDate] = useState<Date>(new Date());

  // Multi-day scheduling states
  const [useMultiDaySchedule, setUseMultiDaySchedule] = useState(false);
  const [endDate, setEndDate] = useState<Date>(addDays(new Date(), 7)); // Default to 1 week
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]); // Mon-Fri by default

  const [filter, setFilter] = useState('');
  const [filteredStaff, setFilteredStaff] = useState<TypeStaff[]>([]);


  const form = useForm<TypeScheduleStaff>({
    resolver: zodResolver(scheduleStaffSchema),
    defaultValues: {
      title: '',
      startTime: '',
      endTime: '',
      className: 'hms-time-',
      editable: true
    }
  })

  useEffect(() => {
    // Use availableStaff prop if provided, otherwise use staff from the hook
    setFilteredStaff(availableStaff.length > 0 ? availableStaff : staff);
  }, [staff, availableStaff]);

  useEffect(() => {
    // Only perform filtering when filter has at least 3 characters
    if (filter.length >= 3) {
      const filteredData = (availableStaff.length > 0 ? availableStaff : staff).filter((opt) => {
        const firstName = opt.first_name.toLowerCase().includes(filter.toLowerCase());
        const lastName = opt.last_name.toLowerCase().includes(filter.toLowerCase());
        return firstName || lastName
      });
      setFilteredStaff(filteredData);
    } else {
      // When less than 3 characters, don't show any suggestions
      setFilteredStaff([]);
    }
  }, [filter, availableStaff, staff]);



  const StaffItem: React.FC<Staff> = ({ id, image_id, first_name, last_name, staff_data }) => {
    const isChecked = staff_data?.id === selectedId;
    return (
      <div className={`flex space-x-3 items-center p-3 rounded-lg transition-all ${isChecked ? 'bg-orange-50 border border-orange-200' : 'hover:bg-gray-50 border border-transparent'}`}>
        <Checkbox 
          checked={isChecked} 
          onCheckedChange={() => {
            if (isChecked) {
              setSelectedId('')
            } else {
              setSelectedId(staff_data.id)
              // Set the shift title to include staff name automatically
              form.setValue('title', `Shift ${first_name} ${last_name}`);
            }
          }} 
          className={`${isChecked ? 'text-orange-500 border-orange-500' : ''}`}
          disabled={staff_data === null} 
        />
        <div className="flex items-center flex-1">
          <div className="relative">
            <img src={image_id} alt={id} className="rounded-full w-12 h-12 border-2 border-white shadow-sm" />
            {isChecked && (
              <div className="absolute -top-1 -right-1 bg-orange-500 rounded-full p-0.5 border border-white">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
          <div className="flex flex-col ml-3">
            <span className="text-sm font-medium text-gray-900">{first_name} {last_name}</span>
            <span className="text-xs text-orange-600">{staff_data?.position || 'Staff'}</span>
          </div>
        </div>
        <div className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
          {staff_data?.branch || 'Cabang Utama'}
        </div>
      </div>
    );
  }


  const onSubmit = async (values: TypeScheduleStaff) => {
    // If multi-day scheduling is not enabled, create a single schedule
    if (!useMultiDaySchedule) {
      const schedule = { ...values } as any; // Using any to fix the TypeScript errors
      const newCalendarClass = selectorColor;
      schedule.className = newCalendarClass;
      schedule.staff_id = selectedId;
      schedule.startTime = convertToISOString(date, values.startTime as string);
      schedule.endTime = convertToISOString(date, values.endTime as string);
      
      // Call the createScheduler from the hook
      const result = await createScheduler(selectedId, schedule);
      
      // If onAddSchedule prop exists, call it with the result
      if (onAddSchedule) {
        onAddSchedule(result);
      }
    } else {
      // Multi-day scheduling - create schedules for all selected days in the date range
      try {
        // Get all days in the date range
        const daysInRange = eachDayOfInterval({ start: date, end: endDate });
        
        // Filter only the selected days of week (0 = Sunday, 1 = Monday, etc.)
        const scheduleDays = daysInRange.filter(d => selectedDays.includes(d.getDay()));
        
        // Success counter
        let successCount = 0;
        
        // Create a schedule for each day
        for (const scheduleDay of scheduleDays) {
          const schedule = { ...values } as any;
          const newCalendarClass = selectorColor;
          schedule.className = newCalendarClass;
          schedule.staff_id = selectedId;
          schedule.startTime = convertToISOString(scheduleDay, values.startTime as string);
          schedule.endTime = convertToISOString(scheduleDay, values.endTime as string);
          
          // Call the createScheduler from the hook
          const result = await createScheduler(selectedId, schedule);
          if (result) successCount++;
        }
        
        // Notify about successful creation
        console.log(`Successfully created ${successCount} schedules`);
        
        // If onAddSchedule prop exists, call it with the last result
        if (onAddSchedule) {
          // We pass a composite result object to indicate multiple schedules created
          onAddSchedule({
            id: selectedId,
            staff_id: selectedId,
            fullname: `Staff ${selectedId}`,
            shift: values.className,
            startTime: values.startTime,
            endTime: values.endTime,
            time: `${values.startTime}-${values.endTime}`,
            className: selectorColor,
            multiDaySchedule: true,
            schedulesCreated: successCount
          });
        }
      } catch (error) {
        console.error('Error creating multiple schedules:', error);
      }
    }
    
    // Close the dialog if onClose prop exists
    if (onClose) {
      onClose();
    }
    
    form.reset();
  };

  const renderDialogContent = () => {
    return (
      <div className="max-h-[60vh] overflow-auto grid gap-4 py-4">
        <div className="w-full">
          <Label htmlFor="search" className="text-right">
            Cari Karyawan
          </Label>
          <Input
            id="search"
            placeholder="Cari karyawan ..."
            className="col-span-3 pr-10"
            value={filter}
            onChange={(e) => {
              const value = e.target.value;
              setFilter(value);
              setFilteredStaff(
                (availableStaff.length > 0 ? availableStaff : staff).filter(
                  (item) =>
                    item.first_name
                      .toLowerCase()
                      .includes(value.toLowerCase()) ||
                    item.last_name
                      .toLowerCase()
                      .includes(value.toLowerCase())
                )
              );
            }}
          />
        </div>
        <div className="space-y-2" style={{ marginBottom: '1rem' }}>
          <Label className="flex items-center text-orange-700 font-medium">
            <span className="bg-gradient-to-r from-orange-500 to-amber-500 h-3 w-1 rounded-full inline-block mr-2"></span>
            Pilih Petugas
          </Label>
          <div className="relative">
            <div className="absolute left-3 top-2.5 text-orange-500">
              <Icons.search size={18} />
            </div>
            <Input 
              className="pl-10 bg-white border-orange-200 focus:border-orange-500 rounded-lg" 
              placeholder="Cari petugas apotek..." 
              disabled={isLoading} 
              value={filter}
              onChange={(e) => setFilter(e.target.value)} 
            />
            {filter && (
              <button 
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                onClick={() => setFilter('')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          {selectedId && (
            <div className="bg-green-50 border border-green-100 rounded-md p-2 mt-2 text-sm text-green-700 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Petugas telah dipilih
            </div>
          )}
        </div>
        {isLoading ? (
          <div className="flex flex-col space-y-3 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeltonScheduleStaff key={i} />
            ))}
          </div>
        ) : filter.length >= 3 && filteredStaff.length === 0 ? (
          <div className="p-8 text-center text-gray-500 flex flex-col items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <div>Tidak ada petugas yang sesuai dengan pencarian</div>
            <button 
              onClick={() => setFilter('')}
              className="mt-2 text-orange-500 hover:text-orange-600 text-sm font-medium"
            >
              Reset pencarian
            </button>
          </div>
        ) : filter.length < 3 ? (
          <div className="p-6 text-center flex flex-col items-center justify-center">
            <div className="bg-orange-50 rounded-full p-4 mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div className="text-orange-600 text-sm font-medium">Ketik minimal 3 huruf untuk mencari petugas</div>
            <div className="text-gray-500 text-xs mt-1">Contoh: "Bud" untuk "Budi Santoso"</div>
          </div>
        ) : (
          <div className="overflow-y-auto p-1" style={{ maxHeight: '280px' }}>
            <div className="bg-orange-50 rounded-md p-2 mb-3 text-orange-700 text-xs flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Ditemukan {filteredStaff.filter(item => item.active_status).length} petugas
            </div>
            <div className="space-y-2">
              {filteredStaff
                .filter(item => item.active_status)
                .map((item) => (
                  <StaffItem 
                    key={item.id} 
                    id={item.id} 
                    image_id={item.image_id} 
                    first_name={item.first_name} 
                    last_name={item.last_name} 
                    staff_data={item.staff_data} 
                  />
                ))}
            </div>
          </div>
        )}
        <div className="flex flex-col space-y-4 mt-2 mb-1">
          {selectedId ? (
            <div className="bg-orange-50 p-3 rounded-lg border border-orange-100">
              <h3 className="text-sm font-medium text-orange-800 mb-2 flex items-center">
                <span className="bg-gradient-to-r from-orange-500 to-amber-500 h-3 w-1 rounded-full inline-block mr-2"></span>
                Detail Jadwal
              </h3>
              
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem className="mb-3">
                  <Label className="text-gray-700">Judul Shift <span className="text-red-400">*</span></Label>
                  <FormControl>
                    <Input 
                      {...field} 
                      className="border-orange-200 focus:border-orange-500" 
                      placeholder='Masukkan judul jadwal' 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              
              <div className="mb-3">
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-gray-700">Tipe Jadwal</Label>
                  <div className="flex items-center bg-gray-100 p-0.5 rounded-full">
                    <button
                      type="button"
                      onClick={() => setUseMultiDaySchedule(false)}
                      className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${!useMultiDaySchedule 
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm' 
                        : 'text-gray-600 hover:text-gray-800'}`}
                    >
                      Jadwal Tunggal
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseMultiDaySchedule(true)}
                      className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${useMultiDaySchedule 
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm' 
                        : 'text-gray-600 hover:text-gray-800'}`}
                    >
                      Jadwal Mingguan
                    </button>
                  </div>
                </div>

                {useMultiDaySchedule ? (
                  <div className="space-y-4 bg-orange-50 p-3 rounded-lg border border-orange-100">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-gray-700 text-sm">Tanggal Mulai <span className="text-red-400">*</span></Label>
                        <Input 
                          type="date" 
                          className="border-orange-200 focus:border-orange-500 w-full" 
                          value={date.toISOString().split('T')[0]} 
                          onChange={(e) => setDate(new Date(e.target.value))} 
                        />
                      </div>
                      <div>
                        <Label className="text-gray-700 text-sm">Tanggal Selesai <span className="text-red-400">*</span></Label>
                        <Input 
                          type="date" 
                          className="border-orange-200 focus:border-orange-500 w-full" 
                          value={endDate.toISOString().split('T')[0]} 
                          min={date.toISOString().split('T')[0]}
                          onChange={(e) => setEndDate(new Date(e.target.value))} 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-gray-700 text-sm">Pilih Hari <span className="text-red-400">*</span></Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {[
                          { day: 0, label: 'Min' },
                          { day: 1, label: 'Sen' },
                          { day: 2, label: 'Sel' },
                          { day: 3, label: 'Rab' },
                          { day: 4, label: 'Kam' },
                          { day: 5, label: 'Jum' },
                          { day: 6, label: 'Sab' },
                        ].map(({ day, label }) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => {
                              setSelectedDays(prev => 
                                prev.includes(day) 
                                ? prev.filter(d => d !== day) 
                                : [...prev, day]
                              );
                            }}
                            className={`w-12 h-8 rounded-full text-sm font-medium transition-all ${
                              selectedDays.includes(day) 
                              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md' 
                              : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="text-xs text-orange-600 mt-2">
                        {selectedDays.length === 0 ? (
                          <div className="flex items-center">
                            <Icons.alertCircle size={14} className="mr-1" /> 
                            Pilih minimal satu hari untuk jadwal
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <Icons.calendar size={14} className="mr-1" /> 
                            Akan membuat {eachDayOfInterval({ start: date, end: endDate })
                              .filter(d => selectedDays.includes(d.getDay())).length} jadwal
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Label className="text-gray-700">Tanggal <span className="text-red-400">*</span></Label>
                    <Input 
                      type="date" 
                      className="border-orange-200 focus:border-orange-500 w-full" 
                      value={date.toISOString().split('T')[0]} 
                      onChange={(e) => setDate(new Date(e.target.value))} 
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="startTime" render={({ field }) => (
                  <FormItem>
                    <Label className="text-gray-700">Dari jam <span className="text-red-400">*</span></Label>
                    <FormControl>
                      <Input 
                        type="time" 
                        className="border-orange-200 focus:border-orange-500" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="endTime" render={({ field }) => (
                  <FormItem>
                    <Label className="text-gray-700">Sampai jam <span className="text-red-400">*</span></Label>
                    <FormControl>
                      <Input 
                        type="time" 
                        className="border-orange-200 focus:border-orange-500" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              {selectedId && (
                <div>
                  <Label className="text-gray-700 block mb-2">Pilih Jenis Shift <span className="text-red-400">*</span></Label>
                  <div className="grid grid-cols-3 gap-3">
                    <div
                      onClick={() => {
                        setColor("hms-time-green");
                        form.setValue('startTime', '07:00');
                        form.setValue('endTime', '14:00');
                      }}
                      className={`rounded-lg border p-3 cursor-pointer transition-all hover:shadow-md flex flex-col items-center ${selectorColor === "hms-time-green" ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}
                    >
                      <div className="bg-green-100 rounded-full p-2 mb-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      </div>
                      <Label className="text-sm font-medium">Pagi</Label>
                      <span className="text-xs text-gray-500">07:00 - 14:00</span>
                      {selectorColor === "hms-time-green" && (
                        <div className="absolute top-2 right-2 bg-green-500 rounded-full p-0.5">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div
                      onClick={() => {
                        setColor("hms-time-blue");
                        form.setValue('startTime', '14:00');
                        form.setValue('endTime', '21:00');
                      }}
                      className={`rounded-lg border p-3 cursor-pointer transition-all hover:shadow-md flex flex-col items-center ${selectorColor === "hms-time-blue" ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
                    >
                      <div className="bg-blue-100 rounded-full p-2 mb-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <Label className="text-sm font-medium">Siang</Label>
                      <span className="text-xs text-gray-500">14:00 - 21:00</span>
                      {selectorColor === "hms-time-blue" && (
                        <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-0.5">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div
                      onClick={() => {
                        setColor("hms-time-orange");
                        form.setValue('startTime', '21:00');
                        form.setValue('endTime', '07:00');
                      }}
                      className={`rounded-lg border p-3 cursor-pointer transition-all hover:shadow-md flex flex-col items-center ${selectorColor === "hms-time-orange" ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-300'}`}
                    >
                      <div className="bg-orange-100 rounded-full p-2 mb-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                        </svg>
                      </div>
                      <Label className="text-sm font-medium">Malam</Label>
                      <span className="text-xs text-gray-500">21:00 - 07:00</span>
                      {selectorColor === "hms-time-orange" && (
                        <div className="absolute top-2 right-2 bg-orange-500 rounded-full p-0.5">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center text-gray-500 text-sm">
              <div className="mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto text-gray-400 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                Pilih petugas terlebih dahulu
              </div>
              <div className="text-xs text-gray-400">
                Setelah memilih petugas, Anda dapat mengisi detail jadwal shift
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            variant="outline" 
            type="button" 
            onClick={onClose}
            className="border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
          >
            Batal
          </Button>
          <Button 
            variant="default" 
            type="submit" 
            disabled={form.formState.isSubmitting || !selectedId || !selectorColor}
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md hover:shadow-lg transition-all"
          >
            {form.formState.isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Menyimpan...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Simpan Jadwal
              </>
            )}
          </Button>
        </div>
      </div>
    );
  };

  // If show is defined (passed as a prop), use controlled dialog mode
  // Otherwise, use the default uncontrolled dialog
  return show !== undefined ? (
    <Dialog open={show} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Jadwal Shift</DialogTitle>
          <DialogDescription>
            Pilih karyawan dan atur jadwal shift kerja
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            {renderDialogContent()}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  ) : (
    // Default uncontrolled dialog with trigger button
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="default"
          size="sm"
          className="ml-auto h-8 gap-1 hidden md:flex"
        >
          <Icons.addCircle className="h-3.5 w-3.5" />
          <span className="sr-only md:not-sr-only md:whitespace-nowrap">
            Add Schedule
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Jadwal Shift</DialogTitle>
          <DialogDescription>
            Pilih karyawan dan atur jadwal shift kerja
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            {renderDialogContent()}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default AddSchedule;