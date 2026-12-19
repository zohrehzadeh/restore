import { createApi } from '@reduxjs/toolkit/query/react';
import type { Product } from '../models/Product';
import { baseQueryWithErrorHandling } from './baseApi';

export const adminApi = createApi({
    reducerPath: 'adminApi',
    baseQuery: baseQueryWithErrorHandling,
    tagTypes: ['Product'],
    endpoints: builder => ({
        createProduct: builder.mutation<Product, FormData>({
            query: data => ({
                url: 'products',
                method: 'POST',
                body: data
            }),
            invalidatesTags: [
                { type: 'Product', id: 'LIST' },
                { type: 'Product', id: 'FILTERS' }
            ]
        }),
        updateProduct: builder.mutation<void, { id: number; data: FormData }>({
            query: ({ id, data }) => ({
                url: `products/${id}`,
                method: 'PUT',
                body: data
            }),
            invalidatesTags: (_, __, { id }) => [
                { type: 'Product', id: 'LIST' },
                { type: 'Product', id: 'FILTERS' },
                { type: 'Product', id }
            ]
        }),
        deleteProduct: builder.mutation<void, number>({
            query: id => ({
                url: `products/${id}`,
                method: 'DELETE'
            }),
            invalidatesTags: (_, __, id) => [
                { type: 'Product', id: 'LIST' },
                { type: 'Product', id: 'FILTERS' },
                { type: 'Product', id }
            ]
        })
    })
});

export const {
    useCreateProductMutation,
    useUpdateProductMutation,
    useDeleteProductMutation
} = adminApi;
