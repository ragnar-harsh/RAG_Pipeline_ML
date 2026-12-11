// src/store/slices/userSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,          // { id, name, email, ... } when logged in
  userId: 1,        // convenience: cached numeric id
  status: 'idle',      // 'idle' | 'loading' | 'authenticated' | 'error'
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload ?? null;
      state.userId = action.payload?.id ?? null;
      state.status = action.payload ? 'authenticated' : 'idle';
      state.error = null;
    },
    setUserId: (state, action) => {
      state.userId = action.payload ?? null;
      if (state.user) state.user.id = action.payload ?? null;
    },
    clearUser: (state) => {
      state.user = null;
      state.userId = null;
      state.status = 'idle';
      state.error = null;
    },
    setUserStatus: (state, action) => {
      state.status = action.payload;
    },
    setUserError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setUser,
  setUserId,
  clearUser,
  setUserStatus,
  setUserError,
} = userSlice.actions;

/* ---- selectors ---- */
export const selectUser = (state) => state.user.user;
export const selectUserId = (state) => state.user.userId;
export const selectUserStatus = (state) => state.user.status;

export default userSlice.reducer;