import { useEffect, useState } from 'react';
import { Box, Button, Container, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Link, Paper, Stack, Switch, Typography } from '@mui/material';
import { Trans, useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { saveConsent, useConsent } from '../../../src/lib/consent';
import { normalizeLanguage } from '../../../src/i18n';

export default function CookieConsent() {
    const { t, i18n } = useTranslation();
    const consent = useConsent();
    const [preferencesOpen, setPreferencesOpen] = useState(false);
    const [analytics, setAnalytics] = useState(false);
    const [marketing, setMarketing] = useState(false);
    const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);

    useEffect(() => {
        const open = () => {
            const current = consent;
            setAnalytics(current?.analytics ?? false);
            setMarketing(current?.marketing ?? false);
            setPreferencesOpen(true);
        };
        window.addEventListener('open-cookie-preferences', open);
        return () => window.removeEventListener('open-cookie-preferences', open);
    }, [consent]);

    const showBanner = !consent;

    const acceptAll = () => {
        saveConsent({ analytics: true, marketing: true });
        setPreferencesOpen(false);
    };

    const openPreferences = () => {
        setAnalytics(consent?.analytics ?? false);
        setMarketing(consent?.marketing ?? false);
        setPreferencesOpen(true);
    };

    const savePreferences = () => {
        saveConsent({ analytics, marketing });
        setPreferencesOpen(false);
    };

    const switchLanguage = () => {
        const nextLanguage = language === 'en' ? 'fr' : 'en';
        window.localStorage.setItem('app-language', nextLanguage);
        void i18n.changeLanguage(nextLanguage);
    };

    return (
        <>
            {showBanner && (
                <Paper
                    component="section"
                    aria-label={t('cookies.bannerTitle')}
                    elevation={6}
                    square
                    sx={{
                        position: 'fixed',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        zIndex: theme => theme.zIndex.snackbar,
                        borderTop: 1,
                        borderColor: 'divider',
                        py: { xs: 2.5, sm: 3 }
                    }}
                >
                    <Container maxWidth="lg">
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }} gutterBottom>
                            {t('cookies.bannerTitle')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, maxWidth: 720 }}>
                            <Trans i18nKey="cookies.bannerBody" components={{ strong: <Box component="strong" sx={{ color: 'text.primary' }} /> }} />
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            {t('cookies.readMore')}{' '}
                            <Link component={RouterLink} to="/privacy" color="secondary.main" underline="hover" sx={{ fontWeight: 600 }}>
                                {t('cookies.privacyPolicy')}
                            </Link>
                        </Typography>
                        <Link
                            component="button"
                            type="button"
                            onClick={switchLanguage}
                            color="secondary.main"
                            underline="hover"
                            variant="body2"
                            sx={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 0.5, mb: 2.5, background: 'none', border: 'none', p: 0, cursor: 'pointer', fontFamily: 'inherit' }}
                        >
                            {language === 'en' ? 'Voir en français' : 'View in English'} &rsaquo;
                        </Link>
                        <Box>
                            <Button variant="contained" onClick={acceptAll} sx={{ mr: 1.5 }}>
                                {t('cookies.acceptAll')}
                            </Button>
                            <Button variant="outlined" onClick={openPreferences}>
                                {t('cookies.managePreferences')}
                            </Button>
                        </Box>
                    </Container>
                </Paper>
            )}

            <Dialog open={preferencesOpen} onClose={() => setPreferencesOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{t('cookies.preferencesTitle')}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        {t('cookies.preferencesBody')}
                    </Typography>
                    <Stack spacing={2.5} divider={<Divider />}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                            <Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{t('cookies.essentialTitle')}</Typography>
                                <Typography variant="body2" color="text.secondary">{t('cookies.essentialBody')}</Typography>
                            </Box>
                            <Switch checked disabled slotProps={{ input: { 'aria-label': t('cookies.essentialTitle') } }} />
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                            <Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{t('cookies.analyticsTitle')}</Typography>
                                <Typography variant="body2" color="text.secondary">{t('cookies.analyticsBody')}</Typography>
                            </Box>
                            <Switch
                                checked={analytics}
                                onChange={event => setAnalytics(event.target.checked)}
                                slotProps={{ input: { 'aria-label': t('cookies.analyticsTitle') } }}
                            />
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                            <Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{t('cookies.marketingTitle')}</Typography>
                                <Typography variant="body2" color="text.secondary">{t('cookies.marketingBody')}</Typography>
                            </Box>
                            <Switch
                                checked={marketing}
                                onChange={event => setMarketing(event.target.checked)}
                                slotProps={{ input: { 'aria-label': t('cookies.marketingTitle') } }}
                            />
                        </Box>
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5, flexWrap: 'wrap', gap: 1 }}>
                    <Button variant="text" size="small" onClick={() => { saveConsent({ analytics: false, marketing: false }); setPreferencesOpen(false); }}>
                        {t('cookies.rejectAll')}
                    </Button>
                    <Box sx={{ flex: 1 }} />
                    <Button variant="outlined" size="small" onClick={() => setPreferencesOpen(false)}>{t('common.cancel')}</Button>
                    <Button variant="contained" size="small" onClick={savePreferences}>{t('cookies.savePreferences')}</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
