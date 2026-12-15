import { Accordion, AccordionDetails, AccordionSummary, Alert, AlertTitle, Box, Button, Divider, List, ListItem, Typography } from "@mui/material";
import { ExpandMore, ArrowForward } from "@mui/icons-material";
import { Link } from "react-router-dom";
import { useLazyGet400ErrorQuery, useLazyGet401ErrorQuery, useLazyGet404ErrorQuery, useLazyGet500ErrorQuery, useLazyGetValidationErrorQuery } from "../../app/api/errorApi";
import { useState } from "react";

export default function AboutPage() {
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const [trigger400Error] = useLazyGet400ErrorQuery();
  const [trigger401Error] = useLazyGet401ErrorQuery();
  const [trigger404Error] = useLazyGet404ErrorQuery();
  const [trigger500Error] = useLazyGet500ErrorQuery();
  const [triggerValidationError] = useLazyGetValidationErrorQuery();

  const getValidationError = async () => {
    try {
      await triggerValidationError().unwrap();
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'message' in error
          && typeof (error as {message: unknown}).message === 'string') {
        const errorArray = (error as {message: string}).message.split(', ');
        setValidationErrors(errorArray);
      }
    }
  }

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
      <Typography variant="overline" color="secondary.main">A FRESH PERSPECTIVE</Typography>
      <Typography variant="h1" sx={{ mt: 2, mb: 4 }}>Everyday.<br />Anything but ordinary.</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 5, py: 4, mb: 5, borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h4" component="h2">Good things.<br />Less complication.</Typography>
        <Box>
          <Typography color="text.secondary" sx={{ mb: 3 }}>E-Commerce brings the focus back to the products. Explore the collection, find the details that matter, and put together a bag for wherever the day takes you.</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>No distractions. Just a little room to discover something new.</Typography>
          <Button component={Link} to="/catalog" variant="contained" endIcon={<ArrowForward />}>Explore the collection</Button>
        </Box>
      </Box>
      <Divider sx={{ mb: 3 }} />
      <Accordion disableGutters sx={{ border: 1, borderColor: 'divider', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box><Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Course workspace</Typography><Typography variant="caption" color="text.secondary">API error testing tools</Typography></Box>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>These demo controls intentionally trigger API errors for the course.</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
        <Button variant="contained" onClick={() => trigger400Error()
          .catch(err => console.log(err))}>
          Test 400 Error
        </Button>
        <Button variant="contained" onClick={() => trigger401Error()
          .catch(err => console.log(err))}>
          Test 401 Error
        </Button>
        <Button variant="contained" onClick={() => trigger404Error()
          .catch(err => console.log(err))}>
          Test 404 Error
        </Button>
        <Button variant="contained" onClick={() => trigger500Error()
          .catch(err => console.log(err))}>
          Test 500 Error
        </Button>
        <Button variant="contained" onClick={getValidationError}>
          Test Validation Error
        </Button>
          </Box>
      {validationErrors.length > 0 && (
        <Alert severity="error">
          <AlertTitle>Validation errors</AlertTitle>
          <List>
            {validationErrors.map(err => (
              <ListItem key={err}>{err}</ListItem>
            ))}
          </List>
        </Alert>
      )}
        </AccordionDetails>
      </Accordion>
    </Box>
  )
}
