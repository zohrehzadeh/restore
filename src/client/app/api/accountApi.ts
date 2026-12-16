import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithErrorHandling } from "./baseApi";
import type { User } from "../models/user";

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterCredentials extends LoginCredentials {
    displayName: string;
}

export const accountApi = createApi({
    reducerPath: 'accountApi',
    baseQuery: baseQueryWithErrorHandling,
    tagTypes: ['UserInfo'],
    endpoints: (builder) => ({
        login: builder.mutation<void, LoginCredentials>({
            query: (credentials) => ({
                url: 'login?useCookies=true',
                method: 'POST',
                body: credentials
            }),
            invalidatesTags: ['UserInfo']
        }),
        register: builder.mutation<void, RegisterCredentials>({
            query: (creds) => ({
                url: 'account/register',
                method: 'POST',
                body: creds
            })
        }),
        logout: builder.mutation<void, void>({
            query: () => ({
                url: 'account/logout',
                method: 'POST'
            }),
            invalidatesTags: ['UserInfo']
        }),
        userInfo: builder.query<User, void>({
            query: () => 'account/user-info',
            extraOptions: { silent401: true },
            providesTags: ['UserInfo']
        })
    })
});

export const { useLoginMutation, useRegisterMutation, useLogoutMutation, useUserInfoQuery } = accountApi;
