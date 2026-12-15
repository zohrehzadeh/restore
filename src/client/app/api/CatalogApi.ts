import { createApi } from "@reduxjs/toolkit/query/react";
import type { Product } from "../models/Product";
import { baseQueryWithErrorHandling } from "./baseApi";

export const catalogApi = createApi({
    reducerPath: 'catalogApi',
    baseQuery: baseQueryWithErrorHandling,
    endpoints: (builder) => ({
        fetchProducts: builder.query<Product[], void>({
            query: () => 'products'
        }),
        fetchProductDetails: builder.query<Product, number>({
            query: (id: number) => `products/${id}`
        })
    })
});

export const { useFetchProductsQuery, useFetchProductDetailsQuery } = catalogApi;
