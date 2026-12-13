import type { Product } from "../../app/models/Product";
import ProductList from "./ProductList";

interface CatalogProps {
  products: Product[]
}

export default function Catalog({ products}: CatalogProps) {
  return (
       <>
      <ProductList products={products} />
      
    </>
  )
}
