import { Box } from "@mui/material";
import type { Product } from "../../app/models/Product";
import ProductCard from "./ProductCard";

type Props = {
    products: Product[];
}

export default function ProductList({ products }: Props) {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(4, minmax(0, 1fr))' }, columnGap: 3, rowGap: 5 }}>
            {products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
        </Box>
    )
}
