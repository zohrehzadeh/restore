import { ArrowForward, ArrowOutward } from '@mui/icons-material';
import { Box, Button, Divider, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

const steps = [
  { number: '01', title: 'Find your next favorite.', text: 'Explore the collection. Sort by name or price and take a closer look at what catches your eye.' },
  { number: '02', title: 'Make it your own.', text: 'See the details, choose your quantity, and build a bag that fits your plans.' },
  { number: '03', title: 'Leave room for adventure.', text: 'From everyday essentials to your next day out. Start with something that moves you.' }
];

export default function HomePage() {
  return (
    <Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' }, gap: { xs: 4, md: 8 }, alignItems: 'center', py: { xs: 2, md: 5 } }}>
        <Box>
          <Typography variant="overline" color="secondary.main">THE EVERYDAY / REIMAGINED</Typography>
          <Typography variant="h1" sx={{ mt: 2, mb: 3, maxWidth: 760 }}>
            Good gear.<br />Great days.<br />
            <Box component="span" sx={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 400, color: 'secondary.main' }}>Go further.</Box>
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 430, mb: 4, fontSize: '1.05rem' }}>
            Find your next favorite. A fresh perspective on the things you take along for the ride.
          </Typography>
          <Button component={Link} to="/catalog" variant="contained" size="large" endIcon={<ArrowForward />}>Explore the collection</Button>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>Free delivery on orders of $100 or more.</Typography>
        </Box>
        <Box sx={{ bgcolor: '#263f30', color: '#eeeae1', p: { xs: 4, sm: 5, md: 4, lg: 6 }, borderRadius: 2, minHeight: { xs: 300, md: 520 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="overline" sx={{ color: '#c6d7bd' }}>A DIFFERENT STATE OF MIND</Typography>
            <ArrowOutward sx={{ fontSize: 30 }} />
          </Box>
          <Typography aria-hidden="true" sx={{ fontSize: { xs: '3.5rem', sm: '5rem', md: '3.7rem', lg: '5rem', xl: '6rem' }, fontWeight: 700, lineHeight: 0.95, letterSpacing: '-0.065em', my: 5 }}>
            LESS<br />INDOORS.<br /><Box component="span" sx={{ color: '#bdd0b3', fontFamily: 'Georgia, serif', fontWeight: 400, fontStyle: 'italic' }}>More life.</Box>
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #58705d', pt: 2 }}>
            <Typography variant="caption">For wherever the day takes you.</Typography>
            <Typography variant="caption">E—C / 01</Typography>
          </Box>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 3, flexWrap: 'wrap', mt: { xs: 7, md: 12 }, mb: 4 }}>
        <Box>
          <Typography variant="overline" color="text.secondary">LESS FRICTION. MORE DISCOVERY.</Typography>
          <Typography variant="h3" component="h2" sx={{ mt: 1 }}>A little more intentional.</Typography>
        </Box>
        <Button component={Link} to="/catalog" endIcon={<ArrowOutward />}>Find your next favorite</Button>
      </Box>
      <Divider />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: { xs: 4, md: 6 }, py: 5 }}>
        {steps.map(step => (
          <Box key={step.number}>
            <Typography variant="overline" color="secondary.main">/{step.number}</Typography>
            <Typography variant="h5" component="h3" sx={{ mt: 2, mb: 1.5 }}>{step.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>{step.text}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
