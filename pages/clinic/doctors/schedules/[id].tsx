import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { id } from 'date-fns/locale';
import Layout from '@/components/Layout';
import AccessDenied from '@/components/AccessDenied';
import LoadingSpinner from '@/components/LoadingSpinner';

// Days of week untuk jadwal
const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

// Time slots untuk jadwal (jam kerja klinik)
const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', 
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', 
  '16:00', '16:30', '17:00'
];

// Mock data dokter
const mockDoctor = {
  id: 'DOC001',
  name: 'dr. Budi Prakoso',
  specialization: 'Spesialis Penyakit Dalam',
  licenseNumber: '123456-A',
  email: 'budi.prakoso@example.com',
  phone: '081234567890'
};

// Mock data jadwal
const mockSchedule = {
  doctorId: 'DOC001',
  schedules: [
    { day: 'Senin', startTime: '08:00', endTime: '12:00', isAvailable: true },
    { day: 'Senin', startTime: '13:00', endTime: '17:00', isAvailable: true },
    { day: 'Rabu', startTime: '08:00', endTime: '12:00', isAvailable: true },
    { day: 'Rabu', startTime: '13:00', endTime: '17:00', isAvailable: true },
    { day: 'Jumat', startTime: '08:00', endTime: '12:00', isAvailable: true },
    { day: 'Jumat', startTime: '13:00', endTime: '15:00', isAvailable: true }
  ],
  bookedSlots: [
    { date: '2025-05-05', time: '09:00', patientName: 'Ahmad Santoso' },
    { date: '2025-05-05', time: '10:30', patientName: 'Siti Rahayu' },
    { date: '2025-05-07', time: '13:30', patientName: 'Budi Santoso' },
    { date: '2025-05-09', time: '08:30', patientName: 'Maya Indah' }
  ],
  isLive: false
};

