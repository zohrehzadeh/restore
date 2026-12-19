import type { Basket } from '../models/basket';
import { basketApi } from './basketApi';
import { orderApi } from './orderApi';

export const checkoutApi = basketApi.injectEndpoints({
    endpoints: builder => ({
        createPaymentIntent: builder.mutation<Basket, void>({
            query: () => ({ url: 'payments', method: 'POST' }),
            extraOptions: { silent: true },
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(basketApi.util.updateQueryData('fetchBasket', undefined, draft => {
                        Object.assign(draft, data);
                    }));
                } catch {
                    return;
                }
            }
        }),
        synchronizePayment: builder.mutation<Basket, string>({
            query: paymentIntentId => ({
                url: `payments/${encodeURIComponent(paymentIntentId)}/synchronize`,
                method: 'POST'
            }),
            extraOptions: { silent: true },
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(basketApi.util.updateQueryData('fetchBasket', undefined, draft => {
                        Object.assign(draft, data);
                    }));
                    dispatch(orderApi.util.invalidateTags(['Order']));
                } catch {
                    return;
                }
            }
        })
    })
});

export const { useCreatePaymentIntentMutation, useSynchronizePaymentMutation } = checkoutApi;
