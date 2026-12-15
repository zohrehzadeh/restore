import { ArrowForward } from '@mui/icons-material';
import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <Box sx={{ maxWidth: 760, mx: 'auto', textAlign: 'center', py: { xs: 5, md: 9 } }}>
      <Typography variant="overline" color="secondary.main">404 / A SMALL DETOUR</Typography>
      <Typography variant="h1" sx={{ mt: 3, mb: 3 }}>A little off the<br />beaten path.</Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 420, mx: 'auto', mb: 4 }}>We couldn’t find that page. There’s plenty more to discover back in the collection.</Typography>
      <Button component={Link} to="/catalog" variant="contained" size="large" endIcon={<ArrowForward />}>Back to the collection</Button>
    </Box>
  );
}
