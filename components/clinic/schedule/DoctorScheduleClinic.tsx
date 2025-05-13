import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { format, addDays, startOfWeek } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaCalendarAlt, FaSearch, FaFilter, FaUserMd, FaClock, FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa';
import { getFormattedDoctorSchedules, Doctor } from '@/services/clinic/doctorScheduleService';

interface DoctorScheduleClinicProps {
  patientId?: string;
  onScheduleSelect?: (doctorId: string, scheduleId: string, date: Date) => void;
  hidePatientActions?: boolean;
}

const DoctorScheduleClinic: React.FC<DoctorScheduleClinicProps> = ({ 
  patientId,
  onScheduleSelect,
  hidePatientActions = false
}) => {
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [isFromMock, setIsFromMock] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('list');
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  
  // Filter untuk spesialisasi yang unik
  const uniqueSpecialties = doctors.length > 0 
    ? ['all', ...new Set(doctors.map(doctor => doctor.specialty))]
    : ['all'];

  // Fungsi untuk memuat data dokter dan jadwal
  const loadDoctorSchedules = async () => {
    setLoading(true);
    try {
      const result = await getFormattedDoctorSchedules();
      if (result.success) {
        setDoctors(result.data);
        setIsFromMock(result.isFromMock);
      } else {
        console.error('Failed to load doctor schedules');
        setDoctors([]);
      }
    } catch (error) {
      console.error('Error loading doctor schedules:', error);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  // Memuat data saat komponen dimount
  useEffect(() => {
    loadDoctorSchedules();
  }, []);

  // Filter dokter berdasarkan pencarian dan spesialisasi
  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = specialtyFilter === 'all' || doctor.specialty === specialtyFilter;
    
    return matchesSearch && matchesSpecialty;
  });

  // Render skeleton loader saat loading
  const renderSkeletonLoader = () => (
    <div className="space-y-4">
      {Array(5).fill(0).map((_, index) => (
        <Card key={index} className="border border-red-100 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // Render tampilan list dokter
  const renderDoctorList = () => (
    <div className="space-y-4">
      {filteredDoctors.length > 0 ? filteredDoctors.map(doctor => (
        <Card key={doctor.id} className="border border-red-100 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex justify-between">
              <div className="flex items-center space-x-4">
                <Avatar>
                  <AvatarFallback className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                    {doctor.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium text-gray-900">{doctor.name}</h3>
                  <p className="text-sm text-gray-600">{doctor.specialty}</p>
                </div>
              </div>
              <Badge variant="outline" className="border-red-200 text-red-600 h-fit">
                {doctor.schedules.length} Jadwal
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {doctor.phone && (
                <div className="flex items-center text-sm">
                  <FaPhoneAlt className="mr-2 text-red-500" />
                  <span>{doctor.phone}</span>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                {doctor.schedules.map(schedule => (
                  <div 
                    key={schedule.id}
                    className="p-2 border border-red-100 rounded-md hover:bg-red-50 transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <div className={`font-medium ${schedule.dayColorClass}`}>
                        {schedule.dayName}
                      </div>
                      {!hidePatientActions && onScheduleSelect && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => onScheduleSelect(
                            doctor.id,
                            schedule.id,
                            new Date()
                          )}
                          className="text-xs text-red-600 hover:bg-red-100 hover:text-red-700"
                        >
                          Pilih
                        </Button>
                      )}
                    </div>
                    <div className="flex items-center text-xs text-gray-600 mt-1">
                      <FaClock className="mr-1 text-red-500" />
                      <span>{schedule.startTime} - {schedule.endTime}</span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600 mt-1">
                      <FaMapMarkerAlt className="mr-1 text-red-500" />
                      <span>{schedule.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )) : (
        <div className="text-center py-6 border border-red-100 rounded-md bg-white">
          <FaUserMd className="mx-auto h-12 w-12 text-red-300" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Tidak ada dokter ditemukan</h3>
          <p className="mt-1 text-sm text-gray-500">
            Coba ubah filter pencarian Anda untuk menemukan dokter yang tersedia.
          </p>
        </div>
      )}
    </div>
  );

  // Render tampilan kalender mingguan
  const renderWeeklyCalendar = () => {
    const days = Array(7).fill(0).map((_, i) => addDays(weekStart, i));
    
    return (
      <div className="border border-red-100 rounded-md bg-white overflow-hidden">
        {/* Calendar navigation */}
        <div className="flex justify-between items-center p-4 border-b border-red-100">
          <Button 
            variant="outline" 
            className="border-red-200 text-red-600 hover:bg-red-50"
            onClick={() => setWeekStart(addDays(weekStart, -7))}
          >
            Minggu Sebelumnya
          </Button>
          <h3 className="text-sm font-medium text-gray-900">
            {format(weekStart, 'd MMMM', { locale: id })} - {format(addDays(weekStart, 6), 'd MMMM yyyy', { locale: id })}
          </h3>
          <Button 
            variant="outline"
            className="border-red-200 text-red-600 hover:bg-red-50"
            onClick={() => setWeekStart(addDays(weekStart, 7))}
          >
            Minggu Berikutnya
          </Button>
        </div>
        
        {/* Calendar header */}
        <div className="grid grid-cols-7 border-b border-red-100">
          {days.map((day, i) => (
            <div 
              key={i} 
              className={`p-2 text-center text-sm font-medium ${i === 0 || i === 6 ? 'text-red-500' : 'text-gray-700'}`}
            >
              {format(day, 'EEEE', { locale: id })}
              <div className="text-xs text-gray-500">{format(day, 'd MMM', { locale: id })}</div>
            </div>
          ))}
        </div>
        
        {/* Calendar body - for each doctor */}
        <div className="divide-y divide-red-100">
          {filteredDoctors.map(doctor => (
            <div key={doctor.id} className="py-2">
              <div className="flex items-center px-4 py-2">
                <Avatar className="h-8 w-8 mr-2">
                  <AvatarFallback className="bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs">
                    {doctor.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">{doctor.name}</h4>
                  <p className="text-xs text-gray-600">{doctor.specialty}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-7">
                {days.map((day, dayIndex) => {
                  const dayOfWeek = day.getDay(); // 0 = Sunday, 1 = Monday, ...
                  const schedules = doctor.schedules.filter(s => s.day === dayOfWeek);
                  
                  return (
                    <div key={dayIndex} className="min-h-[60px] p-1 border-t border-l border-red-50">
                      {schedules.length > 0 ? (
                        <div className="space-y-1">
                          {schedules.map(schedule => (
                            <div 
                              key={schedule.id} 
                              className="text-xs p-1 bg-red-50 rounded border border-red-100 cursor-pointer hover:bg-red-100"
                              onClick={() => !hidePatientActions && onScheduleSelect && onScheduleSelect(
                                doctor.id,
                                schedule.id,
                                day
                              )}
                            >
                              <div className="font-medium text-red-600">{schedule.startTime} - {schedule.endTime}</div>
                              <div className="text-gray-600 truncate">{schedule.location}</div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="h-full flex items-center justify-center text-xs text-gray-400">-</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Data source indicator */}
      {isFromMock && (
        <div className="bg-amber-50 border border-amber-200 rounded p-2 text-xs text-amber-800">
          <strong>Catatan:</strong> Data jadwal yang ditampilkan adalah contoh. Silakan hubungi administrator untuk data aktual.
        </div>
      )}
      
      {/* Search and filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-grow">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            className="pl-10 border-red-100"
            placeholder="Cari dokter..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex space-x-2">
          <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
            <SelectTrigger className="w-[200px] border-red-100">
              <div className="flex items-center">
                <FaFilter className="mr-2 text-red-500" />
                <span>Spesialisasi</span>
              </div>
            </SelectTrigger>
            <SelectContent>
              {uniqueSpecialties.map(specialty => (
                <SelectItem key={specialty} value={specialty}>
                  {specialty === 'all' ? 'Semua Spesialisasi' : specialty}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button 
            variant="outline" 
            className="border-red-200 text-red-600 hover:bg-red-50"
            onClick={loadDoctorSchedules}
          >
            <FaCalendarAlt className="mr-2" />
            Refresh
          </Button>
        </div>
      </div>
      
      {/* View toggle */}
      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid w-56 grid-cols-2 mb-4">
          <TabsTrigger 
            value="list"
            className={`${
              activeTab === "list" 
                ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                : "bg-white hover:bg-red-50 hover:text-red-600"
            }`}
          >
            Daftar
          </TabsTrigger>
          <TabsTrigger 
            value="calendar"
            className={`${
              activeTab === "calendar" 
                ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                : "bg-white hover:bg-red-50 hover:text-red-600"
            }`}
          >
            Kalender
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="list" className="space-y-4">
          {loading ? renderSkeletonLoader() : renderDoctorList()}
        </TabsContent>
        
        <TabsContent value="calendar">
          {loading ? renderSkeletonLoader() : renderWeeklyCalendar()}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DoctorScheduleClinic;
