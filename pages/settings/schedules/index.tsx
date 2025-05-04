import React, { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import SettingsLayout from '@/components/layouts/settings-layout';
import Link from 'next/link';
import { format, isToday, parseISO, isWeekend } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import idLocaleFC from '@fullcalendar/core/locales/id';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  FaPlus, FaEdit, FaTrash, FaUserMd, FaCalendarAlt, FaClock, FaStore, 
  FaSyncAlt, FaUsers, FaCheck, FaTimes, FaCalendarDay, FaBuilding,
  FaCheckCircle, FaExclamationTriangle 
} from 'react-icons/fa';
import { FaRegCalendarCheck, FaRegCalendarAlt, FaRegClock, FaRegCalendarTimes } from 'react-icons/fa';
// Import shared schedule service
import { useSharedScheduleStore, initializeScheduleStore, ScheduleTemplate, ScheduleEvent } from '@/services/sharedScheduleService';

// Indonesian holidays for 2025 (just an example, can be replaced with API data)
const indonesianHolidays: any[] = [
  { title: 'Tahun Baru 2025', date: '2025-01-01', type: 'national' },
  { title: 'Tahun Baru Imlek 2576', date: '2025-01-29', type: 'national' },
  { title: 'Isra Mikraj Nabi Muhammad SAW', date: '2025-02-18', type: 'national' },
  { title: 'Hari Raya Nyepi', date: '2025-03-20', type: 'national' },
  { title: 'Wafat Isa Almasih', date: '2025-04-18', type: 'national' },
  { title: 'Hari Buruh Internasional', date: '2025-05-01', type: 'national' },
  { title: 'Hari Raya Waisak', date: '2025-05-14', type: 'national' },
  { title: 'Kenaikan Isa Almasih', date: '2025-05-29', type: 'national' },
  { title: 'Hari Lahir Pancasila', date: '2025-06-01', type: 'national' },
  { title: 'Hari Raya Idul Fitri', date: '2025-04-03', type: 'national' },
  { title: 'Hari Raya Idul Fitri (Hari Kedua)', date: '2025-04-04', type: 'national' },
  { title: 'Hari Raya Idul Adha', date: '2025-06-10', type: 'national' },
  { title: 'Tahun Baru Islam 1447 Hijriah', date: '2025-07-29', type: 'national' },
  { title: 'Hari Kemerdekaan RI', date: '2025-08-17', type: 'national' },
  { title: 'Maulid Nabi Muhammad SAW', date: '2025-10-07', type: 'national' },
  { title: 'Hari Natal', date: '2025-12-25', type: 'national' },
];

// Holiday policy settings for handling red dates (tanggal merah)
const holidayPolicyOptions = [
  { id: 'closed', name: 'Tutup (Libur)' },
  { id: 'normal', name: 'Buka Normal' },
  { id: 'reduced', name: 'Jam Terbatas' },
  { id: 'special', name: 'Shift Khusus' }
];

// Overtime policy settings
const overtimePolicyOptions = [
  { id: 'standard', name: 'Standar (1.5x)' },
  { id: 'holiday', name: 'Libur (2x)' },
  { id: 'special', name: 'Khusus (2.5x)' },
  { id: 'none', name: 'Tidak Ada' }
];

// Branch assignment options
const branchAssignmentOptions = [
  { id: 'permanent', name: 'Tetap' },
  { id: 'temporary', name: 'Sementara' },
  { id: 'rotating', name: 'Rotasi' }
];

// Initial working schedules for example
const initialSchedules: ScheduleTemplate[] = [
  {
    id: 1,
    title: 'Shift Pagi - Apoteker',
    startTime: '08:00',
    endTime: '15:00',
    daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
    color: '#4CAF50',
    staffRole: 'apoteker',
    branch: 'Cabang Utama',
    staffAssigned: ['Dr. Ahmad Suherman']
  },
  {
    id: 2,
    title: 'Shift Sore - Apoteker',
    startTime: '15:00',
    endTime: '22:00',
    daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
    color: '#2196F3',
    staffRole: 'apoteker',
    branch: 'Cabang Utama',
    staffAssigned: ['Dr. Siti Faridah']
  },
  {
    id: 3,
    title: 'Shift Weekend - Apoteker',
    startTime: '09:00',
    endTime: '18:00',
    daysOfWeek: [0, 6], // Saturday and Sunday
    color: '#9C27B0',
    staffRole: 'apoteker',
    branch: 'Cabang Utama',
    staffAssigned: ['Dr. Budi Rahardjo']
  },
  {
    id: 4,
    title: 'Shift Pagi - Asisten',
    startTime: '08:00',
    endTime: '15:00',
    daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
    color: '#FF9800',
    staffRole: 'asisten',
    branch: 'Cabang Utama',
    staffAssigned: ['Siti Aminah', 'Joko Widodo']
  }
];

// Branch data for dropdown selection
const branches = [
  { id: 1, name: 'Cabang Utama' },
  { id: 2, name: 'Cabang Timur' },
  { id: 3, name: 'Cabang Barat' },
  { id: 4, name: 'Cabang Selatan' }
];

