import { Box } from "@mui/material";
import type { Product } from "../../app/models/Product";
import ProductCard from "./ProductCard";
import { useState, useEffect } from "react";

export default function ProductList() {
    const [products, setProducts] = useState<Product[]>([])
    useEffect(() => {
        const fetchData = async () => {
            const response = await fetch('https://localhost:5001/api/products');
            const data = await response.json();
            console.log(data);
            setProducts(data);
        };
        fetchData();
    }, []);
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center' }}>
            {products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
        </Box>
    )
}
