import { LocalShippingOutlined } from '@mui/icons-material';
import { Box, Button, Divider, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import type { BasketItem } from '../../app/models/basket';

const currency = (amount: number) => `$${(amount / 100).toFixed(2)}`;

export default function OrderSummary({ items }: { items: BasketItem[] }) {
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const delivery = subtotal > 0 && subtotal < 10000 ? 500 : 0;

  return (
    <Paper sx={{ p: { xs: 3, lg: 4 }, border: 1, borderColor: 'divider', position: { md: 'sticky' }, top: 145 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="overline" color="text.secondary">THE BIG PICTURE</Typography>
          <Typography variant="h5" component="h2" sx={{ mt: 1 }}>Order summary</Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="body2" color="text.secondary">Subtotal</Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>{currency(subtotal)}</Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="body2" color="text.secondary">Delivery</Typography>
          <Typography variant="body2" color={delivery === 0 ? 'success.main' : 'text.primary'} sx={{ fontWeight: 500 }}>{delivery === 0 ? 'On us' : currency(delivery)}</Typography>
        </Box>
        <Divider />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="h6">Total</Typography>
          <Typography variant="h5" sx={{ fontVariantNumeric: 'tabular-nums' }}>{currency(subtotal + delivery)}</Typography>
        </Box>
        <Button component={Link} to="/checkout" variant="contained" size="large" fullWidth>
          Checkout
        </Button>
        <Button component={Link} to="/catalog" variant="text" fullWidth>
          Continue shopping
        </Button>
        <Box sx={{ bgcolor: 'action.hover', p: 2, borderRadius: 1 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
            <LocalShippingOutlined fontSize="small" sx={{ color: 'secondary.main' }} />
            <Typography variant="caption" sx={{ fontWeight: 500 }}>
              {subtotal >= 10000 ? 'Your order qualifies for free delivery.' : `You’re ${currency(10000 - subtotal)} away from free delivery.`}
            </Typography>
          </Box>
          <LinearProgress variant="determinate" value={Math.min(100, subtotal / 100)} color="secondary" sx={{ height: 3, borderRadius: 1 }} />
        </Box>
        <Typography variant="caption" color="text.secondary">Review your items and quantities above. Your bag is saved for your next visit.</Typography>
      </Stack>
    </Paper>
  );
}
