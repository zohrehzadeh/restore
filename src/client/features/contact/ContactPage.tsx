import { Accordion, AccordionDetails, AccordionSummary, Box, Button, ButtonGroup, Paper, Typography } from '@mui/material';
import { ArrowForward, ExpandMore } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../app/store/store';
import { increment, decrement } from './counterReducer';

const helpTopics = [
  { title: 'Find the right piece.', text: 'Each product page has brand, category, price, and stock details to help you choose.', link: '/catalog', action: 'Explore the collection' },
  { title: 'Make changes to your bag.', text: 'Add a little more, adjust quantities, or remove an item. Your order summary updates as you go.', link: '/basket', action: 'Open your bag' },
  { title: 'A note on delivery.', text: 'Delivery is $5, or free when your order reaches $100. See the breakdown in your bag.', link: '/basket', action: 'View your summary' }
];

export default function ContactPage() {
  const data = useAppSelector(state => state.counter.data);
  const dispatch = useAppDispatch();

  return (
    <Box>
      <Box sx={{ maxWidth: 700, mb: 6 }}>
        <Typography variant="overline" color="secondary.main">A LITTLE GUIDANCE</Typography>
        <Typography variant="h1" sx={{ mt: 2, mb: 3 }}>Need a hand?</Typography>
        <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>A few useful places to start. Find product details, manage your bag, and see how delivery works.</Typography>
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
          <Box><Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Course workspace</Typography><Typography variant="caption" color="text.secondary">Redux counter demo</Typography></Box>
        </AccordionSummary>
        <AccordionDetails>
          <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>This counter demonstrates shared Redux state across page navigation.</Typography>
          <Typography variant="h3" component="p" aria-live="polite" sx={{ mb: 3 }}>{data}</Typography>
          <ButtonGroup>
            <Button onClick={() => dispatch(decrement(1))}>Decrease</Button>
            <Button onClick={() => dispatch(increment(1))}>Increase</Button>
          </ButtonGroup>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
