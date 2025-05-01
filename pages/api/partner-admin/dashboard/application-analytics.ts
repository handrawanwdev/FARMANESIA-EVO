import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

const prisma = new PrismaClient();

// Mock data untuk fallback
const mockPartnerApplicationAnalytics = {
  applicationSummary: {
    totalApplications: 48,
    pendingReview: 12,
    approved: 28,
    rejected: 8,
    thisMonthApplications: 15,
    growthRate: 25.0
  },
  applicationByRegion: [
    { region: 'Jawa Barat', count: 12, percentage: 25.0 },
    { region: 'DKI Jakarta', count: 10, percentage: 20.8 },
    { region: 'Jawa Timur', count: 8, percentage: 16.7 },
    { region: 'Jawa Tengah', count: 6, percentage: 12.5 },
    { region: 'Sumatera Utara', count: 5, percentage: 10.4 },
    { region: 'Bali', count: 4, percentage: 8.3 },
    { region: 'Lainnya', count: 3, percentage: 6.3 }
  ],
  applicationByType: [
    { type: 'Apotek', count: 22, percentage: 45.8 },
    { type: 'Klinik', count: 13, percentage: 27.1 },
    { type: 'Rumah Sakit', count: 8, percentage: 16.7 },
    { type: 'Distributor', count: 5, percentage: 10.4 }
  ],
  applicationTrend: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    applications: [8, 10, 7, 12, 15],
    approvals: [5, 7, 6, 10, 11]
  },
  recentApplications: [
    { id: 'APP001', partnerName: 'Apotek Sehat Sentosa', type: 'Apotek', location: 'Bandung, Jawa Barat', applyDate: '2025-05-01', status: 'PENDING' },
    { id: 'APP002', partnerName: 'Klinik Utama Medika', type: 'Klinik', location: 'Jakarta Selatan, DKI Jakarta', applyDate: '2025-04-28', status: 'APPROVED' },
    { id: 'APP003', partnerName: 'RS Harapan Bunda', type: 'Rumah Sakit', location: 'Surabaya, Jawa Timur', applyDate: '2025-04-25', status: 'APPROVED' },
    { id: 'APP004', partnerName: 'PBF Sehat Sejahtera', type: 'Distributor', location: 'Semarang, Jawa Tengah', applyDate: '2025-04-22', status: 'REJECTED' },
    { id: 'APP005', partnerName: 'Apotek Familia', type: 'Apotek', location: 'Medan, Sumatera Utara', applyDate: '2025-04-20', status: 'PENDING' }
  ],
  topPerformingPartners: [
    { id: 'PTR001', partnerName: 'Apotek Sehat Sentosa', type: 'Apotek', joinDate: '2025-01-15', totalTransaction: 156, totalValue: 45780000 },
    { id: 'PTR002', partnerName: 'Klinik Utama Medika', type: 'Klinik', joinDate: '2025-02-05', totalTransaction: 89, totalValue: 32450000 },
    { id: 'PTR003', partnerName: 'RS Harapan Bunda', type: 'Rumah Sakit', joinDate: '2025-01-20', totalTransaction: 68, totalValue: 28970000 }
  ],
  isLive: false
};

