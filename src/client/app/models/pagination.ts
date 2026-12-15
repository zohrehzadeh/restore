export type Pagination = {
    currentPage: number;
    totalPages: number;
    pageSize: number;
    totalCount: number;
};

export function parsePagination(header: string | null): Pagination | null {
    if (!header) return null;

    try {
        const value: unknown = JSON.parse(header);
        if (!value || typeof value !== 'object') return null;
        if (!('currentPage' in value) || typeof value.currentPage !== 'number'
            || !('totalPages' in value) || typeof value.totalPages !== 'number'
            || !('pageSize' in value) || typeof value.pageSize !== 'number'
            || !('totalCount' in value) || typeof value.totalCount !== 'number') return null;

        const { currentPage, totalPages, pageSize, totalCount } = value;
        if (![currentPage, totalPages, pageSize, totalCount].every(Number.isSafeInteger)
            || currentPage < 1 || pageSize < 1 || totalPages < 0 || totalCount < 0) return null;

        return { currentPage, totalPages, pageSize, totalCount };
    } catch {
        return null;
    }
}
