import { Box, Button, ButtonGroup, Paper, Typography } from "@mui/material";
import { useAddBasketItemMutation, useRemoveBasketItemMutation } from "../../app/api/basketApi";
import { Link } from "react-router-dom";
import type { BasketItem as BasketItemModel } from "../../app/models/basket";

export default function BasketItemPage({ item }: { item: BasketItemModel }) {
  const [addItem, { isLoading: adding }] = useAddBasketItemMutation();
  const [removeItem, { isLoading: removing }] = useRemoveBasketItemMutation();
  const busy = adding || removing;

  return (
    <Paper sx={{ p: 2, display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
      <Box component="img" src={item.pictureUrl} alt={item.name}
        sx={{ width: 100, height: 100, objectFit: 'contain' }} />
      <Box sx={{ flex: 1 }}>
        <Typography component={Link} to={`/catalog/${item.productId}`} variant="h6"
          sx={{ color: 'inherit', textDecoration: 'none' }}>
          {item.name}
        </Typography>
        <Typography color="text.secondary">{item.brand} / {item.type}</Typography>
        <Typography>${(item.price / 100).toFixed(2)} each</Typography>
        <Typography>Quantity: {item.quantity}</Typography>
        <ButtonGroup disabled={busy} size="small" sx={{ mt: 1 }}>
          <Button aria-label={`Decrease ${item.name} quantity`} onClick={() => removeItem({ productId: item.productId, quantity: 1 })}>−</Button>
          <Button aria-label={`Increase ${item.name} quantity`} onClick={() => addItem({ productId: item.productId, quantity: 1, item })}>+</Button>
        </ButtonGroup>
        <Button disabled={busy} color="error" onClick={() => removeItem({ productId: item.productId, quantity: item.quantity })}>Remove</Button>
      </Box>
      <Typography variant="h6">${(item.price * item.quantity / 100).toFixed(2)}</Typography>
    </Paper>
  )
}
