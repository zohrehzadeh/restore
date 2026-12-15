import { createApi } from "@reduxjs/toolkit/query/react";
import type { Basket, BasketItem } from "../models/basket";
import { baseQueryWithErrorHandling } from "./baseApi";

type BasketChange = { productId: number; quantity: number; item?: BasketItem };

export const basketApi = createApi({
    reducerPath: 'basketApi',
    baseQuery: baseQueryWithErrorHandling,
    tagTypes: ['Basket'],
    endpoints: (builder) => ({
        fetchBasket: builder.query<Basket, void>({
            query: () => 'basket',
            providesTags: ['Basket']
        }),
        addBasketItem: builder.mutation<Basket, BasketChange>({
            query: ({ productId, quantity }) => ({
                url: 'basket',
                method: 'POST',
                params: { productId, quantity }
            }),
            async onQueryStarted({ productId, quantity, item }, { dispatch, queryFulfilled }) {
                const patch = dispatch(basketApi.util.updateQueryData('fetchBasket', undefined, draft => {
                    const existing = draft.items.find(entry => entry.productId === productId);
                    if (existing) existing.quantity += quantity;
                    else if (item) draft.items.push({ ...item, quantity });
                }));
                try {
                    await queryFulfilled;
                } catch {
                    patch.undo();
                }
            },
            invalidatesTags: ['Basket']
        }),
        removeBasketItem: builder.mutation<void, BasketChange>({
            query: ({ productId, quantity }) => ({
                url: 'basket',
                method: 'DELETE',
                params: { productId, quantity }
            }),
            async onQueryStarted({ productId, quantity }, { dispatch, queryFulfilled }) {
                const patch = dispatch(basketApi.util.updateQueryData('fetchBasket', undefined, draft => {
                    const item = draft.items.find(entry => entry.productId === productId);
                    if (!item) return;
                    item.quantity -= quantity;
                    if (item.quantity <= 0) draft.items = draft.items.filter(entry => entry.productId !== productId);
                }));
                try {
                    await queryFulfilled;
                } catch {
                    patch.undo();
                }
            },
            invalidatesTags: ['Basket']
        })
    })
});

export const { useFetchBasketQuery, useAddBasketItemMutation, useRemoveBasketItemMutation } = basketApi;
