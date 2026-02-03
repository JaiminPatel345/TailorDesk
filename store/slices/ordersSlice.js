import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderService } from '../../services/database';

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await orderService.getAll(filters);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async ({ customerId, totalPrice, expectedDate, items }, { rejectWithValue, dispatch }) => {
    try {
      // 1. Create Order
      const orderId = await orderService.create(customerId, totalPrice, expectedDate);

      // 2. Add Items
      for (const item of items) {
        await orderService.addItem(
          orderId,
          item.entityId,
          item.entityName,
          item.price,
          item.measurements
        );
      }

      // 3. Return the full order object for the UI (requires re-fetching single order)
      const newOrder = await orderService.getById(orderId);
      return newOrder;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      await orderService.updateStatus(id, status);
      return { id, status };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    items: [],
    filteredItems: [],
    status: 'idle', // idle | loading | succeeded | failed
    error: null,
    filterConfig: { status: 'all', dateFilter: 'all' }, // Persist filters in Redux if needed
  },
  reducers: {
    setFilterConfig: (state, action) => {
      state.filterConfig = action.payload;
    },
    filterOrders: (state, action) => {
      // Client-side filtering logic can go here or be handled in the component
      // For now, let's keep it simple
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Orders
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // Create Order
      .addCase(createOrder.fulfilled, (state, action) => {
        state.items.unshift(action.payload); // Add new order to top
      })
      // Update Status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const { id, status } = action.payload;
        const existingOrder = state.items.find(order => order.id === id);
        if (existingOrder) {
          existingOrder.status = status;
        }
      });
  },
});

export const { setFilterConfig } = ordersSlice.actions;

export default ordersSlice.reducer;
