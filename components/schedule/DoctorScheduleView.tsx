import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, addDays, startOfWeek, addWeeks, subWeeks, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaCalendarAlt, FaSearch, FaFilter, FaUserMd, FaClock, FaMapMarkerAlt, FaPhoneAlt, FaChartBar } from 'react-icons/fa';

// Interfaces untuk data dummy
interface Doctor {
  id: string;
  name: string;
  specialty: string;
  imageUrl?: string;
  phone?: string;
  email?: string;
}

interface Schedule {
  id: string;
  doctorId: string;
  day: number; // 0-6 (Sunday-Saturday)
  startTime: string;
  endTime: string;
  maxPatients: number;
  location: string;
  isAvailable: boolean;
}

interface Appointment {
  id: string;
  doctorId: string;
  scheduleId: string;
  patientName: string;
  patientPhone: string;
  date: string;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
}

// Mock data
const mockDoctors: Doctor[] = [
  { 
    id: 'd1', 
    name: 'dr. Andi Wijaya, Sp.PD', 
    specialty: 'Spesialis Penyakit Dalam',
    phone: '08123456789',
    email: 'andi.wijaya@farmanesia.com'
  },
  { 
    id: 'd2', 
    name: 'dr. Siti Rahmah, Sp.A', 
    specialty: 'Spesialis Anak',
    phone: '08234567890',
    email: 'siti.rahmah@farmanesia.com'
  },
  { 
    id: 'd3', 
    name: 'dr. Budi Santoso, Sp.KK', 
    specialty: 'Spesialis Kulit dan Kelamin',
    phone: '08345678901',
    email: 'budi.santoso@farmanesia.com'
  },
  { 
    id: 'd4', 
    name: 'dr. Maya Indriani, Sp.JP', 
    specialty: 'Spesialis Jantung',
    phone: '08456789012',
    email: 'maya.indriani@farmanesia.com'
  },
  { 
    id: 'd5', 
    name: 'dr. Rudi Hartono, Sp.OG', 
    specialty: 'Spesialis Obstetri dan Ginekologi',
    phone: '08567890123',
    email: 'rudi.hartono@farmanesia.com'
  }
];

const mockSchedules: Schedule[] = [
  { id: 's1', doctorId: 'd1', day: 1, startTime: '09:00', endTime: '12:00', maxPatients: 15, location: 'Ruang 101', isAvailable: true },
  { id: 's2', doctorId: 'd1', day: 3, startTime: '13:00', endTime: '16:00', maxPatients: 15, location: 'Ruang 101', isAvailable: true },
  { id: 's3', doctorId: 'd2', day: 2, startTime: '08:00', endTime: '11:00', maxPatients: 12, location: 'Ruang 102', isAvailable: true },
  { id: 's4', doctorId: 'd2', day: 4, startTime: '13:00', endTime: '16:00', maxPatients: 12, location: 'Ruang 102', isAvailable: true },
  { id: 's5', doctorId: 'd3', day: 1, startTime: '14:00', endTime: '17:00', maxPatients: 10, location: 'Ruang 103', isAvailable: true },
  { id: 's6', doctorId: 'd3', day: 5, startTime: '09:00', endTime: '12:00', maxPatients: 10, location: 'Ruang 103', isAvailable: true },
  { id: 's7', doctorId: 'd4', day: 2, startTime: '13:00', endTime: '16:00', maxPatients: 8, location: 'Ruang 104', isAvailable: true },
  { id: 's8', doctorId: 'd4', day: 4, startTime: '09:00', endTime: '12:00', maxPatients: 8, location: 'Ruang 104', isAvailable: true },
  { id: 's9', doctorId: 'd5', day: 3, startTime: '09:00', endTime: '12:00', maxPatients: 10, location: 'Ruang 105', isAvailable: true },
  { id: 's10', doctorId: 'd5', day: 6, startTime: '13:00', endTime: '16:00', maxPatients: 10, location: 'Ruang 105', isAvailable: true }
];

