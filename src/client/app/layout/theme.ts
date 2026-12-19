import { frFR } from '@mui/material/locale';
import { createTheme } from '@mui/material/styles';
import type { AppLanguage } from '../../src/i18n';

export function createStoreTheme(darkMode: boolean, language: AppLanguage = 'en') {
    return createTheme({
        palette: {
            mode: darkMode ? 'dark' : 'light',
            primary: { main: darkMode ? '#eeeae1' : '#1c3028', contrastText: darkMode ? '#16231d' : '#ffffff' },
            secondary: { main: darkMode ? '#b9cdb5' : '#46654e' },
            background: { default: darkMode ? '#141b17' : '#faf9f6', paper: darkMode ? '#1b241e' : '#ffffff' },
            text: { primary: darkMode ? '#eeeae1' : '#202a24', secondary: darkMode ? '#aeb9b0' : '#637067' },
            divider: darkMode ? '#354137' : '#e1e5df',
            success: { main: darkMode ? '#acd2ac' : '#326345' },
            error: { main: darkMode ? '#f1a69b' : '#ae3c30' }
        },
        shape: { borderRadius: 12 },
        typography: {
            fontFamily: '"Roboto", "Helvetica Neue", Arial, sans-serif',
            h1: { fontSize: 'clamp(2.75rem, 6.5vw, 6.5rem)', fontWeight: 700, lineHeight: 1.02, letterSpacing: '-0.065em' },
            h2: { fontSize: 'clamp(2.1rem, 4vw, 3.75rem)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.05em' },
            h3: { fontSize: 'clamp(1.8rem, 3vw, 2.75rem)', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.04em' },
            h4: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.035em' },
            h5: { fontSize: '1.3rem', fontWeight: 700, letterSpacing: '-0.025em' },
            h6: { fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.45 },
            body1: { lineHeight: 1.75 },
            body2: { lineHeight: 1.65 },
            subtitle2: { fontWeight: 500 },
            overline: { fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.18em', lineHeight: 1.8 },
            button: { textTransform: 'none', fontWeight: 700, letterSpacing: '0.01em' }
        },
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    body: { WebkitFontSmoothing: 'antialiased' },
                    '::selection': { backgroundColor: darkMode ? '#52644e' : '#dce8d7' },
                    'a:focus-visible, button:focus-visible': { outline: '2px solid', outlineOffset: 4 }
                }
            },
            MuiButton: {
                defaultProps: { disableElevation: true },
                styleOverrides: {
                    root: { borderRadius: 6, padding: '11px 22px', minHeight: 44 },
                    sizeSmall: { padding: '6px 12px', minHeight: 36 },
                    sizeLarge: { padding: '15px 28px', minHeight: 52 }
                }
            },
            MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
            MuiCard: { styleOverrides: { root: { backgroundImage: 'none', boxShadow: 'none' } } },
            MuiAppBar: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
            MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 6 } } },
            MuiChip: { styleOverrides: { root: { borderRadius: 4, fontWeight: 500 } } },
            MuiAlert: { styleOverrides: { root: { borderRadius: 8 } } },
            MuiPaginationItem: { styleOverrides: { root: { borderRadius: 6, minWidth: 38, height: 38 } } },
            MuiFormLabel: { styleOverrides: { root: { fontSize: '0.8rem', fontWeight: 700, color: 'inherit' } } }
        }
    }, language === 'fr' ? frFR : {});
}
