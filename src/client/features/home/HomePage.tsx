import { ArrowForward, ArrowOutward } from '@mui/icons-material';
import { Box, Button, Divider, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { currencyFormat } from '../basket/basketUtils';

const stepKeys = [1, 2, 3] as const;

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' }, gap: { xs: 4, md: 8 }, alignItems: 'center', py: { xs: 2, md: 5 } }}>
        <Box>
          <Typography variant="overline" color="secondary.main">{t('home.eyebrow')}</Typography>
          <Typography variant="h1" sx={{ mt: 2, mb: 3, maxWidth: 760 }}>
            {t('home.titleLine1')}<br />{t('home.titleLine2')}<br />
            <Box component="span" sx={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 400, color: 'secondary.main' }}>{t('home.titleAccent')}</Box>
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 430, mb: 4, fontSize: '1.05rem' }}>
            {t('home.subtitle')}
          </Typography>
          <Button component={Link} to="/catalog" variant="contained" size="large" endIcon={<ArrowForward />}>{t('common.exploreCollection')}</Button>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>{t('home.freeDelivery', { amount: currencyFormat(10000) })}</Typography>
        </Box>
        <Box sx={{ bgcolor: '#263f30', color: '#eeeae1', p: { xs: 4, sm: 5, md: 4, lg: 6 }, borderRadius: 2, minHeight: { xs: 300, md: 520 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="overline" sx={{ color: '#c6d7bd' }}>{t('home.panelEyebrow')}</Typography>
            <ArrowOutward sx={{ fontSize: 30 }} />
          </Box>
          <Typography aria-hidden="true" sx={{ fontSize: { xs: '3.5rem', sm: '5rem', md: '3.7rem', lg: '5rem', xl: '6rem' }, fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.065em', my: 5 }}>
            {t('home.panelLine1')}<br />{t('home.panelLine2')}<br /><Box component="span" sx={{ color: '#bdd0b3', fontFamily: 'Georgia, serif', fontWeight: 400, fontStyle: 'italic' }}>{t('home.panelAccent')}</Box>
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #58705d', pt: 2 }}>
            <Typography variant="caption">{t('home.panelCaption')}</Typography>
            <Typography variant="caption">E—C / 01</Typography>
          </Box>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 3, flexWrap: 'wrap', mt: { xs: 7, md: 12 }, mb: 4 }}>
        <Box>
          <Typography variant="overline" color="text.secondary">{t('home.sectionEyebrow')}</Typography>
          <Typography variant="h3" component="h2" sx={{ mt: 1 }}>{t('home.sectionTitle')}</Typography>
        </Box>
        <Button component={Link} to="/catalog" endIcon={<ArrowOutward />}>{t('home.sectionCta')}</Button>
      </Box>
      <Divider />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: { xs: 4, md: 6 }, py: 5 }}>
        {stepKeys.map(step => (
          <Box key={step}>
            <Typography variant="overline" color="secondary.main">/{step.toString().padStart(2, '0')}</Typography>
            <Typography variant="h5" component="h3" sx={{ mt: 2, mb: 1.5 }}>{t(`home.step${step}Title`)}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>{t(`home.step${step}Text`)}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
