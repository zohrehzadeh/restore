import { useMemo } from 'react';
import { Box, Container, CssBaseline, Divider, Link, Stack, ThemeProvider, Typography } from '@mui/material';
import { Link as RouterLink, Outlet } from 'react-router-dom';
import { useAppSelector } from '../store/store';
import NavBar from './NavBar';
import { createStoreTheme } from './theme';

function App() {
  const darkMode = useAppSelector(state => state.ui.darkMode);
  const theme = useMemo(() => createStoreTheme(darkMode), [darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
        <NavBar />
        <Container component="main" id="main-content" tabIndex={-1} maxWidth="xl"
          sx={{ flex: 1, py: { xs: 4, md: 7 }, px: { xs: 2, sm: 4, lg: 7 }, outline: 'none' }}>
          <Outlet />
        </Container>
        <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper', mt: 6 }}>
          <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 4, lg: 7 }, py: { xs: 4, md: 6 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4, flexWrap: 'wrap', mb: 4 }}>
              <Box>
                <Typography variant="h6" sx={{ letterSpacing: '-0.05em', mb: 1 }}>E—COMMERCE</Typography>
                <Typography variant="body2" color="text.secondary">Less scrolling. More getting out there.</Typography>
              </Box>
              <Stack direction="row" spacing={3} component="nav" aria-label="Footer navigation">
                <Link component={RouterLink} to="/catalog" color="text.primary" underline="hover" variant="body2">Shop</Link>
                <Link component={RouterLink} to="/about" color="text.primary" underline="hover" variant="body2">About</Link>
                <Link component={RouterLink} to="/contact" color="text.primary" underline="hover" variant="body2">Contact</Link>
              </Stack>
            </Box>
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', pt: 3 }}>
              <Typography variant="caption" color="text.secondary">© {new Date().getFullYear()} E-Commerce</Typography>
              <Typography variant="caption" color="text.secondary">Thoughtful choices. Everyday adventures.</Typography>
            </Box>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
