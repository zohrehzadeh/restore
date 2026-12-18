import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, Button, Divider, Paper, Stack, Typography } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { Elements } from '@stripe/react-stripe-js';
import type { StripeElementsOptions } from '@stripe/stripe-js';
import { Link } from 'react-router-dom';
import { useFetchBasketQuery } from '../../app/api/basketApi';
import { useCreatePaymentIntentMutation } from '../../app/api/checkoutApi';
import type { Basket } from '../../app/models/basket';
import { useAppSelector } from '../../app/store/store';
import OrderSummary from '../basket/OrderSummary';
import CheckoutStepper from './CheckoutStepper';
import { checkoutError, stripePromise } from './checkoutUtils';

function CheckoutSession({ basket }: { basket: Basket }) {
    const [createPaymentIntent, { data, isLoading, isError, error }] = useCreatePaymentIntentMutation();
    const started = useRef(false);
    const [stripeFailed, setStripeFailed] = useState(false);
    const [busy, setBusy] = useState(false);
    const darkMode = useAppSelector(state => state.ui.darkMode);

    useEffect(() => {
        if (!started.current) {
            started.current = true;
            void createPaymentIntent();
        }
        let active = true;
        void stripePromise?.then(stripe => {
            if (active && !stripe) setStripeFailed(true);
        });
        return () => { active = false; };
    }, [createPaymentIntent]);

    const clientSecret = data?.clientSecret;
    const options = useMemo<StripeElementsOptions | undefined>(() => clientSecret ? {
        clientSecret,
        appearance: { labels: 'floating', theme: darkMode ? 'night' : 'stripe' }
    } : undefined, [clientSecret, darkMode]);

    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.7fr) minmax(300px, 1fr)' }, gap: { xs: 4, lg: 6 }, alignItems: 'start' }}>
            <Box>
                {stripeFailed ? <Alert severity="error">Stripe could not load. Check your connection and refresh the page.</Alert>
                    : isError ? <Alert severity="error" action={<Button color="inherit" disabled={isLoading} onClick={() => createPaymentIntent()}>Retry</Button>}>
                        {checkoutError(error, 'Could not prepare checkout. Please try again.')}
                    </Alert>
                        : !options || isLoading ? <Paper sx={{ p: 4 }}><Typography role="status">Preparing your secure checkout...</Typography></Paper>
                            : data && <Elements stripe={stripePromise} options={options} key={data.clientSecret}>
                                <CheckoutStepper basket={data} onBusyChange={setBusy} />
                            </Elements>}
                {data && !data.clientSecret && !isLoading && !isError && <Alert severity="error">The payment session is unavailable. Return to your bag and try again.</Alert>}
            </Box>
            <OrderSummary items={basket.items} checkout disabled={busy} />
        </Box>
    );
}

export default function CheckoutPage() {
    const { data: basket, isLoading, isError, isFetching, refetch } = useFetchBasketQuery();
    const sessionKey = basket ? JSON.stringify([basket.basketId, basket.items.map(item => [item.productId, item.quantity, item.price])]) : '';

    return (
        <Box>
            <Button component={Link} to="/basket" startIcon={<ArrowBack />} sx={{ px: 0, mb: 3 }}>Back to your bag</Button>
            <Typography variant="overline" color="text.secondary">THE FINAL STRETCH</Typography>
            <Typography variant="h2" component="h1" sx={{ mt: 1, mb: 4 }}>Checkout.</Typography>
            <Divider sx={{ mb: 4 }} />
            {isLoading ? <Typography role="status">Loading your bag...</Typography>
                : isError ? <Alert severity="error" action={<Button color="inherit" disabled={isFetching} onClick={() => refetch()}>Retry</Button>}>Could not load your bag.</Alert>
                    : !basket?.items.length ? <Paper sx={{ p: 5, textAlign: 'center' }}>
                        <Stack spacing={3} sx={{ alignItems: 'center' }}>
                            <Typography variant="h5">Your bag is empty.</Typography>
                            <Button component={Link} to="/catalog" variant="contained">Explore the collection</Button>
                        </Stack>
                    </Paper>
                        : !stripePromise ? <Alert severity="error">Stripe is not configured. Set VITE_STRIPE_PK to your publishable key in .env.local and restart Vite.</Alert>
                            : <CheckoutSession key={sessionKey} basket={basket} />}
        </Box>
    );
}
