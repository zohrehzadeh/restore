import { createApi } from "@reduxjs/toolkit/query/react";
import type { Product } from "../models/Product";
import { baseQueryWithErrorHandling } from "./baseApi";
import type { ProductParams } from "../models/productParams";
import type { ProductFilters, ProductsResponse } from "../models/productsResponse";
import { parsePagination } from "../models/pagination";

export const catalogApi = createApi({
    reducerPath: 'catalogApi',
    baseQuery: baseQueryWithErrorHandling,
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
                    ...(params.types.length > 0 && { types: params.types.join(',') })
                }
            }),
            transformResponse: (items: Product[], meta): ProductsResponse => ({
                items,
                pagination: parsePagination(meta?.response?.headers.get('Pagination') ?? null)
            })
        }),
        fetchFilters: builder.query<ProductFilters, void>({
            query: () => 'products/filters'
        }),
        fetchProductDetails: builder.query<Product, number>({
            query: (id: number) => `products/${id}`
        })
    })
});

export const { useFetchProductsQuery, useFetchProductDetailsQuery, useFetchFiltersQuery } = catalogApi;
