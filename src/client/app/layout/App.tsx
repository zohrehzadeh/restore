import { useState, useEffect } from "react"
import type { Product } from "../models/Product";
import Catalog from "../../features/catalog/Catalog";
import { Box, Button, Container, ThemeProvider, CssBaseline } from "@mui/material";
import NavBar from "./NavBar";
import { createTheme } from "@mui/material";

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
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
  const mode = isDarkMode ? 'dark' : 'light';
  const theme = createTheme({
    palette: {
      mode,
      background: {
        default: mode === 'dark' ? '#121212' : '#eaeaea'
      },
    },
  });
  const AddProduct = () => {
    // TODO: Implement add product functionality
    setProducts(prevState => [...prevState, {
      id: prevState.length + 1,
      name: 'Product ' + (prevState.length + 1),
      price: Number(prevState.length + 1) * 100,
      pictureUrl: 'https://via.placeholder.com/150',
      description: '',
      type: '',
      brand: '',
      quantity: 0,
    }])
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NavBar mode={mode} toggleMode={() => setIsDarkMode(!isDarkMode)} />
      <Box sx={{ bgcolor: (mode === 'dark') ? '#121212' : '#eaeaea' }}>
        <Container maxWidth="xl" sx={{ mt: 14 }}>
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, my: 4 }}>
            <Button onClick={AddProduct} variant="contained" sx={{ mb: 2 }}>Add Product</Button>
          </Box>
          <Catalog products={products} />
        </Container>
      </Box>
    </ThemeProvider>
  )
}

export default App


