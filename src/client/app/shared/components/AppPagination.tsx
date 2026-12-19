import { Box, Pagination, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import type { Pagination as PaginationMetadata } from '../../models/pagination';

type Props = {
    metadata: PaginationMetadata;
    onPageChange: (page: number) => void;
    disabled?: boolean;
};

export default function AppPagination({ metadata, onPageChange, disabled = false }: Props) {
    const { currentPage, totalPages, pageSize, totalCount } = metadata;
    const { t } = useTranslation();
    if (totalCount === 0 || totalPages === 0) return null;

    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, totalCount);

    return (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, pt: 4, borderTop: 1, borderColor: 'divider' }}>
            <Typography variant="body2" color="text.secondary" aria-live="polite">
                {t('catalog.pagination', { start: startItem, end: endItem, total: totalCount })}
            </Typography>
            <Pagination
                aria-label={t('catalog.productPages')}
                color="primary"
                shape="rounded"
                siblingCount={0}
                sx={{ '& .MuiPaginationItem-root': { minWidth: { xs: 30, sm: 38 }, height: { xs: 32, sm: 38 }, mx: 0.25 } }}
                count={totalPages}
                page={currentPage}
                disabled={disabled}
                onChange={(_, page) => onPageChange(page)}
            />
        </Box>
    );
}
