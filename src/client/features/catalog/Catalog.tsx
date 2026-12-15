import { Alert, Box, Breadcrumbs, Button, Divider, Link, Skeleton, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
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
    <Box>
      <Breadcrumbs sx={{ mb: 4, fontSize: '0.75rem' }}>
        <Link component={RouterLink} to="/" color="inherit" underline="hover">Home</Link>
        <Typography variant="caption" color="text.primary">The collection</Typography>
      </Breadcrumbs>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap', gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="overline" color="secondary.main">FIND YOUR EVERYDAY EXTRAORDINARY</Typography>
          <Typography variant="h2" component="h1" sx={{ mt: 1, mb: 1.5 }}>The collection.</Typography>
          <Typography color="text.secondary">For whatever is on the horizon.</Typography>
        </Box>
        {data?.pagination && <Typography variant="body2" color="text.secondary">{data.pagination.totalCount} pieces to explore</Typography>}
      </Box>
      <Divider sx={{ mb: 4 }} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '200px minmax(0, 1fr)' }, gap: { xs: 4, md: 5 }, alignItems: 'start' }}>
        <CatalogSort />
        <Stack spacing={4} aria-busy={isFetching}>
          {isError ? (
            <Alert severity="error" action={
              <Button color="inherit" disabled={isFetching} onClick={() => refetch()}>Retry</Button>
            }>Could not load products. Please try again.</Alert>
          ) : !data ? (
            <Box role="status" aria-label="Loading products" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 3 }}>
              {Array.from({ length: Math.min(params.pageSize, 8) }, (_, index) => (
                <Box key={index}>
                  <Skeleton variant="rounded" sx={{ width: '100%', aspectRatio: '1 / 1.12', height: 'auto' }} />
                  <Skeleton width="35%" sx={{ mt: 2 }} />
                  <Skeleton width="85%" height={32} />
                  <Skeleton width="50%" height={40} />
                </Box>
              ))}
            </Box>
          ) : data.items.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
              <Typography variant="h5" sx={{ mb: 1 }}>Nothing here just yet.</Typography>
              <Typography color="text.secondary">Try another selection to find your next favorite.</Typography>
            </Box>
          ) : (
            <>
              <ProductList products={data.items} />
              {data.pagination && (
                <AppPagination metadata={data.pagination} disabled={isFetching}
                  onPageChange={page => {
                    dispatch(setPageNumber(page));
                    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
                  }} />
              )}
            </>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
