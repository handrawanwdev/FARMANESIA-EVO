import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from "next-auth/next";
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Define types
interface PatientVisitStat {
  month: string;
  count: number;
}

interface PolyclinicStat {
  name: string;
  count: number;
  percentage: number;
}

interface DiagnosisStat {
  name: string;
  count: number;
  code?: string;
}

interface AgeGroupStat {
  group: string;
  count: number;
}

interface GenderStat {
  gender: string;
  count: number;
  percentage: number;
}

interface DashboardData {
  totalPatients: number;
  totalVisitsCurrentMonth: number;
  totalDoctors: number;
  recentVisits: {
    date: string;
    count: number;
    previousPeriod: number;
    changePercentage: number;
  };
  patientVisits: PatientVisitStat[];
  polyclinicDistribution: PolyclinicStat[];
  topDiagnoses: DiagnosisStat[];
  ageGroupDistribution: AgeGroupStat[];
  genderDistribution: GenderStat[];
}

// Mock dashboard data
const mockDashboardData: DashboardData = {
  totalPatients: 1450,
  totalVisitsCurrentMonth: 318,
  totalDoctors: 12,
  recentVisits: {
    date: new Date().toISOString().split('T')[0], // Today's date
    count: 28,
    previousPeriod: 24,
    changePercentage: 16.67
  },
  patientVisits: [
    { month: 'Jan', count: 220 },
    { month: 'Feb', count: 240 },
    { month: 'Mar', count: 280 },
    { month: 'Apr', count: 250 },
    { month: 'Mei', count: 300 },
    { month: 'Jun', count: 318 }
  ],
  polyclinicDistribution: [
    { name: 'Umum', count: 145, percentage: 45 },
    { name: 'Gigi', count: 65, percentage: 20 },
    { name: 'Anak', count: 55, percentage: 17 },
    { name: 'Penyakit Dalam', count: 35, percentage: 11 },
    { name: 'Lainnya', count: 20, percentage: 7 }
  ],
  topDiagnoses: [
    { name: 'ISPA', count: 74, code: 'J06.9' },
    { name: 'Hipertensi', count: 53, code: 'I10' },
    { name: 'Diabetes Mellitus', count: 42, code: 'E11' },
    { name: 'Gastritis', count: 31, code: 'K29.7' },
    { name: 'Demam Tifoid', count: 22, code: 'A01.0' }
  ],
  ageGroupDistribution: [
    { group: '0-10', count: 120 },
    { group: '11-20', count: 145 },
    { group: '21-30', count: 215 },
    { group: '31-40', count: 310 },
    { group: '41-50', count: 280 },
    { group: '51-60', count: 210 },
    { group: '60+', count: 170 }
  ],
  genderDistribution: [
    { gender: 'Pria', count: 670, percentage: 46 },
    { gender: 'Wanita', count: 780, percentage: 54 }
  ]
};

// Simulating database fetch with possibility of failure
const getDashboardDataFromDatabase = async (): Promise<DashboardData | null> => {
  try {
    // Simulasi koneksi database - bisa diganti dengan koneksi Sequelize asli
    // Sekitar 70% waktu akan "berhasil" dan 30% akan "gagal" untuk testing
    const shouldSucceed = Math.random() > 0.3;
    
    // Simulasi delay database
    await new Promise(resolve => setTimeout(resolve, 800));
    
    if (!shouldSucceed) {
      // Simulasi kegagalan database
      throw new Error('Database connection error (simulated)');
    }
    
    // Pada implementasi sebenarnya, ini akan mengembalikan data dari Sequelize
    return mockDashboardData;
  } catch (error) {
    console.error('Error fetching dashboard data from database:', error);
    return null;
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Validasi metode HTTP
    if (req.method !== 'GET') {
      return res.status(405).json({ 
        success: false, 
        message: 'Method Not Allowed' 
      });
    }

    // Authentication biasanya diaktifkan di production
    // Pada pengembangan kita bisa skip untuk memudahkan testing
    // const session = await getServerSession(req, res, authOptions);
    // if (!session) {
    //   return res.status(401).json({ 
    //     success: false, 
    //     message: 'Unauthorized' 
    //   });
    // }

    // Implementasi pattern "coba database dulu, fallback ke mock data"
    // sesuai dengan pattern yang digunakan di modul Finance
    let dashboardData: DashboardData | null = null;
    let isFromMock = false;
    
    try {
      // Coba ambil data dari database
      dashboardData = await getDashboardDataFromDatabase();
      
      // Jika tidak berhasil, gunakan mock data
      if (!dashboardData) {
        dashboardData = mockDashboardData;
        isFromMock = true;
        console.log('Fallback to mock data for dashboard');
      }
    } catch (dbError) {
      // Jika terjadi error, gunakan mock data
      console.error('Error getting data from database, falling back to mock:', dbError);
      dashboardData = mockDashboardData;
      isFromMock = true;
    }

    // Kembalikan respons
    return res.status(200).json({
      success: true,
      data: dashboardData,
      isFromMock,
      message: 'Dashboard data berhasil dimuat'
    });

  } catch (error) {
    console.error('Error in dashboard API:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal Server Error',
      error: String(error) 
    });
  }
}
