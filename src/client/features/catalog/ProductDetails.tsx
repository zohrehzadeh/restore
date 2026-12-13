import { Button, Divider, Grid, Table, TableBody, TableCell, TableContainer, TableRow, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { Product } from "../../app/models/Product";

export default function ProductDetails() {
    const { id } = useParams();
    const [product, setProduct] = useState<Product | null>(null);

    useEffect(() => {
        fetch(`https://localhost:5001/api/products/${id}`)
            .then(response => response.json())
            .then(data => setProduct(data))
            .catch(error => console.log(error))
    }, [id])

    if (!product) return <div>Loading...</div>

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
                            defaultValue={1}
                        />
                    </Grid>
                    <Grid size={6}>
                        <Button
                            color="primary"
                            size="large"
                            variant="contained"
                            fullWidth
                        >
                            Add to Basket
                        </Button>
                    </Grid>
                </Grid>
            </Grid>
        </Grid>
    )
}
