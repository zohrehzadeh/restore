import { Accordion, AccordionDetails, AccordionSummary, Box, Button, ButtonGroup, Paper, Typography } from '@mui/material';
import { ArrowForward, ExpandMore } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/store/store';
import { increment, decrement } from './counterReducer';

export default function ContactPage() {
  const data = useAppSelector(state => state.counter.data);
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const helpTopics = [
    { title: t('contact.topic1Title'), text: t('contact.topic1Text'), link: '/catalog', action: t('common.exploreCollection') },
    { title: t('contact.topic2Title'), text: t('contact.topic2Text'), link: '/basket', action: t('contact.topic2Action') },
    { title: t('contact.topic3Title'), text: t('contact.topic3Text'), link: '/basket', action: t('contact.topic3Action') }
  ];

  return (
    <Box>
      <Box sx={{ maxWidth: 700, mb: 6 }}>
        <Typography variant="overline" color="secondary.main">{t('contact.eyebrow')}</Typography>
        <Typography variant="h1" sx={{ mt: 2, mb: 3 }}>{t('contact.title')}</Typography>
        <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>{t('contact.subtitle')}</Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3, mb: 6 }}>
        {helpTopics.map(topic => (
          <Paper key={topic.title} sx={{ p: { xs: 3, md: 4 }, border: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Typography variant="h5" component="h2" sx={{ mb: 2 }}>{topic.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>{topic.text}</Typography>
            <Button component={Link} to={topic.link} endIcon={<ArrowForward />} sx={{ mt: 'auto', px: 0 }}>{topic.action}</Button>
          </Paper>
        ))}
      </Box>
      <Accordion disableGutters sx={{ border: 1, borderColor: 'divider', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box><Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{t('about.courseWorkspace')}</Typography><Typography variant="caption" color="text.secondary">{t('contact.reduxDemo')}</Typography></Box>
        </AccordionSummary>
        <AccordionDetails>
          <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>{t('contact.counterDescription')}</Typography>
          <Typography variant="h3" component="p" aria-live="polite" sx={{ mb: 3 }}>{data}</Typography>
          <ButtonGroup>
            <Button onClick={() => dispatch(decrement(1))}>{t('contact.decrease')}</Button>
            <Button onClick={() => dispatch(increment(1))}>{t('contact.increase')}</Button>
          </ButtonGroup>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
