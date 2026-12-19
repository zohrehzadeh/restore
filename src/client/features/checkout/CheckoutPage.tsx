import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, Button, Divider, Paper, Stack, Typography } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { Elements } from '@stripe/react-stripe-js';
import type { StripeElementsOptions } from '@stripe/stripe-js';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useFetchBasketQuery } from '../../app/api/basketApi';
import { useCreatePaymentIntentMutation } from '../../app/api/checkoutApi';
import type { Basket } from '../../app/models/basket';
import { useAppSelector } from '../../app/store/store';
import { normalizeLanguage } from '../../src/i18n';
import OrderSummary from '../basket/OrderSummary';
import CheckoutStepper from './CheckoutStepper';
import { checkoutError, stripePromise } from './checkoutUtils';

function CheckoutSession({ basket }: { basket: Basket }) {
    const [createPaymentIntent, { data, isLoading, isError, error }] = useCreatePaymentIntentMutation();
    const started = useRef(false);
    const [stripeFailed, setStripeFailed] = useState(false);
    const [busy, setBusy] = useState(false);
    const darkMode = useAppSelector(state => state.ui.darkMode);
    const { t, i18n } = useTranslation();
    const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);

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
        locale: language,
        appearance: { labels: 'floating', theme: darkMode ? 'night' : 'stripe' }
    } : undefined, [clientSecret, darkMode, language]);

    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.7fr) minmax(300px, 1fr)' }, gap: { xs: 4, lg: 6 }, alignItems: 'start' }}>
            <Box>
                {stripeFailed ? <Alert severity="error">{t('checkout.stripeLoadError')}</Alert>
                    : isError ? <Alert severity="error" action={<Button color="inherit" disabled={isLoading} onClick={() => createPaymentIntent()}>{t('common.retry')}</Button>}>
                        {checkoutError(error, t('checkout.prepareError'))}
                    </Alert>
                        : !options || isLoading ? <Paper sx={{ p: 4 }}><Typography role="status">{t('checkout.preparing')}</Typography></Paper>
                            : data && <Elements stripe={stripePromise} options={options} key={`${data.clientSecret}-${language}`}>
                                <CheckoutStepper basket={data} onBusyChange={setBusy} />
                            </Elements>}
                {data && !data.clientSecret && !isLoading && !isError && <Alert severity="error">{t('checkout.unavailable')}</Alert>}
            </Box>
            <OrderSummary items={basket.items} checkout disabled={busy} />
        </Box>
    );
}

export default function CheckoutPage() {
    const { data: basket, isLoading, isError, isFetching, refetch } = useFetchBasketQuery();
    const { t } = useTranslation();
    const sessionKey = basket ? JSON.stringify([basket.basketId, basket.items.map(item => [item.productId, item.quantity, item.price])]) : '';

    return (
        <Box>
            <Button component={Link} to="/basket" startIcon={<ArrowBack />} sx={{ px: 0, mb: 3 }}>{t('checkout.backToBag')}</Button>
            <Typography variant="overline" color="text.secondary">{t('checkout.eyebrow')}</Typography>
            <Typography variant="h2" component="h1" sx={{ mt: 1, mb: 4 }}>{t('checkout.title')}</Typography>
            <Divider sx={{ mb: 4 }} />
            {isLoading ? <Typography role="status">{t('checkout.loadingBag')}</Typography>
                : isError ? <Alert severity="error" action={<Button color="inherit" disabled={isFetching} onClick={() => refetch()}>{t('common.retry')}</Button>}>{t('checkout.bagLoadError')}</Alert>
                    : !basket?.items.length ? <Paper sx={{ p: 5, textAlign: 'center' }}>
                        <Stack spacing={3} sx={{ alignItems: 'center' }}>
                            <Typography variant="h5">{t('checkout.emptyBag')}</Typography>
                            <Button component={Link} to="/catalog" variant="contained">{t('common.exploreCollection')}</Button>
                        </Stack>
                    </Paper>
                        : !stripePromise ? <Alert severity="error">{t('checkout.stripeMissing')}</Alert>
                            : <CheckoutSession key={sessionKey} basket={basket} />}
        </Box>
    );
}
