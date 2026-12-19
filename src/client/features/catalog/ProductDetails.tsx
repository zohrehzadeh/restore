import { ArrowBack, Check, LocalShippingOutlined, ShoppingBagOutlined } from '@mui/icons-material';
import { Alert, Box, Breadcrumbs, Button, Chip, Divider, Link, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useState } from 'react';
import { useFetchProductDetailsQuery } from '../../app/api/CatalogApi';
import { useAddBasketItemMutation, useFetchBasketQuery, useRemoveBasketItemMutation } from '../../app/api/basketApi';
import { currencyFormat } from '../basket/basketUtils';

export default function ProductDetails() {
    const { id } = useParams();
    const { data: product, isLoading, isError } = useFetchProductDetailsQuery(Number(id));
    const { data: basket, isLoading: basketLoading, isError: basketError } = useFetchBasketQuery();
    const [addItem, { isLoading: adding }] = useAddBasketItemMutation();
    const [removeItem, { isLoading: removing }] = useRemoveBasketItemMutation();
    const [input, setInput] = useState<{ id: string | undefined; value: string } | null>(null);
    const { t } = useTranslation();
    const currentQuantity = basket?.items.find(item => item.productId === Number(id))?.quantity ?? 0;
    const quantityText = input && input.id === id ? input.value : String(currentQuantity || 1);
    const quantity = Number(quantityText);
    const busy = adding || removing;
    const validQuantity = quantityText !== '' && Number.isSafeInteger(quantity) && quantity >= 0
        && (quantity <= (product?.quantity ?? 0) || quantity < currentQuantity);

    const updateBasket = async () => {
        if (!product || !validQuantity || busy || basketLoading || basketError || quantity === currentQuantity) return;
        const difference = quantity - currentQuantity;
        const result = difference > 0
            ? await addItem({ productId: product.id, quantity: difference, item: { ...product, productId: product.id, quantity: difference } })
            : await removeItem({ productId: product.id, quantity: -difference });
        if (!('error' in result)) setInput(null);
    };

    if (isError) return <Alert severity="error">{t('catalog.loadProductError')}</Alert>;
    if (isLoading || !product) return <Skeleton role="status" aria-label={t('catalog.loadingProduct')} variant="rounded" height={520} />;

    return (
        <Box>
            <Breadcrumbs sx={{ mb: 4, fontSize: '0.75rem' }}>
                <Link component={RouterLink} to="/catalog" color="inherit" underline="hover">{t('catalog.collection')}</Link>
                <Typography variant="caption" color="text.primary">{product.name}</Typography>
            </Breadcrumbs>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr 1fr' }, gap: { xs: 4, md: 7, lg: 10 }, alignItems: 'start' }}>
                <Box sx={{ bgcolor: '#f0f0ea', borderRadius: 2, position: { md: 'sticky' }, top: 145 }}>
                    <Box component="img" src={product.pictureUrl} alt={product.name}
                        sx={{ width: '100%', aspectRatio: '1 / 1.08', maxHeight: 700, objectFit: 'contain', p: { xs: 4, md: 7 } }} />
                </Box>
                <Stack spacing={3}>
                    <Box>
                        <Typography variant="overline" color="secondary.main">{product.brand} / {product.type}</Typography>
                        <Typography variant="h2" component="h1" sx={{ mt: 1.5, mb: 2 }}>{product.name}</Typography>
                        <Typography variant="h5" sx={{ fontVariantNumeric: 'tabular-nums', mb: 2 }}>{currencyFormat(product.price)}</Typography>
                        <Chip size="small" variant="outlined" icon={product.quantity > 0 ? <Check /> : undefined}
                            label={product.quantity > 0 ? t('catalog.inStock') : t('catalog.currentlySoldOut')} color={product.quantity > 0 ? 'success' : 'default'} />
                    </Box>
                    <Typography color="text.secondary">{product.description}</Typography>
                    <Divider />
                    {basketError && <Alert severity="error">{t('catalog.basketLoadError')}</Alert>}
                    <Box component="form" onSubmit={event => { event.preventDefault(); void updateBasket(); }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <TextField type="number" label={t('common.quantity')} value={quantityText}
                                onChange={event => setInput({ id, value: event.target.value })}
                                disabled={busy || basketLoading || basketError}
                                error={!validQuantity && product.quantity > 0}
                                slotProps={{ htmlInput: { min: 0, max: Math.max(product.quantity, currentQuantity), step: 1 } }}
                                sx={{ width: 112 }} />
                            <Button type="submit" variant="contained" size="large" startIcon={<ShoppingBagOutlined />}
                                disabled={busy || basketLoading || basketError || !validQuantity || quantity === currentQuantity}
                                sx={{ flex: 1, minWidth: 180, minHeight: 56 }}>
                                {busy ? t('catalog.updating') : currentQuantity > 0 ? t('catalog.updateBag') : t('catalog.addToBag')}
                            </Button>
                        </Box>
                        <Typography variant="caption" color={!validQuantity && product.quantity > 0 ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 1.5 }}>
                            {!validQuantity && product.quantity > 0
                                ? t('catalog.invalidQuantity')
                                : currentQuantity > 0
                                    ? t('catalog.inYourBag', { count: currentQuantity })
                                    : t('catalog.available', { count: product.quantity })}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, p: 2.5, bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 1.5 }}>
                        <LocalShippingOutlined sx={{ color: 'secondary.main' }} />
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{t('catalog.deliveryTitle')}</Typography>
                            <Typography variant="body2" color="text.secondary">{t('catalog.deliveryText', { amount: currencyFormat(10000), fee: currencyFormat(500) })}</Typography>
                        </Box>
                    </Box>
                    <Box>
                        <Typography variant="overline">{t('catalog.detailsTitle')}</Typography>
                        <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 3, rowGap: 1.5, m: 0, mt: 2, '& dd': { m: 0 }, '& dt': { color: 'text.secondary' }, fontSize: '0.875rem' }}>
                            <Box component="dt">{t('common.brand')}</Box><Box component="dd">{product.brand}</Box>
                            <Box component="dt">{t('catalog.category')}</Box><Box component="dd">{product.type}</Box>
                            <Box component="dt">{t('catalog.productReference')}</Box><Box component="dd">EC / {product.id.toString().padStart(4, '0')}</Box>
                        </Box>
                    </Box>
                    <Button component={RouterLink} to="/catalog" startIcon={<ArrowBack />} sx={{ alignSelf: 'flex-start', px: 0 }}>{t('common.backToCollection')}</Button>
                </Stack>
            </Box>
        </Box>
    );
}
