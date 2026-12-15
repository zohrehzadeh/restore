import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ProductParams, ProductSort } from '../../app/models/productParams';

const initialState: ProductParams = {
    orderBy: 'name',
    searchTerm: '',
    brands: [],
    types: [],
    pageNumber: 1,
    pageSize: 8
};

export const catalogSlice = createSlice({
    name: 'catalog',
    initialState,
    reducers: {
        setOrderBy(state, action: PayloadAction<ProductSort>) {
            state.orderBy = action.payload;
            state.pageNumber = 1;
        },
        setSearchTerm(state, action: PayloadAction<string>) {
            state.searchTerm = action.payload;
            state.pageNumber = 1;
        },
        setBrands(state, action: PayloadAction<string[]>) {
            state.brands = action.payload;
            state.pageNumber = 1;
        },
        setTypes(state, action: PayloadAction<string[]>) {
            state.types = action.payload;
            state.pageNumber = 1;
        },
        setPageSize(state, action: PayloadAction<number>) {
            state.pageSize = Math.min(50, Math.max(1, Math.trunc(action.payload) || 8));
            state.pageNumber = 1;
        },
        setPageNumber(state, action: PayloadAction<number>) {
            state.pageNumber = Math.max(1, Math.trunc(action.payload) || 1);
        },
        resetParams() {
            return initialState;
        }
    }
});

export const { setOrderBy, setSearchTerm, setBrands, setTypes, setPageSize, setPageNumber, resetParams } = catalogSlice.actions;
