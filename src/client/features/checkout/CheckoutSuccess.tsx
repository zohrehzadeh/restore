import { useEffect, useRef, useState } from 'react';
import { CheckCircleOutlined, HourglassTop } from '@mui/icons-material';
import { Alert, Button, Paper, Stack, Typography } from '@mui/material';
import { skipToken } from '@reduxjs/toolkit/query/react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSynchronizePaymentMutation } from '../../app/api/checkoutApi';
import { useFetchOrderDetailedQuery } from '../../app/api/orderApi';
import type { Order } from '../../app/models/order';
import { currencyFormat } from '../basket/basketUtils';
import { stripePromise } from './checkoutUtils';

type PaymentResult = {
    paymentStatus?: string;
    paymentIntentId?: string;
    orderId?: number;
    order?: Order;
};

const parseOrderId = (value: unknown) => {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
};

export default function CheckoutSuccess() {
    const location = useLocation();
    const navigate = useNavigate();
    const [synchronizePayment] = useSynchronizePaymentMutation();
    const [params] = useSearchParams();
    const { t } = useTranslation();
    const clientSecret = params.get('payment_intent_client_secret');
    const result = location.state as PaymentResult | null;
    const orderId = parseOrderId(params.get('orderId')) ??
        parseOrderId(result?.orderId) ??
        parseOrderId(result?.order?.id);
    const { data: fetchedOrder, isError: orderError, refetch: refetchOrder } =
        useFetchOrderDetailedQuery(orderId ?? skipToken);
    const order = fetchedOrder ?? result?.order;
    const [error, setError] = useState('');
    const mismatchNotified = useRef(false);

    useEffect(() => {
        if (!clientSecret) return;
        let active = true;
        const verifyPayment = async () => {
            try {
                const stripe = await stripePromise;
                if (!stripe) throw new Error(t('checkout.verifyStripeLoad'));
                const response = await stripe.retrievePaymentIntent(clientSecret);
                if (!active) return;
                if (response.error || !response.paymentIntent) throw new Error(t('checkout.verifyFailed'));
                const intent = response.paymentIntent;
                if (intent.status === 'succeeded') {
                    await synchronizePayment(intent.id).unwrap().catch(() => undefined);
                }
                navigate('/checkout/success', {
                    replace: true,
                    state: {
                        paymentStatus: intent.status,
                        paymentIntentId: intent.id,
                        orderId
                    }
                });
            } catch (cause) {
                if (active) setError(cause instanceof Error ? cause.message : t('checkout.verifyGeneric'));
            }
        };
        void verifyPayment();
        return () => { active = false; };
    }, [clientSecret, navigate, orderId, synchronizePayment, t]);

    useEffect(() => {
        if (order?.orderStatus !== 'PaymentMismatch' || mismatchNotified.current) return;
        mismatchNotified.current = true;
        toast.error(t('checkout.mismatchToast'));
        void refetchOrder();
    }, [order?.orderStatus, refetchOrder, t]);

    const succeeded = !clientSecret && result?.paymentStatus === 'succeeded';
    const processing = !clientSecret && result?.paymentStatus === 'processing';
    const mismatch = order?.orderStatus === 'PaymentMismatch';
    const localizedStatus = order ? t(`orderStatus.${order.orderStatus}`, { defaultValue: order.orderStatus }) : '';

    return (
        <Paper sx={{ p: { xs: 4, md: 8 }, textAlign: 'center', maxWidth: 720, mx: 'auto', border: 1, borderColor: 'divider' }}>
            <Stack spacing={3} sx={{ alignItems: 'center' }}>
                {clientSecret ? error ? <Alert severity="error">{error}</Alert> : <Typography role="status">{t('checkout.verifying')}</Typography>
                    : succeeded || processing ? <>
                        {succeeded ? <CheckCircleOutlined color="success" sx={{ fontSize: 64 }} /> : <HourglassTop color="info" sx={{ fontSize: 64 }} />}
                        <Typography variant="h3" component="h1">{mismatch ? t('checkout.reviewNeededTitle') : succeeded ? t('checkout.successTitle') : t('checkout.processingTitle')}</Typography>
                        <Typography color="text.secondary">{mismatch ? t('checkout.mismatchBody') : succeeded ? t('checkout.successBody') : t('checkout.processingBody')}</Typography>
                        {mismatch && <Alert severity="error">{t('checkout.mismatchDetected')}</Alert>}
                        {order && <Stack spacing={0.5} sx={{ width: '100%', p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                            <Typography variant="subtitle1">{t('orders.titleWithNumber', { id: order.id })}</Typography>
                            <Typography variant="body2" color="text.secondary">{t('checkout.orderLine', { status: localizedStatus, total: currencyFormat(order.total) })}</Typography>
                        </Stack>}
                        {orderError && <Alert severity="warning">{t('checkout.orderLoadWarning')}</Alert>}
                        {result?.paymentIntentId && <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>{t('checkout.paymentReference', { reference: result.paymentIntentId })}</Typography>}
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: '100%', justifyContent: 'center' }}>
                            {order && <Button component={Link} to={`/orders/${order.id}`} variant="contained">{t('checkout.viewOrder')}</Button>}
                            <Button component={Link} to="/orders" variant={order ? 'outlined' : 'contained'}>{t('checkout.orderHistory')}</Button>
                            <Button component={Link} to="/catalog" variant="text">{t('common.continueShopping')}</Button>
                        </Stack>
                    </> : <>
                        <Typography variant="h4" component="h1">{t('checkout.notCompleted')}</Typography>
                        <Alert severity="warning">{result?.paymentStatus ? t('checkout.furtherAction') : t('checkout.noPayment')}</Alert>
                        <Button component={Link} to="/checkout" variant="outlined">{t('checkout.returnCheckout')}</Button>
                        <Button component={Link} to="/catalog" variant="contained">{t('common.continueShopping')}</Button>
                    </>}
            </Stack>
        </Paper>
    );
}
