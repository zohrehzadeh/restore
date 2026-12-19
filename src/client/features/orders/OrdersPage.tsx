import { ArrowForward, ListAlt } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Divider, Paper, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useFetchOrdersQuery } from '../../app/api/orderApi';
import { formatDate } from '../../src/i18n/format';
import { currencyFormat } from '../basket/basketUtils';

const statusColor = (status: string): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    if (status === 'PaymentReceived' || status === 'Delivered') return 'success';
    if (status === 'Pending' || status === 'PaymentMismatch') return 'warning';
    if (status === 'PaymentFailed' || status === 'Cancelled') return 'error';
    if (status === 'Processing' || status === 'Shipped') return 'info';
    return 'default';
};

export default function OrdersPage() {
    const { data: orders, isLoading, isFetching, isError, refetch } = useFetchOrdersQuery();
    const { t } = useTranslation();

    return (
        <Box>
            <Typography variant="overline" color="text.secondary">{t('orders.eyebrow')}</Typography>
            <Typography variant="h2" component="h1" sx={{ mt: 1, mb: 4 }}>{t('orders.title')}</Typography>
            <Divider sx={{ mb: 4 }} />
            {isLoading ? (
                <Stack spacing={2} role="status" aria-label={t('orders.loading')}>
                    <Skeleton variant="rounded" height={72} />
                    <Skeleton variant="rounded" height={72} />
                    <Skeleton variant="rounded" height={72} />
                </Stack>
            ) : isError ? (
                <Alert severity="error" action={<Button color="inherit" disabled={isFetching} onClick={() => refetch()}>{t('common.retry')}</Button>}>
                    {t('orders.loadError')}
                </Alert>
            ) : !orders?.length ? (
                <Paper sx={{ textAlign: 'center', px: 3, py: { xs: 7, md: 10 }, border: 1, borderColor: 'divider' }}>
                    <ListAlt sx={{ fontSize: 48, color: 'secondary.main', mb: 3 }} />
                    <Typography variant="h3" component="h2" sx={{ mb: 2 }}>{t('orders.emptyTitle')}</Typography>
                    <Typography color="text.secondary" sx={{ mb: 4 }}>{t('orders.emptyText')}</Typography>
                    <Button component={Link} to="/catalog" variant="contained" size="large" endIcon={<ArrowForward />}>{t('common.exploreCollection')}</Button>
                </Paper>
            ) : (
                <TableContainer component={Paper} sx={{ border: 1, borderColor: 'divider' }} aria-busy={isFetching}>
                    <Table aria-label={t('orders.tableLabel')}>
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('common.order')}</TableCell>
                                <TableCell>{t('common.date')}</TableCell>
                                <TableCell>{t('common.status')}</TableCell>
                                <TableCell align="right">{t('common.total')}</TableCell>
                                <TableCell align="right">{t('common.details')}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orders.map(order => (
                                <TableRow key={order.id} hover>
                                    <TableCell sx={{ fontWeight: 600 }}>#{order.id}</TableCell>
                                    <TableCell>{formatDate(order.orderDate, { dateStyle: 'medium' })}</TableCell>
                                    <TableCell><Chip size="small" label={t(`orderStatus.${order.orderStatus}`, { defaultValue: order.orderStatus })} color={statusColor(order.orderStatus)} /></TableCell>
                                    <TableCell align="right">{currencyFormat(order.total)}</TableCell>
                                    <TableCell align="right">
                                        <Button component={Link} to={`/orders/${order.id}`} size="small">{t('common.view')}</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Box>
    );
}
