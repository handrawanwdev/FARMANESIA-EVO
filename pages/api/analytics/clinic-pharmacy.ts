import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prisma';
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfDay, endOfDay } from 'date-fns';

// Mock data untuk simulasi
const mockSummaryData = {
  totalPatients: 342,
  totalPrescriptions: 287,
  totalRevenue: 35750000,
  avgPrescriptionValue: 124600,
  conversionRate: 83.9, // Persentase rekam medis yang menghasilkan resep
  avgProcessingTime: 17, // Menit
};

const mockTimelineData = [
  { date: subDays(new Date(), 6).toISOString(), medicalRecords: 15, prescriptions: 12, invoices: 12 },
  { date: subDays(new Date(), 5).toISOString(), medicalRecords: 18, prescriptions: 15, invoices: 14 },
  { date: subDays(new Date(), 4).toISOString(), medicalRecords: 12, prescriptions: 10, invoices: 10 },
  { date: subDays(new Date(), 3).toISOString(), medicalRecords: 21, prescriptions: 19, invoices: 18 },
  { date: subDays(new Date(), 2).toISOString(), medicalRecords: 16, prescriptions: 14, invoices: 14 },
  { date: subDays(new Date(), 1).toISOString(), medicalRecords: 19, prescriptions: 15, invoices: 15 },
  { date: new Date().toISOString(), medicalRecords: 11, prescriptions: 9, invoices: 8 }
];

const mockDiagnosisData = [
  { name: 'ISPA', count: 42, percentage: 14.6 },
  { name: 'Hipertensi', count: 38, percentage: 13.2 },
  { name: 'Diabetes', count: 31, percentage: 10.8 },
  { name: 'Gastritis', count: 27, percentage: 9.4 },
  { name: 'Dermatitis', count: 23, percentage: 8.0 },
  { name: 'Lainnya', count: 126, percentage: 44.0 }
];

const mockRevenueCategoryData = [
  { name: 'Antibiotik', value: 42 },
  { name: 'Analgesik', value: 18 },
  { name: 'Antihipertensi', value: 15 },
  { name: 'Antidiabetes', value: 10 },
  { name: 'Suplemen', value: 8 },
  { name: 'Lainnya', value: 7 }
];

const mockMonthlyTrendData = [
  { month: 'Jan', medicalRecords: 95, prescriptions: 78 },
  { month: 'Feb', medicalRecords: 102, prescriptions: 87 },
  { month: 'Mar', medicalRecords: 118, prescriptions: 96 },
  { month: 'Apr', medicalRecords: 125, prescriptions: 107 },
  { month: 'Mei', medicalRecords: 132, prescriptions: 112 }
];

