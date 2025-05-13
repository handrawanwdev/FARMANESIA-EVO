import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

// Define types for our state
export interface PurchaseOrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  uom?: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDelivery: string;
  status: 'pending' | 'approved' | 'rejected' | 'received' | 'cancelled';
  totalAmount: number;
  notes?: string;
  items: PurchaseOrderItem[];
  createdBy?: string;
  isPrecursor?: boolean;
}

interface PurchaseOrdersState {
  orders: PurchaseOrder[];
  loading: boolean;
  error: string | null;
  currentOrder: PurchaseOrder | null;
  isFromMock: boolean;
  message: string | null;
}

// Mock data for initial state
const mockOrders: PurchaseOrder[] = [
  {
    id: 'po-001',
    poNumber: 'PO/20250505/1234',
    supplierId: 'sup001',
    supplierName: 'PT Kimia Farma',
    orderDate: '2025-05-05T10:30:00Z',
    expectedDelivery: '2025-05-15T00:00:00Z',
    status: 'pending',
    totalAmount: 2500000,
    notes: 'Pengiriman mohon dipercepat',
    items: [
      {
        id: 'item-001',
        productId: 'prod001',
        productName: 'Paracetamol 500mg',
        quantity: 100,
        unitPrice: 12000,
        totalPrice: 1200000,
        uom: 'Box'
      },
      {
        id: 'item-002',
        productId: 'prod002',
        productName: 'Amoxicillin 500mg',
        quantity: 50,
        unitPrice: 26000,
        totalPrice: 1300000,
        uom: 'Box'
      }
    ],
    createdBy: 'Admin',
    isPrecursor: false
  },
  {
    id: 'po-002',
    poNumber: 'PO/20250502/5678',
    supplierId: 'sup003',
    supplierName: 'PT Kalbe Farma',
    orderDate: '2025-05-02T14:20:00Z',
    expectedDelivery: '2025-05-12T00:00:00Z',
    status: 'approved',
    totalAmount: 4800000,
    items: [
      {
        id: 'item-003',
        productId: 'prod008',
        productName: 'Promag Tablet',
        quantity: 200,
        unitPrice: 18000,
        totalPrice: 3600000,
        uom: 'Box'
      },
      {
        id: 'item-004',
        productId: 'prod010',
        productName: 'Procold',
        quantity: 60,
        unitPrice: 20000,
        totalPrice: 1200000,
        uom: 'Box'
      }
    ],
    createdBy: 'Admin',
    isPrecursor: false
  }
];

const initialState: PurchaseOrdersState = {
  orders: mockOrders,
  loading: false,
  error: null,
  currentOrder: null,
  isFromMock: true,
  message: 'Data awal dari sumber lokal'
};

