import { ArrowBack, ArrowForward, ShoppingBagOutlined } from '@mui/icons-material';
import { Alert, Box, Button, Divider, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useFetchBasketQuery } from '../../app/api/basketApi';
import BasketItem from './BasketItemPage';
import OrderSummary from './OrderSummary';

export default function BasketPage() {
  const { data: basket, isLoading, isFetching, isError, refetch } = useFetchBasketQuery();
  const { t } = useTranslation();
  const itemCount = basket?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <Box>
      <Button component={Link} to="/catalog" startIcon={<ArrowBack />} sx={{ px: 0, mb: 3 }}>{t('common.backToCollection')}</Button>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2, flexWrap: 'wrap', mb: 4 }}>
        <Typography variant="h2" component="h1">{t('basket.title')}</Typography>
        {basket && !isError && <Typography color="text.secondary">{t('basket.itemCount', { count: itemCount })}</Typography>}
      </Box>
      <Divider sx={{ mb: 4 }} />
      {isLoading ? (
        <Stack spacing={2} role="status" aria-label={t('basket.loading')}>
          <Skeleton variant="rounded" height={170} />
          <Skeleton variant="rounded" height={170} />
        </Stack>
      ) : isError ? (
        <Alert severity="error" action={<Button color="inherit" disabled={isFetching} onClick={() => refetch()}>{t('common.retry')}</Button>}>
          {t('basket.loadError')}
        </Alert>
      ) : !basket ? (
        <Alert severity="error">{t('basket.unavailable')}</Alert>
      ) : basket.items.length === 0 ? (
        <Paper sx={{ textAlign: 'center', px: 3, py: { xs: 7, md: 10 }, border: 1, borderColor: 'divider' }}>
          <ShoppingBagOutlined sx={{ fontSize: 48, color: 'secondary.main', mb: 3 }} />
          <Typography variant="h3" component="h2" sx={{ mb: 2 }}>{t('basket.emptyTitle')}</Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>{t('basket.emptyText')}</Typography>
          <Button component={Link} to="/catalog" variant="contained" size="large" endIcon={<ArrowForward />}>{t('common.exploreCollection')}</Button>
        </Paper>
      ) : (
        <Box aria-busy={isFetching} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.7fr) minmax(300px, 1fr)' }, gap: { xs: 4, lg: 6 }, alignItems: 'start' }}>
          <Stack spacing={2}>
            {basket.items.map(item => <BasketItem key={item.productId} item={item} />)}
            <Typography variant="caption" color="text.secondary" sx={{ pt: 1 }}>{t('basket.adjust')}</Typography>
          </Stack>
          <OrderSummary items={basket.items} />
        </Box>
      )}
    </Box>
  );
}