async function getPartnerApplicationAnalyticsFromDatabase() {
  try {
    // Ambil data bulan saat ini
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
    const startOfPreviousMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfPreviousMonth = new Date(currentYear, currentMonth, 0);

    // Mendapatkan application summary
    const totalApplications = await prisma.partnerApplication.count();
    
    const pendingReview = await prisma.partnerApplication.count({
      where: { status: 'PENDING' }
    });
    
    const approved = await prisma.partnerApplication.count({
      where: { status: 'APPROVED' }
    });
    
    const rejected = await prisma.partnerApplication.count({
      where: { status: 'REJECTED' }
    });
    
    const thisMonthApplications = await prisma.partnerApplication.count({
      where: {
        applyDate: { gte: startOfCurrentMonth }
      }
    });
    
    const previousMonthApplications = await prisma.partnerApplication.count({
      where: {
        applyDate: { gte: startOfPreviousMonth, lt: startOfCurrentMonth }
      }
    });
    
    const growthRate = previousMonthApplications > 0 
      ? ((thisMonthApplications - previousMonthApplications) / previousMonthApplications) * 100 
      : 0;

    // Mendapatkan application by region
    const applicationByRegion = await prisma.partnerApplication.groupBy({
      by: ['region'],
      _count: true,
      orderBy: {
        _count: {
          region: 'desc'
        }
      }
    });
    
    const formattedRegionData = applicationByRegion.map(region => {
      return {
        region: region.region,
        count: region._count,
        percentage: totalApplications > 0 ? (region._count / totalApplications) * 100 : 0
      };
    });
    
    // Pisahkan region utama (6 terbanyak) dan sisanya sebagai "Lainnya"
    const topRegions = formattedRegionData.slice(0, 6);
    const otherRegions = formattedRegionData.slice(6);
    
    const otherRegionsCount = otherRegions.reduce((total, region) => total + region.count, 0);
    const otherRegionsPercentage = totalApplications > 0 ? (otherRegionsCount / totalApplications) * 100 : 0;
    
    if (otherRegionsCount > 0) {
      topRegions.push({
        region: 'Lainnya',
        count: otherRegionsCount,
        percentage: otherRegionsPercentage
      });
    }

    // Mendapatkan application by type
    const applicationByType = await prisma.partnerApplication.groupBy({
      by: ['partnerType'],
      _count: true,
      orderBy: {
        _count: {
          partnerType: 'desc'
        }
      }
    });
    
    const formattedTypeData = applicationByType.map(type => {
      return {
        type: type.partnerType,
        count: type._count,
        percentage: totalApplications > 0 ? (type._count / totalApplications) * 100 : 0
      };
    });

    // Mendapatkan application trend (5 bulan terakhir)
    const months = Array.from({ length: 5 }, (_, i) => {
      const monthIndex = currentDate.getMonth() - 4 + i;
      // Mengatasi month index negative (tahun sebelumnya)
      return monthIndex < 0 ? { month: monthIndex + 12, year: currentYear - 1 } : { month: monthIndex, year: currentYear };
    });
    
    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const applicationTrend = {
      labels: [],
      applications: [],
      approvals: []
    };
    
    for (const { month, year } of months) {
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      
      const monthlyApplications = await prisma.partnerApplication.count({
        where: {
          applyDate: {
            gte: startDate,
            lte: endDate
          }
        }
      });
      
      const monthlyApprovals = await prisma.partnerApplication.count({
        where: {
          applyDate: {
            gte: startDate,
            lte: endDate
          },
          status: 'APPROVED'
        }
      });
      
      applicationTrend.labels.push(monthLabels[month]);
      applicationTrend.applications.push(monthlyApplications);
      applicationTrend.approvals.push(monthlyApprovals);
    }

    // Mendapatkan recent applications
    const recentApplications = await prisma.partnerApplication.findMany({
      select: {
        id: true,
        partnerName: true,
        partnerType: true,
        region: true,
        city: true,
        applyDate: true,
        status: true
      },
      orderBy: {
        applyDate: 'desc'
      },
      take: 5
    });
    
    const formattedRecentApplications = recentApplications.map(app => {
      return {
        id: app.id,
        partnerName: app.partnerName,
        type: app.partnerType,
        location: `${app.city}, ${app.region}`,
        applyDate: app.applyDate.toISOString().substring(0, 10),
        status: app.status
      };
    });

    // Mendapatkan top performing partners
    const topPerformingPartners = await prisma.partner.findMany({
      select: {
        id: true,
        name: true,
        type: true,
        joinDate: true,
        transactions: {
          select: {
            id: true,
            totalAmount: true
          }
        }
      },
      where: {
        status: 'ACTIVE'
      },
      orderBy: {
        transactions: {
          _count: 'desc'
        }
      },
      take: 3
    });
    
    const formattedTopPartners = topPerformingPartners.map(partner => {
      const totalTransaction = partner.transactions.length;
      const totalValue = partner.transactions.reduce((sum, tx) => sum + tx.totalAmount, 0);
      
      return {
        id: partner.id,
        partnerName: partner.name,
        type: partner.type,
        joinDate: partner.joinDate.toISOString().substring(0, 10),
        totalTransaction,
        totalValue
      };
    });

    return {
      applicationSummary: {
        totalApplications,
        pendingReview,
        approved,
        rejected,
        thisMonthApplications,
        growthRate
      },
      applicationByRegion: topRegions,
      applicationByType: formattedTypeData,
      applicationTrend,
      recentApplications: formattedRecentApplications,
      topPerformingPartners: formattedTopPartners,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching partner application analytics:', error);
    throw error;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi dan otorisasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  // Verifikasi role (hanya admin yang dapat mengakses)
  if (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER') {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  if (req.method === 'GET') {
    try {
      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = getPartnerApplicationAnalyticsFromDatabase();
      
      // Gunakan Promise.race untuk menerapkan timeout
      const analyticsData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(analyticsData);
    } catch (error) {
      console.error('Error in partner application analytics:', error);
      
      // Fallback ke mock data
      return res.status(200).json(mockPartnerApplicationAnalytics);
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
