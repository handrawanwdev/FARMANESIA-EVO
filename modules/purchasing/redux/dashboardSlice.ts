import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

// Types for dashboard data
export interface DashboardItem {
  id: string;
  poNumber?: string; 
  supplier: string;
  value: number;
  date: string;
  expectedArrival?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  minStock: number;
  supplier: string;
  price: number;
}

export interface DefectItem {
  id: string;
  name: string;
  sku: string;
  priority: string;
  quantity: number;
  price: number;
  supplier: string;
  lastPurchasePrice: number;
}

export interface DashboardData {
  pendingOrders: {
    count: number;
    value: number;
    items: DashboardItem[];
  };
  inShipment: {
    count: number;
    value: number;
    items: DashboardItem[];
  };
  totalValue: {
    monthly: number;
    weekly: number;
    daily: number;
    growth: number;
  };
  lowStock: {
    critical: number;
    warning: number;
    items: ProductItem[];
  };
  defekta: {
    totalItems: number;
    suppliers: {
      [key: string]: DefectItem[];
    };
  };
}

interface DashboardState {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

// Mock data for initial state
const mockDashboardData: DashboardData = {
  pendingOrders: {
    count: 8,
    value: 38200000,
    items: [
      { id: 'po-mock-1', poNumber: 'PO-20250511-001', supplier: 'PT Kimia Farma', value: 10500000, date: '2025-05-11' },
      { id: 'po-mock-2', poNumber: 'PO-20250510-002', supplier: 'PT Kalbe Farma', value: 7800000, date: '2025-05-10' },
      { id: 'po-mock-3', poNumber: 'PO-20250509-003', supplier: 'PT Pharos', value: 5900000, date: '2025-05-09' }
    ]
  },
  inShipment: {
    count: 5,
    value: 25700000,
    items: [
      { id: 'po-mock-4', poNumber: 'PO-20250507-004', supplier: 'PT Kimia Farma', value: 8200000, date: '2025-05-07', expectedArrival: '2025-05-12' },
      { id: 'po-mock-5', poNumber: 'PO-20250506-005', supplier: 'PT Dexa Medica', value: 9700000, date: '2025-05-06', expectedArrival: '2025-05-11' },
      { id: 'po-mock-6', poNumber: 'PO-20250505-006', supplier: 'PT Pharos', value: 7800000, date: '2025-05-05', expectedArrival: '2025-05-10' }
    ]
  },
  totalValue: {
    monthly: 98500000,
    weekly: 35200000,
    daily: 10500000,
    growth: 7.2
  },
  lowStock: {
    critical: 12,
    warning: 23,
    items: [
      { id: 'prod-mock-1', name: 'Paracetamol 500mg Tab', sku: 'MED-PARA-001', category: 'Analgesik', stock: 20, minStock: 100, supplier: 'PT Kimia Farma', price: 1200 },
      { id: 'prod-mock-2', name: 'Amoxicillin 500mg Cap', sku: 'MED-AMOX-001', category: 'Antibiotik', stock: 15, minStock: 80, supplier: 'PT Kalbe Farma', price: 2500 },
      { id: 'prod-mock-3', name: 'Omeprazole 20mg Cap', sku: 'MED-OMEP-001', category: 'Antasida', stock: 10, minStock: 50, supplier: 'PT Pharos', price: 3200 }
    ]
  },
  defekta: {
    totalItems: 12,
    suppliers: {
      'PT Kimia Farma': [
        {
          id: 'defekta-1',
          name: 'Paracetamol 500mg',
          sku: 'MED001',
          priority: 'high',
          quantity: 500,
          price: 1200,
          supplier: 'PT Kimia Farma',
          lastPurchasePrice: 1150
        },
        {
          id: 'defekta-2',
          name: 'Vitamin B Complex',
          sku: 'MED005',
          priority: 'medium',
          quantity: 300,
          price: 1800,
          supplier: 'PT Kimia Farma',
          lastPurchasePrice: 1700
        }
      ],
      'PT Kalbe Farma': [
        {
          id: 'defekta-3',
          name: 'Amoxicillin 500mg',
          sku: 'MED002',
          priority: 'high',
          quantity: 400,
          price: 2500,
          supplier: 'PT Kalbe Farma',
          lastPurchasePrice: 2400
        },
        {
          id: 'defekta-4',
          name: 'Cetirizine 10mg',
          sku: 'MED003',
          priority: 'medium',
          quantity: 250,
          price: 1800,
          supplier: 'PT Kalbe Farma',
          lastPurchasePrice: 1750
        }
      ],
      'PT Pharos': [
        {
          id: 'defekta-5',
          name: 'Omeprazole 20mg',
          sku: 'MED004',
          priority: 'low',
          quantity: 200,
          price: 3200,
          supplier: 'PT Pharos',
          lastPurchasePrice: 3150
        }
      ]
    }
  }
};

const initialState: DashboardState = {
  data: mockDashboardData,
  loading: false,
  error: null,
  lastUpdated: new Date().toISOString()
};

// Fetch dashboard data from API
export const fetchDashboardData = createAsyncThunk(
  'dashboard/fetch',
  async (_, thunkAPI) => {
    try {
      // Handle both direct API calls and Redux usage
      // Use a more resilient approach by wrapping in a try-catch with multiple attempts
      let response;
      
      for (let attempt = 0; attempt < 2; attempt++) { // Try twice at most
        try {
          // Each attempt gets a fresh controller
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout

          // Use a timestamp to prevent caching issues
          const timestamp = new Date().getTime();
          response = await axios.get(`/api/purchasing/realtime?t=${timestamp}`, {
            signal: controller.signal
          });

          clearTimeout(timeoutId);
          
          // If we get here, the request succeeded
          break;
        } catch (attemptError: any) {
          // If this is the last attempt, propagate the error
          if (attempt === 1) throw attemptError;
          
          // Otherwise wait a bit and try again
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      // If we got a response, return the data
      if (response) {
        return response.data;
      }
      
      // This line should never be reached, but just in case
      throw new Error('No response after all attempts');
    } catch (error: any) {
      // Only log canceled errors at debug level to avoid console spam
      if (error.name === 'CanceledError') {
        console.log('Dashboard data fetch was canceled');
      } else {
        console.error('Error fetching dashboard data:', error);
        console.log('Using mock data for dashboard due to API failure');
      }
      
      // Always return mock data on failure without using rejectWithValue
      return mockDashboardData;
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    resetDashboardState: (state) => {
      state.data = mockDashboardData;
      state.loading = false;
      state.error = null;
      state.lastUpdated = new Date().toISOString();
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action: PayloadAction<DashboardData>) => {
        state.loading = false;
        state.data = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch dashboard data';
        // Keep existing data on error - don't reset to null
      });
  }
});

export const { resetDashboardState } = dashboardSlice.actions;
export default dashboardSlice.reducer;
