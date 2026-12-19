import { ArrowBack, ExpandMore } from '@mui/icons-material';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';

export default function ServerError() {
    const { state } = useLocation();
    const { t } = useTranslation();
    const title = typeof state?.error?.title === 'string' ? state.error.title : null;
    const detail = typeof state?.error?.detail === 'string' ? state.error.detail : null;

    return (
        <Box sx={{ maxWidth: 760, mx: 'auto', py: { xs: 5, md: 9 } }}>
            <Typography variant="overline" color="secondary.main">{t('errors.serverEyebrow')}</Typography>
            <Typography variant="h1" sx={{ mt: 3, mb: 3 }}>{t('errors.serverTitleLine1')}<br />{t('errors.serverTitleLine2')}</Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 460, mb: 4 }}>{t('errors.serverBody')}</Typography>
            <Button component={Link} to="/catalog" variant="contained" startIcon={<ArrowBack />}>{t('common.backToCollection')}</Button>
            {(title || detail) && (
                <Accordion disableGutters sx={{ mt: 5, border: 1, borderColor: 'divider', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<ExpandMore />}><Typography variant="body2">{t('errors.errorDetails')}</Typography></AccordionSummary>
                    <AccordionDetails>
                        {title && <Typography sx={{ mb: 2 }}>{title}</Typography>}
                        {detail && <Box component="pre" sx={{ m: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: '0.75rem', color: 'text.secondary' }}>{detail}</Box>}
                    </AccordionDetails>
                </Accordion>
            )}
        </Box>
    );
}