// Generate mock appointments for the given week
const generateAppointments = (weekStart: Date): Appointment[] => {
  const statuses: Array<'scheduled' | 'completed' | 'cancelled' | 'no-show'> = ['scheduled', 'completed', 'cancelled', 'no-show'];
  const appointments: Appointment[] = [];
  
  mockSchedules.forEach(schedule => {
    const doctor = mockDoctors.find(d => d.id === schedule.doctorId);
    if (!doctor) return;
    
    const day = addDays(weekStart, schedule.day === 0 ? 6 : schedule.day - 1);
    const dayStr = format(day, 'yyyy-MM-dd');
    
    // Generate between 0 and maxPatients appointments for this schedule
    const appointmentCount = Math.floor(Math.random() * (schedule.maxPatients + 1));
    
    for (let i = 0; i < appointmentCount; i++) {
      // Calculate appointment time slot
      const startMinutes = parseInt(schedule.startTime.split(':')[0]) * 60 + parseInt(schedule.startTime.split(':')[1]);
      const endMinutes = parseInt(schedule.endTime.split(':')[0]) * 60 + parseInt(schedule.endTime.split(':')[1]);
      const durationMinutes = (endMinutes - startMinutes) / schedule.maxPatients;
      
      const appointmentMinutes = startMinutes + i * durationMinutes;
      const hours = Math.floor(appointmentMinutes / 60);
      const minutes = appointmentMinutes % 60;
      const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
      
      appointments.push({
        id: `a${appointments.length + 1}`,
        doctorId: doctor.id,
        scheduleId: schedule.id,
        patientName: `Pasien ${i + 1}`,
        patientPhone: `08${Math.floor(Math.random() * 1000000000)}`,
        date: dayStr,
        time: timeStr,
        status: i < appointmentCount - 2 ? 'completed' : statuses[Math.floor(Math.random() * statuses.length)],
        notes: Math.random() > 0.7 ? 'Catatan untuk pasien ini' : undefined
      });
    }
  });
  
  return appointments;
};

