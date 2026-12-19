import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Container, CssBaseline, Divider, Link, Stack, ThemeProvider, Typography } from '@mui/material';
import { Link as RouterLink, Outlet } from 'react-router-dom';
import { useAppSelector } from '../store/store';
import NavBar from './NavBar';
import CookieConsent from '../shared/components/CookieConsent';
import { openCookiePreferences } from '../../src/lib/consent';
import { createStoreTheme } from './theme';
import { normalizeLanguage } from '../../src/i18n';

function App() {
  const darkMode = useAppSelector(state => state.ui.darkMode);
  const { t, i18n } = useTranslation();
  const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);
  const theme = useMemo(() => createStoreTheme(darkMode, language), [darkMode, language]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <a href="#main-content" className="skip-link">{t('footer.skip')}</a>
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
                <Typography variant="body2" color="text.secondary">{t('footer.tagline')}</Typography>
              </Box>
              <Stack direction="row" spacing={3} component="nav" aria-label={t('footer.navigation')}>
                <Link component={RouterLink} to="/catalog" color="text.primary" underline="hover" variant="body2">{t('footer.shop')}</Link>
                <Link component={RouterLink} to="/about" color="text.primary" underline="hover" variant="body2">{t('footer.about')}</Link>
                <Link component={RouterLink} to="/contact" color="text.primary" underline="hover" variant="body2">{t('footer.contact')}</Link>
                <Link component={RouterLink} to="/privacy" color="text.primary" underline="hover" variant="body2">{t('footer.privacy')}</Link>
                <Link component="button" type="button" onClick={openCookiePreferences} color="text.primary" underline="hover" variant="body2" sx={{ background: 'none', border: 'none', p: 0, cursor: 'pointer', fontFamily: 'inherit' }}>{t('footer.cookiePreferences')}</Link>
              </Stack>
            </Box>
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', pt: 3 }}>
              <Typography variant="caption" color="text.secondary">© {new Date().getFullYear()} E-Commerce</Typography>
              <Typography variant="caption" color="text.secondary">{t('footer.closing')}</Typography>
            </Box>
          </Container>
        </Box>
      </Box>
      <CookieConsent />
    </ThemeProvider>
  );
}

export default App;
