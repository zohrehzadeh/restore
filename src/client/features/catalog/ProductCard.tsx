import { Button, Card, CardActions, CardContent, CardMedia, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import type { Product } from "../../app/models/Product";
import { useAddBasketItemMutation } from "../../app/api/basketApi";

export default function ProductCard({ product }: { product: Product }) {
    const [addBasketItem, { isLoading}] = useAddBasketItemMutation();

    return (
        <Card elevation={4} sx={{ width: 280, borderRadius: 2, display: 'flex', flexDirection: 'column', height: '330', justifyContent: 'space-between' }}>
            <CardMedia
                sx={{ height: 140, width: '50%', backgroundSize: 'cover' }}
                image={product.pictureUrl}
                title={product.name}
            />
            <CardContent>
                <Typography
                    sx={{ textTransform: 'uppercase' }}
                    variant="subtitle2">
                    {product.name}
                </Typography>
                <Typography
                    variant="h6"
                    sx={{ color: 'secondary.main' }}
                >
                    ${(product.price / 100).toFixed(2)}
                </Typography>
            </CardContent>
            <CardActions
                sx={{ justifyContent: 'space-between' }}
            >
                <Button
                    variant="contained"
                    disabled={isLoading}
                    onClick={() => addBasketItem({ productId: product.id, quantity: 1, item: { ...product, productId: product.id, quantity: 1 } })}
                >
                    {isLoading ? 'Adding...' : 'Add to basket'}
                </Button>
                <Button component = {Link} to={`/catalog/${product.id}`}>View</Button>
            </CardActions>
        </Card>
    )
}
