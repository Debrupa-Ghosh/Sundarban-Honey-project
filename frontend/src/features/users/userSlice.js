import { apiSlice } from '../../api/apiSlice';

export const userApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query({
      query: () => '/users',
      providesTags: ['User'],
    }),
    verifySeller: builder.mutation({
      query: (id) => ({
        url: `/users/${id}/verify-seller`,
        method: 'PUT',
      }),
      invalidatesTags: ['User'],
    }),
    getPendingSellers: builder.query({
      query: () => '/users/pending-sellers',
      providesTags: ['User'],
    }),
    getAllSellers: builder.query({
      query: () => '/users/sellers',
      providesTags: ['User'],
    }),
    getSellerProfile: builder.query({
      query: (id) => `/users/seller/${id}`,
      providesTags: ['User'],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useVerifySellerMutation,
  useGetPendingSellersQuery,
  useGetAllSellersQuery,
  useGetSellerProfileQuery
} = userApiSlice;
