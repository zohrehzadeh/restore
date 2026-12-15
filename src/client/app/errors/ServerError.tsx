import { ArrowBack, ExpandMore } from '@mui/icons-material';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';

export default function ServerError() {
    const { state } = useLocation();
    const title = typeof state?.error?.title === 'string' ? state.error.title : null;
    const detail = typeof state?.error?.detail === 'string' ? state.error.detail : null;

    return (
        <Box sx={{ maxWidth: 760, mx: 'auto', py: { xs: 5, md: 9 } }}>
            <Typography variant="overline" color="secondary.main">500 / A MOMENTARY PAUSE</Typography>
            <Typography variant="h1" sx={{ mt: 3, mb: 3 }}>Not quite<br />according to plan.</Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 460, mb: 4 }}>Something went wrong on our side. Please try again in a moment, or head back to the collection.</Typography>
            <Button component={Link} to="/catalog" variant="contained" startIcon={<ArrowBack />}>Back to the collection</Button>
            {(title || detail) && (
                <Accordion disableGutters sx={{ mt: 5, border: 1, borderColor: 'divider', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<ExpandMore />}><Typography variant="body2">Error details</Typography></AccordionSummary>
                    <AccordionDetails>
                        {title && <Typography sx={{ mb: 2 }}>{title}</Typography>}
                        {detail && <Box component="pre" sx={{ m: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: '0.75rem', color: 'text.secondary' }}>{detail}</Box>}
                    </AccordionDetails>
                </Accordion>
            )}
        </Box>
    );
}
