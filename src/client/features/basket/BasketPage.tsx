import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useFetchBasketQuery } from "../../app/api/basketApi";
import BasketItem from "./BasketItemPage";
import OrderSummary from "./OrderSummary";

export default function BasketPage() {
  const { data: basket, isLoading, isFetching, isError, refetch } = useFetchBasketQuery();

  if (isLoading) return (
    <Box role="status" sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <CircularProgress size={24} />
      <Typography>Loading your basket...</Typography>
    </Box>
  );

  if (isError) return (
    <Alert severity="error" action={
      <Button color="inherit" disabled={isFetching} onClick={() => refetch()}>Retry</Button>
    }>
      Could not load your basket. Please try again.
    </Alert>
  );

  if (!basket) return <Alert severity="error">Basket data is unavailable.</Alert>;

  if (basket.items.length === 0) return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Typography variant="h4">Your basket is empty</Typography>
      <Typography>Add products from the catalog to get started.</Typography>
      <Button component={Link} to="/catalog" variant="contained">Continue shopping</Button>
    </Stack>
  );

  return (
    <Stack spacing={3} aria-busy={isFetching}>
      <Typography variant="h4" component="h1">Your basket</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 3, alignItems: 'start' }}>
        <Stack spacing={2}>
          {basket.items.map(item => <BasketItem key={item.productId} item={item} />)}
        </Stack>
        <OrderSummary items={basket.items} />
      </Box>
      <Button component={Link} to="/catalog" sx={{ alignSelf: 'flex-start' }}>
        Continue shopping
      </Button>
    </Stack>
  )
}
