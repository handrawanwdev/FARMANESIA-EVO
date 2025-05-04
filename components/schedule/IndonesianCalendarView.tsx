import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { useSession } from 'next-auth/react';
import { format, parseISO, addDays } from 'date-fns';
import { id } from 'date-fns/locale';
import axios from 'axios';
import { FaCalendarPlus, FaSync, FaCog, FaCalendarAlt, FaCalendarCheck, FaCogs } from 'react-icons/fa';
import Link from 'next/link';

// FullCalendar imports
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';

// Import Indonesian holidays utility and shared schedule service
import { getIndonesianHolidays, getSundayEvents, HolidayEvent } from '@/utils/indonesianHolidays';
import { useSharedScheduleStore, initializeScheduleStore, ScheduleEvent } from '@/services/sharedScheduleService';

const IndonesianCalendarView: React.FC = () => {
  const { data: session, status } = useSession();
  const { toast } = useToast();
  const [activeView, setActiveView] = useState<'month' | 'week' | 'day'>('week');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentViewYear, setCurrentViewYear] = useState<number>(new Date().getFullYear());
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  
  // Use shared schedule store
  const { 
    showHolidays, 
    showShifts, 
    showAppointments,
    setShowHolidays,
    setShowShifts,
    setShowAppointments,
    getFilteredEvents,
    regenerateEvents,
    initialized
  } = useSharedScheduleStore();

  // Initialize the schedule store if needed
  useEffect(() => {
    if (!initialized) {
      initializeScheduleStore();
    }
  }, [initialized]);

  // Fetch calendar data
  const fetchScheduleData = async () => {
    setIsLoading(true);
    
    try {
      // Regenerate events based on templates
      regenerateEvents();
      
      toast({
        title: 'Data Berhasil Dimuat',
        description: 'Jadwal dan hari libur berhasil ditampilkan',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error fetching schedule data:', error);
      toast({
        title: 'Gagal Memuat Data',
        description: 'Terjadi kesalahan saat memuat jadwal',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Load data when component mounts
  useEffect(() => {
    fetchScheduleData();
  }, [currentViewYear]);

  // Handle event click
  const handleEventClick = (info: any) => {
    setSelectedEventId(info.event.id);
    
    // Tampilkan detail event
    toast({
      title: info.event.title,
      description: info.event.extendedProps.description || 'Tidak ada deskripsi',
      variant: 'default',
    });
  };

  // Handle date change in calendar
  const handleDatesSet = (dateInfo: any) => {
    const newYear = dateInfo.view.currentStart.getFullYear();
    if (newYear !== currentViewYear) {
      setCurrentViewYear(newYear);
    }
  };

  // Render view panel untuk filter dan pengaturan
  const FilterPanel = () => (
    <Card className="border border-red-100 bg-white mb-4">
      <CardContent className="p-4">
        <div className="flex flex-wrap gap-2">
          <Button 
            onClick={() => setShowHolidays(!showHolidays)} 
            variant={showHolidays ? "default" : "outline"}
            className={showHolidays 
              ? "bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600" 
              : "border-red-200 text-gray-600 hover:bg-red-50"}
          >
            <FaCalendarAlt className="mr-2" />
            Hari Libur
          </Button>
          
          <Button 
            onClick={() => setShowShifts(!showShifts)} 
            variant={showShifts ? "default" : "outline"}
            className={showShifts 
              ? "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600" 
              : "border-green-200 text-gray-600 hover:bg-green-50"}
          >
            <FaCalendarCheck className="mr-2" />
            Shift Karyawan
          </Button>
          
          <Button 
            onClick={() => setShowAppointments(!showAppointments)} 
            variant={showAppointments ? "default" : "outline"}
            className={showAppointments 
              ? "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600" 
              : "border-blue-200 text-gray-600 hover:bg-blue-50"}
          >
            <FaCalendarPlus className="mr-2" />
            Janji Temu
          </Button>
          
          <Link href="/settings/schedules" className="ml-auto">
            <Button 
              variant="outline" 
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              <FaCogs className="mr-2" />
              Pengaturan Jadwal
            </Button>
          </Link>
          
          <Button 
            onClick={fetchScheduleData} 
            variant="outline" 
            className="border-red-200 text-red-600 hover:bg-red-50"
          >
            <FaSync className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">Kalender</h2>
      </div>
      
      <FilterPanel />
      
      <Card className="border border-red-100 bg-white mb-4">
        <CardContent className="p-2">
          <Tabs defaultValue={activeView} onValueChange={(value) => setActiveView(value as 'month' | 'week' | 'day')}>
            <TabsList className="grid grid-cols-3 mb-2">
              <TabsTrigger 
                value="month"
                className={`${
                  activeView === "month" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Bulanan
              </TabsTrigger>
              <TabsTrigger 
                value="week"
                className={`${
                  activeView === "week" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Mingguan
              </TabsTrigger>
              <TabsTrigger 
                value="day"
                className={`${
                  activeView === "day" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Harian
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>
      
      <Card className="border border-red-100 bg-white">
        <CardContent className="p-4">
          <div style={{ height: '700px' }}>
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView={
                activeView === 'month' 
                  ? 'dayGridMonth' 
                  : activeView === 'week' ? 'timeGridWeek' : 'timeGridDay'
              }
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: ''
              }}
              events={getFilteredEvents()}
              height="100%"
              eventClick={handleEventClick}
              datesSet={handleDatesSet}
              firstDay={1} // Monday as the first day
              locale="id" // Indonesian locale
              businessHours={{
                daysOfWeek: [1, 2, 3, 4, 5, 6], // Monday - Saturday
                startTime: '08:00',
                endTime: '20:00',
              }}
              slotMinTime="07:00:00"
              slotMaxTime="21:00:00"
              allDaySlot={true}
              allDayText="Hari Libur"
              slotDuration="00:30:00"
              slotLabelInterval="01:00"
              dayHeaderFormat={{ weekday: 'short', day: 'numeric', month: 'numeric' }}
              nowIndicator={true}
              eventTimeFormat={{
                hour: '2-digit',
                minute: '2-digit',
                meridiem: false,
                hour12: false
              }}
              dayMaxEvents={4}
              moreLinkText="lainnya"
              dayPopoverFormat={{ month: 'long', day: 'numeric', year: 'numeric' }}
              // Custom rendering untuk warna background hari libur
              dayCellDidMount={(info: { date: Date; el: HTMLElement }) => {
                // Periksa apakah tanggal tersebut adalah hari libur
                const date = info.date;
                const isHoliday = getIndonesianHolidays().some(
                  holiday => 
                    holiday.start.getFullYear() === date.getFullYear() &&
                    holiday.start.getMonth() === date.getMonth() &&
                    holiday.start.getDate() === date.getDate()
                );
                
                // Tambahkan class untuk styling khusus hari libur
                if (isHoliday) {
                  info.el.classList.add('holiday-cell');
                }
                
                // Minggu juga dianggap merah
                if (date.getDay() === 0) { // 0 is Sunday
                  info.el.classList.add('sunday-cell');
                }
              }}
            />
          </div>
        </CardContent>
      </Card>
      
      {/* Tambahkan CSS kustom untuk mewarnai sel tanggal merah */}
      <style jsx global>{`
        .holiday-cell {
          background-color: rgba(254, 226, 226, 0.4) !important;
        }
        
        .sunday-cell {
          background-color: rgba(254, 226, 226, 0.2) !important;
        }
        
        .fc .fc-daygrid-day.fc-day-today,
        .fc .fc-timegrid-col.fc-day-today {
          background-color: rgba(254, 240, 138, 0.3) !important;
        }
      `}</style>
    </div>
  );
};

export default IndonesianCalendarView;
