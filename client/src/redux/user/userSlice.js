import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  currentUser: null,
  error: null,
  loading: false,
};

const start = (state) => {
  state.loading = true;
  state.error = null;
};
const fail = (state, action) => {
  state.error = action.payload;
  state.loading = false;
};
const signedOut = (state) => {
  state.currentUser = null;
  state.loading = false;
  state.error = null;
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    signInStart: start,
    signInSuccess: (state, action) => {
      state.currentUser = action.payload;
      state.loading = false;
      state.error = null;
    },
    signInFailure: fail,
    updateUserStart: start,
    updateUserSuccess: (state, action) => {
      state.currentUser = action.payload;
      state.loading = false;
      state.error = null;
    },
    updateUserFailure: fail,
    deleteUserStart: start,
    deleteUserSuccess: signedOut,
    deleteUserFailure: fail,
    signOutUserStart: start,
    signOutUserSuccess: signedOut,
    signOutUserFailure: fail,
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  signInStart,
  signInSuccess,
  signInFailure,
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
  signOutUserStart,
  signOutUserSuccess,
  signOutUserFailure,
  clearError,
} = userSlice.actions;

export default userSlice.reducer;