// Staff roles for dropdown selection
const staffRoles = [
  { id: 'apoteker', name: 'Apoteker' },
  { id: 'asisten', name: 'Asisten Apoteker' },
  { id: 'kasir', name: 'Kasir' },
  { id: 'gudang', name: 'Staff Gudang' }
];

// Interfaces for TypeScript
interface Holiday {
  title: string;
  date: string;
  type: string;
}

interface StaffMember {
  id: number;
  name: string;
  role: string;
  branch: string;
}

interface Schedule {
  id: number;
  title: string;
  startTime: string;
  endTime: string;
  daysOfWeek: number[];
  color: string;
  staffRole: string;
  branch: string;
  staffAssigned: string[];
  holidayPolicy?: string; // Policy for red dates (tanggal merah)
  overtimeRate?: string; // Overtime policy
  branchAssignmentType?: string; // Type of branch assignment
  temporaryBranch?: string; // For temporary assignments to other branches
  assignmentDuration?: string; // Duration of temporary assignment (e.g., "1 week")
}

interface CalendarEvent {
  id?: string;
  title: string;
  start?: string;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: number[];
  allDay?: boolean;
  backgroundColor: string;
  borderColor: string;
  classNames?: string[];
  extendedProps: {
    type: string;
    holidayType?: string;
    staffRole?: string;
    branch?: string;
    staffAssigned?: string[];
  };
}

interface EventClickInfo {
  event: {
    id: string;
    title: string;
    extendedProps: {
      type: string;
      [key: string]: any;
    };
  };
}

// Sample staff data
const staffMembers: StaffMember[] = [
  { id: 1, name: 'Dr. Ahmad Suherman', role: 'apoteker', branch: 'Cabang Utama' },
  { id: 2, name: 'Dr. Siti Faridah', role: 'apoteker', branch: 'Cabang Utama' },
  { id: 3, name: 'Dr. Budi Rahardjo', role: 'apoteker', branch: 'Cabang Barat' },
  { id: 4, name: 'Siti Aminah', role: 'asisten', branch: 'Cabang Utama' },
  { id: 5, name: 'Joko Widodo', role: 'asisten', branch: 'Cabang Utama' },
  { id: 6, name: 'Ratna Dewi', role: 'kasir', branch: 'Cabang Utama' },
  { id: 7, name: 'Hadi Santoso', role: 'gudang', branch: 'Cabang Utama' }
];

