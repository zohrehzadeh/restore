import { ArrowForward } from '@mui/icons-material';
import { Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <Box sx={{ maxWidth: 760, mx: 'auto', textAlign: 'center', py: { xs: 5, md: 9 } }}>
      <Typography variant="overline" color="secondary.main">{t('errors.notFoundEyebrow')}</Typography>
      <Typography variant="h1" sx={{ mt: 3, mb: 3 }}>{t('errors.notFoundTitleLine1')}<br />{t('errors.notFoundTitleLine2')}</Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 420, mx: 'auto', mb: 4 }}>{t('errors.notFoundBody')}</Typography>
      <Button component={Link} to="/catalog" variant="contained" size="large" endIcon={<ArrowForward />}>{t('common.backToCollection')}</Button>
    </Box>
  );
}
