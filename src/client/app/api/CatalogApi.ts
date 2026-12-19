import { createApi } from "@reduxjs/toolkit/query/react";
import type { Product } from "../models/Product";
import { baseQueryWithErrorHandling } from "./baseApi";
import type { ProductParams } from "../models/productParams";
import type { ProductFilters, ProductsResponse } from "../models/productsResponse";
import { parsePagination } from "../models/pagination";

export const catalogApi = createApi({
    reducerPath: 'catalogApi',
    baseQuery: baseQueryWithErrorHandling,
    tagTypes: ['Product'],
    endpoints: (builder) => ({
        fetchProducts: builder.query<ProductsResponse, ProductParams>({
            query: (params) => ({
                url: 'products',
                params: {
                    orderBy: params.orderBy,
                    pageNumber: params.pageNumber,
                    pageSize: params.pageSize,
                    ...(params.searchTerm.trim() && { searchTerm: params.searchTerm.trim() }),
                    ...(params.brands.length > 0 && { brands: params.brands.join(',') }),
                    ...(params.types.length > 0 && { types: params.types.join(',') }),
                    ...(params.includeInactive && { includeInactive: true })
                }
            }),
            transformResponse: (items: Product[], meta): ProductsResponse => ({
                items,
                pagination: parsePagination(meta?.response?.headers.get('Pagination') ?? null)
            }),
            providesTags: [{ type: 'Product', id: 'LIST' }]
        }),
        fetchFilters: builder.query<ProductFilters, void>({
            query: () => 'products/filters',
            providesTags: [{ type: 'Product', id: 'FILTERS' }]
        }),
        fetchProductDetails: builder.query<Product, number>({
            query: (id: number) => `products/${id}`,
            providesTags: (_, __, id) => [{ type: 'Product', id }]
        })
    })
});

export const { useFetchProductsQuery, useFetchProductDetailsQuery, useFetchFiltersQuery } = catalogApi;
