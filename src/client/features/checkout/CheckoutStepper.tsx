import { useRef, useState } from 'react';
import { Alert, Box, Button, Checkbox, FormControlLabel, Paper, Stack, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { AddressElement, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import type { ConfirmationToken } from '@stripe/stripe-js';
import { useBeforeUnload, useBlocker, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useFetchAddressQuery, useUpdateUserAddressMutation } from '../../app/api/accountApi';
import { useSynchronizePaymentMutation } from '../../app/api/checkoutApi';
import { useCreateOrderMutation } from '../../app/api/orderApi';
import type { Basket } from '../../app/models/basket';
import type { CreateOrder } from '../../app/models/order';
import { currencyFormat, getBasketTotals } from '../basket/basketUtils';
import Review from './Review';
import { checkoutError } from './checkoutUtils';

const steps = ['Address', 'Payment', 'Review'];

export default function CheckoutStepper({ basket, onBusyChange }: { basket: Basket; onBusyChange: (busy: boolean) => void }) {
    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();
    const { data: savedAddress, isLoading: addressLoading, isError: addressError } = useFetchAddressQuery();
    const [updateAddress] = useUpdateUserAddressMutation();
    const [synchronizePayment] = useSynchronizePaymentMutation();
    const [createOrder] = useCreateOrderMutation();
    const [activeStep, setActiveStep] = useState(0);
    const [saveAddress, setSaveAddress] = useState(false);
    const [addressComplete, setAddressComplete] = useState(false);
    const [paymentComplete, setPaymentComplete] = useState(false);
    const [confirmationToken, setConfirmationToken] = useState<ConfirmationToken | null>(null);
    const [busy, setBusy] = useState(false);
    const busyRef = useRef(false);
    const [error, setError] = useState('');
    const { total } = getBasketTotals(basket.items);
    const blocker = useBlocker(({ nextLocation }) => busy && nextLocation.pathname !== '/checkout/success');

    const createOrderModel = (token: ConfirmationToken): CreateOrder => {
        const shipping = token.shipping;
        const address = shipping?.address;
        const card = token.payment_method_preview.card;
        const last4 = Number(card?.last4);

        if (!shipping?.name || !address?.line1 || !address.city || !address.state ||
            !address.postal_code || !address.country || !card?.brand || !card.last4 ||
            !card.exp_month || !card.exp_year || !Number.isInteger(last4)) {
            throw new Error('Could not prepare your order from the confirmed address and payment details.');
        }

        return {
            shippingAddress: {
                name: shipping.name,
                line1: address.line1,
                line2: address.line2 ?? null,
                city: address.city,
                state: address.state,
                postal_code: address.postal_code,
                country: address.country
            },
            paymentSummary: {
                last4,
                brand: card.brand,
                exp_month: card.exp_month,
                exp_year: card.exp_year
            }
        };
    };

    const showPaymentError = (message: string) => {
        toast.error(message);
        setError('');
        setConfirmationToken(null);
        setActiveStep(1);
    };

    useBeforeUnload(event => {
        if (busy) event.preventDefault();
    });

    const handleNext = async () => {
        if (!stripe || !elements || busyRef.current) return;
        busyRef.current = true;
        setBusy(true);
        onBusyChange(true);
        setError('');
        try {
            if (activeStep === 0) {
                const result = await elements.getElement('address')?.getValue();
                if (!result?.complete) throw new Error('Please complete your shipping address.');
                if (saveAddress) {
                    const { name, address } = result.value;
                    await updateAddress({
                        name,
                        line1: address.line1,
                        line2: address.line2 ?? undefined,
                        city: address.city,
                        state: address.state,
                        postal_code: address.postal_code,
                        country: address.country
                    }).unwrap();
                }
                setActiveStep(1);
            } else if (activeStep === 1) {
                const validation = await elements.submit();
                if (validation.error) {
                    showPaymentError(validation.error.message ?? 'Check your payment details.');
                    return;
                }
                const result = await stripe.createConfirmationToken({ elements });
                if (result.error) {
                    showPaymentError(result.error.message ?? 'Could not prepare your payment.');
                    return;
                }
                setConfirmationToken(result.confirmationToken);
                setActiveStep(2);
            } else {
                if (!confirmationToken || !basket.clientSecret) throw new Error('Return to the payment step and try again.');
                const order = await createOrder(createOrderModel(confirmationToken)).unwrap();
                const result = await stripe.confirmPayment({
                    clientSecret: basket.clientSecret,
                    redirect: 'if_required',
                    confirmParams: {
                        confirmation_token: confirmationToken.id,
                        return_url: `${window.location.origin}/checkout/success?orderId=${order.id}`
                    }
                });
                if (result.error) {
                    showPaymentError(result.error.message ?? 'Payment failed. Please try another payment method.');
                    return;
                }
                const intent = result.paymentIntent;
                if (intent?.status !== 'succeeded' && intent?.status !== 'processing') {
                    showPaymentError('Payment has not completed. Please review your payment details.');
                    return;
                }
                if (intent.status === 'succeeded') {
                    await synchronizePayment(intent.id).unwrap().catch(() => undefined);
                }
                busyRef.current = false;
                setBusy(false);
                onBusyChange(false);
                navigate('/checkout/success', { replace: true, state: {
                    order,
                    paymentStatus: intent.status,
                    paymentIntentId: intent.id
                } });
            }
        } catch (cause) {
            setError(checkoutError(cause, 'Unable to complete this step. Please try again.'));
        } finally {
            busyRef.current = false;
            setBusy(false);
            onBusyChange(false);
        }
    };

    if (addressLoading) return <Paper sx={{ p: 4 }}><Typography role="status">Loading your saved address...</Typography></Paper>;

    return (
        <Paper sx={{ p: { xs: 2, sm: 4 }, border: 1, borderColor: 'divider' }} aria-busy={busy}>
            <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
                {steps.map(label => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
            </Stepper>
            <Stack spacing={3}>
                {error && <Alert severity="error" role="alert">{error}</Alert>}
                {blocker.state === 'blocked' && <Alert severity="warning" action={<Button color="inherit" onClick={() => blocker.reset()}>Stay here</Button>}>Please wait while your payment request completes.</Alert>}
                <Box sx={{ display: activeStep === 0 ? 'block' : 'none' }}>
                    {addressError && <Alert severity="warning" sx={{ mb: 2 }}>Your saved address could not be loaded. You can enter it below.</Alert>}
                    <Typography variant="h5" component="h2" sx={{ mb: 3 }}>Where should we send it?</Typography>
                    <AddressElement
                        options={{
                            mode: 'shipping',
                            defaultValues: savedAddress ? {
                                name: savedAddress.name,
                                address: {
                                    line1: savedAddress.line1,
                                    line2: savedAddress.line2 ?? '',
                                    city: savedAddress.city,
                                    state: savedAddress.state,
                                    postal_code: savedAddress.postal_code,
                                    country: savedAddress.country
                                }
                            } : undefined
                        }}
                        onChange={event => setAddressComplete(event.complete)}
                        onLoadError={() => setError('The address form could not load. Refresh the page to retry.')}
                    />
                    <FormControlLabel sx={{ mt: 2 }} label="Save as my default address"
                        control={<Checkbox checked={saveAddress} disabled={busy} onChange={event => setSaveAddress(event.target.checked)} />} />
                </Box>
                <Box sx={{ display: activeStep === 1 ? 'block' : 'none' }}>
                    <Typography variant="h5" component="h2" sx={{ mb: 3 }}>Payment details</Typography>
                    <PaymentElement onChange={event => setPaymentComplete(event.complete)}
                        onLoadError={() => setError('The payment form could not load. Refresh the page to retry.')} />
                </Box>
                {activeStep === 2 && confirmationToken && <Review confirmationToken={confirmationToken} items={basket.items} />}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, pt: 2 }}>
                    <Button disabled={activeStep === 0 || busy} onClick={() => {
                        setActiveStep(step => step - 1);
                        setConfirmationToken(null);
                        setError('');
                    }}>Back</Button>
                    <Button variant="contained" loading={busy} onClick={handleNext}
                        disabled={!stripe || !elements || busy || (activeStep === 0 && !addressComplete) || (activeStep === 1 && !paymentComplete)}>
                        {activeStep === 2 ? `Pay ${currencyFormat(total)}` : 'Next'}
                    </Button>
                </Box>
                <Typography variant="caption" color="text.secondary">Your payment details are handled securely by Stripe.</Typography>
            </Stack>
        </Paper>
    );
}
