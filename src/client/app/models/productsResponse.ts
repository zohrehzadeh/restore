import type { Product } from './Product';
import type { Pagination } from './pagination';

export type ProductsResponse = {
    items: Product[];
    pagination: Pagination | null;
};

export type ProductFilters = {
    brands: string[];
    types: string[];
};
