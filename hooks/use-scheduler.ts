import { BASE_URL } from "@/lib/constants";
import fetcher from "@/lib/fetcher";
import { TypeAppoimentStaff, TypeScheduleStaff } from "@/types/staff";
import useSWR, { mutate } from "swr";
import { toastAlert } from '@/components/common/alerts'
import { v4 as uuidv4 } from 'uuid';

// Mock data storage for development
let mockSchedules: TypeAppoimentStaff[] = [
  {
    id: "sch-001",
    title: "Shift Pagi",
    startTime: "2025-04-12T07:00:00.000Z",
    endTime: "2025-04-12T13:00:00.000Z",
    className: "hms-time-green",
    staff_id: "staff-001",
    editable: true,
    doctor_id: null,
    full_name: "Budi Santoso",
    image_id: "https://randomuser.me/api/portraits/men/32.jpg",
    employessId: "emp-001",
    createdAt: "2025-04-11T10:00:00.000Z",
    updatedAt: "2025-04-11T10:00:00.000Z"
  },
  {
    id: "sch-002",
    title: "Shift Siang",
    startTime: "2025-04-12T13:00:00.000Z",
    endTime: "2025-04-12T19:00:00.000Z",
    className: "hms-time-blue",
    staff_id: "staff-002",
    editable: true,
    doctor_id: null,
    full_name: "Siti Nurhaliza",
    image_id: "https://randomuser.me/api/portraits/women/44.jpg",
    employessId: "emp-002",
    createdAt: "2025-04-11T11:00:00.000Z",
    updatedAt: "2025-04-11T11:00:00.000Z"
  }
];

// Mock fetcher for development
const mockFetcher = async (url: string) => {
  console.log(`[Mock API] GET request to: ${url}`);
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return mockSchedules;
};

const useScheduler = () => {
  // Use mock fetcher instead of real fetcher for development
  const { data, isLoading, mutate: localMutate } = useSWR<TypeAppoimentStaff[]>(
    'mock-schedules',
    mockFetcher,
    {
      fallbackData: mockSchedules,
      revalidateOnFocus: false
    }
  );

  const sortOrders = (sortBy: 'createdAt' | 'updatedAt') => {
    if (data) {
      return data.slice().sort((a: { createdAt: string | number | Date; updatedAt: string | number | Date; }, b: { createdAt: string | number | Date; updatedAt: string | number | Date; }) => {
        const dateA = sortBy === 'createdAt' ? new Date(a.createdAt) : new Date(a.updatedAt);
        const dateB = sortBy === 'createdAt' ? new Date(b.createdAt) : new Date(b.updatedAt);
        return dateB.getTime() - dateA.getTime();
      });
    }
    return [];
  };
  
  const refresh = () => localMutate();
  
  const createScheduler = async (id: string, scheduleData: TypeScheduleStaff) => {
    try {
      console.log(`[Mock API] Creating schedule for staff ID: ${id}`, scheduleData);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Create a new schedule with the provided data
      const newSchedule: TypeAppoimentStaff = {
        id: uuidv4(),
        title: scheduleData.title || 'New Schedule',
        startTime: scheduleData.startTime,
        endTime: scheduleData.endTime,
        className: scheduleData.className || 'hms-time-green',
        staff_id: id,
        editable: true,
        doctor_id: null,
        full_name: scheduleData.title || 'Staff Member',
        image_id: "https://randomuser.me/api/portraits/lego/1.jpg",
        employessId: id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // Add to mock data
      mockSchedules = [...mockSchedules, newSchedule];
      
      // Update the local data
      refresh();
      toastAlert('Berhasil menambahkan jadwal', 'success');
      
      return newSchedule;
    } catch (error) {
      console.error('[Mock API] Error creating schedule:', error);
      toastAlert('Gagal menambahkan jadwal', 'error');
      throw error;
    }
  }

  const getScheduleById = async (id: string) => {
    console.log(`[Mock API] Getting schedules for staff ID: ${id}`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Filter mock schedules by staff_id
    const staffSchedules = mockSchedules.filter(schedule => schedule.staff_id === id);
    return staffSchedules;
  }

  return {
    data: sortOrders('updatedAt'), 
    isLoading,
    createScheduler,
    getScheduleById,
    refresh
  }
}

export default useScheduler;