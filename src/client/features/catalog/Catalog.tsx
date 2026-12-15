import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useFetchProductsQuery } from '../../app/api/CatalogApi';
import { useAppDispatch, useAppSelector } from '../../app/store/store';
import AppPagination from '../../app/shared/components/AppPagination';
import { setPageNumber } from './catalogSlice';
import ProductList from './ProductList';
import CatalogSort from './CatalogSort';

export default function Catalog() {
  const params = useAppSelector(state => state.catalog);
  const dispatch = useAppDispatch();
  const { currentData: data, isFetching, isError, refetch } = useFetchProductsQuery(params);

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '240px 1fr' }, gap: 3, alignItems: 'start' }}>
      <CatalogSort />
      <Stack spacing={2} aria-busy={isFetching}>
        <Typography variant="h4" component="h1">Catalog</Typography>
        {isError ? (
          <Alert severity="error" action={
            <Button color="inherit" disabled={isFetching} onClick={() => refetch()}>Retry</Button>
          }>
            Could not load products. Please try again.
          </Alert>
        ) : !data ? (
          <Box role="status" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <CircularProgress size={24} />
            <Typography>Loading products...</Typography>
          </Box>
        ) : data.items.length === 0 ? (
          <Alert severity="info">No products match your selections.</Alert>
        ) : (
          <>
            <ProductList products={data.items} />
            {data.pagination && (
              <AppPagination
                metadata={data.pagination}
                disabled={isFetching}
                onPageChange={page => {
                  dispatch(setPageNumber(page));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        )}
      </Stack>
    </Box>
  );
}
