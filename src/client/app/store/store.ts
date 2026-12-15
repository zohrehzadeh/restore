import { configureStore } from "@reduxjs/toolkit"
import { counterSlice } from "../../features/contact/counterReducer"
import { uiSlice } from "../layout/uiSlice"
import { errorApi } from "../api/errorApi"
import { useDispatch, useSelector } from "react-redux"

export const store = configureStore({
    reducer: {
        [errorApi.reducerPath]: errorApi.reducer,   // state.errorApi
        counter: counterSlice.reducer,
        ui: uiSlice.reducer
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(errorApi.middleware)
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()