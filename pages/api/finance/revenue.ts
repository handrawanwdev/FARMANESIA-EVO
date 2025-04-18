import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';

// Revenue data with red-orange theme color indicators
const revenueData = {
  summary: {
    totalRevenue: 168750000,
    previousPeriodRevenue: 145200000,
    percentageChange: 16.2,
    isIncrease: true,
    targetAchievement: 92.3,
    bestPerformingBranch: 'Apotek Pusat - Jakarta',
    bestPerformingCategory: 'Obat Resep'
  },
  byPeriod: [
    { period: 'Jan', revenue: 110250000, target: 120000000, color: '#ef4444' }, // Red
    { period: 'Feb', revenue: 125750000, target: 125000000, color: '#ef4444' }, // Red
    { period: 'Mar', revenue: 142300000, target: 145000000, color: '#f97316' }, // Orange
    { period: 'Apr', revenue: 168750000, target: 165000000, color: '#ef4444' }, // Red
  ],
  byCategory: [
    { name: 'Obat Resep', value: 76540000, percentage: 45.4, color: '#ef4444' }, // Red
    { name: 'Obat Bebas', value: 42520000, percentage: 25.2, color: '#f97316' }, // Orange
    { name: 'Suplemen', value: 21940000, percentage: 13.0, color: '#fb923c' }, // Light orange
    { name: 'Alat Kesehatan', value: 16040000, percentage: 9.5, color: '#fca5a5' }, // Light red
    { name: 'Lainnya', value: 11710000, percentage: 6.9, color: '#fee2e2' }  // Very light red
  ],
  byBranch: [
    { name: 'Apotek Pusat - Jakarta', value: 84380000, percentage: 50, color: '#ef4444' }, // Red
    { name: 'Apotek Cabang - Bandung', value: 50630000, percentage: 30, color: '#f97316' }, // Orange
    { name: 'Apotek Cabang - Surabaya', value: 33740000, percentage: 20, color: '#fb923c' }  // Light orange
  ],
  recentTransactions: [
    {
      id: 'TR-20250418-001',
      date: '2025-04-18',
      time: '10:15',
      type: 'sale',
      amount: 750000,
      method: 'cash',
      customer: 'Budi Santoso',
      branch: 'Apotek Pusat - Jakarta',
      items: 3,
      status: 'completed',
      statusColor: '#ef4444' // Red for completed to match theme
    },
    {
      id: 'TR-20250418-002',
      date: '2025-04-18',
      time: '11:30',
      type: 'sale',
      amount: 1250000,
      method: 'card',
      customer: 'Siti Nurhayati',
      branch: 'Apotek Pusat - Jakarta',
      items: 5,
      status: 'completed',
      statusColor: '#ef4444' // Red for completed to match theme
    },
    {
      id: 'TR-20250418-003',
      date: '2025-04-18',
      time: '13:45',
      type: 'service',
      amount: 325000,
      method: 'transfer',
      customer: 'Ahmad Rizki',
      branch: 'Apotek Cabang - Bandung',
      items: 1,
      status: 'completed',
      statusColor: '#ef4444' // Red for completed to match theme
    },
    {
      id: 'TR-20250418-004',
      date: '2025-04-18',
      time: '15:20',
      type: 'sale',
      amount: 580000,
      method: 'cash',
      customer: 'Dewi Lestari',
      branch: 'Apotek Pusat - Jakarta',
      items: 2,
      status: 'completed',
      statusColor: '#ef4444' // Red for completed to match theme
    },
    {
      id: 'TR-20250418-005',
      date: '2025-04-18',
      time: '16:55',
      type: 'sale',
      amount: 920000,
      method: 'card',
      customer: 'Rudi Wijaya',
      branch: 'Apotek Cabang - Surabaya',
      items: 4,
      status: 'processing',
      statusColor: '#f97316' // Orange for processing to match theme
    }
  ]
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Authenticate user - uncomment for production
    // const user = await authenticateUser(req);
    // if (!isAuthorized(user, ['ADMIN', 'MANAGER'])) {
    //   return res.status(403).json({ message: 'Unauthorized access' });
    // }
    
    if (req.method !== 'GET') {
      return res.status(405).json({ message: 'Method not allowed' });
    }
    
    // Get query parameters
    const { 
      period = 'current', 
      branchId = 'all', 
      startDate, 
      endDate, 
      category 
    } = req.query;
    
    // In a real implementation, these params would be used to filter data
    // For now, just return the mock data
    
    return res.status(200).json(revenueData);
  } catch (error) {
    console.error('Error retrieving revenue data:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
