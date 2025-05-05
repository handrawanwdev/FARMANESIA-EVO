import type { NextApiRequest, NextApiResponse } from 'next';
import db from '@/models';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { logger } from '@/server/monitoring';
import { Op, Sequelize } from 'sequelize';

const apiLogger = logger.child({ service: 'api-application-analytics' });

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

// Interface untuk tipe data yang dikembalikan oleh API
interface ApplicationAnalyticsData {
  applicationSummary: {
    totalApplications: number;
    pendingReview: number;
    approved: number;
    rejected: number;
    thisMonthApplications: number;
    growthRate: number;
  };
  applicationByRegion: Array<{
    region: string;
    count: number;
    percentage: number;
  }>;
  applicationByType: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
  applicationTrend: {
    labels: string[];
    applications: number[];
    approvals: number[];
  };
  recentApplications: Array<{
    id: string;
    partnerName: string;
    type: string;
    location: string;
    applyDate: string;
    status: string;
  }>;
  topPerformingPartners: Array<{
    id: string;
    partnerName: string;
    type: string;
    joinDate: string;
    totalTransaction: number;
    totalValue: number;
  }>;
  isLive: boolean;
}

// Interface untuk region result dari Sequelize
interface RegionResult {
  region: string;
  getDataValue(key: string): string;
}

// Interface untuk type result dari Sequelize
interface TypeResult {
  partnerType: string;
  getDataValue(key: string): string;
}

// Interface untuk application result dari Sequelize
interface ApplicationResult {
  id: string;
  partnerName: string;
  partnerType: string;
  region: string;
  city: string;
  applyDate: Date;
  status: string;
}

// Interface untuk partner result dari Sequelize
interface PartnerResult {
  id: string;
  name: string;
  type: string;
  joinDate: Date;
  transactions?: TransactionResult[];
}

// Interface untuk transaction result dari Sequelize
interface TransactionResult {
  id: string;
  totalAmount: number;
}

/**
 * Mendapatkan data analytics aplikasi partner dari database
 * @returns {Promise<ApplicationAnalyticsData>} Data analytics aplikasi partner
 */
