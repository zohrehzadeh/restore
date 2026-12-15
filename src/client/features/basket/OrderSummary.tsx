import { Divider, Paper, Stack, Typography } from "@mui/material";
import type { BasketItem } from "../../app/models/basket";

const currency = (amount: number) => `$${(amount / 100).toFixed(2)}`;

export default function OrderSummary({ items }: { items: BasketItem[] }) {
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const delivery = subtotal > 0 && subtotal < 10000 ? 500 : 0;

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Order summary</Typography>
        <Typography>Subtotal: {currency(subtotal)}</Typography>
        <Typography>Delivery: {currency(delivery)}</Typography>
        <Typography variant="body2" color="text.secondary">Free delivery on orders of $100 or more.</Typography>
        <Divider />
        <Typography variant="h6">Total: {currency(subtotal + delivery)}</Typography>
      </Stack>
    </Paper>
  )
}
