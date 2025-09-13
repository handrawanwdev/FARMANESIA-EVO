import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

// Mock statistics data for UGD dashboard
const mockStatistics = {
  daily: {
    totalPatients: 24,
    criticalPatients: 3,
    urgentPatients: 8,
    stablePatients: 13,
    dischargedPatients: 18,
    admittedPatients: 4,
    referredPatients: 2,
    averageWaitTime: 35, // minutes
    averageTreatmentTime: 85, // minutes
    bedOccupancyRate: 75, // percentage
    staffUtilization: 82 // percentage
  },
  weekly: {
    totalPatients: 168,
    criticalPatients: 21,
    urgentPatients: 56,
    stablePatients: 91,
    dischargedPatients: 142,
    admittedPatients: 18,
    referredPatients: 8,
    averageWaitTime: 32,
    averageTreatmentTime: 78,
    bedOccupancyRate: 68,
    staffUtilization: 79
  },
  monthly: {
    totalPatients: 720,
    criticalPatients: 89,
    urgentPatients: 240,
    stablePatients: 391,
    dischargedPatients: 612,
    admittedPatients: 76,
    referredPatients: 32,
    averageWaitTime: 38,
    averageTreatmentTime: 82,
    bedOccupancyRate: 71,
    staffUtilization: 81
  },
  realTime: {
    currentPatients: 12,
    waitingPatients: 8,
    inTreatment: 4,
    criticalCases: 1,
    urgentCases: 3,
    availableBeds: 3,
    totalBeds: 6,
    onDutyStaff: {
      doctors: 2,
      nurses: 4,
      paramedics: 1
    },
    availableEquipment: {
      ventilators: 1,
      defibrillators: 2,
      monitors: 3
    },
    ambulanceStatus: {
      available: 1,
      onMission: 1,
      maintenance: 1
    }
  },
  trends: {
    patientFlowByHour: [
      { hour: '00:00', patients: 2 },
      { hour: '01:00', patients: 1 },
      { hour: '02:00', patients: 1 },
      { hour: '03:00', patients: 0 },
      { hour: '04:00', patients: 1 },
      { hour: '05:00', patients: 2 },
      { hour: '06:00', patients: 3 },
      { hour: '07:00', patients: 4 },
      { hour: '08:00', patients: 6 },
      { hour: '09:00', patients: 8 },
      { hour: '10:00', patients: 5 },
      { hour: '11:00', patients: 4 },
      { hour: '12:00', patients: 3 },
      { hour: '13:00', patients: 4 },
      { hour: '14:00', patients: 5 },
      { hour: '15:00', patients: 6 },
      { hour: '16:00', patients: 7 },
      { hour: '17:00', patients: 8 },
      { hour: '18:00', patients: 6 },
      { hour: '19:00', patients: 5 },
      { hour: '20:00', patients: 4 },
      { hour: '21:00', patients: 3 },
      { hour: '22:00', patients: 2 },
      { hour: '23:00', patients: 2 }
    ],
    triageLevelDistribution: [
      { level: 1, label: 'Kritis', count: 3, percentage: 12.5 },
      { level: 2, label: 'Mendesak', count: 8, percentage: 33.3 },
      { level: 3, label: 'Urgent', count: 7, percentage: 29.2 },
      { level: 4, label: 'Semi-Urgent', count: 4, percentage: 16.7 },
      { level: 5, label: 'Non-Urgent', count: 2, percentage: 8.3 }
    ],
    commonDiagnoses: [
      { diagnosis: 'Nyeri Dada', count: 5, percentage: 20.8 },
      { diagnosis: 'Demam Tinggi', count: 4, percentage: 16.7 },
      { diagnosis: 'Sesak Napas', count: 3, percentage: 12.5 },
      { diagnosis: 'Trauma', count: 3, percentage: 12.5 },
      { diagnosis: 'Keracunan', count: 2, percentage: 8.3 },
      { diagnosis: 'Lainnya', count: 7, percentage: 29.2 }
    ]
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized access' 
      });
    }

    // Check role-based access for UGD statistics
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE', 'PARAMEDIC', 'MANAGER'];
    if (!allowedRoles.includes(session.user?.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Medical staff only.' 
      });
    }

    if (req.method !== 'GET') {
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({
        success: false,
        message: `Method ${req.method} not allowed`
      });
    }

    const { period = 'daily', type = 'all' } = req.query;

    switch (type) {
      case 'realtime':
        return res.status(200).json({
          success: true,
          data: mockStatistics.realTime,
          message: 'Real-time UGD statistics retrieved successfully'
        });

      case 'trends':
        return res.status(200).json({
          success: true,
          data: mockStatistics.trends,
          message: 'UGD trends data retrieved successfully'
        });

      case 'summary':
        const summaryData = {
          daily: mockStatistics.daily,
          weekly: mockStatistics.weekly,
          monthly: mockStatistics.monthly
        };
        return res.status(200).json({
          success: true,
          data: summaryData,
          message: 'UGD summary statistics retrieved successfully'
        });

      default:
        // Return statistics for specific period
        const validPeriods = ['daily', 'weekly', 'monthly'];
        if (!validPeriods.includes(period as string)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid period. Use: daily, weekly, or monthly'
          });
        }

        const periodData = mockStatistics[period as keyof typeof mockStatistics];
        
        return res.status(200).json({
          success: true,
          data: periodData,
          period,
          message: `${period} UGD statistics retrieved successfully`
        });
    }
  } catch (error) {
    console.error('UGD Statistics API Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
