import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { useSession } from 'next-auth/react';
import { FaCalendarPlus, FaSync, FaCog } from 'react-icons/fa';

// FullCalendar imports
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import googleCalendarPlugin from '@fullcalendar/google-calendar';

const GoogleCalendarView: React.FC = () => {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [apiKey, setApiKey] = useState<string>('');
  const [calendarId, setCalendarId] = useState<string>('');
  const [savedApiKey, setSavedApiKey] = useState<string>('');
  const [savedCalendarId, setSavedCalendarId] = useState<string>('');
  const [isConfigured, setIsConfigured] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<'week' | 'day'>('week');

  // Load saved Google Calendar credentials from localStorage on component mount
  useEffect(() => {
    const storedApiKey = localStorage.getItem('googleCalendarApiKey');
    const storedCalendarId = localStorage.getItem('googleCalendarId');
    
    if (storedApiKey && storedCalendarId) {
      setApiKey(storedApiKey);
      setCalendarId(storedCalendarId);
      setSavedApiKey(storedApiKey);
      setSavedCalendarId(storedCalendarId);
      setIsConfigured(true);
    }
  }, []);

  // Save Google Calendar credentials to localStorage
  const saveGoogleCalendarConfig = () => {
    if (apiKey && calendarId) {
      localStorage.setItem('googleCalendarApiKey', apiKey);
      localStorage.setItem('googleCalendarId', calendarId);
      setSavedApiKey(apiKey);
      setSavedCalendarId(calendarId);
      setIsConfigured(true);
      
      toast({
        title: 'Berhasil',
        description: 'Integrasi Google Calendar berhasil dikonfigurasi',
        variant: 'default',
      });
    } else {
      toast({
        title: 'Gagal',
        description: 'API Key dan Calendar ID harus diisi',
        variant: 'destructive',
      });
    }
  };

  // Reset Google Calendar configuration
  const resetGoogleCalendarConfig = () => {
    localStorage.removeItem('googleCalendarApiKey');
    localStorage.removeItem('googleCalendarId');
    setApiKey('');
    setCalendarId('');
    setSavedApiKey('');
    setSavedCalendarId('');
    setIsConfigured(false);
    
    toast({
      title: 'Konfigurasi Direset',
      description: 'Integrasi Google Calendar telah direset',
      variant: 'default',
    });
  };

  // Handle event click
  const handleEventClick = (info: any) => {
    if (info.event.url) {
      window.open(info.event.url);
      info.jsEvent.preventDefault(); // prevents browser from navigating to event URL
    }
  };

  // Configure view panel
  const ConfigurationPanel = () => (
    <Card className="border border-red-100 bg-white mb-4">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-800">Konfigurasi Google Calendar</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Google Calendar API Key</label>
            <Input 
              type="text" 
              placeholder="Masukkan Google Calendar API Key" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="border-red-100 focus:ring-red-500 focus:border-red-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Dapatkan API Key dari <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-red-600">Google Cloud Console</a>
            </p>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700">Google Calendar ID</label>
            <Input 
              type="text" 
              placeholder="contoh: primary atau alamat@gmail.com" 
              value={calendarId}
              onChange={(e) => setCalendarId(e.target.value)}
              className="border-red-100 focus:ring-red-500 focus:border-red-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Gunakan 'primary' untuk kalender utama atau alamat email kalender khusus
            </p>
          </div>
          
          <div className="flex space-x-2">
            <Button 
              onClick={saveGoogleCalendarConfig} 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            >
              Simpan Konfigurasi
            </Button>
            
            <Button 
              onClick={resetGoogleCalendarConfig} 
              variant="outline" 
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              Reset
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">Jadwal & Kalender</h2>
        
        <div className="flex space-x-2">
          <Button 
            onClick={() => setIsConfigured(false)} 
            variant="outline" 
            className="border-red-200 text-red-600 hover:bg-red-50"
          >
            <FaCog className="mr-2" />
            Konfigurasi
          </Button>
          
          <Button 
            onClick={() => window.open(`https://calendar.google.com/calendar/r?cid=${savedCalendarId}`, '_blank')} 
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
            disabled={!isConfigured}
          >
            <FaCalendarPlus className="mr-2" />
            Buka di Google Calendar
          </Button>
        </div>
      </div>
      
      {!isConfigured ? (
        <ConfigurationPanel />
      ) : (
        <>
          <Card className="border border-red-100 bg-white mb-4">
            <CardContent className="p-2">
              <Tabs defaultValue={activeView} onValueChange={(value) => setActiveView(value as 'week' | 'day')}>
                <TabsList className="grid grid-cols-2 mb-2">
                  <TabsTrigger 
                    value="week"
                    className={`${
                      activeView === "week" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Tampilan Mingguan
                  </TabsTrigger>
                  <TabsTrigger 
                    value="day"
                    className={`${
                      activeView === "day" 
                        ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                        : "bg-white hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    Tampilan Harian
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>
          
          <Card className="border border-red-100 bg-white">
            <CardContent className="p-4">
              <div style={{ height: '700px' }}>
                <FullCalendar
                  plugins={[timeGridPlugin, interactionPlugin, googleCalendarPlugin]}
                  initialView={activeView === 'week' ? 'timeGridWeek' : 'timeGridDay'}
                  headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: ''
                  }}
                  googleCalendarApiKey={savedApiKey}
                  eventSources={[
                    {
                      googleCalendarId: savedCalendarId,
                      className: 'gcal-event',
                      color: '#f97316', // orange-500
                      textColor: 'white'
                    }
                  ]}
                  height="100%"
                  eventClick={handleEventClick}
                  firstDay={1} // Monday as the first day
                  locale="id" // Indonesian locale
                  businessHours={{
                    daysOfWeek: [1, 2, 3, 4, 5, 6], // Monday - Saturday
                    startTime: '08:00',
                    endTime: '20:00',
                  }}
                  slotMinTime="07:00:00"
                  slotMaxTime="21:00:00"
                  allDaySlot={false}
                  slotDuration="00:30:00"
                  slotLabelInterval="01:00"
                  dayHeaderFormat={{ weekday: 'short', day: 'numeric' }}
                  nowIndicator={true}
                  eventTimeFormat={{
                    hour: '2-digit',
                    minute: '2-digit',
                    meridiem: false,
                    hour12: false
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default GoogleCalendarView;