// Main component
export default function SchedulesPage() {
  // Use the shared schedule store
  const { 
    templates, 
    setTemplates, 
    addTemplate, 
    updateTemplate, 
    deleteTemplate,
    getTemplatesForBranch,
    regenerateEvents,
    initialized
  } = useSharedScheduleStore();

  // Initialize the store if needed
  useEffect(() => {
    if (!initialized) {
      initializeScheduleStore();
    }
  }, [initialized]);

  const router = useRouter();
  // Fix the ref type for calendar
  const calendarRef = useRef<any>(null);
  const [activeTab, setActiveTab] = useState('calendar');
  // Initialize with templates from the store or defaults if empty
  const [schedules, setSchedules] = useState<ScheduleTemplate[]>(templates.length > 0 ? templates : initialSchedules);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddScheduleDialog, setShowAddScheduleDialog] = useState(false);
  const [showEditScheduleDialog, setShowEditScheduleDialog] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleTemplate | null>(null);
  const [newSchedule, setNewSchedule] = useState<ScheduleTemplate>({  
    id: 0, // Will be replaced with a real ID when added
    title: '',
    startTime: '08:00',
    endTime: '15:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    color: '#4CAF50',
    staffRole: 'apoteker',
    branch: 'Cabang Utama',
    staffAssigned: [],
    holidayPolicy: 'closed',
    overtimeRate: 'standard',
    branchAssignmentType: 'permanent',
    temporaryBranch: '',
    assignmentDuration: ''
  });
  
  // State for controlling day selection UI
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  
  const [selectedDays, setSelectedDays] = useState<Record<number, boolean>>({
    0: false, // Sunday
    1: true,  // Monday
    2: true,  // Tuesday
    3: true,  // Wednesday
    4: true,  // Thursday
    5: true,  // Friday
    6: false  // Saturday
  });

  // Function to convert holidays to FullCalendar events
  const getHolidayEvents = (): CalendarEvent[] => {
    return indonesianHolidays.map(holiday => ({
      id: `holiday-${holiday.date}`,
      title: holiday.title,
      start: holiday.date,
      allDay: true,
      backgroundColor: '#ef4444', // Red-500 sesuai dengan skema warna merah-oranye
      borderColor: '#b91c1c', // Red-700
      textColor: 'white',
      extendedProps: {
        type: 'holiday',
        holidayType: holiday.type
      },
      type: 'holiday',
    }));
  };

  // Function to convert working schedules to FullCalendar events
  const getScheduleEvents = (): CalendarEvent[] => {
    return schedules.flatMap(template => {
      return template.daysOfWeek.map(day => ({
        id: `schedule-${template.id}-${day}`,
        title: template.title,
        startTime: template.startTime,
        endTime: template.endTime,
        daysOfWeek: [day],
        backgroundColor: template.color,
        borderColor: template.color,
        textColor: 'white',
        extendedProps: {
          type: 'schedule',
          staffRole: template.staffRole,
          branch: template.branch,
          staffAssigned: template.staffAssigned
        },
        type: 'schedule'
      }));
    });
  };

  // Combined events for FullCalendar
  const calendarEvents = [...getHolidayEvents(), ...getScheduleEvents()];

  // Handle adding a new schedule
  const handleAddSchedule = () => {
    // Convert selectedDays object to daysOfWeek array format
    const daysOfWeek = Object.entries(selectedDays)
      .filter(([_, isSelected]) => isSelected)
      .map(([day]) => parseInt(day));

    const newId = schedules.length > 0 
      ? Math.max(...schedules.map(s => s.id)) + 1 
      : 1;
    
    const scheduleToAdd = {
      ...newSchedule,
      id: newId,
      daysOfWeek: daysOfWeek
    };
    
    // Update local state
    setSchedules([...schedules, scheduleToAdd]);
    
    // Add to the global store
    addTemplate(scheduleToAdd);
    
    // Regenerate events based on updated templates
    regenerateEvents();
    
    setShowAddScheduleDialog(false);
    resetNewScheduleForm();
    
    // Show success toast
    setToastMessage('Jadwal kerja baru berhasil ditambahkan dan diintegrasikan dengan jadwal cabang');
    setToastType('success');
    setShowToast(true);
    
    // Auto hide toast after 3 seconds
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  // Reset the new schedule form
  const resetNewScheduleForm = () => {
    setNewSchedule({
      id: 0, // Temporary ID
      title: '',
      startTime: '08:00',
      endTime: '15:00',
      daysOfWeek: [1, 2, 3, 4, 5],
      color: '#4CAF50',
      staffRole: 'apoteker',
      branch: 'Cabang Utama',
      staffAssigned: [],
      holidayPolicy: 'closed',
      overtimeRate: 'standard',
      branchAssignmentType: 'permanent',
      temporaryBranch: '',
      assignmentDuration: ''
    });
    
    setSelectedDays({
      0: false, // Sunday
      1: true,  // Monday
      2: true,  // Tuesday
      3: true,  // Wednesday
      4: true,  // Thursday
      5: true,  // Friday
      6: false  // Saturday
    });
  };
  
  // Edit an existing schedule
  const handleEditSchedule = () => {
    if (!selectedSchedule) return;
    
    // Convert selectedDays object to daysOfWeek array format
    const daysOfWeek = Object.entries(selectedDays)
      .filter(([_, isSelected]) => isSelected)
      .map(([day]) => parseInt(day));
    
    const updatedSchedule = {
      ...selectedSchedule,
      daysOfWeek: daysOfWeek
    };
    
    // Update local state
    setSchedules(schedules.map(schedule => 
      schedule.id === selectedSchedule.id ? updatedSchedule : schedule
    ));
    
    // Update the global store
    updateTemplate(selectedSchedule.id, updatedSchedule);
    
    // Regenerate events based on updated templates
    regenerateEvents();
    
    setShowEditScheduleDialog(false);
    
    // Show success toast
    setToastMessage('Jadwal kerja berhasil diperbarui dan diintegrasikan dengan jadwal cabang');
    setToastType('success');
    setShowToast(true);
    
    // Auto hide toast after 3 seconds
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };
  
  // Open the edit dialog with a schedule
  const openEditSchedule = (scheduleId: string) => {
    const schedule = schedules.find(s => s.id.toString() === scheduleId);
    if (!schedule) return;
    
    setSelectedSchedule(schedule);
    
    // Set the selected days based on the schedule's daysOfWeek
    const days: Record<number, boolean> = {
      0: false, // Sunday
      1: false, // Monday
      2: false, // Tuesday
      3: false, // Wednesday
      4: false, // Thursday
      5: false, // Friday
      6: false  // Saturday
    };
    
    schedule.daysOfWeek.forEach(day => {
      days[day] = true;
    });
    
    setSelectedDays(days);
    setShowEditScheduleDialog(true);
  };
  
  // Delete a schedule
  const handleDeleteSchedule = (scheduleId: number) => {
    // Update local state
    setSchedules(schedules.filter(schedule => schedule.id !== scheduleId));
    
    // Delete from the global store
    deleteTemplate(scheduleId);
    
    // Regenerate events based on updated templates
    regenerateEvents();
    
    // Show success toast
    setToastMessage('Jadwal kerja berhasil dihapus dari semua cabang');
    setToastType('success');
    setShowToast(true);
    
    // Auto hide toast after 3 seconds
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };
  
  // Handle clicking on an event in the calendar
  const handleEventClick = (info: EventClickInfo) => {
    const { event } = info;
    const eventType = event.extendedProps.type;
    
    if (eventType === 'schedule') {
      openEditSchedule(event.id);
    }
  };
  
  // Filter staff members based on selected role and branch
  const getFilteredStaff = (role: string, branchName: string): StaffMember[] => {
    return staffMembers.filter(staff => 
      staff.role === role && staff.branch === branchName
    );
  };
  
  // Toggle staff selection
  const toggleStaffSelection = (staffName: string, isEdit = false) => {
    if (isEdit && selectedSchedule) {
      const staffAssigned = [...selectedSchedule.staffAssigned];
      
      if (staffAssigned.includes(staffName)) {
        setSelectedSchedule({
          ...selectedSchedule,
          staffAssigned: staffAssigned.filter(name => name !== staffName)
        });
      } else {
        setSelectedSchedule({
          ...selectedSchedule,
          staffAssigned: [...staffAssigned, staffName]
        });
      }
    } else {
      const staffAssigned = [...newSchedule.staffAssigned];
      
      if (staffAssigned.includes(staffName)) {
        setNewSchedule({
          ...newSchedule,
          staffAssigned: staffAssigned.filter(name => name !== staffName)
        });
      } else {
        setNewSchedule({
          ...newSchedule,
          staffAssigned: [...staffAssigned, staffName]
        });
      }
    }
  };
  
  // Get filtered staff for the current selection
  const filteredNewStaff = getFilteredStaff(newSchedule.staffRole, newSchedule.branch);
  const filteredEditStaff = selectedSchedule ? 
    getFilteredStaff(selectedSchedule.staffRole, selectedSchedule.branch) : [];
    
  // Sync calendar with Indonesian holidays
  const syncCalendarWithHolidays = () => {
    // Memformat hari libur untuk format yang diperlukan FullCalendar
    const formattedHolidays = indonesianHolidays.map((holiday, index) => ({
      id: `holiday-${index}`,
      title: holiday.title,
      start: holiday.date,
      allDay: true,
      backgroundColor: '#f87171', // Red-400
      borderColor: '#ef4444', // Red-500
      textColor: 'white',
      type: 'holiday',
      extendedProps: {
        type: 'holiday',
        holidayType: holiday.type
      }
    }));

    // Perbarui event di store
    const currentEvents = formattedHolidays;
    
    // Tampilkan toast sukses
    setToastMessage('Berhasil sinkronisasi hari libur nasional Indonesia tahun 2025');
    setToastType('success');
    setShowToast(true);
    
    // Auto hide toast after 3 seconds
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
    
    // Refresh kalender
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.removeAllEvents();
      calendarApi.addEventSource(formattedHolidays);
      calendarApi.addEventSource(getScheduleEvents());
    }
  };

  // Render JSX for the page
  return (
    <SettingsLayout>
      <Head>
        <title>Manajemen Jadwal - FARMAX</title>
        <meta name="description" content="Kelola jadwal kerja apotek Anda" />
      </Head>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Manajemen Jadwal</h1>
            <p className="text-gray-500">Kelola jadwal kerja dan hari libur apotek Anda</p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={syncCalendarWithHolidays}
              className="border-orange-200 hover:bg-orange-50 text-orange-700"
            >
              <FaSyncAlt className="mr-2" /> Sinkronisasi Hari Libur
            </Button>
            <Button 
              onClick={() => setShowAddScheduleDialog(true)}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              <FaPlus className="mr-2" /> Tambah Jadwal
            </Button>
          </div>
        </div>

        <Tabs defaultValue="calendar" onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between">
            <TabsList className="mb-4">
              <TabsTrigger value="calendar">
                <FaCalendarAlt className="mr-2" /> Kalender
              </TabsTrigger>
              <TabsTrigger value="schedules">
                <FaClock className="mr-2" /> Daftar Jadwal
              </TabsTrigger>
              <TabsTrigger value="holidays">
                <FaRegCalendarCheck className="mr-2" /> Hari Libur
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="calendar" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle>Kalender Jadwal</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">
                      <FaCalendarDay className="mr-1.5" /> Jadwal Kerja
                    </Badge>
                    <Badge className="bg-red-100 text-red-700 hover:bg-red-200">
                      <FaRegCalendarTimes className="mr-1.5" /> Hari Libur
                    </Badge>
                    <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200">
                      <FaBuilding className="mr-1.5" /> Terintegrasi dengan Jadwal Cabang
                    </Badge>
                  </div>
                </div>
                <CardDescription>Tampilan jadwal kerja dan hari libur nasional</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="calendar-container" style={{ height: '650px' }}>
                  <FullCalendar
                    ref={calendarRef}
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView="dayGridMonth"
                    headerToolbar={{
                      left: 'prev,next today',
                      center: 'title',
                      right: 'dayGridMonth,timeGridWeek'
                    }}
                    events={calendarEvents}
                    eventClick={(info: any) => handleEventClick(info)}
                    locale={idLocaleFC}
                    eventTimeFormat={{
                      hour: '2-digit',
                      minute: '2-digit',
                      meridiem: false,
                      hour12: false
                    }}
                    firstDay={1} // Monday as first day of week
                    businessHours={{
                      daysOfWeek: [1, 2, 3, 4, 5, 6], // Monday - Saturday
                      startTime: '08:00',
                      endTime: '21:00',
                    }}
                    eventDisplay="block"
                    dayMaxEvents={3}
                    height="100%"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="schedules" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Daftar Jadwal Kerja</CardTitle>
                <CardDescription>Semua jadwal kerja yang telah dibuat</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {schedules.map((schedule) => (
                    <Card key={schedule.id} className="overflow-hidden border-l-4" style={{ borderLeftColor: schedule.color }}>
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-lg">{schedule.title}</CardTitle>
                          <div className="flex items-center space-x-1">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="h-8 w-8 p-0 text-gray-500 hover:text-orange-500"
                              onClick={() => openEditSchedule(schedule.id.toString())}
                            >
                              <FaEdit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="h-8 w-8 p-0 text-gray-500 hover:text-red-500"
                              onClick={() => handleDeleteSchedule(schedule.id)}
                            >
                              <FaTrash className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center text-gray-500 text-sm">
                          <FaStore className="mr-1.5 h-3 w-3" />
                          {schedule.branch}
                        </div>
                      </CardHeader>
                      <CardContent className="pb-3">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center text-sm">
                              <FaClock className="mr-1.5 text-gray-500" />
                              <span>{schedule.startTime} - {schedule.endTime}</span>
                            </div>
                            <Badge variant="outline" className="text-xs border-orange-200 text-orange-700">
                              {schedule.staffRole === 'apoteker' ? 'Apoteker' : 
                               schedule.staffRole === 'asisten' ? 'Asisten Apoteker' : 
                               schedule.staffRole === 'kasir' ? 'Kasir' : 'Staff Gudang'}
                            </Badge>
                          </div>
                          
                          {/* Holiday Policy Badge */}
                          {schedule.holidayPolicy && (
                            <div className="flex items-center text-sm mt-2">
                              <Badge 
                                className={`text-xs ${schedule.holidayPolicy === 'closed' ? 'bg-red-100 text-red-700' : 
                                  schedule.holidayPolicy === 'reduced' ? 'bg-yellow-100 text-yellow-700' : 
                                  schedule.holidayPolicy === 'special' ? 'bg-purple-100 text-purple-700' : 
                                  'bg-green-100 text-green-700'}`}
                              >
                                {schedule.holidayPolicy === 'closed' ? 'Libur pada Tanggal Merah' : 
                                 schedule.holidayPolicy === 'reduced' ? 'Jam Terbatas pada Tanggal Merah' :
                                 schedule.holidayPolicy === 'special' ? 'Shift Khusus pada Tanggal Merah' :
                                 'Jadwal Normal pada Tanggal Merah'}
                              </Badge>
                            </div>
                          )}
                          
                          {/* Branch Assignment Info */}
                          {schedule.branchAssignmentType && schedule.branchAssignmentType !== 'permanent' && (
                            <div className="flex items-center text-sm mt-2">
                              <Badge className="text-xs bg-blue-100 text-blue-700">
                                {schedule.branchAssignmentType === 'temporary' ? 'Penempatan Sementara' : 'Rotasi Cabang'}
                                {schedule.temporaryBranch ? ': ' + schedule.temporaryBranch : ''}
                              </Badge>
                              {schedule.assignmentDuration && (
                                <span className="text-xs ml-2 text-gray-500">({schedule.assignmentDuration})</span>
                              )}
                            </div>
                          )}
                          
                          {/* Overtime Rate */}
                          {schedule.overtimeRate && schedule.overtimeRate !== 'none' && (
                            <div className="flex items-center text-sm mt-2">
                              <Badge className="text-xs bg-green-100 text-green-700">
                                Lembur: {schedule.overtimeRate === 'standard' ? 'Standar (1.5x)' : 
                                         schedule.overtimeRate === 'holiday' ? 'Libur (2x)' : 'Khusus (2.5x)'}
                              </Badge>
                            </div>
                          )}
                          
                          <div className="flex space-x-1">
                            {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                              const days = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
                              const isSelected = schedule.daysOfWeek.includes(day);
                              return (
                                <div 
                                  key={day}
                                  className={`flex items-center justify-center h-6 w-6 text-xs rounded-full ${isSelected ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-400'}`}
                                >
                                  {days[day]}
                                </div>
                              );
                            })}
                          </div>
                          
                          {schedule.staffAssigned.length > 0 && (
                            <div className="pt-2">
                              <div className="text-sm font-medium mb-1.5">Staff yang bertugas:</div>
                              <div className="space-y-1">
                                {schedule.staffAssigned.map((staff, index) => (
                                  <div key={index} className="flex items-center">
                                    <FaUserMd className="h-3 w-3 mr-1.5 text-red-600" />
                                    <span className="text-sm">{staff}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {schedules.length === 0 && (
                  <div className="text-center py-12">
                    <FaCalendarAlt className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-500 mb-1">Belum ada jadwal</h3>
                    <p className="text-gray-400 mb-4">Buat jadwal baru untuk mengatur shift kerja</p>
                    <Button 
                      onClick={() => setShowAddScheduleDialog(true)}
                      className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                    >
                      <FaPlus className="mr-2" /> Tambah Jadwal
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="holidays" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Hari Libur Nasional {new Date().getFullYear()}</CardTitle>
                <CardDescription>Hari libur nasional berdasarkan kalender Indonesia</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {indonesianHolidays.map((holiday, index) => (
                    <div 
                      key={index} 
                      className="border rounded-lg p-4 bg-red-50 border-red-100"
                    >
                      <div className="font-medium text-gray-800 mb-1">{holiday.title}</div>
                      <div className="flex items-center text-sm text-gray-600">
                        <FaCalendarDay className="mr-1.5 text-red-500" />
                        {format(parseISO(holiday.date), 'EEEE, dd MMMM yyyy', { locale: idLocale })}
                      </div>
                      <Badge className="mt-2 bg-red-100 text-red-700 hover:bg-red-200">
                        {holiday.type === 'national' ? 'Nasional' : 'Lokal'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Add Schedule Dialog */}
      <Dialog open={showAddScheduleDialog} onOpenChange={setShowAddScheduleDialog}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tambah Jadwal Kerja Baru</DialogTitle>
            <DialogDescription>
              Masukkan detail jadwal kerja baru di bawah ini.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Nama Jadwal</Label>
              <Input 
                id="title" 
                placeholder="Contoh: Shift Pagi - Apoteker" 
                value={newSchedule.title}
                onChange={(e) => setNewSchedule({...newSchedule, title: e.target.value})}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime">Jam Mulai</Label>
                <Input 
                  id="startTime" 
                  type="time"
                  value={newSchedule.startTime}
                  onChange={(e) => setNewSchedule({...newSchedule, startTime: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">Jam Selesai</Label>
                <Input 
                  id="endTime" 
                  type="time"
                  value={newSchedule.endTime}
                  onChange={(e) => setNewSchedule({...newSchedule, endTime: e.target.value})}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Hari Kerja</Label>
              <div className="flex flex-wrap gap-2">
                {[
                  { day: 1, label: 'Senin' },
                  { day: 2, label: 'Selasa' },
                  { day: 3, label: 'Rabu' },
                  { day: 4, label: 'Kamis' },
                  { day: 5, label: 'Jumat' },
                  { day: 6, label: 'Sabtu' },
                  { day: 0, label: 'Minggu' },
                ].map(({ day, label }) => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`day-${day}`} 
                      checked={selectedDays[day]}
                      onCheckedChange={(checked) => {
                        setSelectedDays({
                          ...selectedDays,
                          [day]: !!checked
                        });
                      }}
                    />
                    <Label htmlFor={`day-${day}`} className="text-sm">{label}</Label>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="branch">Cabang</Label>
                <Select 
                  value={newSchedule.branch} 
                  onValueChange={(value) => setNewSchedule({...newSchedule, branch: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih cabang" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.name}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="role">Role Staff</Label>
                <Select 
                  value={newSchedule.staffRole} 
                  onValueChange={(value) => setNewSchedule({...newSchedule, staffRole: value, staffAssigned: []})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih role" />
                  </SelectTrigger>
                  <SelectContent>
                    {staffRoles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-4 border rounded-lg p-4 bg-orange-50 border-orange-100">
              <h3 className="font-medium text-orange-800">Pengaturan Tambahan</h3>
              
              <div className="space-y-2">
                <Label htmlFor="holidayPolicy">Kebijakan Tanggal Merah</Label>
                <Select 
                  value={newSchedule.holidayPolicy} 
                  onValueChange={(value) => setNewSchedule({...newSchedule, holidayPolicy: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kebijakan tanggal merah" />
                  </SelectTrigger>
                  <SelectContent>
                    {holidayPolicyOptions.map((policy) => (
                      <SelectItem key={policy.id} value={policy.id}>
                        {policy.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                {newSchedule.holidayPolicy === 'reduced' && (
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <Label htmlFor="holidayStart">Jam Buka</Label>
                      <Input 
                        id="holidayStart" 
                        type="time"
                        placeholder="09:00" 
                        defaultValue="09:00"
                      />
                    </div>
                    <div>
                      <Label htmlFor="holidayEnd">Jam Tutup</Label>
                      <Input 
                        id="holidayEnd" 
                        type="time"
                        placeholder="15:00" 
                        defaultValue="15:00"
                      />
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="overtimeRate">Kebijakan Lembur</Label>
                <Select 
                  value={newSchedule.overtimeRate} 
                  onValueChange={(value) => setNewSchedule({...newSchedule, overtimeRate: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kebijakan lembur" />
                  </SelectTrigger>
                  <SelectContent>
                    {overtimePolicyOptions.map((policy) => (
                      <SelectItem key={policy.id} value={policy.id}>
                        {policy.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="branchAssignment">Penempatan Cabang</Label>
                <Select 
                  value={newSchedule.branchAssignmentType} 
                  onValueChange={(value) => setNewSchedule({...newSchedule, branchAssignmentType: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis penempatan" />
                  </SelectTrigger>
                  <SelectContent>
                    {branchAssignmentOptions.map((option) => (
                      <SelectItem key={option.id} value={option.id}>
                        {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                {(newSchedule.branchAssignmentType === 'temporary' || newSchedule.branchAssignmentType === 'rotating') && (
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <Label htmlFor="temporaryBranch">Cabang Penempatan</Label>
                      <Select 
                        value={newSchedule.temporaryBranch || ''} 
                        onValueChange={(value) => setNewSchedule({...newSchedule, temporaryBranch: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih cabang" />
                        </SelectTrigger>
                        <SelectContent>
                          {branches
                            .filter(b => b.name !== newSchedule.branch)
                            .map((branch) => (
                              <SelectItem key={branch.id} value={branch.name}>
                                {branch.name}
                              </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="assignmentDuration">Durasi</Label>
                      <Input 
                        id="assignmentDuration" 
                        placeholder="Contoh: 1 minggu" 
                        value={newSchedule.assignmentDuration || ''}
                        onChange={(e) => setNewSchedule({...newSchedule, assignmentDuration: e.target.value})}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="color">Warna Jadwal</Label>
              <div className="flex items-center space-x-2">
                <input 
                  type="color" 
                  id="color"
                  value={newSchedule.color}
                  onChange={(e) => setNewSchedule({...newSchedule, color: e.target.value})}
                  className="w-10 h-10 rounded cursor-pointer border-0"
                />
                <div className="grow">
                  <div 
                    className="w-full h-10 rounded border border-gray-200" 
                    style={{ backgroundColor: newSchedule.color }}
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Staff yang Bertugas</Label>
              <div className="border rounded-lg max-h-40 overflow-y-auto p-2 space-y-1">
                {filteredNewStaff.length > 0 ? (
                  filteredNewStaff.map((staff) => (
                    <div key={staff.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`staff-${staff.id}`} 
                        checked={newSchedule.staffAssigned.includes(staff.name)}
                        onCheckedChange={() => toggleStaffSelection(staff.name)}
                      />
                      <Label htmlFor={`staff-${staff.id}`} className="text-sm">{staff.name}</Label>
                    </div>
                  ))
                ) : (
                  <div className="py-2 text-center text-sm text-gray-500">
                    Tidak ada staff {staffRoles.find(r => r.id === newSchedule.staffRole)?.name} di cabang ini
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddScheduleDialog(false)}>Batal</Button>
            <Button 
              onClick={handleAddSchedule}
              disabled={!newSchedule.title || selectedDays[0] === false && selectedDays[1] === false && selectedDays[2] === false && selectedDays[3] === false && selectedDays[4] === false && selectedDays[5] === false && selectedDays[6] === false}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              Tambah Jadwal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Edit Schedule Dialog */}
      <Dialog open={showEditScheduleDialog} onOpenChange={setShowEditScheduleDialog}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Jadwal Kerja</DialogTitle>
            <DialogDescription>
              Ubah detail jadwal kerja di bawah ini.
            </DialogDescription>
          </DialogHeader>
          {selectedSchedule && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Nama Jadwal</Label>
                <Input 
                  id="edit-title" 
                  value={selectedSchedule.title}
                  onChange={(e) => setSelectedSchedule({...selectedSchedule, title: e.target.value})}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-startTime">Jam Mulai</Label>
                  <Input 
                    id="edit-startTime" 
                    type="time"
                    value={selectedSchedule.startTime}
                    onChange={(e) => setSelectedSchedule({...selectedSchedule, startTime: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-endTime">Jam Selesai</Label>
                  <Input 
                    id="edit-endTime" 
                    type="time"
                    value={selectedSchedule.endTime}
                    onChange={(e) => setSelectedSchedule({...selectedSchedule, endTime: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Hari Kerja</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { day: 1, label: 'Senin' },
                    { day: 2, label: 'Selasa' },
                    { day: 3, label: 'Rabu' },
                    { day: 4, label: 'Kamis' },
                    { day: 5, label: 'Jumat' },
                    { day: 6, label: 'Sabtu' },
                    { day: 0, label: 'Minggu' },
                  ].map(({ day, label }) => (
                    <div key={day} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`edit-day-${day}`} 
                        checked={selectedDays[day]}
                        onCheckedChange={(checked) => {
                          setSelectedDays({
                            ...selectedDays,
                            [day]: !!checked
                          });
                        }}
                      />
                      <Label htmlFor={`edit-day-${day}`} className="text-sm">{label}</Label>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-branch">Cabang</Label>
                  <Select 
                    value={selectedSchedule.branch} 
                    onValueChange={(value) => setSelectedSchedule({...selectedSchedule, branch: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih cabang" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.name}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-role">Role Staff</Label>
                  <Select 
                    value={selectedSchedule.staffRole} 
                    onValueChange={(value) => setSelectedSchedule({...selectedSchedule, staffRole: value, staffAssigned: []})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih role" />
                    </SelectTrigger>
                    <SelectContent>
                      {staffRoles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-4 border rounded-lg p-4 bg-orange-50 border-orange-100">
                <h3 className="font-medium text-orange-800">Pengaturan Tambahan</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-holidayPolicy">Kebijakan Tanggal Merah</Label>
                  <Select 
                    value={selectedSchedule.holidayPolicy || 'closed'} 
                    onValueChange={(value) => setSelectedSchedule({...selectedSchedule, holidayPolicy: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kebijakan tanggal merah" />
                    </SelectTrigger>
                    <SelectContent>
                      {holidayPolicyOptions.map((policy) => (
                        <SelectItem key={policy.id} value={policy.id}>
                          {policy.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {selectedSchedule.holidayPolicy === 'reduced' && (
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <div>
                        <Label htmlFor="edit-holidayStart">Jam Buka</Label>
                        <Input 
                          id="edit-holidayStart" 
                          type="time"
                          placeholder="09:00" 
                          defaultValue="09:00"
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-holidayEnd">Jam Tutup</Label>
                        <Input 
                          id="edit-holidayEnd" 
                          type="time"
                          placeholder="15:00" 
                          defaultValue="15:00"
                        />
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-overtimeRate">Kebijakan Lembur</Label>
                  <Select 
                    value={selectedSchedule.overtimeRate || 'standard'} 
                    onValueChange={(value) => setSelectedSchedule({...selectedSchedule, overtimeRate: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kebijakan lembur" />
                    </SelectTrigger>
                    <SelectContent>
                      {overtimePolicyOptions.map((policy) => (
                        <SelectItem key={policy.id} value={policy.id}>
                          {policy.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-branchAssignment">Penempatan Cabang</Label>
                  <Select 
                    value={selectedSchedule.branchAssignmentType || 'permanent'} 
                    onValueChange={(value) => setSelectedSchedule({...selectedSchedule, branchAssignmentType: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih jenis penempatan" />
                    </SelectTrigger>
                    <SelectContent>
                      {branchAssignmentOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {(selectedSchedule.branchAssignmentType === 'temporary' || selectedSchedule.branchAssignmentType === 'rotating') && (
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <div>
                        <Label htmlFor="edit-temporaryBranch">Cabang Penempatan</Label>
                        <Select 
                          value={selectedSchedule.temporaryBranch || ''} 
                          onValueChange={(value) => setSelectedSchedule({...selectedSchedule, temporaryBranch: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih cabang" />
                          </SelectTrigger>
                          <SelectContent>
                            {branches
                              .filter(b => b.name !== selectedSchedule.branch)
                              .map((branch) => (
                                <SelectItem key={branch.id} value={branch.name}>
                                  {branch.name}
                                </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="edit-assignmentDuration">Durasi</Label>
                        <Input 
                          id="edit-assignmentDuration" 
                          placeholder="Contoh: 1 minggu" 
                          value={selectedSchedule.assignmentDuration || ''}
                          onChange={(e) => setSelectedSchedule({...selectedSchedule, assignmentDuration: e.target.value})}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-color">Warna Jadwal</Label>
                <div className="flex items-center space-x-2">
                  <input 
                    type="color" 
                    id="edit-color"
                    value={selectedSchedule.color}
                    onChange={(e) => setSelectedSchedule({...selectedSchedule, color: e.target.value})}
                    className="w-10 h-10 rounded cursor-pointer border-0"
                  />
                  <div className="grow">
                    <div 
                      className="w-full h-10 rounded border border-gray-200" 
                      style={{ backgroundColor: selectedSchedule.color }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Staff yang Bertugas</Label>
                <div className="border rounded-lg max-h-40 overflow-y-auto p-2 space-y-1">
                  {filteredEditStaff.length > 0 ? (
                    filteredEditStaff.map((staff) => (
                      <div key={staff.id} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`edit-staff-${staff.id}`} 
                          checked={selectedSchedule.staffAssigned.includes(staff.name)}
                          onCheckedChange={() => toggleStaffSelection(staff.name, true)}
                        />
                        <Label htmlFor={`edit-staff-${staff.id}`} className="text-sm">{staff.name}</Label>
                      </div>
                    ))
                  ) : (
                    <div className="py-2 text-center text-sm text-gray-500">
                      Tidak ada staff {staffRoles.find(r => r.id === selectedSchedule.staffRole)?.name} di cabang ini
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditScheduleDialog(false)}>Batal</Button>
            <Button 
              onClick={handleEditSchedule}
              disabled={!selectedSchedule?.title || Object.values(selectedDays).every(day => !day)}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              Simpan & Terapkan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-4 right-4 z-50 p-4 rounded-md shadow-md flex items-center gap-2 min-w-[300px]"
             style={{
               backgroundColor: toastType === 'success' ? '#f0fdf4' : '#fef2f2',
               borderLeft: `4px solid ${toastType === 'success' ? '#22c55e' : '#ef4444'}`
             }}
        >
          {toastType === 'success' ? (
            <FaCheckCircle className="text-green-500 h-5 w-5" />
          ) : (
            <FaExclamationTriangle className="text-red-500 h-5 w-5" />
          )}
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">{toastMessage}</p>
          </div>
          <button
            onClick={() => setShowToast(false)}
            className="text-gray-400 hover:text-gray-500"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </SettingsLayout>
  );
}
