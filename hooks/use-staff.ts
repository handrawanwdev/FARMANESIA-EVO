import { BASE_URL } from "@/lib/constants";
import fetcher from "@/lib/fetcher";
import { RetriveStaff } from "@/types/staff";
import useSWR, { mutate } from "swr";

export type Staff = RetriveStaff & {
  status: 'active' | 'inactive' | 'on_leave';
  role: string;
  phone: string;
  email: string;
  image_id: string;
  first_name: string;
  last_name: string;
  id: string;
  active_status: boolean;
};
import { toastAlert } from '@/components/common/alerts';
import { z } from "zod";
import { ApiResponse, handleApiResponse, safeAsync } from "@/lib/api-utils";
import { v4 as uuidv4 } from 'uuid';

type RetriveStaff = z.infer<typeof RetriveStaff>

// Mock staff data for development
const mockStaffData: Staff[] = [
  {
    id: "staff-001",
    first_name: "Budi",
    last_name: "Santoso",
    email: "budi.santoso@farmax.co.id",
    role: "Apoteker",
    status: 'active',
    phone: "+6281234567890",
    staff_data: {
      id: "staff-001",
      position: "Apoteker",
      branch: "Cabang Utama",
      specialist: "Farmasi Klinis"
    },
    image_id: "https://randomuser.me/api/portraits/men/32.jpg",
    active_status: true,
    created_at: "2024-10-15T08:30:00.000Z",
    updated_at: "2025-01-20T14:45:00.000Z"
  },
  {
    id: "staff-002",
    first_name: "Siti",
    last_name: "Nurhaliza",
    email: "siti.nurhaliza@farmax.co.id",
    role: "Asisten Apoteker",
    status: 'active',
    phone: "+6281234567891",
    staff_data: {
      id: "staff-002",
      position: "Asisten Apoteker",
      branch: "Cabang Utama",
      specialist: "Farmasi Rumah Sakit"
    },
    image_id: "https://randomuser.me/api/portraits/women/44.jpg",
    active_status: true,
    created_at: "2024-11-05T09:15:00.000Z",
    updated_at: "2025-02-10T11:30:00.000Z"
  },
  {
    id: "staff-003",
    first_name: "Ahmad",
    last_name: "Dhani",
    email: "ahmad.dhani@farmax.co.id",
    role: "Kasir",
    status: 'active',
    phone: "+6281234567892",
    staff_data: {
      id: "staff-003",
      position: "Kasir",
      branch: "Cabang Kemang",
      specialist: ""
    },
    image_id: "https://randomuser.me/api/portraits/men/45.jpg",
    active_status: true,
    created_at: "2024-12-01T10:45:00.000Z",
    updated_at: "2025-03-15T16:20:00.000Z"
  },
  {
    id: "staff-004",
    first_name: "Dewi",
    last_name: "Lestari",
    email: "dewi.lestari@farmax.co.id",
    role: "Apoteker",
    status: 'on_leave',
    phone: "+6281234567893",
    staff_data: {
      id: "staff-004",
      position: "Apoteker",
      branch: "Cabang Senayan",
      specialist: "Farmasi Industri"
    },
    image_id: "https://randomuser.me/api/portraits/women/28.jpg",
    active_status: true,
    created_at: "2025-01-10T08:00:00.000Z",
    updated_at: "2025-04-01T13:10:00.000Z"
  },
  {
    id: "staff-005",
    first_name: "Raden",
    last_name: "Wijaya",
    email: "raden.wijaya@farmax.co.id",
    role: "Asisten Apoteker",
    status: 'inactive',
    phone: "+6281234567894",
    staff_data: {
      id: "staff-005",
      position: "Asisten Apoteker",
      branch: "Cabang Kemang",
      specialist: "Farmasi Komunitas"
    },
    image_id: "https://randomuser.me/api/portraits/men/22.jpg",
    active_status: true,
    created_at: "2025-02-15T11:30:00.000Z",
    updated_at: "2025-03-25T09:45:00.000Z"
  },
  {
    id: "staff-006",
    first_name: "Kartini",
    last_name: "Putri",
    email: "kartini.putri@farmax.co.id",
    role: "Admin",
    status: 'active',
    phone: "+6281234567895",
    staff_data: {
      id: "staff-006",
      position: "Admin",
      branch: "Cabang Utama",
      specialist: ""
    },
    image_id: "https://randomuser.me/api/portraits/women/56.jpg",
    active_status: true,
    created_at: "2025-01-25T14:20:00.000Z",
    updated_at: "2025-04-05T10:35:00.000Z"
  },
  {
    id: "staff-007",
    first_name: "Joko",
    last_name: "Widodo",
    email: "joko.widodo@farmax.co.id",
    staff_data: {
      id: "staff-007",
      position: "Manager",
      branch: "Cabang Utama",
      specialist: "Manajemen Farmasi"
    },
    image_id: "https://randomuser.me/api/portraits/men/67.jpg",
    active_status: true,
    created_at: "2024-09-20T09:10:00.000Z",
    updated_at: "2025-02-28T15:50:00.000Z"
  },
  {
    id: "staff-008",
    first_name: "Megawati",
    last_name: "Soekarno",
    email: "megawati.soekarno@farmax.co.id",
    staff_data: {
      id: "staff-008",
      position: "Apoteker",
      branch: "Cabang Kelapa Gading",
      specialist: "Farmasi Klinis"
    },
    image_id: "https://randomuser.me/api/portraits/women/71.jpg",
    active_status: true,
    created_at: "2025-02-01T08:40:00.000Z",
    updated_at: "2025-04-10T13:25:00.000Z"
  },
  {
    id: "staff-009",
    first_name: "Agus",
    last_name: "Yudhoyono",
    email: "agus.yudhoyono@farmax.co.id",
    staff_data: {
      id: "staff-009",
      position: "Kurir",
      branch: "Cabang Senayan",
      specialist: ""
    },
    image_id: "https://randomuser.me/api/portraits/men/92.jpg",
    active_status: true,
    created_at: "2025-03-10T10:15:00.000Z",
    updated_at: "2025-04-08T11:40:00.000Z"
  },
  {
    id: "staff-010",
    first_name: "Ratna",
    last_name: "Sari",
    email: "ratna.sari@farmax.co.id",
    staff_data: {
      id: "staff-010",
      position: "Asisten Apoteker",
      branch: "Cabang Kelapa Gading",
      specialist: "Farmasi Rumah Sakit"
    },
    image_id: "https://randomuser.me/api/portraits/women/36.jpg",
    active_status: true,
    created_at: "2025-01-15T13:20:00.000Z",
    updated_at: "2025-03-30T16:10:00.000Z"
  }
];