const mockPrescriptionStatusData = [
  { name: 'Selesai', value: 240 },
  { name: 'Dalam Proses', value: 35 },
  { name: 'Dibatalkan', value: 12 }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Hanya method GET yang diizinkan
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Cek autentikasi
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Cek role yang diizinkan
  const allowedRoles = ['ADMIN', 'MANAGER', 'DOCTOR', 'PHARMACIST'];
  if (!allowedRoles.includes(session.user?.role as string)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  // Dapatkan parameter filter periode
  const { period = '7days' } = req.query;
  
  try {
    // Tentukan date range berdasarkan filter
    const dateRange = getDateRangeFromPeriod(period as string);
    
    // Dapatkan data analytics dari database berdasarkan date range
    const summaryData = await getSummaryData(dateRange);
    const timelineData = await getTimelineData(dateRange);
    const diagnosisData = await getDiagnosisData(dateRange);
    const revenueCategoryData = await getRevenueCategoryData(dateRange);
    const monthlyTrendData = await getMonthlyTrendData();
    const prescriptionStatusData = await getPrescriptionStatusData(dateRange);

    // Kirim respons dengan data analitik
    return res.status(200).json({
      summaryData,
      timelineData,
      diagnosisData,
      revenueCategoryData,
      monthlyTrendData,
      prescriptionStatusData,
      isLive: true
    });
  } catch (error) {
    console.error('Analytics data error:', error);
    
    // Fallback ke mock data jika terjadi error
    return res.status(200).json({
      summaryData: mockSummaryData,
      timelineData: mockTimelineData,
      diagnosisData: mockDiagnosisData,
      revenueCategoryData: mockRevenueCategoryData,
      monthlyTrendData: mockMonthlyTrendData,
      prescriptionStatusData: mockPrescriptionStatusData,
      isLive: false
    });
  }
}

// Fungsi untuk menentukan rentang tanggal berdasarkan filter periode
function getDateRangeFromPeriod(period: string) {
  const now = new Date();
  let startDate, endDate;
  
  switch (period) {
    case 'today':
      startDate = startOfDay(now);
      endDate = endOfDay(now);
      break;
    case '7days':
      startDate = subDays(now, 6);
      endDate = now;
      break;
    case '30days':
      startDate = subDays(now, 29);
      endDate = now;
      break;
    case 'thisMonth':
      startDate = startOfMonth(now);
      endDate = endOfMonth(now);
      break;
    case '3months':
      startDate = subMonths(now, 3);
      endDate = now;
      break;
    default:
      startDate = subDays(now, 6);
      endDate = now;
  }
  
  return { startDate, endDate };
}

// Fungsi untuk mendapatkan data ringkasan
async function getSummaryData(dateRange: { startDate: Date, endDate: Date }) {
  try {
    // Total pasien dengan rekam medis dalam periode
    const totalPatients = await prisma.medicalRecord.count({
      where: {
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate
        }
      },
      distinct: ['patientId']
    });
    
    // Total resep dalam periode
    const totalPrescriptions = await prisma.prescription.count({
      where: {
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate
        }
      }
    });
    
    // Total pendapatan dari invoice dalam periode
    const revenueResult = await prisma.invoice.aggregate({
      where: {
        status: 'PAID',
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate
        }
      },
      _sum: {
        grandTotal: true
      }
    });
    const totalRevenue = revenueResult._sum.grandTotal || 0;
    
    // Rata-rata nilai resep
    const avgPrescriptionValue = totalPrescriptions > 0 ? totalRevenue / totalPrescriptions : 0;
    
    // Tingkat konversi rekam medis ke resep
    // Hitung jumlah rekam medis dalam periode
    const medicalRecordsCount = await prisma.medicalRecord.count({
      where: {
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate
        }
      }
    });
    
    const conversionRate = medicalRecordsCount > 0
      ? (totalPrescriptions / medicalRecordsCount) * 100
      : 0;
    
    // Rata-rata waktu peracikan
    // Hitung waktu antara start processing dan completed
    const completedPrescriptions = await prisma.prescription.findMany({
      where: {
        status: 'COMPLETED',
        startedAt: {
          not: null
        },
        completedAt: {
          not: null
        },
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate
        }
      },
      select: {
        startedAt: true,
        completedAt: true
      }
    });
    
    // Hitung rata-rata waktu dalam menit
    let totalProcessingMinutes = 0;
    completedPrescriptions.forEach(prescription => {
      if (prescription.startedAt && prescription.completedAt) {
        const startTime = new Date(prescription.startedAt).getTime();
        const endTime = new Date(prescription.completedAt).getTime();
        const diffMinutes = (endTime - startTime) / (1000 * 60);
        totalProcessingMinutes += diffMinutes;
      }
    });
    
    const avgProcessingTime = completedPrescriptions.length > 0
      ? Math.round(totalProcessingMinutes / completedPrescriptions.length)
      : 0;
    
    return {
      totalPatients,
      totalPrescriptions,
      totalRevenue,
      avgPrescriptionValue,
      conversionRate: Math.round(conversionRate * 10) / 10, // 1 desimal
      avgProcessingTime
    };
  } catch (error) {
    console.error('Error getting summary data:', error);
    throw error;
  }
}