const DoctorScheduleView: React.FC = () => {
  const [currentView, setCurrentView] = useState<'weekly' | 'list'>('weekly');
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [doctors, setDoctors] = useState<Doctor[]>(mockDoctors);
  const [schedules, setSchedules] = useState<Schedule[]>(mockSchedules);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  
  // Mengambil data jadwal dan janji temu untuk minggu saat ini
  useEffect(() => {
    // Dalam implementasi sebenarnya, ini akan memanggil API
    // const fetchData = async () => {
    //   const response = await fetch(`/api/schedule/doctors?weekStart=${currentWeekStart.toISOString()}`);
    //   const data = await response.json();
    //   setAppointments(data.appointments);
    // };
    
    // Menggunakan data dummy untuk contoh
    setAppointments(generateAppointments(currentWeekStart));
  }, [currentWeekStart]);
  
  // Filter dokter berdasarkan pencarian dan spesialisasi
  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty = selectedSpecialty === 'all' || doctor.specialty.includes(selectedSpecialty);
    return matchesSearch && matchesSpecialty;
  });
  
  // Mendapatkan jadwal untuk minggu ini
  const getDoctorSchedulesForWeek = (doctorId: string) => {
    return Array.from({ length: 7 }, (_, i) => {
      const dayOfWeek = i === 6 ? 0 : i + 1; // Convert 0-6 (Mon-Sun) to 1-0 (Mon-Sun)
      return schedules.filter(s => s.doctorId === doctorId && s.day === dayOfWeek);
    });
  };
  
  // Mendapatkan janji temu berdasarkan dokter dan tanggal
  const getAppointmentsForDoctorAndDay = (doctorId: string, date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return appointments.filter(a => a.doctorId === doctorId && a.date === dateStr);
  };
  
  // Navigasi minggu
  const goToPreviousWeek = () => setCurrentWeekStart(subWeeks(currentWeekStart, 1));
  const goToNextWeek = () => setCurrentWeekStart(addWeeks(currentWeekStart, 1));
  const goToCurrentWeek = () => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  
  // Render jumlah janji temu per status
  const renderAppointmentStats = (doctorId: string) => {
    const doctorAppointments = appointments.filter(a => a.doctorId === doctorId);
    const scheduled = doctorAppointments.filter(a => a.status === 'scheduled').length;
    const completed = doctorAppointments.filter(a => a.status === 'completed').length;
    const cancelled = doctorAppointments.filter(a => a.status === 'cancelled').length;
    const noShow = doctorAppointments.filter(a => a.status === 'no-show').length;
    
    return (
      <div className="flex items-center space-x-2 mt-1 text-xs">
        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">{scheduled} Terjadwal</Badge>
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">{completed} Selesai</Badge>
        <Badge className="bg-red-100 text-red-700 hover:bg-red-100">{cancelled} Dibatalkan</Badge>
        <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">{noShow} Tidak Hadir</Badge>
      </div>
    );
  };
  
  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative w-64">
            <Input
              placeholder="Cari dokter..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="border-red-100 pl-10"
            />
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
          
          <Select
            value={selectedSpecialty}
            onValueChange={setSelectedSpecialty}
          >
            <SelectTrigger className="w-[240px] border-red-100">
              <FaFilter className="mr-2 text-gray-400" />
              <SelectValue placeholder="Filter spesialisasi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Spesialisasi</SelectItem>
              <SelectItem value="Penyakit Dalam">Penyakit Dalam</SelectItem>
              <SelectItem value="Anak">Anak</SelectItem>
              <SelectItem value="Kulit">Kulit dan Kelamin</SelectItem>
              <SelectItem value="Jantung">Jantung</SelectItem>
              <SelectItem value="Obstetri">Obstetri dan Ginekologi</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex space-x-2">
          <Button
            variant="outline"
            className={`border-red-100 ${currentView === 'weekly' ? 'bg-red-50 text-red-600' : 'hover:bg-red-50 hover:text-red-600'}`}
            onClick={() => setCurrentView('weekly')}
          >
            <FaCalendarAlt className="mr-2" />
            Tampilan Mingguan
          </Button>
          <Button
            variant="outline"
            className={`border-red-100 ${currentView === 'list' ? 'bg-red-50 text-red-600' : 'hover:bg-red-50 hover:text-red-600'}`}
            onClick={() => setCurrentView('list')}
          >
            <FaUserMd className="mr-2" />
            Tampilan Daftar
          </Button>
        </div>
      </div>
      
      <Tabs value={currentView} onValueChange={(v) => setCurrentView(v as 'weekly' | 'list')}>
        <TabsContent value="weekly">
          {/* Calendar Navigation */}
          <Card className="border border-red-100 mb-4">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg flex items-center">
                  <FaCalendarAlt className="mr-2 text-red-500" />
                  Jadwal Praktek Mingguan
                </CardTitle>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={goToPreviousWeek}
                    className="border-red-100 hover:bg-red-50"
                  >
                    Minggu Sebelumnya
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={goToCurrentWeek}
                    className="border-red-100 hover:bg-red-50"
                  >
                    Minggu Ini
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={goToNextWeek}
                    className="border-red-100 hover:bg-red-50"
                  >
                    Minggu Berikutnya
                  </Button>
                </div>
              </div>
              
              <p className="text-sm text-gray-500 mt-1">
                {format(currentWeekStart, "d MMMM", { locale: id })} - {format(addDays(currentWeekStart, 6), "d MMMM yyyy", { locale: id })}
              </p>
            </CardHeader>
          </Card>
          
          {/* Weekly Calendar */}
          <div className="space-y-6">
            {filteredDoctors.map(doctor => {
              const weekSchedules = getDoctorSchedulesForWeek(doctor.id);
              
              return (
                <Card key={doctor.id} className="border border-red-100">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between">
                      <div className="flex items-center">
                        <Avatar className="h-10 w-10 mr-3">
                          <AvatarImage src={doctor.imageUrl} alt={doctor.name} />
                          <AvatarFallback className="bg-gradient-to-r from-red-500 to-orange-400 text-white">
                            {doctor.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-base">{doctor.name}</CardTitle>
                          <p className="text-sm text-gray-500">{doctor.specialty}</p>
                          {renderAppointmentStats(doctor.id)}
                        </div>
                      </div>
                      <div className="flex flex-col justify-center items-end text-sm text-gray-500">
                        <div className="flex items-center">
                          <FaPhoneAlt className="mr-1 text-red-500" size={12} />
                          {doctor.phone}
                        </div>
                        <div className="flex items-center mt-1">
                          <FaMapMarkerAlt className="mr-1 text-red-500" size={12} />
                          {schedules.find(s => s.doctorId === doctor.id)?.location || 'Belum diatur'}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-red-50">
                            {Array.from({ length: 7 }, (_, i) => (
                              <TableHead key={i} className="text-center min-w-[120px]">
                                <div className="font-bold">
                                  {format(addDays(currentWeekStart, i), "EEEE", { locale: id })}
                                </div>
                                <div className="text-xs">
                                  {format(addDays(currentWeekStart, i), "d MMM", { locale: id })}
                                </div>
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          <TableRow>
                            {weekSchedules.map((daySchedules, dayIndex) => {
                              const currentDay = addDays(currentWeekStart, dayIndex);
                              const dayAppointments = getAppointmentsForDoctorAndDay(doctor.id, currentDay);
                              const appointmentCount = dayAppointments.length;
                              
                              return (
                                <TableCell key={dayIndex} className="text-center align-top p-2">
                                  {daySchedules.length > 0 ? (
                                    <div className="space-y-2">
                                      {daySchedules.map(schedule => {
                                        const scheduleAppointments = dayAppointments.filter(a => a.scheduleId === schedule.id);
                                        const filledPercentage = scheduleAppointments.length / schedule.maxPatients * 100;
                                        
                                        return (
                                          <div 
                                            key={schedule.id} 
                                            className="bg-gradient-to-r from-red-100 to-orange-100 rounded-md p-2 text-sm cursor-pointer hover:from-red-200 hover:to-orange-200"
                                          >
                                            <div className="font-semibold flex items-center justify-center">
                                              <FaClock className="mr-1 text-red-500" size={12} />
                                              {schedule.startTime} - {schedule.endTime}
                                            </div>
                                            <div className="text-xs mt-1">
                                              <div className="flex justify-between items-center">
                                                <span>Pasien:</span>
                                                <span className="font-medium">{scheduleAppointments.length}/{schedule.maxPatients}</span>
                                              </div>
                                              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                                                <div 
                                                  className="bg-gradient-to-r from-red-500 to-orange-400 h-1.5 rounded-full" 
                                                  style={{ width: `${filledPercentage}%` }}
                                                />
                                              </div>
                                            </div>
                                            {scheduleAppointments.length > 0 && (
                                              <div className="mt-2 pt-2 border-t border-red-200 text-xs">
                                                <div className="flex items-center justify-center">
                                                  <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-[10px]">
                                                    {scheduleAppointments.filter(a => a.status === 'scheduled').length} Terjadwal
                                                  </Badge>
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="h-12 flex items-center justify-center text-gray-400 text-sm">
                                      -
                                    </div>
                                  )}
                                </TableCell>
                              );
                            })}
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
        
        <TabsContent value="list">
          {/* List View */}
          <Card className="border border-red-100">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <FaUserMd className="mr-2 text-red-500" />
                Daftar Dokter & Jadwal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredDoctors.map(doctor => {
                  const doctorSchedules = schedules.filter(s => s.doctorId === doctor.id);
                  const doctorAppointments = appointments.filter(a => a.doctorId === doctor.id);
                  
                  return (
                    <div key={doctor.id} className="border border-red-100 rounded-md p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center">
                          <Avatar className="h-12 w-12 mr-4">
                            <AvatarImage src={doctor.imageUrl} alt={doctor.name} />
                            <AvatarFallback className="bg-gradient-to-r from-red-500 to-orange-400 text-white">
                              {doctor.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-bold text-lg">{doctor.name}</h3>
                            <p className="text-gray-500">{doctor.specialty}</p>
                            <div className="flex items-center mt-1 text-sm text-gray-500">
                              <FaPhoneAlt className="mr-1 text-red-500" size={12} />
                              {doctor.phone}
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-lg p-3 text-center">
                          <div className="text-sm font-medium text-gray-600">Total Pasien Minggu Ini</div>
                          <div className="text-2xl font-bold text-red-600">{doctorAppointments.length}</div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                        {doctorSchedules.map(schedule => {
                          const dayName = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][schedule.day];
                          
                          return (
                            <div key={schedule.id} className="border border-red-100 rounded-md p-3 bg-white">
                              <div className="flex justify-between items-center mb-2">
                                <span className="font-semibold text-gray-800">{dayName}</span>
                                <Badge className={schedule.isAvailable 
                                  ? "bg-green-100 text-green-700 hover:bg-green-100" 
                                  : "bg-red-100 text-red-700 hover:bg-red-100"
                                }>
                                  {schedule.isAvailable ? 'Tersedia' : 'Tidak Tersedia'}
                                </Badge>
                              </div>
                              
                              <div className="flex items-center text-sm mb-2">
                                <FaClock className="mr-2 text-red-500" />
                                {schedule.startTime} - {schedule.endTime}
                              </div>
                              
                              <div className="flex items-center text-sm mb-2">
                                <FaMapMarkerAlt className="mr-2 text-red-500" />
                                {schedule.location}
                              </div>
                              
                              <div className="flex items-center text-sm">
                                <FaChartBar className="mr-2 text-red-500" />
                                Maks {schedule.maxPatients} pasien
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DoctorScheduleView;
