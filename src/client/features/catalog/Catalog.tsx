import { useFetchProductsQuery } from "../../app/api/CatalogApi";
import ProductList from "./ProductList";

export default function Catalog() {
  const { data: products, isLoading } = useFetchProductsQuery();

  if (isLoading || !products) return <div>Loading...</div>

  return (
    <>
      <ProductList products={products} />
    </>
  )
}