// Define the async thunk for fetching purchase orders
export const fetchPurchaseOrders = createAsyncThunk(
  'purchaseOrders/fetch',
  async (_, { rejectWithValue }) => {
    try {
      // Attempt to call API with a timeout to prevent long waits on failure
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout

      try {
        const response = await axios.get('/api/purchasing/orders', {
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        return {
          orders: response.data.orders || response.data,
          isFromMock: response.data.isFromMock || false,
          message: response.data.message || null
        };
      } catch (axiosError) {
        console.error('API request failed:', axiosError);
        // Jika API error, kita langsung gunakan data mock tanpa melempar error
        console.log('Using mock data for purchase orders due to API error');
        
        return {
          orders: mockOrders,
          isFromMock: true,
          message: 'Menggunakan data sementara, koneksi ke server gagal'
        };
      }
    } catch (error: any) {
      console.error('Error in fetchPurchaseOrders thunk:', error);
      // Pola "Data Mock First" - selalu berikan data meskipun terjadi error
      return {
        orders: mockOrders,
        isFromMock: true,
        message: 'Terjadi kesalahan saat mengambil data pesanan'
      };
    }
  }
);

// Define the async thunk for creating a new purchase order from defekta form
export const createPurchaseOrder = createAsyncThunk(
  'purchaseOrders/create',
  async (poData: Omit<PurchaseOrder, 'id'>, { rejectWithValue }) => {
    try {
      console.log('Creating PO with data:', poData);
      
      // Attempt to call API with a timeout to prevent long waits on failure
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      
      try {
        // Call the API endpoint for creating PO
        const response = await axios.post('/api/purchasing/orders/create', poData, {
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.data.success) {
          console.log('API returned PO data:', response.data.order);
          return { ...response.data.order, isFromMock: false };
        }
        
        throw new Error(response.data.message || 'Failed to create PO');
      } catch (apiError) {
        clearTimeout(timeoutId);
        console.warn('API call failed, falling back to mock data:', apiError);
        
        // Generate a unique ID for the mock PO
        const uniqueId = `PO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        
        // Create a mock response that mimics server response
        const mockResponse: PurchaseOrder = {
          ...poData as any,
          id: uniqueId,
          poNumber: `PO/MOCK/${Date.now().toString().slice(-4)}`,
          status: 'pending',
          orderDate: new Date().toISOString(),
          expectedDelivery: poData.expectedDelivery || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          items: poData.items || [],
          totalAmount: poData.items ? poData.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0) : 0,
          isFromMock: true
        };
        
        console.log('Created mock PO:', mockResponse);
        return mockResponse; // Return mock data on failure
      }
    } catch (error: any) {
      console.error('Unexpected error creating PO:', error);
      return rejectWithValue(error.message || 'Failed to create purchase order');
    }
  }
);

export const updatePurchaseOrderStatus = createAsyncThunk(
  'purchaseOrders/updateStatus',
  async ({ id, status }: { id: string; status: PurchaseOrder['status'] }, thunkAPI) => {
    try {
      // Attempt to call API with a timeout to prevent long waits on failure
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout

      const response = await axios.patch(`/api/purchasing/orders/${id}/status`, { status }, {
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      return response.data;
    } catch (error: any) {
      console.error('Error updating purchase order status:', error);
      
      // Create a simpler mock response that doesn't depend on getState
      // This avoids issues with getState() being undefined in some contexts
      console.log('Using mock data for status update due to API failure');
      
      // Return a minimal mock response that the reducers can handle
      return { 
        id, 
        status, 
        mockUpdate: true, 
        poNumber: `PO-${id.split('-')[1] || 'unknown'}`,
        updatedAt: new Date().toISOString()
      };
    }
  }
);

const purchaseOrdersSlice = createSlice({
  name: 'purchaseOrders',
  initialState,
  reducers: {
    // For non-async actions
    setCurrentOrder: (state, action: PayloadAction<PurchaseOrder | null>) => {
      state.currentOrder = action.payload;
    },
    // For directly adding an order when we don't want to go through the API (e.g., for testing)
    addPurchaseOrderDirectly: (state, action: PayloadAction<PurchaseOrder>) => {
      state.orders.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    // Handle fetchPurchaseOrders
    builder
      .addCase(fetchPurchaseOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPurchaseOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
        state.isFromMock = action.payload.isFromMock;
        state.message = action.payload.message;
        state.error = null;
      })
      .addCase(fetchPurchaseOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch purchase orders';
      });

    // Handle createPurchaseOrder
    builder
      .addCase(createPurchaseOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPurchaseOrder.fulfilled, (state, action) => {
        state.loading = false;
        // Add the new order to the orders array (at the beginning)
        if (action.payload) {
          state.orders.unshift(action.payload as PurchaseOrder);
        }
      })
      .addCase(createPurchaseOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create purchase order';
      });

    // Handle updatePurchaseOrderStatus
    builder
      .addCase(updatePurchaseOrderStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePurchaseOrderStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.orders.findIndex(order => order.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
      })
      .addCase(updatePurchaseOrderStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to update order status';
      });
  },
});

export const { setCurrentOrder, addPurchaseOrderDirectly } = purchaseOrdersSlice.actions;
export default purchaseOrdersSlice.reducer;
