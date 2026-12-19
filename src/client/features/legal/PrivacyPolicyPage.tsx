import { Box, Button, Divider, Paper, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../../src/i18n/format';
import { openCookiePreferences } from '../../src/lib/consent';

const SECTIONS = [
    'commitment',
    'collect',
    'use',
    'automatic',
    'cookies',
    'otherUses',
    'retention',
    'sharing',
    'protect',
    'preferences',
    'requests',
    'reminder',
    'governingLaw',
    'contact'
] as const;

const LAST_UPDATED = '2026-01-15';

export default function PrivacyPolicyPage() {
    const { t } = useTranslation();

    return (
        <Box sx={{ maxWidth: 860, mx: 'auto' }}>
            <Typography variant="overline" color="secondary.main" sx={{ fontWeight: 700 }}>
                {t('privacy.eyebrow')}
            </Typography>
            <Typography variant="h3" component="h1" sx={{ fontWeight: 700, mt: 1, mb: 1.5 }}>
                {t('privacy.title')}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                {t('privacy.intro')}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 4 }}>
                {t('privacy.lastUpdated', { date: formatDate(LAST_UPDATED, { dateStyle: 'long' }) })}
            </Typography>

            <Paper variant="outlined" sx={{ p: { xs: 3, md: 5 } }}>
                <Stack spacing={4} divider={<Divider />}>
                    {SECTIONS.map(section => (
                        <Box component="section" key={section}>
                            <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }} gutterBottom>
                                {t(`privacy.sections.${section}.title`)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}>
                                {t(`privacy.sections.${section}.body`)}
                            </Typography>
                            {section === 'cookies' && (
                                <Button
                                    variant="outlined"
                                    size="small"
                                    sx={{ mt: 2 }}
                                    onClick={openCookiePreferences}
                                >
                                    {t('privacy.manageCookies')}
                                </Button>
                            )}
                        </Box>
                    ))}
                </Stack>
            </Paper>
        </Box>
    );
}
