import { ArrowBack, ArrowForward } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Divider, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { skipToken } from '@reduxjs/toolkit/query/react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useFetchOrderDetailedQuery } from '../../app/api/orderApi';
import { formatDate } from '../../src/i18n/format';
import { currencyFormat } from '../basket/basketUtils';

const statusColor = (status: string): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    if (status === 'PaymentReceived' || status === 'Delivered') return 'success';
    if (status === 'Pending' || status === 'PaymentMismatch') return 'warning';
    if (status === 'PaymentFailed' || status === 'Cancelled') return 'error';
    if (status === 'Processing' || status === 'Shipped') return 'info';
    return 'default';
};

export default function OrderDetailedPage() {
    const { id } = useParams();
    const orderId = Number(id);
    const validId = Number.isInteger(orderId) && orderId > 0;
    const { data: order, isLoading, isFetching, isError, refetch } = useFetchOrderDetailedQuery(
        validId ? orderId : skipToken);
    const { t } = useTranslation();

    useEffect(() => {
        if (order?.orderStatus !== 'Pending') return;
        const timeout = window.setTimeout(() => void refetch(), 3000);
        return () => window.clearTimeout(timeout);
    }, [order?.orderStatus, refetch]);

    if (!validId) return <Navigate to="/not-found" replace />;

    return (
        <Box>
            <Button component={Link} to="/orders" startIcon={<ArrowBack />} sx={{ px: 0, mb: 3 }}>{t('orders.back')}</Button>
            {isLoading ? (
                <Stack spacing={2} role="status" aria-label={t('orders.loadingOrder')}>
                    <Skeleton variant="rounded" height={140} />
                    <Skeleton variant="rounded" height={320} />
                </Stack>
            ) : isError ? (
                <Alert severity="error" action={<Button color="inherit" disabled={isFetching} onClick={() => refetch()}>{t('common.retry')}</Button>}>
                    {t('orders.loadOneError')}
                </Alert>
            ) : !order ? (
                <Alert severity="warning">{t('orders.unavailable')}</Alert>
            ) : (
                <Stack spacing={4} aria-busy={isFetching}>
                    <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                        <Box>
                            <Typography variant="overline" color="text.secondary">{t('orders.detailsEyebrow')}</Typography>
                            <Typography variant="h2" component="h1" sx={{ mt: 1 }}>{t('orders.titleWithNumber', { id: order.id })}</Typography>
                            <Typography color="text.secondary" sx={{ mt: 1 }}>{t('orders.placed', { date: formatDate(order.orderDate, { dateStyle: 'medium', timeStyle: 'short' }), email: order.buyerEmail })}</Typography>
                        </Box>
                        <Chip label={t(`orderStatus.${order.orderStatus}`, { defaultValue: order.orderStatus })} color={statusColor(order.orderStatus)} />
                    </Box>
                    <Divider />
                    {order.orderStatus === 'PaymentMismatch' && (
                        <Alert severity="error">
                            {t('orders.mismatchWarning')}
                        </Alert>
                    )}
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
                            <Typography variant="h6" component="h2" sx={{ mb: 2 }}>{t('checkout.shippingAddress')}</Typography>
                            <Typography>{order.shippingAddress.name}</Typography>
                            <Typography color="text.secondary">{order.shippingAddress.line1}</Typography>
                            {order.shippingAddress.line2 && <Typography color="text.secondary">{order.shippingAddress.line2}</Typography>}
                            <Typography color="text.secondary">
                                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postal_code}
                            </Typography>
                            <Typography color="text.secondary">{order.shippingAddress.country}</Typography>
                        </Paper>
                        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
                            <Typography variant="h6" component="h2" sx={{ mb: 2 }}>{t('orders.payment')}</Typography>
                            <Typography>{t('orders.cardEnding', { brand: order.paymentSummary.brand.toUpperCase(), last4: order.paymentSummary.last4 })}</Typography>
                            <Typography color="text.secondary">{t('orders.cardExpires', { month: order.paymentSummary.exp_month, year: order.paymentSummary.exp_year })}</Typography>
                        </Paper>
                    </Box>
                    <Paper sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: 'divider' }}>
                        <Typography variant="h6" component="h2" sx={{ mb: 3 }}>{t('orders.itemsTitle')}</Typography>
                        <Stack spacing={2} divider={<Divider flexItem />}>
                            {order.orderItems.map(item => (
                                <Box key={item.productId} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Box component="img" src={item.pictureUrl} alt={item.name}
                                        sx={{ width: 64, height: 64, objectFit: 'contain', bgcolor: 'action.hover', borderRadius: 1 }} />
                                    <Box sx={{ flex: 1 }}>
                                        <Typography sx={{ fontWeight: 600 }}>{item.name}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {t('checkout.quantityLine', { quantity: item.quantity, price: currencyFormat(item.price) })}
                                        </Typography>
                                    </Box>
                                    <Typography sx={{ fontWeight: 600 }}>{currencyFormat(item.price * item.quantity)}</Typography>
                                </Box>
                            ))}
                        </Stack>
                    </Paper>
                    <Paper sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: 'divider', alignSelf: { md: 'flex-end' }, width: { xs: '100%', md: 400 } }}>
                        <Stack spacing={1.5}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">{t('common.subtotal')}</Typography>
                                <Typography>{currencyFormat(order.subtotal)}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">{t('common.delivery')}</Typography>
                                <Typography>{order.deliveryFee === 0 ? t('common.onUs') : currencyFormat(order.deliveryFee)}</Typography>
                            </Box>
                            {order.discount > 0 && <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color="text.secondary">{t('common.discount')}</Typography>
                                <Typography>-{currencyFormat(order.discount)}</Typography>
                            </Box>}
                            <Divider />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="h6">{t('common.total')}</Typography>
                                <Typography variant="h5">{currencyFormat(order.total)}</Typography>
                            </Box>
                        </Stack>
                    </Paper>
                    <Button component={Link} to="/catalog" endIcon={<ArrowForward />} sx={{ alignSelf: 'flex-start' }}>{t('common.continueShopping')}</Button>
                </Stack>
            )}
        </Box>
    );
}
