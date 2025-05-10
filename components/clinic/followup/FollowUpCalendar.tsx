import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FaUserMd, FaCalendarCheck, FaBell, FaRegBell } from 'react-icons/fa';
import { format, addDays, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, isToday, isFuture } from 'date-fns';
import { id } from 'date-fns/locale';
import notificationService from '@/services/api/notificationService';
import poliUmumService from '@/services/api/poliUmumService';

interface FollowUpEvent {
  id: string;
  patientId: string;
  patientName: string;
  mrNumber: string;
  appointmentDate: string;
  appointmentTime?: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  notificationSent: boolean;
  doctor?: string;
}

interface FollowUpCalendarProps {
  onSelectEvent?: (event: FollowUpEvent) => void;
  className?: string;
}

const FollowUpCalendar: React.FC<FollowUpCalendarProps> = ({ 
  onSelectEvent,
  className = ''
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<FollowUpEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');
  
  // Calculate date range for current view
  const dateRange = viewMode === 'week' 
    ? {
        start: startOfWeek(currentDate, { weekStartsOn: 1 }), // Start from Monday
        end: endOfWeek(currentDate, { weekStartsOn: 1 }) // End on Sunday
      }
    : {
        start: currentDate,
        end: currentDate
      };
  
  // Generate array of dates to display
  const daysToDisplay = eachDayOfInterval({
    start: dateRange.start,
    end: dateRange.end
  });
  
  // Fetch events for date range
  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      
      // In a real app, you would use a dedicated endpoint for follow-ups
      // For now, we'll use the upcoming follow-ups endpoint and filter by date
      const response = await notificationService.getUpcomingFollowUps(14);
      
      // Transform response data into events
      if (response && response.items) {
        const formattedEvents: FollowUpEvent[] = response.items.map((item: any) => ({
          id: item.id,
          patientId: item.data?.patientId || '',
          patientName: item.data?.patientName || 'Pasien',
          mrNumber: item.data?.mrNumber || '',
          appointmentDate: item.data?.appointmentDate || '',
          appointmentTime: item.data?.appointmentTime || '',
          reason: item.message || 'Kontrol rutin',
          status: 'scheduled',
          notificationSent: item.read,
          doctor: item.data?.doctor || ''
        }));
        
        setEvents(formattedEvents);
      }
    } catch (error) {
      console.error('Error fetching follow-up events:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Fetch events when date range changes
  useEffect(() => {
    fetchEvents();
  }, [dateRange.start, dateRange.end]);
  
  // Navigate to previous day/week
  const goToPrevious = () => {
    setCurrentDate(viewMode === 'week' 
      ? subDays(currentDate, 7) 
      : subDays(currentDate, 1)
    );
  };
  
  // Navigate to next day/week
  const goToNext = () => {
    setCurrentDate(viewMode === 'week' 
      ? addDays(currentDate, 7) 
      : addDays(currentDate, 1)
    );
  };
  
  // Navigate to today
  const goToToday = () => {
    setCurrentDate(new Date());
  };
  
  // Toggle between day and week view
  const toggleViewMode = () => {
    setViewMode(viewMode === 'week' ? 'day' : 'week');
  };
  
  // Get events for a specific day
  const getEventsForDay = (date: Date) => {
    return events.filter(event => 
      isSameDay(new Date(event.appointmentDate), date)
    );
  };
  
  // Handle sending reminder notification
  const sendReminder = async (event: FollowUpEvent) => {
    try {
      // Create a notification payload
      const notification = {
        type: 'follow_up' as any,
        title: `Pengingat Kontrol: ${event.patientName}`,
        message: `Pasien ${event.patientName} (${event.mrNumber}) memiliki jadwal kontrol pada ${format(new Date(event.appointmentDate), 'PPP', { locale: id })} ${event.appointmentTime ? `jam ${event.appointmentTime}` : ''}.`,
        important: true,
        data: {
          patientId: event.patientId,
          patientName: event.patientName,
          mrNumber: event.mrNumber,
          appointmentDate: event.appointmentDate,
          appointmentTime: event.appointmentTime,
          referenceId: event.id,
          referenceType: 'follow_up',
          actionUrl: `/klinik/poli-umum/rme/${event.id}`
        }
      };
      
      // In a real app, you would use the actual user's ID
      // This is a mock user ID for demonstration
      const userId = 'current-user-id';
      
      await notificationService.sendNotification(userId, notification);
      
      // Update the local state
      setEvents(prevEvents => prevEvents.map(e => 
        e.id === event.id 
          ? { ...e, notificationSent: true } 
          : e
      ));
    } catch (error) {
      console.error('Error sending reminder:', error);
    }
  };

  return (
    <Card className={`border-red-100 ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
            <FaCalendarCheck className="mr-2 text-red-500" />
            Jadwal Kontrol Pasien
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
            >
              Hari Ini
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleViewMode}
            >
              {viewMode === 'week' ? 'Tampilan Hari' : 'Tampilan Minggu'}
            </Button>
          </div>
        </div>
        <CardDescription>
          {viewMode === 'week' 
            ? `${format(dateRange.start, 'dd MMM', { locale: id })} - ${format(dateRange.end, 'dd MMM yyyy', { locale: id })}`
            : format(currentDate, 'PPPP', { locale: id })
          }
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            {viewMode === 'week' ? 'Minggu Lalu' : 'Kemarin'}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={goToNext}
          >
            {viewMode === 'week' ? 'Minggu Depan' : 'Besok'}
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        
        <div className="space-y-4">
          {isLoading ? (
            <div className="py-10 text-center text-gray-500">
              Memuat jadwal kontrol...
            </div>
          ) : (
            <div className="space-y-4">
              {daysToDisplay.map(day => {
                const dayEvents = getEventsForDay(day);
                const dayIsToday = isToday(day);
                const dayIsFuture = isFuture(day);
                
                return (
                  <div key={day.toISOString()} className="border rounded-md overflow-hidden">
                    <div className={`px-4 py-2 font-medium flex items-center justify-between ${
                      dayIsToday 
                        ? 'bg-red-50 text-red-800 border-red-200' 
                        : 'bg-gray-50 text-gray-700'
                    }`}>
                      <span>
                        {format(day, 'EEEE, dd MMMM', { locale: id })}
                        {dayIsToday && (
                          <Badge className="ml-2 bg-red-500">Hari Ini</Badge>
                        )}
                      </span>
                      {dayEvents.length > 0 && (
                        <Badge variant="outline" className="bg-white">
                          {dayEvents.length} pasien
                        </Badge>
                      )}
                    </div>
                    
                    <div className="divide-y">
                      {dayEvents.length === 0 ? (
                        <div className="py-4 text-center text-gray-500 text-sm">
                          Tidak ada jadwal kontrol
                        </div>
                      ) : (
                        dayEvents.map(event => (
                          <div 
                            key={event.id} 
                            className="px-4 py-3 hover:bg-gray-50 cursor-pointer"
                            onClick={() => onSelectEvent && onSelectEvent(event)}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="font-medium">{event.patientName}</div>
                                <div className="text-sm text-gray-500">
                                  RM: {event.mrNumber}
                                  {event.appointmentTime && (
                                    <span className="ml-2">
                                      Jam: {event.appointmentTime}
                                    </span>
                                  )}
                                </div>
                                <div className="text-sm text-gray-700 mt-1">
                                  {event.reason}
                                </div>
                              </div>
                              
                              <div className="flex flex-col items-end">
                                <Badge className={`mb-2 ${
                                  event.status === 'scheduled' ? 'bg-blue-500' : 
                                  event.status === 'completed' ? 'bg-green-500' : 
                                  event.status === 'cancelled' ? 'bg-gray-500' : 'bg-amber-500'
                                }`}>
                                  {event.status === 'scheduled' ? 'Terjadwal' : 
                                   event.status === 'completed' ? 'Selesai' : 
                                   event.status === 'cancelled' ? 'Dibatalkan' : 'Dijadwalkan Ulang'}
                                </Badge>
                                
                                {(dayIsToday || dayIsFuture) && event.status === 'scheduled' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 text-blue-600"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      sendReminder(event);
                                    }}
                                  >
                                    {event.notificationSent ? (
                                      <FaRegBell className="mr-1" />
                                    ) : (
                                      <FaBell className="mr-1" />
                                    )}
                                    {event.notificationSent ? 'Terkirim' : 'Kirim Pengingat'}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="pt-0">
        <Button 
          variant="link" 
          className="w-full text-blue-600"
          onClick={() => window.location.href = '/klinik/poli-umum/followups'}
        >
          Lihat Semua Jadwal Kontrol
        </Button>
      </CardFooter>
    </Card>
  );
};

export default FollowUpCalendar;
