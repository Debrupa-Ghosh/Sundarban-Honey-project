import { createSlice } from '@reduxjs/toolkit';
import { apiSlice } from '../../api/apiSlice';

const userFromStorage = (() => {
  try {
    const item = localStorage.getItem('sundarban_user');
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
})();

const tokenFromStorage = localStorage.getItem('sundarban_token') || null;

const initialState = {
  user: userFromStorage,
  token: tokenFromStorage,
  isAuthenticated: !!userFromStorage,
  loading: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const payload = action.payload;
      const user = payload?.user || payload;
      const token = payload?.token || user?.token || null;

      state.user = user;
      if (token) state.token = token;
      state.isAuthenticated = true;

      try {
        localStorage.setItem('sundarban_user', JSON.stringify(user));
        if (token) {
          localStorage.setItem('sundarban_token', token);
        }
      } catch (err) {
        console.error('Failed to save user to storage', err);
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      try {
        localStorage.removeItem('sundarban_user');
        localStorage.removeItem('sundarban_token');
      } catch (err) {
        console.error('Failed to remove user from storage', err);
      }
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

export const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: '/auth/profile',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useGetMeQuery, useUpdateProfileMutation } = authApiSlice;
