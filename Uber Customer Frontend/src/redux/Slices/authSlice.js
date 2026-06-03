import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  customer: null,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    setCustomer: (state, action) => {
      state.customer = action.payload;
    },

    logoutCustomer: (state) => {
      state.customer = null;
    },
  },
});

export const {
  setCustomer,
  logoutCustomer,
} = authSlice.actions;

export default authSlice.reducer;