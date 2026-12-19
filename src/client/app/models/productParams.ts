export type ProductSort = 'name' | 'price' | 'priceDesc';

export type ProductParams = {
    orderBy: ProductSort;
    searchTerm: string;
    brands: string[];
    types: string[];
    pageNumber: number;
    pageSize: number;
    includeInactive?: boolean;
};
