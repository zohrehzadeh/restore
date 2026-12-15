import { Button, Divider, Grid, Table, TableBody, TableCell, TableContainer, TableRow, TextField, Typography } from "@mui/material";
import { useParams } from "react-router-dom";
import { useFetchProductDetailsQuery } from "../../app/api/CatalogApi";
import { useState } from "react";
import { useAddBasketItemMutation, useFetchBasketQuery, useRemoveBasketItemMutation } from "../../app/api/basketApi";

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
        if (!product || !validQuantity || busy) return;
        const difference = quantity - currentQuantity;
        const result = difference > 0
            ? await addItem({ productId: product.id, quantity: difference, item: { ...product, productId: product.id, quantity: difference } })
            : await removeItem({ productId: product.id, quantity: -difference });
        if (!('error' in result)) setInput(null);
    };

    if (isError) return <Typography color="error">Could not load this product.</Typography>;
    if (isLoading || !product) return <div>Loading...</div>;
    if (basketError) return <Typography color="error">Could not load your basket. Please refresh to try again.</Typography>;

    return (
        <Grid container spacing={6} sx={{ mx: 'auto', maxWidth: 'lg' }}>
            <Grid size={6}>
                <img src={product?.pictureUrl} alt={product.name} style={{ width: '100%' }} />
            </Grid>
            <Grid size={6}>
                <Typography variant="h3">{product.name}</Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="h4" color='secondary'>${(product.price / 100).toFixed(2)}</Typography>
                <TableContainer>
                    <Table>
                        <TableBody>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                                <TableCell>{product.name}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                                <TableCell>{product.description}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                                <TableCell>{product.type}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>Brand</TableCell>
                                <TableCell>{product.brand}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>Quantity in stock</TableCell>
                                <TableCell>{product.quantity}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
                <Grid container spacing={2} sx={{ mt: 3 }}>
                    <Grid size={6}>
                        <TextField
                            variant="outlined"
                            type="number"
                            label="Quantity in basket"
                            fullWidth
                            value={quantityText}
                            onChange={event => setInput({ id, value: event.target.value })}
                            disabled={busy || basketLoading}
                            error={!validQuantity}
                            helperText={!validQuantity ? 'Enter a whole number within available stock.' : 'Set to 0 to remove from basket.'}
                        />
                    </Grid>
                    <Grid size={6}>
                        <Button
                            color="primary"
                            disabled={busy || basketLoading || !validQuantity || quantity === currentQuantity}
                            onClick={updateBasket}
                            size="large"
                            variant="contained"
                            fullWidth
                        >
                            {busy ? 'Updating...' : currentQuantity > 0 ? 'Update basket' : 'Add to basket'}
                        </Button>
                    </Grid>
                </Grid>
            </Grid>
        </Grid>
    )
}
