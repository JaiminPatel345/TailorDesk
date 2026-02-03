import { configureStore } from '@reduxjs/toolkit';
import ordersReducer from './slices/ordersSlice';
import customersReducer from './slices/customersSlice';

export const store = configureStore({
  reducer: {
    orders: ordersReducer,
    customers: customersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Disable checks for non-serializable data (dates/functions) if any slip in, though we should avoid them
    }),
});