// Mock fetcher for development
const mockStaffFetcher = async (url: string) => {
  console.log(`[Mock Staff API] GET request to: ${url}`);
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockStaffData;
};

const useStaff = () => {
  // Use mock data instead of real API
  const { data: staff = mockStaffData, error, mutate } = useSWR<Staff[]>(
    'mock-staff-data',
    mockStaffFetcher as any,
    {
      revalidateOnFocus: false,
      fallbackData: mockStaffData as any,
    }
  ) as { data: Staff[], error: any, mutate: any };

  const refresh = () => mutate();

  const getStaffId = async (slug: string): Promise<ApiResponse<any>> => {
    try {
      console.log(`[Mock Staff API] Getting staff with ID: ${slug}`);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const staff = mockStaffData.find(s => s.id === slug);
      
      if (staff) {
        return { data: staff, error: null, success: true, status: 200 };
      } else {
        return { data: null, error: 'Staff not found', success: false, status: 404 };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch staff';
      return { data: null, error: errorMessage, success: false, status: 500 };
    }
  }

  const createStaff = async (formData: FormData): Promise<ApiResponse<any>> => {
    try {
      console.log('[Mock Staff API] Creating new staff', formData);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Create a new staff from the FormData
      const newStaff: Staff = {
        id: `staff-${uuidv4().substring(0, 8)}`,
        first_name: formData.get('first_name')?.toString() || 'New',
        last_name: formData.get('last_name')?.toString() || 'Staff',
        email: formData.get('email')?.toString() || 'new.staff@farmax.co.id',
        role: formData.get('role')?.toString() || 'Staff',
        status: formData.get('status')?.toString() || 'active',
        phone: formData.get('phone')?.toString() || '+6281234567890',
        staff_data: {
          id: `staff-${uuidv4().substring(0, 8)}`,
          position: formData.get('position')?.toString() || 'Staff',
          branch: formData.get('branch')?.toString() || 'Cabang Utama',
          specialist: formData.get('specialist')?.toString() || ''
        },
        image_id: "https://randomuser.me/api/portraits/lego/1.jpg",
        active_status: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      // Add to our mock data
      mockStaffData.push(newStaff);
      
      // Update the local data
      refresh();
      toastAlert('Berhasil menambahkan staff', 'success');
      
      return { data: newStaff, error: null, success: true, status: 201 };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create staff';
      toastAlert('Gagal menambahkan staff', 'error');
      return { data: null, error: errorMessage, success: false, status: 500 };
    }
  }

  const archive = async (id: string): Promise<ApiResponse<any>> => {
    try {
      console.log(`[Mock Staff API] Archiving staff with ID: ${id}`);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Find the staff and mark as inactive
      const staffIndex = mockStaffData.findIndex(s => s.id === id);
      
      if (staffIndex !== -1) {
        mockStaffData[staffIndex].active_status = false;
        mockStaffData[staffIndex].updated_at = new Date().toISOString();
        
        // Update the local data
        refresh();
        toastAlert('Berhasil mengarsipkan staff', 'success');
        
        return { data: mockStaffData[staffIndex], error: null, success: true, status: 200 };
      } else {
        toastAlert('Gagal mengarsipkan staff', 'error');
        return { data: null, error: 'Staff not found', success: false, status: 404 };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to archive staff';
      toastAlert('Gagal mengarsipkan staff', 'error');
      return { data: null, error: errorMessage, success: false, status: 500 };
    }
  }

  return {
    staff,
    error,
    isLoading: !error && !staff,
    isError: !!error,
    mutate,
    getStaffId,
    createStaff,
    archive
  } as const;
}

export { Staff, useStaff };
export default useStaff;