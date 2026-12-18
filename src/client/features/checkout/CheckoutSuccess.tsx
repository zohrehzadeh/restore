import { useEffect, useState } from 'react';
import { CheckCircleOutlined, HourglassTop } from '@mui/icons-material';
import { Alert, Button, Paper, Stack, Typography } from '@mui/material';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useSynchronizePaymentMutation } from '../../app/api/checkoutApi';
import { stripePromise } from './checkoutUtils';

type PaymentResult = { paymentStatus?: string; paymentIntentId?: string };

export default function CheckoutSuccess() {
    const location = useLocation();
    const navigate = useNavigate();
    const [synchronizePayment] = useSynchronizePaymentMutation();
    const [params] = useSearchParams();
    const clientSecret = params.get('payment_intent_client_secret');
    const result = location.state as PaymentResult | null;
    const [error, setError] = useState('');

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
                navigate('/checkout/success', { replace: true, state: {
                    paymentStatus: intent.status,
                    paymentIntentId: intent.id
                } });
            } catch (cause) {
                if (active) setError(cause instanceof Error ? cause.message : 'Could not verify payment.');
            }
        };
        void verifyPayment();
        return () => { active = false; };
    }, [clientSecret, navigate, synchronizePayment]);

    const succeeded = !clientSecret && result?.paymentStatus === 'succeeded';
    const processing = !clientSecret && result?.paymentStatus === 'processing';

    return (
        <Paper sx={{ p: { xs: 4, md: 8 }, textAlign: 'center', maxWidth: 720, mx: 'auto', border: 1, borderColor: 'divider' }}>
            <Stack spacing={3} sx={{ alignItems: 'center' }}>
                {clientSecret ? error ? <Alert severity="error">{error}</Alert> : <Typography role="status">Verifying your payment...</Typography>
                    : succeeded || processing ? <>
                        {succeeded ? <CheckCircleOutlined color="success" sx={{ fontSize: 64 }} /> : <HourglassTop color="info" sx={{ fontSize: 64 }} />}
                        <Typography variant="h3" component="h1">{succeeded ? 'Payment successful.' : 'Payment processing.'}</Typography>
                        <Typography color="text.secondary">{succeeded ? 'Thank you! Stripe has confirmed your payment.' : 'Your payment has been submitted and is still processing. Please do not pay again.'}</Typography>
                        {result?.paymentIntentId && <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>Payment reference: {result.paymentIntentId}</Typography>}
                    </> : <>
                        <Typography variant="h4" component="h1">Payment not completed</Typography>
                        <Alert severity="warning">{result?.paymentStatus ? 'Your payment requires further action or a different payment method. Review checkout before trying again.' : 'There is no confirmed payment to display.'}</Alert>
                        <Button component={Link} to="/checkout" variant="outlined">Return to checkout</Button>
                    </>}
                {(!clientSecret || error) && <Button component={Link} to="/catalog" variant="contained">Continue shopping</Button>}
            </Stack>
        </Paper>
    );
}
