import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate request
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Mock dashboard data with realistic defecta items
    const mockData = {
      stats: {
        pendingOrders: 12,
        inDelivery: 8,
        totalValue: 45750000,
        lowStock: 34
      },
      defekta: {
        suppliers: {
          "PT Kimia Farma": [
            {
              id: "def-001",
              name: "Paracetamol 500mg",
              sku: "PAR-500",
              quantity: 30,
              price: 2500,
              lastPurchasePrice: 2300,
              priority: "high",
              supplier: "PT Kimia Farma",
              currentStock: 10,
              minimumStock: 50,
              reorderPoint: 25
            },
            {
              id: "def-002",
              name: "Amoxicillin 500mg",
              sku: "AMX-500",
              quantity: 20,
              price: 4200,
              lastPurchasePrice: 4000,
              priority: "high",
              supplier: "PT Kimia Farma",
              currentStock: 5,
              minimumStock: 30,
              reorderPoint: 15
            },
            {
              id: "def-003",
              name: "Vitamin C 1000mg",
              sku: "VTC-1000",
              quantity: 25,
              price: 3500,
              lastPurchasePrice: 3300,
              priority: "medium",
              supplier: "PT Kimia Farma",
              currentStock: 15,
              minimumStock: 40,
              reorderPoint: 20
            }
          ],
          "PT Dexa Medica": [
            {
              id: "def-004",
              name: "Simvastatin 10mg",
              sku: "SMV-10",
              quantity: 15,
              price: 8500,
              lastPurchasePrice: 8200,
              priority: "medium",
              supplier: "PT Dexa Medica",
              currentStock: 8,
              minimumStock: 25,
              reorderPoint: 12
            },
            {
              id: "def-005",
              name: "Metformin 500mg",
              sku: "MTF-500",
              quantity: 40,
              price: 3800,
              lastPurchasePrice: 3600,
              priority: "high",
              supplier: "PT Dexa Medica",
              currentStock: 12,
              minimumStock: 60,
              reorderPoint: 30
            }
          ],
          "PT Kalbe Farma": [
            {
              id: "def-006",
              name: "Flukonazol 150mg",
              sku: "FLU-150",
              quantity: 10,
              price: 15000,
              lastPurchasePrice: 14500,
              priority: "low",
              supplier: "PT Kalbe Farma",
              currentStock: 7,
              minimumStock: 15,
              reorderPoint: 8
            },
            {
              id: "def-007",
              name: "Cetirizine 10mg",
              sku: "CTR-10",
              quantity: 35,
              price: 2200,
              lastPurchasePrice: 2000,
              priority: "medium",
              supplier: "PT Kalbe Farma",
              currentStock: 18,
              minimumStock: 45,
              reorderPoint: 25
            },
            {
              id: "def-008",
              name: "Omeprazole 20mg",
              sku: "OMP-20",
              quantity: 25,
              price: 5600,
              lastPurchasePrice: 5400,
              priority: "high",
              supplier: "PT Kalbe Farma",
              currentStock: 6,
              minimumStock: 35,
              reorderPoint: 20
            }
          ],
          "PT Sanbe Farma": [
            {
              id: "def-009",
              name: "Ibuprofen 400mg",
              sku: "IBU-400",
              quantity: 30,
              price: 2800,
              lastPurchasePrice: 2700,
              priority: "high",
              supplier: "PT Sanbe Farma",
              currentStock: 9,
              minimumStock: 40,
              reorderPoint: 20
            },
            {
              id: "def-010",
              name: "Loratadine 10mg",
              sku: "LOR-10",
              quantity: 20,
              price: 3200,
              lastPurchasePrice: 3100,
              priority: "medium",
              supplier: "PT Sanbe Farma",
              currentStock: 12,
              minimumStock: 30,
              reorderPoint: 15
            }
          ]
        }
      },
      date: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    return res.status(200).json(mockData);
  } catch (error: any) {
    console.error('Error in dashboard API:', error);
    return res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
}
