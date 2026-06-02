import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  driver: null,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    setDriver: (state, action) => {
      state.driver = action.payload;
    },

    logoutDriver: (state) => {
      state.driver = null;
    },
  },
});

export const {
  setDriver,
  logoutDriver,
} = authSlice.actions;

export default authSlice.reducer;