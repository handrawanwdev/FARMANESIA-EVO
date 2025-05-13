import { configureStore } from '@reduxjs/toolkit';
import purchaseOrdersReducer from './purchaseOrdersSlice';
import dashboardReducer from './dashboardSlice';

const store = configureStore({
  reducer: {
    purchaseOrders: purchaseOrdersReducer,
    dashboard: dashboardReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
