import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithErrorHandling } from './baseApi';
import type { CreateOrder, Order } from '../models/order';

export const orderApi = createApi({
    reducerPath: 'orderApi',
    baseQuery: baseQueryWithErrorHandling,
    tagTypes: ['Order'],
    endpoints: builder => ({
        fetchOrders: builder.query<Order[], void>({
            query: () => 'orders',
            extraOptions: { silent: true },
            providesTags: result => result
                ? [
                    ...result.map(({ id }) => ({ type: 'Order' as const, id })),
                    { type: 'Order' as const, id: 'LIST' }
                ]
                : [{ type: 'Order' as const, id: 'LIST' }]
        }),
        fetchOrderDetailed: builder.query<Order, number>({
            query: id => `orders/${id}`,
            extraOptions: { silent: true },
            providesTags: (_, __, id) => [{ type: 'Order', id }]
        }),
        createOrder: builder.mutation<Order, CreateOrder>({
            query: order => ({
                url: 'orders',
                method: 'POST',
                body: order
            }),
            invalidatesTags: [{ type: 'Order', id: 'LIST' }]
        })
    })
});

export const {
    useFetchOrdersQuery,
    useFetchOrderDetailedQuery,
    useCreateOrderMutation
} = orderApi;
