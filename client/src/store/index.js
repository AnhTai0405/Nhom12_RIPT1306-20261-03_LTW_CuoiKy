import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import readingReducer from "./readingSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    readings: readingReducer,
  },
});

export default store;