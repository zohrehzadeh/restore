import { ArrowBack, Check, LocalShippingOutlined, ShoppingBagOutlined } from '@mui/icons-material';
import { Alert, Box, Breadcrumbs, Button, Chip, Divider, Link, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useState } from 'react';
import { useFetchProductDetailsQuery } from '../../app/api/CatalogApi';
import { useAddBasketItemMutation, useFetchBasketQuery, useRemoveBasketItemMutation } from '../../app/api/basketApi';

export default function ProductDetails() {
    const { id } = useParams();
    const { data: product, isLoading, isError } = useFetchProductDetailsQuery(Number(id));
    const { data: basket, isLoading: basketLoading, isError: basketError } = useFetchBasketQuery();
    const [addItem, { isLoading: adding }] = useAddBasketItemMutation();
    const [removeItem, { isLoading: removing }] = useRemoveBasketItemMutation();
    const [input, setInput] = useState<{ id: string | undefined; value: string } | null>(null);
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

    if (isError) return <Alert severity="error">Could not load this product. Please try again.</Alert>;
    if (isLoading || !product) return <Skeleton role="status" aria-label="Loading product" variant="rounded" height={520} />;

    return (
        <Box>
            <Breadcrumbs sx={{ mb: 4, fontSize: '0.75rem' }}>
                <Link component={RouterLink} to="/catalog" color="inherit" underline="hover">The collection</Link>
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
                        <Typography variant="h5" sx={{ fontVariantNumeric: 'tabular-nums', mb: 2 }}>${(product.price / 100).toFixed(2)}</Typography>
                        <Chip size="small" variant="outlined" icon={product.quantity > 0 ? <Check /> : undefined}
                            label={product.quantity > 0 ? 'In stock' : 'Currently sold out'} color={product.quantity > 0 ? 'success' : 'default'} />
                    </Box>
                    <Typography color="text.secondary">{product.description}</Typography>
                    <Divider />
                    {basketError && <Alert severity="error">Your bag could not be loaded. Refresh before updating quantities.</Alert>}
                    <Box component="form" onSubmit={event => { event.preventDefault(); void updateBasket(); }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <TextField type="number" label="Quantity" value={quantityText}
                                onChange={event => setInput({ id, value: event.target.value })}
                                disabled={busy || basketLoading || basketError}
                                error={!validQuantity && product.quantity > 0}
                                slotProps={{ htmlInput: { min: 0, max: Math.max(product.quantity, currentQuantity), step: 1 } }}
                                sx={{ width: 112 }} />
                            <Button type="submit" variant="contained" size="large" startIcon={<ShoppingBagOutlined />}
                                disabled={busy || basketLoading || basketError || !validQuantity || quantity === currentQuantity}
                                sx={{ flex: 1, minWidth: 180, minHeight: 56 }}>
                                {busy ? 'Updating…' : currentQuantity > 0 ? 'Update bag' : 'Add to bag'}
                            </Button>
                        </Box>
                        <Typography variant="caption" color={!validQuantity && product.quantity > 0 ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 1.5 }}>
                            {!validQuantity && product.quantity > 0 ? 'Enter a whole number within available stock.' : currentQuantity > 0 ? `${currentQuantity} in your bag. Set quantity to 0 to remove.` : `${product.quantity} available. Choose your quantity above.`}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, p: 2.5, bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 1.5 }}>
                        <LocalShippingOutlined sx={{ color: 'secondary.main' }} />
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>A little extra, on us.</Typography>
                            <Typography variant="body2" color="text.secondary">Free delivery on orders $100+. Otherwise, a flat $5.</Typography>
                        </Box>
                    </Box>
                    <Box>
                        <Typography variant="overline">THE DETAILS</Typography>
                        <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 3, rowGap: 1.5, m: 0, mt: 2, '& dd': { m: 0 }, '& dt': { color: 'text.secondary' }, fontSize: '0.875rem' }}>
                            <Box component="dt">Brand</Box><Box component="dd">{product.brand}</Box>
                            <Box component="dt">Category</Box><Box component="dd">{product.type}</Box>
                            <Box component="dt">Product reference</Box><Box component="dd">EC / {product.id.toString().padStart(4, '0')}</Box>
                        </Box>
                    </Box>
                    <Button component={RouterLink} to="/catalog" startIcon={<ArrowBack />} sx={{ alignSelf: 'flex-start', px: 0 }}>Back to the collection</Button>
                </Stack>
            </Box>
        </Box>
    );
}
