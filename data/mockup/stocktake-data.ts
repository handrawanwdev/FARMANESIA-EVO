export interface StocktakeItem {
  id: string;
  productId: string;
  productName: string;
  category: string;
  currentStock: number;
  countedStock: number;
  difference: number;
  unit: string;
  location: string;
  batchNumber?: string;
  expiryDate?: string;
  status: 'pending' | 'counted' | 'verified' | 'adjusted';
  countedBy?: string;
  countedAt?: string;
  notes?: string;
}

export interface StocktakeSession {
  id: string;
  sessionName: string;
  description: string;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  startDate: string;
  endDate?: string;
  createdBy: string;
  createdAt: string;
  items: StocktakeItem[];
  totalItems: number;
  countedItems: number;
  pendingItems: number;
  discrepancies: number;
}

export const mockStocktakeItems: StocktakeItem[] = [
  {
    id: 'ST001',
    productId: 'PROD001',
    productName: 'Paracetamol 500mg',
    category: 'Analgesik',
    currentStock: 100,
    countedStock: 98,
    difference: -2,
    unit: 'tablet',
    location: 'A-01-01',
    batchNumber: 'BATCH001',
    expiryDate: '2025-12-31',
    status: 'counted',
    countedBy: 'John Doe',
    countedAt: '2024-01-15T10:30:00Z',
    notes: 'Minor discrepancy found'
  },
  {
    id: 'ST002',
    productId: 'PROD002',
    productName: 'Amoxicillin 250mg',
    category: 'Antibiotik',
    currentStock: 50,
    countedStock: 52,
    difference: 2,
    unit: 'kapsul',
    location: 'A-01-02',
    batchNumber: 'BATCH002',
    expiryDate: '2025-06-30',
    status: 'verified',
    countedBy: 'Jane Smith',
    countedAt: '2024-01-15T11:00:00Z',
    notes: 'Extra stock found'
  },
  {
    id: 'ST003',
    productId: 'PROD003',
    productName: 'Vitamin C 1000mg',
    category: 'Vitamin',
    currentStock: 75,
    countedStock: 75,
    difference: 0,
    unit: 'tablet',
    location: 'B-02-01',
    batchNumber: 'BATCH003',
    expiryDate: '2026-03-31',
    status: 'verified',
    countedBy: 'John Doe',
    countedAt: '2024-01-15T11:30:00Z',
    notes: 'Stock matches system'
  },
  {
    id: 'ST004',
    productId: 'PROD004',
    productName: 'Ibuprofen 400mg',
    category: 'Analgesik',
    currentStock: 80,
    countedStock: 0,
    difference: 0,
    unit: 'tablet',
    location: 'A-01-03',
    batchNumber: 'BATCH004',
    expiryDate: '2025-09-30',
    status: 'pending',
    notes: 'Awaiting count'
  },
  {
    id: 'ST005',
    productId: 'PROD005',
    productName: 'Omeprazole 20mg',
    category: 'Gastroenterologi',
    currentStock: 60,
    countedStock: 58,
    difference: -2,
    unit: 'kapsul',
    location: 'C-03-01',
    batchNumber: 'BATCH005',
    expiryDate: '2025-11-30',
    status: 'counted',
    countedBy: 'Jane Smith',
    countedAt: '2024-01-15T12:00:00Z',
    notes: 'Minor shortage detected'
  }
];

export const mockStocktakeSessions: StocktakeSession[] = [
  {
    id: 'SESSION001',
    sessionName: 'Monthly Stocktake January 2024',
    description: 'Regular monthly inventory count for all pharmacy items',
    status: 'active',
    startDate: '2024-01-15T08:00:00Z',
    createdBy: 'Admin User',
    createdAt: '2024-01-14T16:00:00Z',
    items: mockStocktakeItems,
    totalItems: 5,
    countedItems: 3,
    pendingItems: 1,
    discrepancies: 3
  },
  {
    id: 'SESSION002',
    sessionName: 'Year-end Stocktake 2023',
    description: 'Annual comprehensive inventory count',
    status: 'completed',
    startDate: '2023-12-30T08:00:00Z',
    endDate: '2023-12-31T18:00:00Z',
    createdBy: 'Admin User',
    createdAt: '2023-12-29T16:00:00Z',
    items: [],
    totalItems: 150,
    countedItems: 150,
    pendingItems: 0,
    discrepancies: 12
  }
];

export default {
  stocktakeItems: mockStocktakeItems,
  stocktakeSessions: mockStocktakeSessions
};
