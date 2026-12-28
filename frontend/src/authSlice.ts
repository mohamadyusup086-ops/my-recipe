import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError, authApi, extractErrorMessage } from './api';
import { clearToken, getToken, setToken } from './session';
import type { ApiErrorData, User } from './types';

interface AuthState {
  user: User | null;
  token: string | null;
  hydrated: boolean;
  loading: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
}

const initialState: AuthState = {
  user: null,
  token: null,
  hydrated: false,
  loading: false,
  error: null,
  fieldErrors: {},
};

function toRejectPayload(err: unknown): ApiErrorData {
  if (err instanceof ApiError) return { message: err.message, errors: err.errors };
  return { message: extractErrorMessage(err) };
}

export const hydrateSession = createAsyncThunk<{ token: string; user: User } | null>(
  'auth/hydrate',
  async () => {
    const token = await getToken();
    if (!token) return null;
    try {
      const res = await authApi.me(token);
      return { token, user: res.data };
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await clearToken();
      }
      return null;
    }
  },
);

export const registerUser = createAsyncThunk<
  { token: string; user: User },
  { name: string; email: string; password: string },
  { rejectValue: ApiErrorData }
>('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const res = await authApi.register(payload);
    await setToken(res.data.token);
    return res.data;
  } catch (err) {
    return rejectWithValue(toRejectPayload(err));
  }
});

export const loginUser = createAsyncThunk<
  { token: string; user: User },
  { email: string; password: string },
  { rejectValue: ApiErrorData }
>('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const res = await authApi.login(payload);
    await setToken(res.data.token);
    return res.data;
  } catch (err) {
    return rejectWithValue(toRejectPayload(err));
  }
});

export const fetchProfile = createAsyncThunk<User, void, { rejectValue: ApiErrorData }>(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const res = await authApi.me();
      return res.data;
    } catch (err) {
      return rejectWithValue(toRejectPayload(err));
    }
  },
);

export const updateProfile = createAsyncThunk<
  User,
  { name?: string; email?: string; current_password?: string; new_password?: string },
  { rejectValue: ApiErrorData }
>('auth/updateProfile', async (payload, { rejectWithValue }) => {
  try {
    const res = await authApi.updateMe(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(toRejectPayload(err));
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await authApi.logout();
  } catch {
    // Tetap hapus sesi lokal meski server tidak terjangkau
  }
  await clearToken();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
      state.fieldErrors = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateSession.fulfilled, (state, action) => {
        state.hydrated = true;
        if (action.payload) {
          state.token = action.payload.token;
          state.user = action.payload.user;
        }
      })
      .addCase(hydrateSession.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message ?? 'Registrasi gagal';
        state.fieldErrors = action.payload?.errors ?? {};
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message ?? 'Login gagal';
        state.fieldErrors = action.payload?.errors ?? {};
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message ?? 'Gagal memperbarui profil';
        state.fieldErrors = action.payload?.errors ?? {};
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.error = null;
        state.fieldErrors = {};
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
