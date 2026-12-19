import { Add, Remove } from '@mui/icons-material';
import { Box, Button, ButtonGroup, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAddBasketItemMutation, useRemoveBasketItemMutation } from '../../app/api/basketApi';
import type { BasketItem as BasketItemModel } from '../../app/models/basket';
import { currencyFormat } from './basketUtils';

export default function BasketItemPage({ item }: { item: BasketItemModel }) {
  const [addItem, { isLoading: adding }] = useAddBasketItemMutation();
  const [removeItem, { isLoading: removing }] = useRemoveBasketItemMutation();
  const { t } = useTranslation();
  const busy = adding || removing;

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, display: 'grid', gridTemplateColumns: { xs: '80px minmax(0, 1fr)', sm: '112px minmax(0, 1fr) auto' }, gap: { xs: 2, sm: 3 }, alignItems: 'start', border: 1, borderColor: 'divider' }}>
      <Box component={Link} to={`/catalog/${item.productId}`} sx={{ bgcolor: '#f0f0ea', borderRadius: 1, overflow: 'hidden' }}>
        <Box component="img" src={item.pictureUrl} alt={item.name} loading="lazy"
          sx={{ width: '100%', aspectRatio: '1 / 1.15', objectFit: 'contain', p: 1.5 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="overline" color="text.secondary">{item.brand} / {item.type}</Typography>
        <Typography component={Link} to={`/catalog/${item.productId}`} variant="h6"
          sx={{ display: 'block', color: 'inherit', textDecoration: 'none', mt: 0.5, mb: 0.5, '&:hover': { textDecoration: 'underline' } }}>
          {item.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">{t('basket.priceEach', { price: currencyFormat(item.price) })}</Typography>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', mt: 2 }}>
          <ButtonGroup disabled={busy} size="small" aria-label={t('basket.quantityFor', { name: item.name })}>
            <Button aria-label={t('basket.decrease', { name: item.name })} sx={{ minWidth: '40px !important', px: 0.5 }} onClick={() => removeItem({ productId: item.productId, quantity: 1 })}><Remove fontSize="small" /></Button>
            <Button disabled sx={{ '&.Mui-disabled': { color: 'text.primary', borderColor: 'divider' }, minWidth: '40px !important', px: 0.5 }}>{item.quantity}</Button>
            <Button aria-label={t('basket.increase', { name: item.name })} sx={{ minWidth: '40px !important', px: 0.5 }} onClick={() => addItem({ productId: item.productId, quantity: 1, item })}><Add fontSize="small" /></Button>
          </ButtonGroup>
          <Button disabled={busy} size="small" color="inherit" sx={{ color: 'text.secondary', textDecoration: 'underline', textUnderlineOffset: 3, px: 0 }} onClick={() => removeItem({ productId: item.productId, quantity: item.quantity })}>{t('basket.remove')}</Button>
        </Box>
        <Typography sx={{ display: { sm: 'none' }, mt: 1.5, fontWeight: 700 }}>{currencyFormat(item.price * item.quantity)}</Typography>
      </Box>
      <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 700, fontVariantNumeric: 'tabular-nums', pt: 0.5 }}>{currencyFormat(item.price * item.quantity)}</Typography>
    </Paper>
  );
}