async function getPartnerApplicationAnalyticsFromDatabase(): Promise<ApplicationAnalyticsData> {
  try {
    // Menghitung total per bulan
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
    const startOfPreviousMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfPreviousMonth = new Date(currentYear, currentMonth, 0);

    // Mendapatkan application summary
    const totalApplications = await db.PartnerApplication.count();
    
    const pendingReview = await db.PartnerApplication.count({
      where: { status: 'PENDING' }
    });
    
    const approved = await db.PartnerApplication.count({
      where: { status: 'APPROVED' }
    });
    
    const rejected = await db.PartnerApplication.count({
      where: { status: 'REJECTED' }
    });
    
    const thisMonthApplications = await db.PartnerApplication.count({
      where: {
        applyDate: { [Op.gte]: startOfCurrentMonth }
      }
    });
    
    const previousMonthApplications = await db.PartnerApplication.count({
      where: {
        applyDate: { [Op.gte]: startOfPreviousMonth, [Op.lt]: startOfCurrentMonth }
      }
    });
    
    const growthRate = previousMonthApplications > 0
      ? ((thisMonthApplications - previousMonthApplications) / previousMonthApplications) * 100
      : 0;

    // Mendapatkan application by region
    const applicationByRegion = await db.PartnerApplication.findAll({
      attributes: ['region', [Sequelize.fn('COUNT', 'region'), 'count']],
      group: ['region'],
      order: [[Sequelize.fn('COUNT', 'region'), 'DESC']]
    });
    
    const formattedRegionData = applicationByRegion.map((region: RegionResult) => {
      return {
        region: region.region,
        count: parseInt(region.getDataValue('count')),
        percentage: totalApplications > 0 ? (parseInt(region.getDataValue('count')) / totalApplications) * 100 : 0
      };
    });
    
    // Jika ada region "lainnya", pastikan di akhir array
    const otherRegionIndex = formattedRegionData.findIndex((item) => item.region.toLowerCase() === 'lainnya');
    if (otherRegionIndex > -1) {
      const otherRegion = formattedRegionData.splice(otherRegionIndex, 1)[0];
      formattedRegionData.push(otherRegion);
    }

    // Mendapatkan application by type
    const applicationByType = await db.PartnerApplication.findAll({
      attributes: ['partnerType', [Sequelize.fn('COUNT', 'partnerType'), 'count']],
      group: ['partnerType'],
      order: [[Sequelize.fn('COUNT', 'partnerType'), 'DESC']]
    });
    
    const formattedTypeData = applicationByType.map((type: TypeResult) => {
      return {
        type: type.partnerType,
        count: parseInt(type.getDataValue('count')),
        percentage: totalApplications > 0 ? (parseInt(type.getDataValue('count')) / totalApplications) * 100 : 0
      };
    });

    // Mendapatkan application trend (5 bulan terakhir)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const labels: string[] = [];
    const applications: number[] = [];
    const approvals: number[] = [];
    
    for (let i = 4; i >= 0; i--) {
      const month = (currentMonth - i + 12) % 12;
      const year = currentMonth - i < 0 ? currentYear - 1 : currentYear;
      labels.unshift(months[month]);
      
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      
      const monthlyApplications = await db.PartnerApplication.count({
        where: {
          applyDate: {
            [Op.gte]: startDate,
            [Op.lte]: endDate
          }
        }
      });
      
      const monthlyApprovals = await db.PartnerApplication.count({
        where: {
          applyDate: {
            [Op.gte]: startDate,
            [Op.lte]: endDate
          },
          status: 'APPROVED'
        }
      });
      
      applications.unshift(monthlyApplications);
      approvals.unshift(monthlyApprovals);
    }

    // Mendapatkan recent applications
    const recentApplications = await db.PartnerApplication.findAll({
      attributes: ['id', 'partnerName', 'partnerType', 'region', 'city', 'applyDate', 'status'],
      order: [['applyDate', 'DESC']],
      limit: 5
    });
    
    const formattedRecentApplications = recentApplications.map((app: ApplicationResult) => {
      return {
        id: app.id,
        partnerName: app.partnerName,
        type: app.partnerType,
        location: `${app.city}, ${app.region}`,
        applyDate: app.applyDate.toISOString().split('T')[0],
        status: app.status
      };
    });

    // Mendapatkan top performing partners
    const topPerformingPartners = await db.Partner.findAll({
      attributes: ['id', 'name', 'type', 'joinDate'],
      include: [{
        model: db.Transaction,
        attributes: ['id', 'totalAmount']
      }],
      where: {
        status: 'ACTIVE'
      },
      order: [[db.Transaction, 'totalAmount', 'DESC']],
      limit: 3
    });
    
    const formattedTopPartners = topPerformingPartners.map((partner: PartnerResult) => {
      return {
        id: partner.id,
        partnerName: partner.name,
        type: partner.type,
        joinDate: partner.joinDate.toISOString().split('T')[0],
        totalTransaction: partner.transactions ? partner.transactions.length : 0,
        totalValue: partner.transactions ? partner.transactions.reduce((sum: number, tx: TransactionResult) => sum + (tx.totalAmount || 0), 0) : 0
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
      applicationByRegion: formattedRegionData,
      applicationByType: formattedTypeData,
      applicationTrend: {
        labels,
        applications,
        approvals
      },
      recentApplications: formattedRecentApplications,
      topPerformingPartners: formattedTopPartners,
      isLive: true
    };
  } catch (error) {
    apiLogger.error('Error fetching partner application analytics:', error);
    throw error;
  }
}

/**
 * API handler untuk mendapatkan data analytics aplikasi partner
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApplicationAnalyticsData>
) {
  if (req.method !== 'GET') {
    return res.status(405).json(mockPartnerApplicationAnalytics);
  }
  
  try {
    // Verifikasi session
    const session = await getServerSession(req, res, authOptions);
    
    if (!session || !session.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return res.status(401).json(mockPartnerApplicationAnalytics);
    }
    
    // Mendapatkan data analytics dari database
    const analyticsData = await getPartnerApplicationAnalyticsFromDatabase();
    
    // Kirim response dengan data yang didapat
    return res.status(200).json(analyticsData);
  } catch (error) {
    apiLogger.error('Error in partner application analytics:', error);
    
    // Fallback ke mock data
    return res.status(200).json(mockPartnerApplicationAnalytics);
  }
}
