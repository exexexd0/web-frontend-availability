import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface UserState {
  isAuthenticated: 0 | 1;
  token: string | null;
  error: string | null;
}

const initialState: UserState = {
  isAuthenticated: 0,
  token: null,
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<string>) {
      state.isAuthenticated = 1;
      state.token = action.payload;
      state.error = null;
    },
    clearSession(state) {
      state.isAuthenticated = 0;
      state.token = null;
      state.error = null;
    },
    setAuthError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const { setSession, clearSession, setAuthError } = userSlice.actions;
export default userSlice.reducer;
