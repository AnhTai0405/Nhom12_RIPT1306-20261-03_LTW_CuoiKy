
import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import invoiceApi from "../api/invoiceApi";

const getError = (error, fallback) =>
  error.response?.data?.message || fallback;

export const fetchInvoices = createAsyncThunk(
  "invoices/fetchAll",
  async (params, { rejectWithValue }) => {
    try {
      const response = await invoiceApi.getAll(params);

      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        getError(
          error,
          "Không thể tải danh sách hóa đơn"
        )
      );
    }
  }
);

export const fetchInvoiceOptions = createAsyncThunk(
  "invoices/fetchOptions",
  async (params, { rejectWithValue }) => {
    try {
      const response =
        await invoiceApi.getOptions(params);

      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        getError(
          error,
          "Không thể tải dữ liệu tạo hóa đơn"
        )
      );
    }
  }
);

export const fetchInvoiceDetail = createAsyncThunk(
  "invoices/fetchDetail",
  async (id, { rejectWithValue }) => {
    try {
      const response = await invoiceApi.getById(id);

      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        getError(
          error,
          "Không thể tải chi tiết hóa đơn"
        )
      );
    }
  }
);

export const createInvoice = createAsyncThunk(
  "invoices/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await invoiceApi.create(payload);

      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        getError(error, "Không thể tạo hóa đơn")
      );
    }
  }
);

export const confirmInvoicePayment = createAsyncThunk(
  "invoices/confirmPayment",
  async (id, { rejectWithValue }) => {
    try {
      const response = await invoiceApi.markAsPaid(id);

      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        getError(
          error,
          "Không thể xác nhận thanh toán"
        )
      );
    }
  }
);

const initialState = {
  invoices: [],
  contracts: [],
  buildings: [],
  selectedInvoice: null,

  optionsMonth: null,
  optionsYear: null,

  loading: false,
  optionsLoading: false,
  detailLoading: false,
  creating: false,
  paying: false,

  error: null,
  optionsError: null,
  detailError: null,
  actionError: null,
  success: null,

  listRequestId: null,
  optionsRequestId: null,
  detailRequestId: null,
};

const invoiceSlice = createSlice({
  name: "invoices",

  initialState,

  reducers: {
    clearInvoiceMessages: (state) => {
      state.error = null;
      state.optionsError = null;
      state.detailError = null;
      state.actionError = null;
      state.success = null;
    },

    clearSelectedInvoice: (state) => {
      state.selectedInvoice = null;
      state.detailLoading = false;
      state.detailError = null;
      state.detailRequestId = null;
    },

    resetInvoiceOptions: (state) => {
      state.contracts = [];
      state.buildings = [];
      state.optionsMonth = null;
      state.optionsYear = null;
      state.optionsLoading = false;
      state.optionsError = null;
      state.optionsRequestId = null;
    },

    resetInvoices: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      .addCase(
        fetchInvoices.pending,
        (state, action) => {
          state.loading = true;
          state.error = null;

          state.listRequestId =
            action.meta.requestId;
        }
      )

      .addCase(
        fetchInvoices.fulfilled,
        (state, action) => {
          if (
            state.listRequestId !==
            action.meta.requestId
          ) {
            return;
          }

          state.loading = false;

          state.invoices = Array.isArray(
            action.payload
          )
            ? action.payload
            : [];

          state.listRequestId = null;
        }
      )

      .addCase(
        fetchInvoices.rejected,
        (state, action) => {
          if (
            state.listRequestId !==
            action.meta.requestId
          ) {
            return;
          }

          state.loading = false;

          state.error =
            action.payload ||
            "Không thể tải hóa đơn";

          state.listRequestId = null;
        }
      )

      .addCase(
        fetchInvoiceOptions.pending,
        (state, action) => {
          state.optionsLoading = true;
          state.optionsError = null;
          state.contracts = [];
          state.buildings = [];
          state.optionsMonth = null;
          state.optionsYear = null;

          state.optionsRequestId =
            action.meta.requestId;
        }
      )

      .addCase(
        fetchInvoiceOptions.fulfilled,
        (state, action) => {
          if (
            state.optionsRequestId !==
            action.meta.requestId
          ) {
            return;
          }

          state.optionsLoading = false;

          state.contracts =
            action.payload.contracts || [];

          state.buildings =
            action.payload.buildings || [];

          state.optionsMonth =
            action.payload.month;

          state.optionsYear =
            action.payload.year;

          state.optionsRequestId = null;
        }
      )

      .addCase(
        fetchInvoiceOptions.rejected,
        (state, action) => {
          if (
            state.optionsRequestId !==
            action.meta.requestId
          ) {
            return;
          }

          state.optionsLoading = false;

          state.optionsError =
            action.payload ||
            "Không thể tải dữ liệu tạo hóa đơn";

          state.optionsRequestId = null;
        }
      )

      .addCase(
        fetchInvoiceDetail.pending,
        (state, action) => {
          state.detailLoading = true;
          state.detailError = null;
          state.selectedInvoice = null;

          state.detailRequestId =
            action.meta.requestId;
        }
      )

      .addCase(
        fetchInvoiceDetail.fulfilled,
        (state, action) => {
          if (
            state.detailRequestId !==
            action.meta.requestId
          ) {
            return;
          }

          state.detailLoading = false;

          state.selectedInvoice =
            action.payload;

          state.detailRequestId = null;
        }
      )

      .addCase(
        fetchInvoiceDetail.rejected,
        (state, action) => {
          if (
            state.detailRequestId !==
            action.meta.requestId
          ) {
            return;
          }

          state.detailLoading = false;

          state.detailError =
            action.payload ||
            "Không thể tải chi tiết hóa đơn";

          state.detailRequestId = null;
        }
      )

      .addCase(
        createInvoice.pending,
        (state) => {
          state.creating = true;
          state.actionError = null;
          state.success = null;
        }
      )

      .addCase(
        createInvoice.fulfilled,
        (state) => {
          state.creating = false;

          state.success =
            "Tạo hóa đơn thành công";

          state.contracts = [];
          state.optionsMonth = null;
          state.optionsYear = null;
          state.optionsLoading = false;
          state.optionsRequestId = null;

          state.listRequestId = null;
          state.loading = false;
        }
      )

      .addCase(
        createInvoice.rejected,
        (state, action) => {
          state.creating = false;

          state.actionError =
            action.payload ||
            "Không thể tạo hóa đơn";
        }
      )

      .addCase(
        confirmInvoicePayment.pending,
        (state) => {
          state.paying = true;
          state.actionError = null;
          state.success = null;
        }
      )

      .addCase(
        confirmInvoicePayment.fulfilled,
        (state, action) => {
          state.paying = false;

          const invoice = action.payload;

          const index = state.invoices.findIndex(
            (item) => item._id === invoice._id
          );

          if (index !== -1) {
            state.invoices[index] = invoice;
          }

          if (
            state.selectedInvoice?._id ===
            invoice._id
          ) {
            state.selectedInvoice = invoice;
          }

          state.listRequestId = null;
          state.loading = false;
          state.detailRequestId = null;
          state.detailLoading = false;

          state.success =
            "Xác nhận thanh toán thành công";
        }
      )

      .addCase(
        confirmInvoicePayment.rejected,
        (state, action) => {
          state.paying = false;

          state.actionError =
            action.payload ||
            "Không thể xác nhận thanh toán";
        }
      );
  },
});

export const {
  clearInvoiceMessages,
  clearSelectedInvoice,
  resetInvoiceOptions,
  resetInvoices,
} = invoiceSlice.actions;

export default invoiceSlice.reducer;
