import { createApi } from '@reduxjs/toolkit/query/react';
import type { AdminDashboard, AdminUser, AuditLog } from '../models/admin';
import type { Order } from '../models/order';
import type { Product } from '../models/Product';
import { baseQueryWithErrorHandling } from './baseApi';

export const adminApi = createApi({
    reducerPath: 'adminApi',
    baseQuery: baseQueryWithErrorHandling,
    tagTypes: ['Product', 'AdminOrder', 'AdminUser', 'Audit'],
    endpoints: builder => ({
        createProduct: builder.mutation<Product, FormData>({
            query: data => ({
                url: 'products',
                method: 'POST',
                body: data
            }),
            invalidatesTags: [
                { type: 'Product', id: 'LIST' },
                { type: 'Product', id: 'FILTERS' },
                { type: 'Audit', id: 'LIST' }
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
                { type: 'Product', id },
                { type: 'Audit', id: 'LIST' }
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
                { type: 'Product', id },
                { type: 'Audit', id: 'LIST' }
            ]
        }),
        restoreProduct: builder.mutation<void, number>({
            query: id => ({
                url: `products/${id}/restore`,
                method: 'POST'
            }),
            invalidatesTags: (_, __, id) => [
                { type: 'Product', id: 'LIST' },
                { type: 'Product', id: 'FILTERS' },
                { type: 'Product', id },
                { type: 'Audit', id: 'LIST' }
            ]
        }),
        fetchAdminDashboard: builder.query<AdminDashboard, void>({
            query: () => 'admin/dashboard'
        }),
        fetchAuditLog: builder.query<AuditLog[], void>({
            query: () => 'admin/audit?take=100',
            providesTags: [{ type: 'Audit', id: 'LIST' }]
        }),
        fetchAdminOrders: builder.query<Order[], string | undefined>({
            query: status => ({
                url: 'admin/orders',
                params: status ? { status } : undefined
            }),
            providesTags: result => result
                ? [
                    ...result.map(({ id }) => ({ type: 'AdminOrder' as const, id })),
                    { type: 'AdminOrder' as const, id: 'LIST' }
                ]
                : [{ type: 'AdminOrder' as const, id: 'LIST' }]
        }),
        updateOrderStatus: builder.mutation<Order, { id: number; status: number }>({
            query: ({ id, status }) => ({
                url: `admin/orders/${id}/status`,
                method: 'POST',
                body: { status }
            }),
            invalidatesTags: (_, __, { id }) => [
                { type: 'AdminOrder', id },
                { type: 'AdminOrder', id: 'LIST' },
                { type: 'Audit', id: 'LIST' }
            ]
        }),
        refundOrder: builder.mutation<Order, number>({
            query: id => ({
                url: `admin/orders/${id}/refund`,
                method: 'POST'
            }),
            invalidatesTags: (_, __, id) => [
                { type: 'AdminOrder', id },
                { type: 'AdminOrder', id: 'LIST' },
                { type: 'Audit', id: 'LIST' }
            ]
        }),
        fetchAdminUsers: builder.query<AdminUser[], void>({
            query: () => 'admin/users',
            providesTags: [{ type: 'AdminUser', id: 'LIST' }]
        }),
        updateUserRoles: builder.mutation<void, { id: string; roles: string[] }>({
            query: ({ id, roles }) => ({
                url: `admin/users/${id}/roles`,
                method: 'POST',
                body: { roles }
            }),
            invalidatesTags: [
                { type: 'AdminUser', id: 'LIST' },
                { type: 'Audit', id: 'LIST' }
            ]
        }),
        updateUserLockout: builder.mutation<void, { id: string; locked: boolean }>({
            query: ({ id, locked }) => ({
                url: `admin/users/${id}/lockout`,
                method: 'POST',
                body: { locked }
            }),
            invalidatesTags: [
                { type: 'AdminUser', id: 'LIST' },
                { type: 'Audit', id: 'LIST' }
            ]
        })
    })
});

export const {
    useCreateProductMutation,
    useUpdateProductMutation,
    useDeleteProductMutation,
    useRestoreProductMutation,
    useFetchAdminDashboardQuery,
    useFetchAuditLogQuery,
    useFetchAdminOrdersQuery,
    useUpdateOrderStatusMutation,
    useRefundOrderMutation,
    useFetchAdminUsersQuery,
    useUpdateUserRolesMutation,
    useUpdateUserLockoutMutation
} = adminApi;
