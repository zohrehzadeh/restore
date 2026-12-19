import { Box, Divider, Stack, Typography } from '@mui/material';
import type { ConfirmationToken } from '@stripe/stripe-js';
import { useTranslation } from 'react-i18next';
import type { BasketItem } from '../../app/models/basket';
import { currencyFormat } from '../basket/basketUtils';

export default function Review({ confirmationToken, items }: { confirmationToken: ConfirmationToken; items: BasketItem[] }) {
    const shipping = confirmationToken.shipping;
    const address = shipping?.address;
    const card = confirmationToken.payment_method_preview.card;
    const { t } = useTranslation();
    const addressLines = [address?.line1, address?.line2,
        [address?.city, address?.state, address?.postal_code].filter(Boolean).join(', '), address?.country].filter(Boolean);

    return (
        <Stack spacing={3}>
            <Typography variant="h5" component="h2">{t('checkout.reviewTitle')}</Typography>
            <Box component="dl" sx={{ m: 0 }}>
                <Typography component="dt" sx={{ fontWeight: 600 }}>{t('checkout.shippingAddress')}</Typography>
                <Box component="dd" sx={{ ml: 0, mt: 1, mb: 3 }}>
                    <Typography>{shipping?.name}</Typography>
                    {addressLines.map((line, index) => <Typography key={index} color="text.secondary">{line}</Typography>)}
                </Box>
                <Typography component="dt" sx={{ fontWeight: 600 }}>{t('checkout.paymentDetails')}</Typography>
                <Typography component="dd" sx={{ ml: 0, mt: 1 }} color="text.secondary">
                    {card ? `${card.brand.toUpperCase()} ···· ${card.last4} · ${card.exp_month}/${card.exp_year}`
                        : confirmationToken.payment_method_preview.type.replaceAll('_', ' ')}
                </Typography>
            </Box>
            <Divider />
            {items.map(item => (
                <Box key={item.productId} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box component="img" src={item.pictureUrl} alt={item.name} sx={{ width: 56, height: 56, objectFit: 'contain', bgcolor: 'action.hover', borderRadius: 1 }} />
                    <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontWeight: 500 }}>{item.name}</Typography>
                        <Typography variant="body2" color="text.secondary">{t('checkout.quantityLine', { quantity: item.quantity, price: currencyFormat(item.price) })}</Typography>
                    </Box>
                    <Typography>{currencyFormat(item.price * item.quantity)}</Typography>
                </Box>
            ))}
        </Stack>
    );
}
