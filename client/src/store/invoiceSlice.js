import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../api/axiosClient';

export const fetchInvoices = createAsyncThunk(
  'invoices/fetchInvoices',
  async (params, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get('/invoices', { params });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi tải danh sách hóa đơn');
    }
  }
);

export const payInvoice = createAsyncThunk(
  'invoices/payInvoice',
  async (id, { rejectWithValue }) => {
    try {
      const res = await axiosClient.patch(`/invoices/${id}/pay`);
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Lỗi cập nhật thanh toán');
    }
  }
);

const invoiceSlice = createSlice({
  name: 'invoices',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvoices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(payInvoice.fulfilled, (state, action) => {
        state.items = state.items.map((inv) =>
          inv._id === action.payload._id ? { ...inv, status: 'Đã thu' } : inv
        );
      });
  }
});

export default invoiceSlice.reducer;