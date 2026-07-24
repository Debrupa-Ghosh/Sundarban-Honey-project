import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    prepareHeaders: (headers, { getState }) => {
      // You can add token here if using local storage
      return headers;
    },
  }),
  tagTypes: ['User', 'Product', 'Order', 'Cart'],
  endpoints: (builder) => ({}),
});
