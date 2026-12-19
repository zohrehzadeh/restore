import { configureStore } from "@reduxjs/toolkit"
import { counterSlice } from "../../features/contact/counterReducer"
import { uiSlice } from "../layout/uiSlice"
import { errorApi } from "../api/errorApi"
import { catalogApi } from "../api/CatalogApi"
import { basketApi } from "../api/basketApi"
import { accountApi } from "../api/accountApi"
import { orderApi } from "../api/orderApi"
import { adminApi } from "../api/adminApi"
import { catalogSlice } from "../../features/catalog/catalogSlice"
import { useDispatch, useSelector } from "react-redux"


export const store = configureStore({
    reducer: {
        [errorApi.reducerPath]: errorApi.reducer,   // state.errorApi
        [catalogApi.reducerPath]: catalogApi.reducer,
        [basketApi.reducerPath]: basketApi.reducer,
        [accountApi.reducerPath]: accountApi.reducer,
        [orderApi.reducerPath]: orderApi.reducer,
        [adminApi.reducerPath]: adminApi.reducer,
        catalog: catalogSlice.reducer,
        counter: counterSlice.reducer,
        ui: uiSlice.reducer
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(accountApi.middleware, errorApi.middleware, catalogApi.middleware, basketApi.middleware, orderApi.middleware, adminApi.middleware)
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()