import { Add, ArrowOutward } from '@mui/icons-material';
import { Box, Button, Card, CardContent, Chip, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { Product } from '../../app/models/Product';
import { useAddBasketItemMutation } from '../../app/api/basketApi';
import { currencyFormat } from '../basket/basketUtils';

export default function ProductCard({ product }: { product: Product }) {
    const [addBasketItem, { isLoading }] = useAddBasketItemMutation();
    const { t } = useTranslation();
    const outOfStock = product.quantity <= 0;

    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'transparent', borderRadius: 0, overflow: 'visible' }}>
            <Box component={Link} to={`/catalog/${product.id}`} sx={{ display: 'block', position: 'relative', bgcolor: '#f0f0ea', borderRadius: 1.5, overflow: 'hidden', '&:hover img': { transform: 'scale(1.04)' } }}>
                <Box component="img" src={product.pictureUrl} alt={product.name} loading="lazy" decoding="async"
                    sx={{ aspectRatio: '1 / 1.12', width: '100%', objectFit: 'contain', p: { xs: 3, sm: 4 }, transition: 'transform 250ms ease' }} />
                <Chip label={outOfStock ? t('catalog.soldOut') : product.type} size="small"
                    sx={{ position: 'absolute', top: 12, left: 12, maxWidth: 'calc(100% - 50px)', bgcolor: '#ffffff', color: '#263f30', fontSize: '0.65rem', border: '1px solid #e0e4dc' }} />
                <ArrowOutward sx={{ position: 'absolute', right: 12, bottom: 12, fontSize: 18, color: '#263f30' }} />
            </Box>
            <CardContent sx={{ px: 0, pt: 2.5, pb: '0 !important', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <Typography variant="overline" color="text.secondary" sx={{ mb: 0.5 }}>{product.brand}</Typography>
                <Typography component={Link} to={`/catalog/${product.id}`} variant="h6"
                    sx={{ color: 'text.primary', textDecoration: 'none', mb: 2, '&:hover': { textDecoration: 'underline', textUnderlineOffset: 3 } }}>
                    {product.name}
                </Typography>
                <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                    <Typography sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{currencyFormat(product.price)}</Typography>
                    <Button size="small" variant="outlined" startIcon={<Add sx={{ fontSize: '16px !important' }} />}
                        disabled={isLoading || outOfStock} aria-label={t('catalog.addAria', { name: product.name })}
                        onClick={() => addBasketItem({ productId: product.id, quantity: 1, item: { ...product, productId: product.id, quantity: 1 } })}>
                        {isLoading ? t('catalog.adding') : outOfStock ? t('catalog.soldOut') : t('catalog.addToBag')}
                    </Button>
                </Box>
            </CardContent>
        </Card>
    );
}
