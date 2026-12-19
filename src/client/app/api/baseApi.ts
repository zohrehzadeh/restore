import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import type { BaseQueryApi, FetchArgs } from "@reduxjs/toolkit/query";
import { toast } from "react-toastify";
import i18n from "../../src/i18n";
import { startLoading, stopLoading } from "../layout/uiSlice";

const customBaseQuery = fetchBaseQuery({
    baseUrl: '/api',
    credentials: 'include'
});

type ErrorResponse = string | { title: string } | { errors: string[] };

// Turns the different .NET error shapes into one message. Validation errors
// ({ errors: [...] }) are thrown so the calling component can show them in-page.
const getErrorMessage = (data: ErrorResponse): string => {
    if (typeof data === 'string') return data;
    if (data && 'errors' in data) throw Object.values(data.errors).flat().join(', ');
    return data?.title ?? i18n.t('errors.requestFailed');
};

export const baseQueryWithErrorHandling = async (
    args: string | FetchArgs,
    api: BaseQueryApi,
    extraOptions: object
) => {
    api.dispatch(startLoading());                      // spinner on
    const result = await customBaseQuery(args, api, extraOptions);
    api.dispatch(stopLoading());                       // spinner off

    if (!result.error) return result;

    console.log(result.error);

    const status = result.error.status === 'PARSING_ERROR'
        ? result.error.originalStatus
        : result.error.status;
    const data = result.error.data as ErrorResponse;

    const { silent } = (extraOptions ?? {}) as { silent?: boolean };
    if (silent) return result;

    const { router } = await import("../routers/AppRoutes");

    switch (status) {
        case 400:
        case 401:
        case 409:
            toast.error(getErrorMessage(data));
            break;
        case 404:
            router.navigate('/not-found');
            break;
        case 500:
            router.navigate('/server-error', { state: { error: data } });
            break;
        default:
            toast.error(i18n.t('errors.requestFailedRetry'));
            break;
    }
    return result;
}
