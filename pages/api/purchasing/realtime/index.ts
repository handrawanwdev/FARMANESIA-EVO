import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate
    const session = await getServerSession(req, res);
    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const tenantId = session.user.tenantId as string;
    
    if (req.method === 'GET') {
      // Simulasi data realtime dari database
      // Pada implementasi nyata, ini akan mengakses database atau service
      const dashboardData = {
        pendingOrders: {
          count: 12,
          value: 45600000,
          items: [
            { id: 'po123', poNumber: 'PO-20250511-123', supplier: 'PT Kimia Farma', value: 12500000, date: '2025-05-11' },
            { id: 'po124', poNumber: 'PO-20250510-124', supplier: 'PT Kalbe Farma', value: 8750000, date: '2025-05-10' },
            { id: 'po125', poNumber: 'PO-20250510-125', supplier: 'PT Pharos', value: 6350000, date: '2025-05-10' },
            { id: 'po126', poNumber: 'PO-20250509-126', supplier: 'PT Dexa Medica', value: 18000000, date: '2025-05-09' }
          ]
        },
        inShipment: {
          count: 8,
          value: 32500000,
          items: [
            { id: 'po115', poNumber: 'PO-20250508-115', supplier: 'PT Kimia Farma', value: 9800000, date: '2025-05-08', expectedArrival: '2025-05-13' },
            { id: 'po116', poNumber: 'PO-20250507-116', supplier: 'PT Kalbe Farma', value: 7600000, date: '2025-05-07', expectedArrival: '2025-05-12' },
            { id: 'po117', poNumber: 'PO-20250506-117', supplier: 'PT Pharos', value: 5100000, date: '2025-05-06', expectedArrival: '2025-05-11' },
            { id: 'po118', poNumber: 'PO-20250505-118', supplier: 'PT Dexa Medica', value: 10000000, date: '2025-05-05', expectedArrival: '2025-05-12' }
          ]
        },
        totalValue: {
          monthly: 125000000,
          weekly: 43500000,
          daily: 12300000,
          growth: 8.5
        },
        lowStock: {
          critical: 15,
          warning: 28,
          items: [
            { id: 'prod001', name: 'Paracetamol 500mg Tab', sku: 'MED-PARA-001', category: 'Analgesik', stock: 25, minStock: 100, supplier: 'PT Kimia Farma', price: 1200 },
            { id: 'prod002', name: 'Amoxicillin 500mg Cap', sku: 'MED-AMOX-001', category: 'Antibiotik', stock: 12, minStock: 80, supplier: 'PT Kalbe Farma', price: 2500 },
            { id: 'prod003', name: 'Omeprazole 20mg Cap', sku: 'MED-OMEP-001', category: 'Antasida', stock: 8, minStock: 50, supplier: 'PT Pharos', price: 3200 },
            { id: 'prod004', name: 'Cetirizine 10mg Tab', sku: 'MED-CETI-001', category: 'Antihistamin', stock: 5, minStock: 40, supplier: 'PT Dexa Medica', price: 1800 },
            { id: 'prod005', name: 'Simvastatin 20mg Tab', sku: 'MED-SIMV-001', category: 'Antilipemik', stock: 10, minStock: 60, supplier: 'PT Kimia Farma', price: 3500 }
          ]
        }
      };

      return res.status(200).json(dashboardData);
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Error in purchasing/realtime API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
