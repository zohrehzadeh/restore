import { useAppSelector } from "../store/store"
import { Box, Button, Container, ThemeProvider, CssBaseline } from "@mui/material";
import NavBar from "./NavBar";
import { createTheme } from "@mui/material";
import { Outlet } from "react-router-dom";

function App() {
  const darkMode = useAppSelector(state => state.ui.darkMode);

  const mode = darkMode ? 'dark' : 'light';
  const theme = createTheme({
    palette: {
      mode,
      background: {
        default: mode === 'dark' ? '#121212' : '#eaeaea'
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NavBar />
      <Box sx={{ bgcolor: (mode === 'dark') ? '#121212' : '#eaeaea' }}>
        <Container maxWidth="xl" sx={{ mt: 14 }}>
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, my: 4 }}>
            <Button variant="contained" sx={{ mb: 2 }}>Add Product</Button>
          </Box>
          <Outlet/>
        </Container>
      </Box>
    </ThemeProvider>
  )
}

export default App


