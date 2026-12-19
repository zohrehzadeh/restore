import { useEffect, useRef, useState } from 'react';
import { CheckCircleOutlined, HourglassTop } from '@mui/icons-material';
import { Alert, Button, Paper, Stack, Typography } from '@mui/material';
import { skipToken } from '@reduxjs/toolkit/query/react';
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
                if (!stripe) throw new Error('Stripe could not load. Check your connection and refresh to retry verification.');
                const response = await stripe.retrievePaymentIntent(clientSecret);
                if (!active) return;
                if (response.error || !response.paymentIntent) throw new Error('Could not verify your payment. Check Stripe before attempting another payment.');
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
                if (active) setError(cause instanceof Error ? cause.message : 'Could not verify payment.');
            }
        };
        void verifyPayment();
        return () => { active = false; };
    }, [clientSecret, navigate, orderId, synchronizePayment]);

    useEffect(() => {
        if (order?.orderStatus !== 'PaymentMismatch' || mismatchNotified.current) return;
        mismatchNotified.current = true;
        toast.error('The payment amount does not match the order total. Refreshing the order status.');
        void refetchOrder();
    }, [order?.orderStatus, refetchOrder]);

    const succeeded = !clientSecret && result?.paymentStatus === 'succeeded';
    const processing = !clientSecret && result?.paymentStatus === 'processing';
    const mismatch = order?.orderStatus === 'PaymentMismatch';

    return (
        <Paper sx={{ p: { xs: 4, md: 8 }, textAlign: 'center', maxWidth: 720, mx: 'auto', border: 1, borderColor: 'divider' }}>
            <Stack spacing={3} sx={{ alignItems: 'center' }}>
                {clientSecret ? error ? <Alert severity="error">{error}</Alert> : <Typography role="status">Verifying your payment...</Typography>
                    : succeeded || processing ? <>
                        {succeeded ? <CheckCircleOutlined color="success" sx={{ fontSize: 64 }} /> : <HourglassTop color="info" sx={{ fontSize: 64 }} />}
                        <Typography variant="h3" component="h1">{mismatch ? 'Payment needs review.' : succeeded ? 'Payment successful.' : 'Payment processing.'}</Typography>
                        <Typography color="text.secondary">{mismatch ? 'Stripe confirmed payment, but the charged amount does not match the order total. Do not fulfil this order until it is reviewed.' : succeeded ? 'Thank you! Stripe has confirmed your payment.' : 'Your payment has been submitted and is still processing. Please do not pay again.'}</Typography>
                        {mismatch && <Alert severity="error">Payment/order amount mismatch detected. The order status was refreshed from the server.</Alert>}
                        {order && <Stack spacing={0.5} sx={{ width: '100%', p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                            <Typography variant="subtitle1">Order #{order.id}</Typography>
                            <Typography variant="body2" color="text.secondary">Status: {order.orderStatus} · Total: {currencyFormat(order.total)}</Typography>
                        </Stack>}
                        {orderError && <Alert severity="warning">Payment was confirmed, but your order details could not be loaded yet. Check order history.</Alert>}
                        {result?.paymentIntentId && <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>Payment reference: {result.paymentIntentId}</Typography>}
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: '100%', justifyContent: 'center' }}>
                            {order && <Button component={Link} to={`/orders/${order.id}`} variant="contained">View order</Button>}
                            <Button component={Link} to="/orders" variant={order ? 'outlined' : 'contained'}>Order history</Button>
                            <Button component={Link} to="/catalog" variant="text">Continue shopping</Button>
                        </Stack>
                    </> : <>
                        <Typography variant="h4" component="h1">Payment not completed</Typography>
                        <Alert severity="warning">{result?.paymentStatus ? 'Your payment requires further action or a different payment method. Review checkout before trying again.' : 'There is no confirmed payment to display.'}</Alert>
                        <Button component={Link} to="/checkout" variant="outlined">Return to checkout</Button>
                        <Button component={Link} to="/catalog" variant="contained">Continue shopping</Button>
                    </>}
            </Stack>
        </Paper>
    );
}