export default function DoctorSchedule() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = router.query;
  
  const [doctor, setDoctor] = useState<any>(null);
  const [schedule, setSchedule] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [editMode, setEditMode] = useState(false);
  const [tempSchedule, setTempSchedule] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Cek loading status
  if (status === 'loading') {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-screen">
          <LoadingSpinner size="large" />
        </div>
      </Layout>
    );
  }

  // Cek akses - hanya role yang diizinkan
  if (!session || !['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'CLINICIAN'].includes(session.user.role)) {
    return <AccessDenied />;
  }

  // Periksa jika hanya admin dan resepsionis yang bisa edit jadwal
  const canEditSchedule = ['ADMIN', 'RECEPTIONIST', 'CLINICIAN'].includes(session.user.role);

  useEffect(() => {
    if (!id) return;
    
    const fetchDoctorAndSchedule = async () => {
      try {
        setLoading(true);
        
        // Set up timeout untuk memastikan UI responsif
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Fetch timeout')), 5000)
        );

        // Fetch doctor data
        const doctorPromise = fetch(`/api/clinic/doctors/${id}`);
        const schedulePromise = fetch(`/api/clinic/doctors/${id}/schedule`);

        try {
          // Use Promise.race to implement timeout for doctor data
          const doctorResponse = await Promise.race([doctorPromise, timeoutPromise]);
          const doctorData = await doctorResponse.json();
          setDoctor(doctorData);
          
          // Use Promise.race to implement timeout for schedule data
          const scheduleResponse = await Promise.race([schedulePromise, timeoutPromise]);
          const scheduleData = await scheduleResponse.json();
          setSchedule(scheduleData);
          
          // Initialize tempSchedule for editing
          if (scheduleData.schedules) {
            setTempSchedule(JSON.parse(JSON.stringify(scheduleData.schedules)));
          }
        } catch (error) {
          console.error('Error fetching data:', error);
          
          // Fallback to mock data
          setDoctor(mockDoctor);
          setSchedule(mockSchedule);
          setTempSchedule(JSON.parse(JSON.stringify(mockSchedule.schedules)));
        }
      } catch (error) {
        console.error('Error:', error);
        
        // Fallback to mock data
        setDoctor(mockDoctor);
        setSchedule(mockSchedule);
        setTempSchedule(JSON.parse(JSON.stringify(mockSchedule.schedules)));
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorAndSchedule();
  }, [id]);

  // Generate week days dari selected week
  const weekDays = DAYS_OF_WEEK.map((day, index) => {
    const date = addDays(selectedWeek, index);
    return {
      day,
      date,
      formattedDate: format(date, 'dd MMM yyyy', { locale: id })
    };
  });

  // Cek jika time slot dibooked
  const isSlotBooked = (dateObj: Date, time: string) => {
    if (!schedule || !schedule.bookedSlots) return false;
    
    const dateStr = format(dateObj, 'yyyy-MM-dd');
    return schedule.bookedSlots.some((slot: any) => 
      slot.date === dateStr && slot.time === time
    );
  };

  // Cek jika time slot available berdasarkan jadwal dokter
  const isSlotAvailable = (day: string, time: string) => {
    if (!schedule || !schedule.schedules) return false;
    
    return schedule.schedules.some((scheduleItem: any) => {
      if (scheduleItem.day !== day || !scheduleItem.isAvailable) return false;
      
      const startTime = scheduleItem.startTime;
      const endTime = scheduleItem.endTime;
      
      // Cek jika time ada di antara start dan end time
      return time >= startTime && time < endTime;
    });
  };

  // Get pasien yang booking slot tertentu
  const getBookedPatient = (dateObj: Date, time: string) => {
    if (!schedule || !schedule.bookedSlots) return null;
    
    const dateStr = format(dateObj, 'yyyy-MM-dd');
    const bookedSlot = schedule.bookedSlots.find((slot: any) => 
      slot.date === dateStr && slot.time === time
    );
    
    return bookedSlot ? bookedSlot.patientName : null;
  };

  // Toggle availability di temp schedule
  const toggleTimeSlotAvailability = (day: string, time: string) => {
    if (!canEditSchedule || !editMode) return;
    
    setTempSchedule(prev => {
      const newSchedule = [...prev];
      
      // Cari schedule yang sesuai dengan day
      const existingScheduleIndex = newSchedule.findIndex(
        (s: any) => s.day === day && s.startTime <= time && s.endTime > time
      );
      
      if (existingScheduleIndex !== -1) {
        // Jika slot ada dan available, buat tidak available
        if (newSchedule[existingScheduleIndex].isAvailable) {
          // Split schedule jika perlu
          const existingSchedule = newSchedule[existingScheduleIndex];
          const startTime = existingSchedule.startTime;
          const endTime = existingSchedule.endTime;
          
          if (startTime === time) {
            // Jika time ada di awal slot, ubah start time
            newSchedule[existingScheduleIndex].startTime = getNextTimeSlot(time);
          } else if (getNextTimeSlot(time) === endTime) {
            // Jika time ada di akhir slot, ubah end time
            newSchedule[existingScheduleIndex].endTime = time;
          } else {
            // Jika time ada di tengah slot, split menjadi 2 slot
            newSchedule[existingScheduleIndex].endTime = time;
            
            newSchedule.push({
              day,
              startTime: getNextTimeSlot(time),
              endTime,
              isAvailable: true
            });
          }
        }
      } else {
        // Jika slot tidak available, buat available (tambah schedule baru)
        const prevSlotAvailable = isPrevTimeSlotAvailable(newSchedule, day, time);
        const nextSlotAvailable = isNextTimeSlotAvailable(newSchedule, day, time);
        
        if (prevSlotAvailable && nextSlotAvailable) {
          // Jika slot sebelum dan sesudah available, gabungkan
          const prevSlot = newSchedule.find(
            (s: any) => s.day === day && s.endTime === time
          );
          const nextSlot = newSchedule.find(
            (s: any) => s.day === day && s.startTime === getNextTimeSlot(time)
          );
          
          if (prevSlot && nextSlot) {
            prevSlot.endTime = nextSlot.endTime;
            const nextSlotIndex = newSchedule.indexOf(nextSlot);
            newSchedule.splice(nextSlotIndex, 1);
          }
        } else if (prevSlotAvailable) {
          // Jika hanya slot sebelumnya available, extend end time
          const prevSlot = newSchedule.find(
            (s: any) => s.day === day && s.endTime === time
          );
          
          if (prevSlot) {
            prevSlot.endTime = getNextTimeSlot(time);
          }
        } else if (nextSlotAvailable) {
          // Jika hanya slot berikutnya available, extend start time
          const nextSlot = newSchedule.find(
            (s: any) => s.day === day && s.startTime === getNextTimeSlot(time)
          );
          
          if (nextSlot) {
            nextSlot.startTime = time;
          }
        } else {
          // Jika tidak ada yang available, buat slot baru
          newSchedule.push({
            day,
            startTime: time,
            endTime: getNextTimeSlot(time),
            isAvailable: true
          });
        }
      }
      
      return newSchedule;
    });
  };

  // Fungsi helper untuk mendapatkan time slot berikutnya
  const getNextTimeSlot = (time: string) => {
    const index = TIME_SLOTS.indexOf(time);
    
    if (index === -1 || index === TIME_SLOTS.length - 1) {
      return time; // Return the same time if not found or is the last slot
    }
    
    return TIME_SLOTS[index + 1];
  };

  // Cek jika time slot sebelumnya available di tempSchedule
  const isPrevTimeSlotAvailable = (schedules: any[], day: string, time: string) => {
    const index = TIME_SLOTS.indexOf(time);
    
    if (index <= 0) return false;
    
    const prevTime = TIME_SLOTS[index - 1];
    
    return schedules.some(
      (s: any) => s.day === day && s.startTime <= prevTime && s.endTime > prevTime && s.isAvailable
    );
  };

  // Cek jika time slot berikutnya available di tempSchedule
  const isNextTimeSlotAvailable = (schedules: any[], day: string, time: string) => {
    const nextTime = getNextTimeSlot(time);
    
    if (nextTime === time) return false;
    
    return schedules.some(
      (s: any) => s.day === day && s.startTime <= nextTime && s.endTime > nextTime && s.isAvailable
    );
  };

  // Filter tempSchedule, menghapus slot yang kosong
  const cleanupTempSchedule = () => {
    return tempSchedule.filter((s: any) => s.startTime !== s.endTime);
  };

  // Save schedule
  const saveSchedule = async () => {
    if (!canEditSchedule) return;
    
    setSaving(true);
    setError('');
    setSuccess('');
    
    try {
      const cleanedSchedule = cleanupTempSchedule();
      
      const response = await fetch(`/api/clinic/doctors/${id}/schedule`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ schedules: cleanedSchedule }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setSchedule(prev => ({ ...prev, schedules: cleanedSchedule }));
        setSuccess('Jadwal dokter berhasil disimpan.');
        setEditMode(false);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Gagal menyimpan jadwal dokter.');
      }
    } catch (error) {
      console.error('Error saving doctor schedule:', error);
      
      // Fallback untuk demo jika API gagal
      setSchedule(prev => ({ ...prev, schedules: cleanupTempSchedule() }));
      setSuccess('Jadwal dokter berhasil disimpan (Lokal).');
      setEditMode(false);
    } finally {
      setSaving(false);
    }
  };

  // Cancel edit
  const cancelEdit = () => {
    if (schedule && schedule.schedules) {
      setTempSchedule(JSON.parse(JSON.stringify(schedule.schedules)));
    }
    setEditMode(false);
  };

  return (
    <Layout>
      <Head>
        <title>Jadwal Dokter | Modul Klinik | FARMANESIA-EVO</title>
      </Head>
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Jadwal Dokter</h1>
            {doctor && (
              <p className="text-gray-600">{doctor.name} - {doctor.specialization || 'Dokter Umum'}</p>
            )}
          </div>
          <div className="flex space-x-2">
            <button 
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-all"
              onClick={() => router.push('/clinic/doctors')}
            >
              Kembali
            </button>
            {canEditSchedule && !editMode && (
              <button 
                className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-all"
                onClick={() => setEditMode(true)}
              >
                Edit Jadwal
              </button>
            )}
          </div>
        </div>
        
        {schedule && !schedule.isLive && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  Menampilkan data contoh. Koneksi ke database tidak tersedia.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        {success && (
          <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-green-700">{success}</p>
              </div>
            </div>
          </div>
        )}
        
        {loading ? (
          <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6 flex justify-center">
            <LoadingSpinner size="large" />
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-900">
                  {editMode ? 'Edit Jadwal Praktek' : 'Jadwal Praktek'}
                </h2>
                
                {editMode && (
                  <div className="flex space-x-2">
                    <button
                      onClick={cancelEdit}
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-all"
                      disabled={saving}
                    >
                      Batal
                    </button>
                    <button
                      onClick={saveSchedule}
                      className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:from-red-700 hover:to-orange-600 transition-all"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <LoadingSpinner size="small" />
                          <span className="ml-2">Menyimpan...</span>
                        </>
                      ) : (
                        'Simpan Jadwal'
                      )}
                    </button>
                  </div>
                )}
              </div>
              
              {editMode ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Hari
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Waktu
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {DAYS_OF_WEEK.map((day) => (
                        <tr key={day}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{day}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1">
                              {TIME_SLOTS.map((time) => {
                                // Cek jika time slot ini ada di tempSchedule dan available
                                const isAvailable = tempSchedule.some(
                                  (s: any) => s.day === day && s.startTime <= time && s.endTime > time && s.isAvailable
                                );
                                
                                return (
                                  <button
                                    key={`${day}-${time}`}
                                    className={`px-2 py-1 text-xs rounded ${
                                      isAvailable 
                                        ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                    }`}
                                    onClick={() => toggleTimeSlotAvailability(day, time)}
                                  >
                                    {time}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Hari
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Jam Praktek
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {DAYS_OF_WEEK.map((day) => {
                        // Filter jadwal untuk hari ini
                        const daySchedules = schedule?.schedules?.filter(
                          (s: any) => s.day === day && s.isAvailable
                        ) || [];
                        
                        return (
                          <tr key={day}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{day}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {daySchedules.length > 0 ? (
                                <div className="space-y-1">
                                  {daySchedules.map((s: any, index: number) => (
                                    <div key={index} className="text-sm text-gray-500">
                                      {s.startTime} - {s.endTime}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-sm text-gray-500">Tidak ada jadwal</div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            
            <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-900">Jadwal Janji Temu Minggu Ini</h2>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSelectedWeek(addDays(selectedWeek, -7))}
                    className="bg-gray-200 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-300 transition-all text-sm"
                  >
                    Minggu Sebelumnya
                  </button>
                  <button
                    onClick={() => setSelectedWeek(startOfWeek(new Date(), { weekStartsOn: 1 }))}
                    className="bg-gray-200 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-300 transition-all text-sm"
                  >
                    Minggu Ini
                  </button>
                  <button
                    onClick={() => setSelectedWeek(addDays(selectedWeek, 7))}
                    className="bg-gray-200 text-gray-700 px-3 py-1 rounded-md hover:bg-gray-300 transition-all text-sm"
                  >
                    Minggu Berikutnya
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Waktu
                      </th>
                      {weekDays.map((weekDay) => (
                        <th 
                          key={weekDay.day} 
                          scope="col" 
                          className={`px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider ${
                            isSameDay(weekDay.date, new Date()) ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div>{weekDay.day}</div>
                          <div>{weekDay.formattedDate}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {TIME_SLOTS.map((time) => (
                      <tr key={time}>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{time}</div>
                        </td>
                        {weekDays.map((weekDay) => {
                          const isAvailable = isSlotAvailable(weekDay.day, time);
                          const isBooked = isSlotBooked(weekDay.date, time);
                          const patientName = getBookedPatient(weekDay.date, time);
                          
                          let cellClass = 'px-3 py-2 text-center';
                          if (isSameDay(weekDay.date, new Date())) {
                            cellClass += ' bg-blue-50';
                          }
                          
                          return (
                            <td key={weekDay.day} className={cellClass}>
                              {isAvailable ? (
                                isBooked ? (
                                  <div className="text-xs bg-orange-100 text-orange-800 rounded px-2 py-1">
                                    {patientName}
                                  </div>
                                ) : (
                                  <div className="text-xs bg-green-100 text-green-800 rounded px-2 py-1">
                                    Tersedia
                                  </div>
                                )
                              ) : (
                                <div className="text-xs text-gray-400">-</div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
