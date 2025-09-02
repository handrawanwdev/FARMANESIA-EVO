import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { purchasingReportsAdapter } from '@/server/sequelize/adapters/purchasing-reports-adapter-simple';
// Define session type locally to avoid import issues
interface ExtendedSession {
  user?: {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    tenantId?: string;
  };
  expires: string;
}


// Mock data untuk fallback
const mockPurchaseReports = [
  {
    id: "PO-20250315-0001",
    date: "30/03/2025",
    supplier: "PT Kimia Farma",
    items: 12,
    total: 18750000,
    status: "completed"
  },
  {
    id: "PO-20250310-0002",
    date: "25/03/2025",
    supplier: "PT Phapros",
    items: 8,
    total: 15620000,
    status: "completed"
  },
  {
    id: "PO-20250305-0003",
    date: "20/03/2025",
    supplier: "PT Kalbe Farma",
    items: 15,
    total: 23750000,
    status: "completed"
  },
  {
    id: "PO-20250228-0004",
    date: "15/03/2025",
    supplier: "PT Dexa Medica",
    items: 5,
    total: 12500000,
    status: "completed"
  },
  {
    id: "PO-20250220-0105",
    date: "10/03/2025",
    supplier: "PT Sanbe Farma",
    items: 10,
    total: 16800000,
    status: "returned"
  }
];

const mockSupplierReports = [
  {
    id: "S001",
    name: "PT Kimia Farma",
    totalOrders: 28,
    totalAmount: 18750000,
    onTimeDelivery: 92,
    qualityIssues: 1
  },
  {
    id: "S002",
    name: "PT Phapros",
    totalOrders: 23,
    totalAmount: 15620000,
    onTimeDelivery: 89,
    qualityIssues: 2
  },
  {
    id: "S003",
    name: "PT Kalbe Farma",
    totalOrders: 31,
    totalAmount: 23750000,
    onTimeDelivery: 95,
    qualityIssues: 1
  },
  {
    id: "S004",
    name: "PT Dexa Medica",
    totalOrders: 18,
    totalAmount: 12500000,
    onTimeDelivery: 85,
    qualityIssues: 2
  },
  {
    id: "S005",
    name: "PT Sanbe Farma",
    totalOrders: 25,
    totalAmount: 16800000,
    onTimeDelivery: 91,
    qualityIssues: 1
  }
];

const mockProductReports = [
  {
    id: "P001",
    name: "Paracetamol 500mg",
    totalOrdered: 5000,
    totalCost: 5900000,
    averagePrice: 1180,
    supplier: "PT Kimia Farma"
  },
  {
    id: "P002",
    name: "Amoxicillin 500mg",
    totalOrdered: 3000,
    totalCost: 7650000,
    averagePrice: 2550,
    supplier: "PT Kalbe Farma"
  },
  {
    id: "P003",
    name: "Omeprazole 20mg",
    totalOrdered: 2000,
    totalCost: 6300000,
    averagePrice: 3150,
    supplier: "PT Dexa Medica"
  },
  {
    id: "P004",
    name: "Codeine 15mg",
    totalOrdered: 1000,
    totalCost: 5450000,
    averagePrice: 5450,
    supplier: "PT Kimia Farma"
  },
  {
    id: "P005",
    name: "Morphine 10mg",
    totalOrdered: 800,
    totalCost: 9760000,
    averagePrice: 12200,
    supplier: "PT Kalbe Farma"
  }
];

// Analytics data mock
const mockAnalyticsData = {
  monthlyPurchases: [65, 48, 72, 81, 56, 93, 88, 45, 53, 92, 76, 84],
  supplierDistribution: [
    { name: 'PT Kimia Farma', value: 30, color: 'from-red-600 to-red-400' },
    { name: 'PT Phapros', value: 25, color: 'from-orange-500 to-orange-300' },
    { name: 'PT Kalbe Farma', value: 20, color: 'from-amber-500 to-amber-300' },
    { name: 'PT Dexa Medica', value: 15, color: 'from-yellow-500 to-yellow-300' },
    { name: 'PT Sanbe Farma', value: 10, color: 'from-lime-500 to-lime-300' }
  ],
  upcomingDeliveries: [
    { id: 'PO-20250401-0001', date: '02/05/2025', supplier: 'PT Kimia Farma', status: 'on-time' },
    { id: 'PO-20250405-0002', date: '05/05/2025', supplier: 'PT Phapros', status: 'delayed' },
    { id: 'PO-20250410-0003', date: '08/05/2025', supplier: 'PT Kalbe Farma', status: 'on-time' },
    { id: 'PO-20250412-0004', date: '10/05/2025', supplier: 'PT Dexa Medica', status: 'on-time' },
    { id: 'PO-20250415-0005', date: '15/05/2025', supplier: 'PT Sanbe Farma', status: 'on-time' },
    { id: 'PO-20250418-0006', date: '17/05/2025', supplier: 'PT Kimia Farma', status: 'on-time' }
  ]
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions) as ExtendedSession;
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const tenantId = session.user?.tenantId;
    const { type = 'purchases', startDate, endDate, supplierId, status } = req.query;
    
    const filters = {
      startDate: startDate as string,
      endDate: endDate as string,
      supplierId: supplierId as string,
      status: status as string
    };

    // Handle different report types
    switch (type) {
      case 'purchases':
        const purchaseResult = await purchasingReportsAdapter.getPurchaseReports(filters, tenantId);
        return res.status(200).json({
          success: true,
          data: purchaseResult.data,
          isFromMock: purchaseResult.isFromMock
        });

      case 'suppliers':
        const supplierResult = await purchasingReportsAdapter.getSupplierReports(filters, tenantId);
        return res.status(200).json({
          success: true,
          data: supplierResult.data,
          isFromMock: supplierResult.isFromMock
        });

      case 'products':
        const productResult = await purchasingReportsAdapter.getProductReports(filters, tenantId);
        return res.status(200).json({
          success: true,
          data: productResult.data,
          isFromMock: productResult.isFromMock
        });

      case 'analytics':
        const analyticsResult = await purchasingReportsAdapter.getAnalyticsData(filters, tenantId);
        return res.status(200).json({
          success: true,
          data: analyticsResult.data,
          isFromMock: analyticsResult.isFromMock
        });

      case 'summary':
        const summaryResult = await purchasingReportsAdapter.getPurchasingSummary(filters, tenantId);
        return res.status(200).json({
          success: true,
          data: summaryResult,
          isFromMock: summaryResult.isFromMock
        });

      default:
        return res.status(400).json({ 
          success: false,
          error: 'Invalid report type' 
        });
    }

  } catch (error: unknown) {
    console.error('Error in purchasing reports API:', error);
    
    // Fallback to mock data based on report type
    const type = req.query.type || 'purchases';
    
    switch (type) {
      case 'purchases':
        return res.status(200).json({
          success: true,
          data: mockPurchaseReports,
          isFromMock: true
        });
      case 'suppliers':
        return res.status(200).json({
          success: true,
          data: mockSupplierReports,
          isFromMock: true
        });
      case 'products':
        return res.status(200).json({
          success: true,
          data: mockProductReports,
          isFromMock: true
        });
      case 'analytics':
        return res.status(200).json({
          success: true,
          data: mockAnalyticsData,
          isFromMock: true
        });
      default:
        return res.status(500).json({ 
          success: false,
          error: 'Internal server error' 
        });
    }
  }
}
