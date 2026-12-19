import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithErrorHandling } from "../../app/api/baseApi";
import type { LoginSchema } from "../../src/lib/loginSchema";
import type { User } from "../models/user";
import type { Address } from "../models/address";
import { toast } from "react-toastify";
import i18n from "../../src/i18n";
import { router } from "../routers/AppRoutes";

export const accountApi = createApi({
    reducerPath: 'accountApi',
    baseQuery: baseQueryWithErrorHandling,
    tagTypes: ['UserInfo', 'UserAddress'],
    endpoints: (builder) => ({
        login: builder.mutation<void, LoginSchema>({
            query: (creds) => {
                return {
                    url: 'login?useCookies=true',
                    method: 'POST',
                    body: creds
                }
            },
            async onQueryStarted(_, {dispatch, queryFulfilled}) {
                try {
                    await queryFulfilled;
                    dispatch(accountApi.util.invalidateTags(['UserInfo', 'UserAddress']))
                } catch (error) {
                    console.log(error);
                }
            }
        }),
        register: builder.mutation<void, object>({
            query: (creds) => {
                return {
                    url: 'account/register',
                    method: 'POST',
                    body: creds
                }
            },
            async onQueryStarted(_, {queryFulfilled}) {
                try {
                    await queryFulfilled;
                    toast.success(i18n.t('auth.registrationSuccess'));
                    router.navigate('/login');
                } catch (error) {
                    console.log(error);
                    throw error;
                }
            }
        }),
        userInfo: builder.query<User, void>({
            query: () => 'account/user-info',
            extraOptions: { silent: true },
            providesTags: ['UserInfo']
        }),
        logout: builder.mutation<void, void>({
            query: () => ({
                url: 'account/logout',
                method: 'POST'
            }),
            async onQueryStarted(_, {dispatch, queryFulfilled}) {
                try {
                    await queryFulfilled;
                    dispatch(accountApi.util.invalidateTags(['UserInfo', 'UserAddress']));
                    router.navigate('/');
                } catch (error) {
                    console.log(error);
                }
            }
        }),
        fetchAddress: builder.query<Address | null, void>({
            query: () => ({
                url: 'account/address'
            }),
            providesTags: ['UserAddress']
        }),
        updateUserAddress: builder.mutation<Address, Address>({
            query: (address) => ({
                url: 'account/address',
                method: 'POST',
                body: address
            }),
            onQueryStarted: async (_, {dispatch, queryFulfilled}) => {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(accountApi.util.upsertQueryData('fetchAddress', undefined, data));
                } catch {
                    return;
                }
            }
        })
    })
});

export const {useLoginMutation, useRegisterMutation, useLogoutMutation, 
    useUserInfoQuery, useLazyUserInfoQuery, useFetchAddressQuery, 
    useUpdateUserAddressMutation} = accountApi;