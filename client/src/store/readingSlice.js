
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import meterReadingApi from "../api/meterReadingApi";

const getError = (error, fallback) =>
  error.response?.data?.message || fallback;

export const fetchReadingOptions = createAsyncThunk(
  "readings/fetchOptions",
  async (params, { rejectWithValue }) => {
    try {
      const response = await meterReadingApi.getOptions(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        getError(error, "Không thể tải dữ liệu điện nước")
      );
    }
  }
);

export const fetchReadings = createAsyncThunk(
  "readings/fetchAll",
  async (params, { rejectWithValue }) => {
    try {
      const response = await meterReadingApi.getAll(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        getError(error, "Không thể tải danh sách chỉ số")
      );
    }
  }
);

export const saveBulkReadings = createAsyncThunk(
  "readings/saveBulk",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await meterReadingApi.bulkSave(payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        getError(error, "Không thể lưu chỉ số điện nước")
      );
    }
  }
);

const initialState = {
  readings: [],
  rooms: [],
  buildings: [],
  month: null,
  year: null,
  loading: false,
  listLoading: false,
  saving: false,
  error: null,
  success: null,
  summary: null,
  optionsRequestId: null,
  listRequestId: null,
};

const readingSlice = createSlice({
  name: "readings",
  initialState,

  reducers: {
    clearReadingMessages: (state) => {
      state.error = null;
      state.success = null;
    },

    resetReadings: () => initialState,
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchReadingOptions.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.optionsRequestId = action.meta.requestId;
      })

      .addCase(fetchReadingOptions.fulfilled, (state, action) => {
        if (state.optionsRequestId !== action.meta.requestId) {
          return;
        }

        state.loading = false;
        state.rooms = action.payload.rooms || [];
        state.buildings = action.payload.buildings || [];
        state.month = action.payload.month;
        state.year = action.payload.year;
        state.optionsRequestId = null;
      })

      .addCase(fetchReadingOptions.rejected, (state, action) => {
        if (state.optionsRequestId !== action.meta.requestId) {
          return;
        }

        state.loading = false;
        state.error = action.payload || "Không thể tải dữ liệu";
        state.optionsRequestId = null;
      })

      .addCase(fetchReadings.pending, (state, action) => {
        state.listLoading = true;
        state.error = null;
        state.listRequestId = action.meta.requestId;
      })

      .addCase(fetchReadings.fulfilled, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) {
          return;
        }

        state.listLoading = false;
        state.readings = Array.isArray(action.payload)
          ? action.payload
          : [];
        state.listRequestId = null;
      })

      .addCase(fetchReadings.rejected, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) {
          return;
        }

        state.listLoading = false;
        state.error = action.payload || "Không thể tải chỉ số";
        state.listRequestId = null;
      })

      .addCase(saveBulkReadings.pending, (state) => {
        state.saving = true;
        state.error = null;
        state.success = null;
        state.summary = null;
      })

      .addCase(saveBulkReadings.fulfilled, (state, action) => {
        state.saving = false;
        state.summary = action.payload;
        state.success = "Lưu chỉ số điện nước thành công";
      })

      .addCase(saveBulkReadings.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || "Lưu chỉ số thất bại";
      });
  },
});

export const {
  clearReadingMessages,
  resetReadings,
} = readingSlice.actions;

export default readingSlice.reducer;