// Fungsi untuk mendapatkan data timeline
async function getTimelineData(dateRange: { startDate: Date, endDate: Date }) {
  try {
    // Dapatkan jumlah rekam medis, resep, dan invoice per hari
    const days = Math.floor((dateRange.endDate.getTime() - dateRange.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const result = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date(dateRange.startDate);
      date.setDate(date.getDate() + i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);
      
      // Hitung rekam medis untuk hari itu
      const medicalRecords = await prisma.medicalRecord.count({
        where: {
          createdAt: {
            gte: dayStart,
            lte: dayEnd
          }
        }
      });
      
      // Hitung resep untuk hari itu
      const prescriptions = await prisma.prescription.count({
        where: {
          createdAt: {
            gte: dayStart,
            lte: dayEnd
          }
        }
      });
      
      // Hitung invoice untuk hari itu
      const invoices = await prisma.invoice.count({
        where: {
          createdAt: {
            gte: dayStart,
            lte: dayEnd
          }
        }
      });
      
      result.push({
        date: date.toISOString(),
        medicalRecords,
        prescriptions,
        invoices
      });
    }
    
    return result;
  } catch (error) {
    console.error('Error getting timeline data:', error);
    throw error;
  }
}

// Fungsi untuk mendapatkan data distribusi diagnosis
async function getDiagnosisData(dateRange: { startDate: Date, endDate: Date }) {
  try {
    // Dapatkan jumlah diagnosis per jenis
    const diagnosisCounts = await prisma.diagnosis.groupBy({
      by: ['name'],
      where: {
        medicalRecord: {
          createdAt: {
            gte: dateRange.startDate,
            lte: dateRange.endDate
          }
        }
      },
      _count: {
        _all: true
      },
      orderBy: {
        _count: {
          _all: 'desc'
        }
      },
      take: 5 // Ambil 5 diagnosis teratas
    });
    
    // Hitung total diagnosis untuk persentase
    const totalDiagnosis = await prisma.diagnosis.count({
      where: {
        medicalRecord: {
          createdAt: {
            gte: dateRange.startDate,
            lte: dateRange.endDate
          }
        }
      }
    });
    
    // Hitung jumlah diagnosis lainnya
    const topDiagnosisCount = diagnosisCounts.reduce((sum, item) => sum + item._count._all, 0);
    const otherCount = totalDiagnosis - topDiagnosisCount;
    
    // Format data dengan persentase
    const result = diagnosisCounts.map(item => ({
      name: item.name,
      count: item._count._all,
      percentage: totalDiagnosis > 0 ? Math.round((item._count._all / totalDiagnosis) * 1000) / 10 : 0
    }));
    
    // Tambahkan kategori "Lainnya"
    if (otherCount > 0) {
      result.push({
        name: 'Lainnya',
        count: otherCount,
        percentage: totalDiagnosis > 0 ? Math.round((otherCount / totalDiagnosis) * 1000) / 10 : 0
      });
    }
    
    return result;
  } catch (error) {
    console.error('Error getting diagnosis data:', error);
    throw error;
  }
}

// Fungsi untuk mendapatkan data pendapatan berdasarkan kategori obat
async function getRevenueCategoryData(dateRange: { startDate: Date, endDate: Date }) {
  try {
    // Dapatkan total pendapatan per kategori obat
    const categoryRevenue = await prisma.invoiceItem.groupBy({
      by: ['drugCategory'],
      where: {
        invoice: {
          status: 'PAID',
          createdAt: {
            gte: dateRange.startDate,
            lte: dateRange.endDate
          }
        }
      },
      _sum: {
        subtotal: true
      }
    });
    
    // Hitung total keseluruhan untuk persentase
    const totalRevenue = categoryRevenue.reduce((sum, item) => sum + (item._sum.subtotal || 0), 0);
    
    // Format data untuk pie chart
    const result = categoryRevenue.map(item => ({
      name: item.drugCategory || 'Lainnya',
      value: totalRevenue > 0 ? Math.round((item._sum.subtotal || 0) / totalRevenue * 100) : 0
    }));
    
    return result;
  } catch (error) {
    console.error('Error getting revenue category data:', error);
    throw error;
  }
}

// Fungsi untuk mendapatkan data tren bulanan
async function getMonthlyTrendData() {
  try {
    // Ambil data 5 bulan terakhir
    const now = new Date();
    const result = [];
    
    for (let i = 4; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);
      
      // Jumlah rekam medis
      const medicalRecords = await prisma.medicalRecord.count({
        where: {
          createdAt: {
            gte: monthStart,
            lte: monthEnd
          }
        }
      });
      
      // Jumlah resep
      const prescriptions = await prisma.prescription.count({
        where: {
          createdAt: {
            gte: monthStart,
            lte: monthEnd
          }
        }
      });
      
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      
      result.push({
        month: monthNames[date.getMonth()],
        medicalRecords,
        prescriptions
      });
    }
    
    return result;
  } catch (error) {
    console.error('Error getting monthly trend data:', error);
    throw error;
  }
}

// Fungsi untuk mendapatkan data distribusi status resep
async function getPrescriptionStatusData(dateRange: { startDate: Date, endDate: Date }) {
  try {
    // Jumlah resep dengan status COMPLETED
    const completedCount = await prisma.prescription.count({
      where: {
        status: 'COMPLETED',
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate
        }
      }
    });
    
    // Jumlah resep dengan status IN_PROGRESS atau PENDING
    const inProgressCount = await prisma.prescription.count({
      where: {
        status: { in: ['IN_PROGRESS', 'PENDING'] },
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate
        }
      }
    });
    
    // Jumlah resep dengan status CANCELLED
    const cancelledCount = await prisma.prescription.count({
      where: {
        status: 'CANCELLED',
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate
        }
      }
    });
    
    return [
      { name: 'Selesai', value: completedCount },
      { name: 'Dalam Proses', value: inProgressCount },
      { name: 'Dibatalkan', value: cancelledCount }
    ];
  } catch (error) {
    console.error('Error getting prescription status data:', error);
    throw error;
  }
}
