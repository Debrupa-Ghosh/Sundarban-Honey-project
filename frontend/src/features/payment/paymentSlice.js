import { apiSlice } from '../../api/apiSlice';

export const paymentApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRazorpayKey: builder.query({
      query: () => '/payment/key',
      providesTags: ['Payment'],
    }),
    createRazorpayOrder: builder.mutation({
      query: (data) => ({
        url: '/payment/create-order',
        method: 'POST',
        body: data,
      }),
    }),
    verifyPayment: builder.mutation({
      query: (data) => ({
        url: '/payment/verify',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useGetRazorpayKeyQuery,
  useCreateRazorpayOrderMutation,
  useVerifyPaymentMutation,
} = paymentApiSlice;
