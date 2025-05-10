import axios from 'axios';
import { useSharedScheduleStore } from '@/services/sharedScheduleService';

// Interfaces
export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  imageUrl?: string;
  phone?: string;
  email?: string;
}

export interface Schedule {
  id: string;
  doctorId: string;
  day: number; // 0-6 (Sunday-Saturday)
  startTime: string;
  endTime: string;
  maxPatients: number;
  location: string;
  isAvailable: boolean;
}

// Mock data yang sama dengan yang ada di settings/schedules dan schedule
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

/**
 * Mengambil data dokter dari API atau shared schedule store
 * Dengan fallback ke mock data jika terjadi error
 */
export const getDoctors = async (): Promise<{
  data: Doctor[];
  isFromMock: boolean;
  success: boolean;
}> => {
  try {
    // Coba ambil data dari API
    const response = await axios.get('/api/doctors', { timeout: 5000 });
    
    if (response.data && response.data.success) {
      return {
        data: response.data.data,
        isFromMock: false,
        success: true
      };
    }
    
    throw new Error('Failed to fetch doctors from API');
  } catch (error) {
    console.error('Error fetching doctors, falling back to mock data:', error);
    
    // Coba ambil dari shared schedule store
    try {
      const scheduleStore = useSharedScheduleStore.getState();
      if (scheduleStore && scheduleStore.staffMembers) {
        // Map staff dengan role 'apoteker' atau 'dokter' ke format Doctor
        const doctorsFromStore = scheduleStore.staffMembers
          .filter(staff => ['apoteker', 'dokter'].includes(staff.role))
          .map(staff => ({
            id: `d${staff.id}`,
            name: staff.name,
            specialty: staff.role === 'apoteker' ? 'Apoteker' : 'Dokter Umum',
            phone: '08xxxxxxxxxx',
            email: `${staff.name.toLowerCase().replace(' ', '.')}@farmanesia.com`
          }));
        
        if (doctorsFromStore.length > 0) {
          return {
            data: doctorsFromStore,
            isFromMock: true,
            success: true
          };
        }
      }
    } catch (storeError) {
      console.error('Error accessing shared schedule store:', storeError);
    }
    
    // Fallback ke mock data yang sudah disiapkan
    return {
      data: mockDoctors,
      isFromMock: true,
      success: true
    };
  }
};

/**
 * Mengambil jadwal dokter dari API atau shared schedule store
 * Dengan fallback ke mock data jika terjadi error
 */
export const getDoctorSchedules = async (): Promise<{
  data: Schedule[];
  isFromMock: boolean;
  success: boolean;
}> => {
  try {
    // Coba ambil data dari API
    const response = await axios.get('/api/doctors/schedules', { timeout: 5000 });
    
    if (response.data && response.data.success) {
      return {
        data: response.data.data,
        isFromMock: false,
        success: true
      };
    }
    
    throw new Error('Failed to fetch doctor schedules from API');
  } catch (error) {
    console.error('Error fetching doctor schedules, falling back to shared store:', error);
    
    // Coba ambil dari shared schedule store
    try {
      const scheduleStore = useSharedScheduleStore.getState();
      if (scheduleStore && scheduleStore.scheduleTemplates) {
        // Ubah format schedule templates ke format Schedule
        const schedulesFromStore = scheduleStore.scheduleTemplates
          .filter(template => template.staffRole === 'apoteker' || template.staffRole === 'dokter')
          .flatMap((template, index) => {
            // Map setiap template ke satu atau lebih Schedule berdasarkan daysOfWeek
            return template.daysOfWeek.map((day, dayIndex) => ({
              id: `s${index + 1}-${dayIndex + 1}`,
              doctorId: `d${template.staffAssigned ? template.staffAssigned[0]?.replace(/[^0-9]/g, '') || '1' : '1'}`,
              day: day,
              startTime: template.startTime,
              endTime: template.endTime,
              maxPatients: 10 + Math.floor(Math.random() * 10), // Random antara 10-19
              location: template.branch || 'Ruang Konsultasi',
              isAvailable: true
            }));
          });
        
        if (schedulesFromStore.length > 0) {
          return {
            data: schedulesFromStore,
            isFromMock: true,
            success: true
          };
        }
      }
    } catch (storeError) {
      console.error('Error accessing shared schedule store:', storeError);
    }
    
    // Fallback ke mock data yang sudah disiapkan
    return {
      data: mockSchedules,
      isFromMock: true,
      success: true
    };
  }
};

/**
 * Memformat jadwal dokter untuk tampilan di UI
 */
export const formatDayName = (day: number): string => {
  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return dayNames[day];
};

export const getDayColorClass = (day: number): string => {
  if (day === 0 || day === 6) {
    return 'text-red-500'; // Weekend
  }
  return 'text-gray-700'; // Weekday
};

/**
 * Menggabungkan data dokter dan jadwal untuk tampilan di UI
 */
export const getFormattedDoctorSchedules = async (): Promise<{
  data: any[];
  isFromMock: boolean;
  success: boolean;
}> => {
  try {
    const doctorsResult = await getDoctors();
    const schedulesResult = await getDoctorSchedules();
    
    if (doctorsResult.success && schedulesResult.success) {
      const doctors = doctorsResult.data;
      const schedules = schedulesResult.data;
      
      // Gabungkan data dokter dengan jadwal mereka
      const formattedData = doctors.map(doctor => {
        const doctorSchedules = schedules.filter(schedule => schedule.doctorId === doctor.id);
        
        return {
          ...doctor,
          schedules: doctorSchedules.map(schedule => ({
            ...schedule,
            dayName: formatDayName(schedule.day),
            dayColorClass: getDayColorClass(schedule.day)
          }))
        };
      });
      
      return {
        data: formattedData,
        isFromMock: doctorsResult.isFromMock || schedulesResult.isFromMock,
        success: true
      };
    }
    
    throw new Error('Failed to fetch or format doctor schedules');
  } catch (error) {
    console.error('Error formatting doctor schedules:', error);
    
    // Fallback ke data yang sudah diformat secara manual
    const formattedMockData = mockDoctors.map(doctor => {
      const doctorSchedules = mockSchedules.filter(schedule => schedule.doctorId === doctor.id);
      
      return {
        ...doctor,
        schedules: doctorSchedules.map(schedule => ({
          ...schedule,
          dayName: formatDayName(schedule.day),
          dayColorClass: getDayColorClass(schedule.day)
        }))
      };
    });
    
    return {
      data: formattedMockData,
      isFromMock: true,
      success: true
    };
  }
};
