
import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./authSlice";
import readingReducer from "./readingSlice";
import invoiceReducer from "./invoiceSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    readings: readingReducer,
    invoices: invoiceReducer,
  },
});

export default store;
